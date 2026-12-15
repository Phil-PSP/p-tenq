import "server-only";
import { createHmac } from "node:crypto";
import { z } from "zod";
import { Resend } from "resend";
import { analyticsEnabled,contactEnabled,serviceKey } from "@/lib/config";
import { activeResume,approvedDocument,downloadResponse } from "@/lib/documents";
import { contactSchema,eventSchema,searchSchema } from "@/lib/forms";
import { apiError,jsonBody,sameOrigin,takeLimit } from "@/lib/http";
import { entryHref,locales,type Locale } from "@/lib/content/model";
import { findEntry,searchPublished } from "@/lib/content/repository";
import { publicClient,serviceClient } from "@/lib/supabase/server";
import type {Json} from "@/lib/supabase/types";

const localeParam=(url:URL)=>z.enum(locales).catch("en").parse(url.searchParams.get("locale"));
export async function search(request:Request){
  const url=new URL(request.url);
  const parsed=searchSchema.safeParse(url.searchParams.get("q")??"");
  if(!parsed.success) return apiError("Invalid search.",400);
  try {
    const data=parsed.data?await searchPublished(parsed.data,localeParam(url)):[];
    return Response.json({results:data.map(item=>({title:item.title,summary:item.summary,href:entryHref(item)}))});
  } catch {return apiError("Search is temporarily unavailable.",503);}
}

export async function contact(request:Request){
  if(!contactEnabled) return apiError("The enquiry form is currently unavailable.",503);
  if(!sameOrigin(request)) return apiError("Invalid origin.",403);
  const form=await jsonBody(request,contactSchema,28000);
  const id=z.uuid().safeParse(request.headers.get("idempotency-key"));
  if(!form||!id.success) return apiError("Check the enquiry fields and try again.",400);
  if(form.website) return apiError("Invalid enquiry.",400);
  return saveEnquiry(request,form,id.data);
}

export async function saveEnquiry(request:Request,form:z.infer<typeof contactSchema>,id:string,collaboration?:Json){
  if(!contactEnabled||!sameOrigin(request))return apiError("The enquiry form is currently unavailable.",503);
  if(!await takeLimit(request,"contact",6))return apiError("Please wait before sending another enquiry.",429);
  const client=serviceClient()!;
  const digest=createHmac("sha256",serviceKey!).update(id+":"+JSON.stringify(collaboration?{form,collaboration}:form)).digest("hex");
  const key=[digest.slice(0,8),digest.slice(8,12),digest.slice(12,16),digest.slice(16,20),digest.slice(20,32)].join("-");
  const {data:previous}=await client.from("contact_messages").select("reference").eq("request_key",key).maybeSingle();
  if(previous) return Response.json({reference:previous.reference});
  const {full_name,email,phone,organization,enquiry_type,subject,message,budget_range,preferred_timeline}=form;
  const {data,error}=await client.from("contact_messages").insert({request_key:key,full_name,email,organization,enquiry_type,subject,message,
    budget_range,preferred_timeline,privacy_acknowledged_at:new Date().toISOString(),...(phone?{phone}:{}),...(collaboration?{collaboration}:{})}).select("reference,id").single();
  if(error){
    if(error.code==="23505"){
      const {data:existing}=await client.from("contact_messages").select("reference").eq("request_key",key).maybeSingle();
      if(existing) return Response.json({reference:existing.reference});
    }
    return apiError("Your enquiry could not be saved. Please try again.",503);
  }
  await notifyEnquiry(data.id,data.reference,{email,locale:form.locale??"en",contact:true});
  if(analyticsEnabled) await client.rpc("record_event",{event_name:"contact_submission",event_path:"/contact"});
  return Response.json({reference:data.reference},{status:201});
}

