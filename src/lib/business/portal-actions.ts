"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Resend } from "resend";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { clientPortalEnabled, siteUrl } from "@/lib/config";
import { takeLimit } from "@/lib/http";
import { serviceClient } from "@/lib/supabase/server";
import { validSupportingPdf } from "./api";
import { maxSupportingBytes } from "./intake";
import { clientBucket, itemKinds, itemStates, portalSession, projectStages } from "./portal";

const name=z.string().trim().min(2).max(140);
const body=z.string().trim().max(5000);
const shortBody=body.min(2);
const passwordSchema=z.string().min(12).max(120);
const message=(path:string,value:string)=>redirect(path+(path.includes("?")?"&":"?")+"message="+encodeURIComponent(value));

export async function managePortal(form:FormData) {
  const session=await requireAdmin();
  if(session.member.role!=="owner") message("/admin/clients","Owner access is required.");
  const {client}=session;
  const target=z.uuid().safeParse(form.get("project")).data;
  const ownerMessage=(value:string)=>message("/admin/clients"+(target?"?project="+target:""),value);
  const operation=form.get("operation");
  const input=Object.fromEntries(form);
  let failure:string|undefined;
  switch(operation){
    case "organization":{
      const allowed=name.safeParse(form.get("name"));
      if(!allowed.success) ownerMessage("Enter a valid organization name.");
      if(allowed.success&&((await client.from("organizations").insert({name:allowed.data})).error)) failure="The organization could not be created.";
      break;
    }
    case "project":{
      const result=z.object({organization:z.uuid(),name,summary:body,stage:z.enum(projectStages),
        progress:z.coerce.number().int().min(0).max(100)}).safeParse(input);
      if(!result.success) ownerMessage("Check the project details.");
      if(!result.success) return;
      const {organization,...fields}=result.data;
      const response=target?await client.from("client_projects").update(fields).eq("id",target).select("id").single():
        await client.from("client_projects").insert({organization_id:organization,...fields}).select("id").single();
      if(response.error) failure="The project could not be saved.";
      break;
    }
    case "item":{
      const result=z.object({project:z.uuid(),kind:z.enum(itemKinds),title:z.string().trim().min(2).max(180),body,
        status:z.string().max(30),due_date:z.union([z.iso.date(),z.literal("")]),amount:z.string().max(16),currency:z.string().max(3)}).safeParse(input);
      if(!result.success) ownerMessage("Check the project record.");
      if(!result.success) return;
      const {project,kind,title,body:description,due_date,amount,currency}=result.data;
      const statuses:readonly string[]=itemStates[kind];
      const status=result.data.status||statuses[0];
      const invoice=kind==="invoice";
      if(!statuses.includes(status)||invoice&&(!/^\d{1,12}(\.\d{1,2})?$/.test(amount)||!/^[A-Z]{3}$/.test(currency))) ownerMessage("Check status, amount and currency.");
      const {error}=await client.from("project_items").insert({project_id:project,kind,title,body:description,status,
        due_date:due_date||null,amount:invoice?Number(amount):null,currency:invoice?currency:null,author_id:session.user.id});
      if(error) failure="The project record could not be saved.";
      break;
    }
    case "status":{
      const item=z.uuid().safeParse(form.get("item")).data;
      const status=z.string().max(30).safeParse(form.get("status")).data;
      if(!item||status===undefined) ownerMessage("Choose a valid status.");
      if(!item||status===undefined) return;
      const {error}=await client.from("project_items").update({status}).eq("id",item).select("id").single();
      if(error) failure="The status could not be updated.";
      break;
    }
    case "document":{
      const file=form.get("document");
      const service=serviceClient();
      if(!target||!service||!(file instanceof File)||file.size>maxSupportingBytes) ownerMessage("Select a PDF within the upload limit.");
      if(!target||!service||!(file instanceof File)) return;
      const contents=Buffer.from(await file.arrayBuffer());
      const filename=file.name.replace(/[\r\n\\/]/g,"_").slice(0,160);
      if(!validSupportingPdf(contents)||!filename.toLowerCase().endsWith(".pdf")) ownerMessage("Invalid PDF.");
      const {data:project}=await client.from("client_projects").select("id").eq("id",target).maybeSingle();
      if(!project) ownerMessage("Project unavailable.");
      const path=target+"/"+randomUUID()+".pdf";
      const bucket=service.storage.from(clientBucket);
      const {error}=await bucket.upload(path,contents,{contentType:"application/pdf",cacheControl:"0"});
      if(error) ownerMessage("The document could not be uploaded.");
      const metadata=await client.from("project_documents").insert({project_id:target,name:filename,storage_path:path});
      if(metadata.error){
        const cleanup=await bucket.remove([path]);
        failure=cleanup.error?"Document metadata was rejected. The owner must remove the orphaned private upload.":"Document metadata was rejected.";
      }
      break;
    }
    case "invite":{
      const address=z.email().max(254).safeParse(form.get("email")).data?.toLowerCase();
      const {RESEND_API_KEY,CONTACT_FROM_EMAIL}=process.env;
      const service=serviceClient();
      if(!clientPortalEnabled||!RESEND_API_KEY||!CONTACT_FROM_EMAIL||!service) ownerMessage("Configure the portal and invitation mail before sending.");
      if(!address||!target||!service||!RESEND_API_KEY||!CONTACT_FROM_EMAIL) ownerMessage("Select a project and enter a valid email.");
      if(!address||!target||!service||!RESEND_API_KEY||!CONTACT_FROM_EMAIL) return;
      const [project,flag]=await Promise.all([
        client.from("client_projects").select("id").eq("id",target).maybeSingle(),
        client.from("feature_flags").select("enabled").eq("feature_key","client_portal").maybeSingle(),
      ]);
      if(!project.data||!flag.data?.enabled) ownerMessage("The project or portal is unavailable.");
      const invited=await service.auth.admin.generateLink({type:"invite",email:address});
      const result=invited.error?.code==="email_exists"||invited.error?.code==="user_already_exists"?
        await service.auth.admin.generateLink({type:"magiclink",email:address}):invited;
      if(result.error||!result.data.user||!result.data.properties) ownerMessage("The authentication provider could not prepare the invitation.");
      if(result.error||!result.data.user||!result.data.properties) return;
      const {data:assigned,error}=await client.rpc("set_client_assignment",{target_project:target,customer:result.data.user.id,address,enabled:true});
      if(error||!assigned) ownerMessage("Project access could not be assigned.");
      const {hashed_token,verification_type}=result.data.properties;
      const url=siteUrl+"/client/accept?"+new URLSearchParams({token:hashed_token,type:verification_type}).toString();
      let delivered=false;
      try{
        const delivery=await new Resend(RESEND_API_KEY).emails.send({from:CONTACT_FROM_EMAIL,to:address,subject:"P-Tenq client portal invitation",
          text:"You have been invited to access a project with P-Tenq. Open this one-time link to sign in:\n\n"+url});
        delivered=!delivery.error;
      }catch{}
      ownerMessage(delivered?"Invitation sent.":"Access was saved. Email delivery failed. Reissue the invitation to retry.");
      break;
    }
    case "revoke":{
      const customer=z.uuid().safeParse(form.get("customer")).data;
      if(!target||!customer) ownerMessage("Choose an assigned client.");
      if(!target||!customer) return;
      const {error,data}=await client.rpc("set_client_assignment",{target_project:target,customer,address:"",enabled:false});
      if(error||!data) failure="Access could not be revoked.";
      break;
    }
    case "reply":{
      const ticket=z.uuid().safeParse(form.get("ticket")).data;
      const content=shortBody.safeParse(form.get("body")).data;
      if(!ticket||!content) ownerMessage("Enter a ticket reply.");
      if(!ticket||!content) return;
      const {error}=await client.rpc("reply_to_client_ticket",{target:ticket,message:content});
      if(error) failure="The reply could not be saved.";
      break;
    }
    default: ownerMessage("Unknown operation.");
  }
  ownerMessage(failure??"Saved.");
}

