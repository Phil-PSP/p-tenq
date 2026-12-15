import "server-only";
import { createHmac } from "node:crypto";
import { z } from "zod";
import { analyticsEnabled, businessIntakeEnabled, serviceKey } from "@/lib/config";
import { apiError, jsonBody, sameOrigin, takeLimit } from "@/lib/http";
import { inquirySchema, maxSupportingBytes } from "./intake";
import { notifyEnquiry } from "@/lib/public-api";
import { serviceClient } from "@/lib/supabase/server";

export function validSupportingPdf(file:Buffer) {
  return file.length>=12&&file.length<=maxSupportingBytes&&/^%PDF-[12]\.\d/.test(file.subarray(0,10).toString("ascii"))&&
    file.subarray(-1024).toString("latin1").trimEnd().endsWith("%%EOF");
}

export async function businessIntake(request:Request) {
  if(!businessIntakeEnabled) return apiError("Project enquiries are unavailable.",503);
  if(!sameOrigin(request)) return apiError("Invalid origin.",403);
  const key=z.uuid().safeParse(request.headers.get("idempotency-key"));
  if(!key.success) return apiError("Invalid request key.",400);
  if(!await takeLimit(request,"business-intake",6)) return apiError("Please wait before submitting again.",429);
  const input=await jsonBody(request,inquirySchema,730_000);
  if(!input||input.website) return apiError("Check the enquiry fields.",400);
  const {kind,locale,full_name,email,organization,problem}=input;
  const attachment=input.kind==="quote"?input.attachment:undefined;
  if(attachment&&!validSupportingPdf(Buffer.from(attachment.data,"base64"))) return apiError("Invalid PDF.",400);
  const digest=createHmac("sha256",serviceKey!).update("enterprise:"+key.data+":"+JSON.stringify(input)).digest("hex");
  const requestId=[digest.slice(0,8),digest.slice(8,12),digest.slice(12,16),digest.slice(16,20),digest.slice(20,32)].join("-");
  const fields={...Object.fromEntries(Object.entries(input).filter(([name])=>
    !["kind","locale","full_name","email","organization","problem","consent","website","attachment"].includes(name))),has_attachment:Boolean(attachment)};
  const form={
    full_name,email,organization,message:problem,
    enquiry_type:kind==="quote"?"Software Development Project":"Technology Consultation",
    subject:input.kind==="quote"?input.project:"Consultation · "+input.service,
    budget_range:input.kind==="quote"?[input.budget,input.currency].filter(Boolean).join(" "):"",
    preferred_timeline:input.kind==="quote"?input.timeline:input.date+" "+input.time+" "+input.timezone,
  };
  const client=serviceClient()!;
  const {data,error}=await client.rpc("submit_business_request",{request_id:requestId,form,request_kind:kind,request_locale:locale,
    fields,attachment_name:attachment?.name,attachment_data:attachment?.data});
  const item=data?.[0];
  if(error||!item) return apiError("Your request could not be saved.",503);
  if(item.created){
    await notifyEnquiry(item.id,item.reference,{email,locale});
    if(analyticsEnabled) await client.rpc("record_event",{event_name:"contact_submission",event_path:kind==="quote"?"/request-quote":"/consultation"});
  }
  return Response.json({reference:item.reference},{status:item.created?201:200,headers:{"Cache-Control":"no-store"}});
}