export async function notifyEnquiry(id:string,reference:string,acknowledgement?:{email:string;locale:Locale;contact?:boolean}){
  const {RESEND_API_KEY:apiKey,CONTACT_FROM_EMAIL:from,CONTACT_TO_EMAIL:to}=process.env;
  const provider=apiKey&&from?new Resend(apiKey):null;
  const client=serviceClient();
  let notification_status="disabled";
  if(provider&&from&&to){
    try {
      const result=await provider.emails.send({from,to,subject:"New P-Tenq enquiry "+reference,
        text:"An enquiry is available in the P-Tenq Command Centre. Reference "+reference},
        {idempotencyKey:"contact-"+id});
      notification_status=result.error?"failed":"sent";
    } catch {notification_status="failed";}
  }
  await client?.from("contact_messages").update({notification_status}).eq("id",id);
  if(provider&&from&&acknowledgement&&process.env.PTENQ_ENQUIRY_ACKNOWLEDGEMENT==="true"){
    let acknowledgement_status="failed";
    try {
      const text={
        en:"P-Tenq received your request. It will be reviewed before any arrangements are confirmed.",
        fr:"P-Tenq a reçu votre demande. Elle sera examinée avant toute confirmation.",
        de:"P-Tenq hat Ihre Anfrage erhalten. Sie wird vor einer Bestätigung geprüft.",
      }[acknowledgement.locale];
      const result=await provider.emails.send({from,to:acknowledgement.email,subject:"P-Tenq · "+reference,text:text+"\n\n"+reference},
        {idempotencyKey:"acknowledge-"+id});
      acknowledgement_status=result.error?"failed":"sent";
    }catch{}
    if(acknowledgement.contact) await client?.from("contact_messages").update({acknowledgement_status}).eq("id",id);
    else await client?.from("business_requests").update({acknowledgement_status}).eq("contact_id",id);
  }
}

export async function analytics(request:Request){
  if(!analyticsEnabled) return apiError("Analytics is disabled.",503);
  if(!sameOrigin(request)) return apiError("Invalid origin.",403);
  const data=await jsonBody(request,eventSchema);
  if(!data||["resume_download","contact_submission","ai_request"].includes(data.event)) return apiError("Invalid event.",400);
  if(!await takeLimit(request,"analytics",45)) return apiError("Rate limit reached.",429);
  const {error}=await serviceClient()!.rpc("record_event",{event_name:data.event,event_path:data.path});
  return error?apiError("Analytics unavailable.",503):new Response(null,{status:204});
}

export async function resume(request:Request){
  const active=await activeResume(localeParam(new URL(request.url)));
  if(!active) return apiError("An approved CV is unavailable.",404);
  if(!await takeLimit(request,"downloads",20)) return apiError("Download limit reached.",429);
  const file=await approvedDocument(active.media_id,"resume-documents");
  if(!file) return apiError("An approved CV is unavailable.",404);
  if(analyticsEnabled) await serviceClient()!.rpc("record_event",{event_name:"resume_download",event_path:"/resume"});
  return downloadResponse(file,"P-Tenq-CV-"+active.locale);
}

export async function resource(request:Request,slug:string,kind:"resources"|"achievements"="resources"){
  if(!/^[a-z0-9-]{1,90}$/.test(slug)) return apiError("Resource not found.",404);
  const item=await findEntry(kind,slug,localeParam(new URL(request.url)));
  if(item?.status!=="published"||!item.verified||!item.file_id) return apiError("Resource not found.",404);
  if(!await takeLimit(request,"downloads",20)) return apiError("Download limit reached.",429);
  const file=await approvedDocument(item.file_id,"private-resources");
  return file?downloadResponse(file,slug):apiError("Resource not found.",404);
}

export async function publicMedia(id:string){
  if(!z.uuid().safeParse(id).success) return apiError("Media not found.",404);
  const client=publicClient();
  const {data}=await client?.from("media_assets").select("*").eq("id",id).eq("approved",true).eq("bucket","published-media").maybeSingle()??{data:null};
  if(!data||!client) return apiError("Media not found.",404);
  const {data:file}=await client.storage.from("published-media").download(data.path);
  if(!file) return apiError("Media not found.",404);
  return new Response(file,{headers:{"Content-Type":"image/webp","Cache-Control":"public, max-age=120, s-maxage=300","X-Content-Type-Options":"nosniff"}});
}

export function parseLocale(value:unknown):Locale {
  return z.enum(locales).catch("en").parse(value);
}
