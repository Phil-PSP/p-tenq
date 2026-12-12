import "server-only";

import {z} from "zod";
import {siteUrl,contactEnabled} from "@/lib/config";
import {apiError,jsonBody,sameOrigin,takeLimit} from "@/lib/http";
import {publicClient,serviceClient} from "@/lib/supabase/server";
import {resource,saveEnquiry} from "@/lib/public-api";
import {experienceSettings} from "./settings";
import {collaborationSchema} from "./collaboration";
import {newsletterApi} from "./newsletter";

const guest=z.object({display_name:z.string().trim().max(80),message:z.string().trim().min(3).max(600),website:z.literal("")});
const report=z.object({id:z.uuid(),reason:z.string().trim().min(3).max(200)});
const safeVCard=(value:string)=>value.replaceAll("\\","\\\\").replaceAll("\r","").replaceAll("\n","\\n").replaceAll(",","\\,").replaceAll(";","\\;");

export async function immersiveApi(request:Request,endpoint:string[]){
  const path=endpoint.join("/");
  if(request.method==="GET"){
    if(endpoint[0]==="achievements"&&endpoint.length===3&&endpoint[2]==="document")return resource(request,endpoint[1],"achievements");
    if(path==="card/vcard"){
      if(!(await experienceSettings()).flags.digital_business_card)return apiError("Business card unavailable.",404);
      return new Response(["BEGIN:VCARD","VERSION:3.0","FN:Qhophi Etornam","N:Etornam;Qhophi;;;","ORG:P-Tenq",
        "URL:"+safeVCard(siteUrl),"END:VCARD",""].join("\r\n"),{headers:{"Content-Type":"text/vcard; charset=utf-8",
        "Content-Disposition":'attachment; filename="qhophi-etornam.vcf"'}});
    }
    if(path==="playground/demo"&&(await experienceSettings()).flags.playground){
      return Response.json({method:"GET",sample:{id:1,title:"P-Tenq Playground",category:"Local API demonstration"}},{headers:{"Cache-Control":"no-store"}});
    }
    return null;
  }
  if(request.method!=="POST")return null;
  if(path==="playground/demo"){
    if(!(await experienceSettings()).flags.playground)return apiError("Experiment unavailable.",404);
    if(!sameOrigin(request))return apiError("Invalid origin.",403);
    const payload=await jsonBody(request,z.object({message:z.string().trim().min(1).max(100)}),1200);
    return payload?Response.json({method:"POST",received:payload.message},{status:200,headers:{"Cache-Control":"no-store"}}):
      apiError("Supply a message of 1–100 characters.",400);
  }
  if(path==="collaborate"){
    if(!sameOrigin(request))return apiError("Invalid origin.",403);
    const enquiry=await jsonBody(request,collaborationSchema,12000);
    const key=z.uuid().safeParse(request.headers.get("idempotency-key"));
    if(!enquiry||enquiry.website||!key.success)return apiError("Check the required project enquiry fields.",400);
    const {category,objectives,requirements,audience,technology,budget,timeline,name,email,organization}=enquiry;
    const message=[objectives,"Required features\n"+requirements,audience?"Target audience\n"+audience:"",
      technology?"Preferred technology\n"+technology:""].filter(Boolean).join("\n\n");
    return saveEnquiry(request,{full_name:name,email,organization,enquiry_type:"Business Collaboration",subject:category+" enquiry",
      message,budget_range:budget,preferred_timeline:timeline,privacy_acknowledgement:true,website:""},key.data,{category,objectives,requirements,audience,technology});
  }
  if(endpoint[0]==="newsletter"&&endpoint.length===2&&["subscribe","confirm","manage"].includes(endpoint[1]))return newsletterApi(request,endpoint[1]);
  if(path==="guestbook"||path==="guestbook/report"){
    if(!contactEnabled||!(await experienceSettings()).flags.guestbook)return apiError("Guestbook unavailable.",503);
    if(!sameOrigin(request))return apiError("Invalid origin.",403);
    if(!await takeLimit(request,path,4))return apiError("Please wait before sending another message.",429);
    const service=serviceClient()!;
    if(path==="guestbook"){
      const application=await jsonBody(request,guest,3000);
      if(!application)return apiError("Check the display name and message length.",400);
      const {error}=await service.from("guestbook_entries").insert({display_name:application.display_name,message:application.message});
      return error?apiError("Message could not be saved.",503):Response.json({ok:true},{status:201});
    }
    const form=await jsonBody(request,report,2000);
    if(!form)return apiError("Choose an entry and enter a report reason.",400);
    const {data:entry}=await publicClient()!.from("guestbook_entries").select("id").eq("id",form.id).maybeSingle();
    if(!entry)return apiError("That public entry could not be found.",404);
    const {error}=await service.from("guestbook_reports").insert({entry_id:form.id,reason:form.reason});
    return error?apiError("Report could not be saved.",503):Response.json({ok:true},{status:201});
  }
  return null;
}
