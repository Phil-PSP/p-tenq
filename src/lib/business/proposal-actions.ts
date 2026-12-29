"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { moneyToMinor,proposalLinesSchema,quotationCurrencies } from "./proposals";

const uuid=z.uuid();
const version=z.coerce.number().int().positive();
const notify=(path:string,message:string):never=>redirect(path+"?message="+encodeURIComponent(message));
export async function saveQuotation(form:FormData){
  const {client,member}=await requireAdmin();
  if(member.role!=="owner") redirect("/admin");
  const parsed=z.object({lead:uuid,id:z.union([uuid,z.literal("")]),version:z.union([z.literal(""),version]),title:z.string().trim().min(2).max(140),
    scope:z.string().trim().min(10).max(5000),terms:z.string().trim().max(2000),currency:z.enum(quotationCurrencies),expiry:z.iso.date()}).safeParse(Object.fromEntries(form));
  if(!parsed.success) notify("/admin/proposals","Check the quotation fields.");
  const p=parsed.data!;
  const path="/admin/leads/"+p.lead;
  const lines=[];
  for(let i=0;i<8;i++){
    const description=String(form.get("description_"+i)??"").trim();
    const rate=String(form.get("rate_"+i)??"").trim();
    const quantity=String(form.get("quantity_"+i)??"").trim();
    if(!description&&!rate&&!quantity) continue;
    const unit_minor=moneyToMinor(rate);
    if(unit_minor===null||!/^\d{1,4}$/.test(quantity)) notify(path,"Check the quantities and unit prices.");
    lines.push({description,quantity:Number(quantity),unit_minor});
  }
  const valid=proposalLinesSchema.safeParse(lines);
  if(!valid.success) notify(path,"Enter at least one complete line item and a positive supported total.");
  const {error}=await client.rpc("save_proposal",{lead_id:p.lead,target:p.id||null,expected:typeof p.version==="number"?p.version:null,proposal_title:p.title,
    proposal_scope:p.scope,proposal_terms:p.terms,proposal_currency:p.currency,proposal_lines:valid.data!,expiry:p.expiry});
  notify(path,error?"Quotation not saved. Check expiry, lead status, and whether another current quotation exists.":"Draft quotation saved. No email was sent.");
}

export async function recordQuotationDecision(form:FormData){
  const {client,member}=await requireAdmin();
  if(member.role!=="owner") redirect("/admin");
  const p=z.object({id:uuid,lead:uuid,version,next:z.enum(["Sent","Accepted","Declined","Withdrawn"]),evidence:z.string().trim().min(8).max(1000)}).safeParse(Object.fromEntries(form));
  if(!p.success) notify("/admin/proposals","Select a state and record evidence.");
  const {id,lead,version:expected,next,evidence}=p.data!;
  const path="/admin/leads/"+lead;
  const {data,error}=await client.rpc("transition_proposal",{target:id,expected,next_state:next,evidence});
  notify(path,error||!data?"Decision not recorded. Review the current status, validity date and version.":"Quotation status recorded. No message was sent.");
}

export async function onboardQuotation(form:FormData){
  const {client,member}=await requireAdmin();
  if(member.role!=="owner") redirect("/admin");
  const p=z.object({id:uuid,lead:uuid,version,organization:z.union([uuid,z.literal("")]),organization_name:z.string().trim().max(140),project_name:z.string().trim().min(2).max(140)})
    .refine(value=>value.organization?value.organization_name==="":value.organization_name.length>=2).safeParse(Object.fromEntries(form));
  if(!p.success) notify("/admin/proposals","Select an existing organization or enter a new organization name, and name the project.");
  const {id,lead,version:expected,organization,organization_name,project_name}=p.data!;
  const {error,data}=await client.rpc("convert_proposal",{target:id,expected,organization:organization||null,organization_name,project_name});
  if(error||!data) notify("/admin/leads/"+lead,"Project not created. Review the accepted quotation, lead and organization.");
  redirect("/admin/clients?project="+encodeURIComponent(data! )+"&message="+encodeURIComponent("Project created from quotation. No client invitation, invoice or payment was sent."));
}
