import "server-only";
import sharp from "sharp";
import { z } from "zod";
import type { AwaitedAdmin } from "./types";
import { serviceClient } from "@/lib/supabase/server";
const maxBytes=4_000_000;

export async function uploadMedia(session:AwaitedAdmin,form:FormData) {
  const file=form.get("file");
  const kind=z.enum(["image","resume","resource"]).safeParse(form.get("kind"));
  const alt=z.string().trim().max(250).safeParse(form.get("alt_text"));
  if(!(file instanceof File)||!file.size||file.size>maxBytes||!kind.success||!alt.success) return "Choose a supported file up to 4 MB.";
  const original=Buffer.from(await file.arrayBuffer());
  const bucket=kind.data==="image"?"private-media":kind.data==="resume"?"resume-documents":"private-resources";
  let bytes:Buffer;
  let mime_type:"image/webp"|"application/pdf";
  let extension:"webp"|"pdf";
  if(kind.data==="image"){
    if(!["image/png","image/jpeg","image/webp"].includes(file.type)) return "Use a PNG, JPEG or WebP image.";
    try {
      const image=sharp(original,{limitInputPixels:30_000_000,failOn:"error"});
      const metadata=await image.metadata();
      if(!["png","jpeg","webp"].includes(metadata.format)||(metadata.pages??1)>1) return "The file is not a supported still image.";
      bytes=await image.autoOrient().resize({width:1800,height:1800,fit:"inside",withoutEnlargement:true}).webp({quality:86}).toBuffer();
    } catch {return "The image could not be decoded.";}
    mime_type="image/webp";extension="webp";
  } else {
    if(file.type!=="application/pdf"||!/^%PDF-1\.[0-7]|^%PDF-2\.0/.test(original.subarray(0,8).toString("ascii"))||
      !original.subarray(-1024).toString("ascii").includes("%%EOF")) return "Use a valid PDF document.";
    bytes=original;mime_type="application/pdf";extension="pdf";
  }
  const service=serviceClient();
  if(!service)return "Configure the service role to manage storage.";
  const path=crypto.randomUUID()+"."+extension;
  const result=await service.storage.from(bucket).upload(path,bytes,{contentType:mime_type,upsert:false});
  if(result.error) return "The file could not be stored.";
  const saved=await session.client.from("media_assets").insert({bucket,path,file_name:file.name.replace(/[\x00-\x1f\x7f]/g,"").slice(0,180)||"Untitled file",mime_type,
    file_size:bytes.byteLength,alt_text:alt.data});
  if(saved.error){await service.storage.from(bucket).remove([path]);return "The file metadata could not be saved.";}
  return null;
}

export async function approveMedia(session:AwaitedAdmin,id:string){
  const {data:asset}=await session.client.from("media_assets").select("*").eq("id",id).maybeSingle();
  if(!asset||asset.approved) return "Select a pending media asset.";
  if(asset.bucket!=="private-media"){
    const {error}=await session.client.from("media_assets").update({approved:true}).eq("id",id).eq("approved",false);
    return error?"Approval failed.":null;
  }
  if(!asset.alt_text.trim()) return "Images need alternative text before public approval.";
  const service=serviceClient();
  if(!service) return "Configure the service role to manage storage.";
  const preview=await session.client.storage.from(asset.bucket).download(asset.path);
  if(preview.error) return "The original cannot be read.";
  const path=crypto.randomUUID()+".webp";
  const upload=await service.storage.from("published-media").upload(path,preview.data,{contentType:"image/webp",upsert:false});
  if(upload.error) return "The publication copy could not be stored.";
  const update=await session.client.from("media_assets").update({approved:true,bucket:"published-media",path})
    .eq("id",id).eq("approved",false).select("id").maybeSingle();
  if(update.error||!update.data){await service.storage.from("published-media").remove([path]);return "Media changed before it could be approved.";}
  await service.storage.from(asset.bucket).remove([asset.path]);
  return null;
}
