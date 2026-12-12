import "server-only";

import {createHash,createHmac,randomBytes} from "node:crypto";
import {Resend} from "resend";
import {z} from "zod";
import {contactEnabled,serviceKey,siteUrl} from "@/lib/config";
import {serviceClient} from "@/lib/supabase/server";
import {apiError,jsonBody,sameOrigin,secretEqual,takeLimit} from "@/lib/http";
import {experienceSettings} from "./settings";

export const newsletterTopics=["everything","engineering","projects"] as const;
export const newsletterReady=Boolean(contactEnabled&&process.env.RESEND_API_KEY&&process.env.NEWSLETTER_FROM_EMAIL);
const hash=(token:string)=>createHash("sha256").update(token).digest("hex");
const tokenSchema=z.string().regex(/^[A-Za-z0-9_-]{30,120}(?:\.[A-Fa-f0-9]{64})?$/);
const subscription=z.object({email:z.email().max(254),preference:z.enum(newsletterTopics),consent:z.literal(true),website:z.literal("")});
const preferences=z.object({token:tokenSchema,preference:z.enum(newsletterTopics),action:z.enum(["save","unsubscribe"])});
const campaignSchema=z.object({subject:z.string().trim().min(3).max(140),body:z.string().trim().min(10).max(12000),topic:z.enum(newsletterTopics)});
export {campaignSchema};

function subscriberToken(id:string){
  return id+"."+createHmac("sha256",process.env.NEWSLETTER_SIGNING_SECRET??serviceKey!).update("newsletter/manage/"+id).digest("hex");
}
function subscriberId(token:string){
  const [id]=token.split(".");
  return z.uuid().safeParse(id).success&&secretEqual(token,subscriberToken(id))?id:null;
}
function result(message:string){return Response.json({message},{headers:{"Cache-Control":"no-store"}});}
function sender(){return new Resend(process.env.RESEND_API_KEY!);}
const from=()=>process.env.NEWSLETTER_FROM_EMAIL!;

export async function newsletterApi(request:Request,action:string){
  if(!sameOrigin(request))return apiError("Invalid origin.",403);
  const client=serviceClient();
  if(!client||!contactEnabled) return apiError("Newsletter service is currently unavailable.",503);
  if(!(await takeLimit(request,"newsletter-"+action,5)))return apiError("Please wait before trying again.",429);
  if(action==="manage"){
    const data=await jsonBody(request,preferences);
    const id=data&&subscriberId(data.token);
    if(!data||!id)return apiError("Invalid subscriber link.",400);
    const operation=data.action==="unsubscribe"?{status:"unsubscribed" as const,unsubscribed_at:new Date().toISOString()}:{preference:data.preference};
    const {error}=await client.from("newsletter_subscribers").update(operation).eq("id",id).eq("status","subscribed");
    if(error)return apiError("Preferences could not be updated.",503);
    return result(data.action==="unsubscribe"?"You’re unsubscribed.":"Preferences saved.");
  }
  if(!(await experienceSettings()).flags.newsletter)return apiError("Newsletter subscriptions are closed.",503);
  if(action==="confirm"){
    const data=await jsonBody(request,z.object({token:tokenSchema}));
    if(!data)return apiError("Invalid confirmation link.",400);
    const now=new Date().toISOString();
    const {data:activated,error}=await client.from("newsletter_subscribers")
      .update({status:"subscribed",confirmed_at:now,challenge_hash:null,challenge_expires_at:null})
      .eq("challenge_hash",hash(data.token)).eq("status","pending").gt("challenge_expires_at",now).select("id,email").maybeSingle();
    if(error||!activated)return apiError("This confirmation link is unavailable or expired.",400);
    if(newsletterReady){
      const manage=siteUrl+"/newsletter?manage="+subscriberToken(activated.id);
      try{await sender().emails.send({from:from(),to:activated.email,subject:"Your P-Tenq Engineering Notes subscription",
        text:"Your subscription is confirmed. Manage preferences or unsubscribe: "+manage},{idempotencyKey:"welcome/"+activated.id+"/"+now});}catch{}
    }
    return result("Subscription confirmed.");
  }
  if(action!=="subscribe")return apiError("Unknown newsletter action.",404);
  if(!newsletterReady)return apiError("Newsletter email delivery is currently unavailable.",503);
  const data=await jsonBody(request,subscription);
  if(!data)return apiError("Enter a valid email and explicitly agree to subscribe.",400);
  const token=randomBytes(32).toString("base64url"),challenge=hash(token);
  const address=data.email.toLowerCase();
  const {data:id,error}=await client.rpc("request_newsletter",{address,topic:data.preference,challenge});
  if(error)return apiError("Subscription could not be saved.",503);
  if(id){
    try{
      const link=siteUrl+"/newsletter?confirm="+token;
      const sent=await sender().emails.send({from:from(),to:address,subject:"Confirm P-Tenq Engineering Notes",
        text:"Confirm your subscription within 24 hours: "+link},{idempotencyKey:"confirm/"+challenge});
      if(sent.error)throw new Error("Delivery failed");
    }catch{
      await client.from("newsletter_subscribers").update({challenge_hash:null,challenge_expires_at:null}).eq("id",id).eq("challenge_hash",challenge);
      return apiError("Confirmation email could not be sent. Please try again.",503);
    }
  }
  return result("If this address is eligible, check your inbox for a confirmation link.");
}

export async function sendTest(subject:string,body:string){
  if(!newsletterReady||!process.env.NEWSLETTER_TEST_EMAIL)return false;
  try{
    const {error}=await sender().emails.send({from:from(),to:process.env.NEWSLETTER_TEST_EMAIL,
      subject:"[P-Tenq test] "+subject,text:body});
    return !error;
  }catch{return false;}
}

export async function sendCampaign(id:string){
  const client=serviceClient();
  if(!client||!newsletterReady||!(await experienceSettings()).flags.newsletter)return null;
  const {data:campaign}=await client.from("newsletter_campaigns").select("*").eq("id",id).maybeSingle();
  if(!campaign||campaign.status==="sent")return null;
  const {error:start}=await client.rpc("start_newsletter",{campaign:id});
  if(start)return null;
  const {data:batch,error:claim}=await client.rpc("claim_newsletter",{campaign:id});
  if(claim)return null;
  let sent=0;
  for(const recipient of batch){
    let status="failed";
    const {data:stillSubscribed}=await client.from("newsletter_subscribers").select("id").eq("id",recipient.subscriber_id).eq("status","subscribed").maybeSingle();
    if(!stillSubscribed)status="skipped";
    else try{
      const manage=siteUrl+"/newsletter?manage="+subscriberToken(recipient.subscriber_id);
      const response=await sender().emails.send({from:from(),to:recipient.email,subject:campaign.subject,
        text:campaign.body+"\n\nManage email preferences or unsubscribe: "+manage,
        headers:{"List-Unsubscribe":"<"+manage+">"}},{idempotencyKey:"campaign/"+id+"/"+recipient.subscriber_id});
      if(!response.error){status="sent";sent++;}
    }catch{}
    await client.from("newsletter_deliveries").update({status,delivered_at:status==="sent"?new Date().toISOString():null})
      .eq("campaign_id",id).eq("subscriber_id",recipient.subscriber_id);
  }
  await client.rpc("finish_newsletter",{campaign:id});
  return {sent,attempted:batch.length};
}
