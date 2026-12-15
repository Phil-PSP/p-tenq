import { z } from "zod";
import { apiError, takeLimit } from "@/lib/http";
import { clientBucket, portalSession } from "@/lib/business/portal";

export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  const session=await portalSession();
  if(!session?.user||!z.uuid().safeParse(id).success) return apiError("Document not found.",404);
  if(!await takeLimit(request,"portal-documents",20)) return apiError("Download limit reached.",429);
  const {data:document}=await session.client.from("project_documents").select("storage_path,name").eq("id",id).maybeSingle();
  if(!document) return apiError("Document not found.",404);
  const {data:signed}=await session.client.storage.from(clientBucket).createSignedUrl(document.storage_path,60,{download:document.name});
  if(!signed) return apiError("Document not found.",404);
  return new Response(null,{status:303,headers:{Location:signed.signedUrl,"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer"}});
}