async function limited(group:string){
  return takeLimit(new Request(siteUrl,{headers:await headers()}),group,12);
}

export async function clientSignIn(form:FormData){
  const session=await portalSession();
  if(!session) redirect("/client");
  const parsed=z.object({email:z.email().max(254),password:z.string().min(1).max(120)}).safeParse(Object.fromEntries(form));
  if(!parsed.success||!await limited("client-sign-in")) message("/client/login","Check your sign-in details or try again in a moment.");
  if(!parsed.success) return;
  const {error}=await session.client.auth.signInWithPassword(parsed.data);
  if(error) message("/client/login","Could not sign in.");
  redirect("/client");
}

export async function acceptClientInvite(form:FormData){
  const session=await portalSession();
  if(!session) redirect("/client");
  const parsed=z.object({token:z.string().regex(/^[0-9a-zA-Z_-]{24,160}$/),type:z.enum(["invite","magiclink"])}).safeParse(Object.fromEntries(form));
  if(!parsed.success||!await limited("client-invite")) message("/client/login","The invitation is unavailable or expired.");
  if(!parsed.success) return;
  const {error}=await session.client.auth.verifyOtp({token_hash:parsed.data.token,type:parsed.data.type});
  if(error) message("/client/login","The invitation is unavailable or expired.");
  redirect("/client/account");
}

export async function clientPassword(form:FormData){
  const session=await portalSession();
  if(!session?.user) redirect("/client/login");
  const {data}=await session.client.from("project_members").select("project_id").eq("user_id",session.user.id).limit(1);
  const password=passwordSchema.safeParse(form.get("password")).data;
  if(!data?.length||!password||!await limited("client-account")) message("/client/account","Check your access and use a password of 12 to 120 characters.");
  if(!password) return;
  const {error}=await session.client.auth.updateUser({password});
  message("/client/account",error?"Password could not be saved.":"Password saved.");
}

export async function clientSignOut(){
  const session=await portalSession();
  await session?.client.auth.signOut({scope:"local"});
  redirect("/client/login");
}

export async function sendClientMessage(form:FormData){
  const session=await portalSession();
  if(!session?.user) redirect("/client/login");
  const target=z.uuid().safeParse(form.get("project")).data;
  const details=shortBody.safeParse(form.get("body")).data;
  const kind=z.enum(["support","feedback","reply"]).safeParse(form.get("kind")).data;
  if(!target||!details||!kind||!await limited("client-message")) message("/client","Check your message and try again.");
  if(!target||!details||!kind) return;
  const link="/client/projects/"+target;
  if(kind==="reply"){
    const ticket=z.uuid().safeParse(form.get("ticket")).data;
    if(!ticket) message(link,"Ticket unavailable.");
    if(!ticket) return;
    const result=await session.client.rpc("reply_to_client_ticket",{target:ticket,message:details});
    message(link,result.error?"The reply could not be sent.":"Reply sent.");
  }
  const title=z.string().trim().min(2).max(180).safeParse(form.get("title")).data;
  if(!title) message(link,"Enter a title and message.");
  if(!title||kind==="reply") return;
  const {error}=await session.client.rpc("submit_client_note",{target_project:target,note_kind:kind,note_title:title,note_body:details});
  message(link,error?"The message could not be sent.":"Message sent.");
}
