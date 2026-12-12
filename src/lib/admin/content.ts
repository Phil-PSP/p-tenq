import "server-only";
import { revalidatePath,revalidateTag } from "next/cache";
import type { AwaitedAdmin } from "./types";

export function invalidatePublic(){
  revalidateTag("portfolio",{expire:0});
  revalidatePath("/[locale]","layout");
  revalidatePath("/","layout");
  revalidatePath("/feed.xml");
  revalidatePath("/sitemap.xml");
}

export async function setPublication(session:AwaitedAdmin,id:string,version:number,status:"published"|"draft"|"archived"){
  const update=session.client.from("content_entries").update({status,scheduled_at:null,
    published_at:status==="published"?new Date().toISOString():null}).eq("id",id).eq("version",version);
  const {data,error}=await (status==="published"?update.eq("verified",true):update).select("id").maybeSingle();
  if(data&&!error) invalidatePublic();
  return error||!data?"The content changed or does not meet publication requirements. Reload the editor and review verification and media.":null;
}
