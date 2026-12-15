import "server-only";
import { z } from "zod";
import { adminSession } from "./auth";
import { invalidatePublic,setPublication } from "./content";
import { uploadMedia } from "./media";
import { repoName,syncGithub } from "./github";
import { apiError,jsonBody,sameOrigin } from "@/lib/http";
import { publicClient, serviceClient } from "@/lib/supabase/server";
import { leadStates } from "@/lib/business/intake";

const csvCell=(value:string|null)=>'"'+((/^[\s]*[=+@-]|^[\t\r\n]/.test(value??"")?"'":"")+(value??"")).replaceAll('"','""')+'"';

export async function adminApi(request:Request,parts:string[]){
  const session=await adminSession();
  if(session.state!=="ready") return apiError("Administrator MFA is required.",session.state==="anonymous"?401:403);
  if(request.method==="POST"&&!sameOrigin(request)) return apiError("Invalid origin.",403);
  const key=parts.join("/");
  if(request.method==="POST"){
    if(key==="content/publish"||key==="content/unpublish"){
      const data=await jsonBody(request,z.object({id:z.uuid(),version:z.number().int().positive()}));
      if(!data)return apiError("Invalid content version.",400);
      const issue=await setPublication(session,data.id,data.version,key==="content/publish"?"published":"draft");
      return issue?apiError(issue,409):Response.json({ok:true});
    }
    if(key==="github/sync"){
      const data=await jsonBody(request,z.object({name:repoName}));
      if(!data)return apiError("Invalid repository name.",400);
      const issue=await syncGithub(session,data.name);
      invalidatePublic();
      return issue?apiError(issue,409):Response.json({ok:true});
    }
    if(key==="media/upload"){
      const length=Number(request.headers.get("content-length"));
      if(!length||length>4_100_000)return apiError("Use a multipart upload up to 4 MB.",413);
      try{
        const issue=await uploadMedia(session,await request.formData());
        return issue?apiError(issue,400):Response.json({ok:true},{status:201});
      } catch{return apiError("Invalid upload.",400);}
    }
    if(key==="ai/reindex"){
      const {count,error}=await publicClient()!.from("content_entries").select("id",{count:"exact",head:true}).eq("status","published")
        .in("kind",["about","projects","experience","education","leadership","skills","certifications","services","labs","journal","gallery","workspace","now","resources","philosophy","beyond-the-screen"]);
      if(error)return apiError("Published knowledge checks failed.",503);
      invalidatePublic();
      return Response.json({indexed:count,indexMode:"transactional-generated-vector"});
    }
  }
  if(request.method==="GET"){
    if(key==="business/export"){
      const params=new URL(request.url).searchParams;
      const request_kind=z.enum(["quote","consultation","contact"]).safeParse(params.get("kind")).data??"";
      const lead_status=z.enum(leadStates).safeParse(params.get("status")).data??"";
      const {data,error}=await session.client.rpc("list_enterprise_leads",{request_kind,lead_status,term:(params.get("q")??"").slice(0,120)});
      if(error) return apiError("Lead export unavailable.",503);
      const header=["reference","kind","status","subject","full_name","email","organization","follow_up","created_at"] as const;
      const csv=[header.join(","),...(data??[]).map(lead=>header.map(field=>csvCell(lead[field])).join(","))].join("\r\n");
      return new Response(csv,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="p-tenq-leads.csv"',"Cache-Control":"private, no-store"}});
    }
    if(parts[0]==="business"&&parts[1]==="attachment"&&parts.length===3&&z.uuid().safeParse(parts[2]).success){
      const {data}=await serviceClient()?.from("enquiry_attachments").select("data").eq("contact_id",parts[2]).maybeSingle()??{data:null};
      if(!data?.data.startsWith("\\x"))return apiError("Attachment not found.",404);
      const contents=Uint8Array.from(Buffer.from(data.data.slice(2),"hex"));
      return new Response(contents,{headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="enquiry-support.pdf"',
        "Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
    }
    if(key==="export"){
      const {data,error}=await publicClient()!.from("content_entries").select("kind,slug,locale,title,summary,body,category,tags,stage,href,published_at")
        .eq("status","published").order("kind").limit(2500);
      if(error)return apiError("Approved content could not be exported.",503);
      return Response.json({content:data},{headers:{"Content-Disposition":'attachment; filename="p-tenq-approved-content.json"',"Cache-Control":"private, no-store"}});
    }
    if(parts.length===2&&parts[0]==="media"&&z.uuid().safeParse(parts[1]).success){
      const {data}=await session.client.from("media_assets").select("*").eq("id",parts[1]).maybeSingle();
      if(!data)return apiError("Media not found.",404);
      const {data:preview}=await session.client.storage.from(data.bucket).download(data.path);
      if(!preview)return apiError("Media unavailable.",404);
      const extension=data.mime_type==="application/pdf"?"pdf":"webp";
      return new Response(preview,{headers:{"Content-Type":data.mime_type,"Content-Disposition":`attachment; filename="preview.${extension}"`,
        "Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
    }
  }
  return apiError("Route not found.",404);
}
