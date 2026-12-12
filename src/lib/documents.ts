import "server-only";
import { serviceClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/content/model";
export async function activeResume(locale:Locale){
  const client=serviceClient();
  if (!client) return null;
  const {data}=await client.from("resume_versions").select("*").eq("active",true).eq("verified",true).in("locale",["en",locale]);
  return data?.find(resume=>resume.locale===locale)??data?.[0]??null;
}
export async function approvedDocument(id:string,bucket:"private-resources"|"resume-documents"){
  const client=serviceClient();
  if(!client) return null;
  const {data}=await client.from("media_assets").select("*").eq("id",id).eq("approved",true).eq("bucket",bucket).maybeSingle();
  if(!data) return null;
  const {data:file}=await client.storage.from(bucket).download(data.path);
  return file;
}
export function downloadResponse(file:Blob,name:string) {
  return new Response(file,{headers:{"Content-Type":"application/pdf","Content-Disposition":`attachment; filename="${name}.pdf"`,
    "X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store"}});
}
