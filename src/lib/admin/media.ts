import "server-only";
import sharp from "sharp";
import { z } from "zod";
import type { AwaitedAdmin } from "./types";
import { serviceClient } from "@/lib/supabase/server";
const maxBytes=4_000_000;
const migrationRequired="Apply the visual media migration to manage licensing and crop focus.";

export async function visualMediaStatus(client:AwaitedAdmin["client"]){
  const {error}=await client.from("media_assets").select("media_revision").limit(0);
  if(!error) return "ready";
  if(error.code==="42703"&&error.message.includes("media_revision")) return "migration-required";
  return "unavailable";
}

const publicLink=z.string().trim().max(2048).refine(value=>{
  if (!value) return true;
  try {const url=new URL(value);return url.protocol==="https:"&&!url.username&&!url.password;} catch {return false;}
}).transform(value=>value||null);
const visualMetadata=z.object({
  alt_text:z.string().trim().max(250),credit:z.string().trim().max(160).transform(value=>value||null),
  license_label:z.string().trim().max(100).transform(value=>value||null),license_url:publicLink,source_url:publicLink,
  focal_x:z.coerce.number().int().min(0).max(100),focal_y:z.coerce.number().int().min(0).max(100),
});

function readVisualMetadata(form:FormData){
  return visualMetadata.safeParse({alt_text:form.get("alt_text")??"",credit:form.get("credit")??"",license_label:form.get("license_label")??"",
    license_url:form.get("license_url")??"",source_url:form.get("source_url")??"",focal_x:form.get("focal_x")||"50",focal_y:form.get("focal_y")||"50"});
}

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
  let imageDetails: {width:number;height:number}&z.output<typeof visualMetadata>|undefined;
  if(kind.data==="image"){
    const details=readVisualMetadata(form);
    if(!details.success) return "Check the image metadata, HTTPS links and focal point (0–100).";
    if(!["image/png","image/jpeg","image/webp"].includes(file.type)) return "Use a PNG, JPEG or WebP image.";
    try {
      const image=sharp(original,{limitInputPixels:30_000_000,failOn:"error"});
      const metadata=await image.metadata();
      if(!["png","jpeg","webp"].includes(metadata.format)||(metadata.pages??1)>1) return "The file is not a supported still image.";
      const result=await image.autoOrient().resize({width:1800,height:1800,fit:"inside",withoutEnlargement:true}).webp({quality:86}).toBuffer({resolveWithObject:true});
      bytes=result.data;
      imageDetails={...details.data,width:result.info.width,height:result.info.height};
    } catch {return "The image could not be decoded.";}
    mime_type="image/webp";extension="webp";
  } else {
    if(file.type!=="application/pdf"||!/^%PDF-1\.[0-7]|^%PDF-2\.0/.test(original.subarray(0,8).toString("ascii"))||
      !original.subarray(-1024).toString("ascii").includes("%%EOF")) return "Use a valid PDF document.";
    bytes=original;mime_type="application/pdf";extension="pdf";
  }
  const service=serviceClient();
  if(!service)return "Configure the service role to manage storage.";
  if(imageDetails){
    const status=await visualMediaStatus(session.client);
    if(status==="unavailable") return "The image metadata configuration could not be loaded.";
    if(status==="migration-required"){
      const {credit,license_label,license_url,source_url,focal_x,focal_y}=imageDetails;
      if(credit||license_label||license_url||source_url||focal_x!==50||focal_y!==50) return migrationRequired;
      imageDetails=undefined;
    }
  }
  const path=crypto.randomUUID()+"."+extension;
  const result=await service.storage.from(bucket).upload(path,bytes,{contentType:mime_type,upsert:false});
  if(result.error) return "The file could not be stored.";
  const saved=await session.client.from("media_assets").insert({bucket,path,file_name:file.name.replace(/[\x00-\x1f\x7f]/g,"").slice(0,180)||"Untitled file",mime_type,
    file_size:bytes.byteLength,alt_text:alt.data,...imageDetails});
  if(saved.error){await service.storage.from(bucket).remove([path]);return "The file metadata could not be saved.";}
  return null;
}

export async function updateImageMetadata(session:AwaitedAdmin,id:string,revision:number,form:FormData){
  const metadata=readVisualMetadata(form);
  if(!metadata.success) return "Check the image metadata, HTTPS links and focal point (0–100).";
  const {data:asset}=await session.client.from("media_assets").select("*").eq("id",id).maybeSingle();
  if(asset&&typeof asset.media_revision!=="number") return migrationRequired;
  if(!asset||asset.mime_type!=="image/webp"||asset.media_revision!==revision) return "Reload the current image before editing its metadata.";
  if(asset.approved&&!metadata.data.alt_text) return "Published images need alternative text.";
  const {data,error}=await session.client.from("media_assets").update({...metadata.data,media_revision:revision+1})
    .eq("id",id).eq("approved",asset.approved).eq("media_revision",revision).select("id").maybeSingle();
  return error||!data?"The image changed before its metadata could be saved.":null;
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
  const approval=session.client.from("media_assets").update({approved:true,bucket:"published-media",path})
    .eq("id",id).eq("approved",false);
  if(typeof asset.media_revision==="number") approval.eq("media_revision",asset.media_revision);
  const update=await approval.select("id").maybeSingle();
  if(update.error||!update.data){await service.storage.from("published-media").remove([path]);return "Media changed before it could be approved.";}
  await service.storage.from(asset.bucket).remove([asset.path]);
  return null;
}
