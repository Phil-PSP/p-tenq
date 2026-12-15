"use server";

import {redirect} from "next/navigation";
import {revalidatePath,revalidateTag} from "next/cache";
import {z} from "zod";
import {requireAdmin} from "@/lib/admin/auth";
import {flagDefaults,homepageOrder,motionLevels} from "@/lib/immersive/model";
import {publicOptionsSchema} from "@/lib/immersive/options";
import {estimationSchema} from "@/lib/immersive/collaboration";
import {campaignSchema,sendCampaign,sendTest} from "@/lib/immersive/newsletter";

const appearancePaths=["appearance","animations","homepage-sections","desktop","feature-flags","booking"];
const title=(form:FormData,key:string)=>String(form.get(key)??"");
function notice(path:string,message:string):never{
  redirect("/admin/"+path+"?message="+encodeURIComponent(message));
}
function refresh(){
  revalidateTag("experience-settings",{expire:0});
  revalidatePath("/[locale]","layout");
  revalidatePath("/","layout");
  revalidatePath("/sitemap.xml");
}

export async function saveAppearance(path:string,form:FormData){
  const {client}=await requireAdmin();
  if(!appearancePaths.includes(path))redirect("/admin");
  const split=(key:string)=>title(form,key).split(",").map(part=>part.trim()).filter(Boolean);
  const valid=publicOptionsSchema.safeParse({motion:title(form,"motion"),
    wallpaper:title(form,"wallpaper"),particles:form.has("particles"),hidden:split("hidden"),order:split("order")});
  if(!valid.success||!motionLevels.includes(valid.data.motion)||valid.data.order.some(value=>!homepageOrder.includes(value))){
    notice(path,"Choose valid motion, wallpaper and section values.");
  }
  const {error}=await client.from("experience_settings").upsert({key:"appearance",configuration:valid.data,updated_at:new Date().toISOString()});
  if(error)notice(path,"Appearance could not be saved.");
  refresh();notice(path,"Appearance updated.");
}
export async function saveFlags(path:string,form:FormData){
  const {client,member}=await requireAdmin();
  if(!appearancePaths.includes(path))redirect("/admin");
  const features=Object.keys(flagDefaults).filter(feature=>feature!=="client_portal"||member.role==="owner");
  const enabled=features.some(feature=>form.has(feature));
  if(enabled&&!form.has("confirm_verified_content"))notice(path,"Confirm the public content and setup before enabling features.");
  const rows=features.map(feature_key=>({feature_key,enabled:form.has(feature_key),updated_at:new Date().toISOString()}));
  const {error}=await client.from("feature_flags").upsert(rows);
  if(error)notice(path,"Feature flags could not be saved.");
  refresh();notice(path,"Feature flags updated.");
}

export async function saveEstimates(form:FormData){
  const {client}=await requireAdmin();
  let rules:unknown;
  try{rules=JSON.parse(title(form,"rules"));}catch{notice("collaborations","Use a JSON array of estimation rules.");}
  const valid=estimationSchema.safeParse(rules);
  if(!valid.success)notice("collaborations","Check the category, scope, complexity, phases and timing for each rule.");
  const {error}=await client.from("experience_settings").upsert({key:"estimator",configuration:{rules:valid.data},updated_at:new Date().toISOString()});
  if(error)notice("collaborations","Estimation rules could not be saved.");
  refresh();notice("collaborations","Estimation rules updated.");
}

export async function moderateGuestbook(form:FormData){
  const {client}=await requireAdmin();
  const valid=z.object({id:z.uuid(),operation:z.enum(["approve","reject","delete"])}).safeParse(Object.fromEntries(form));
  if(!valid.success)notice("guestbook","Choose a valid moderation action.");
  const {id,operation}=valid.data;
  if(operation==="delete"&&!form.has("confirm"))notice("guestbook","Confirm permanent deletion before removing the message.");
  const result=operation==="delete"?await client.from("guestbook_entries").delete().eq("id",id):
    await client.from("guestbook_entries").update({moderation_status:operation==="approve"?"approved":"rejected",
      approved_at:operation==="approve"?new Date().toISOString():null}).eq("id",id);
  if(result.error)notice("guestbook","Moderation change could not be saved.");
  revalidatePath("/[locale]","layout");notice("guestbook","Moderation change saved.");
}
export async function saveRetention(form:FormData){
  const {client}=await requireAdmin();
  const days=z.coerce.number().int().min(7).max(3650).safeParse(form.get("days"));
  if(!days.success)notice("guestbook","Use a retention period of 7–3650 days.");
  const {error}=await client.from("experience_settings").upsert({key:"moderation",configuration:{guestbookDays:days.data},updated_at:new Date().toISOString()});
  notice("guestbook",error?"Retention could not be saved.":"Retention updated for the next scheduled maintenance run.");
}

export async function prepareCampaign(form:FormData){
  const {client}=await requireAdmin();
  const campaign=campaignSchema.safeParse(Object.fromEntries(form));
  if(!campaign.success)notice("newsletter","Enter a subject, message and valid topic.");
  if(form.get("operation")==="test"){
    const sent=await sendTest(campaign.data.subject,campaign.data.body);
    notice("newsletter",sent?"Test email accepted by the provider.":"Test delivery unavailable. Check the sender and test recipient configuration.");
  }
  const {error}=await client.from("newsletter_campaigns").insert(campaign.data);
  notice("newsletter",error?"The draft could not be saved.":"Newsletter draft saved.");
}
export async function releaseCampaign(form:FormData){
  await requireAdmin();
  const id=z.uuid().safeParse(form.get("id"));
  if(!id.success||form.get("confirmation")!=="SEND")notice("newsletter","Type SEND to explicitly authorize this delivery batch.");
  const result=await sendCampaign(id.data);
  notice("newsletter",result?`${result.sent} accepted by the provider out of ${result.attempted} claimed recipients.`:"Campaign is unavailable or already sent.");
}
