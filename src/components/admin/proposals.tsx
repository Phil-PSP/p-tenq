import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { availableTransitions,moneyLabel,proposalReference,proposalStates } from "@/lib/business/proposals";
import { onboardQuotation,recordQuotationDecision } from "@/lib/business/proposal-actions";
import type { BusinessProposal,ContactRow } from "@/lib/supabase/types";
import { QuotationEditor } from "./quotation-editor";
import "./lifecycle.css";

export async function LeadQuotations({contact,status}:{contact:ContactRow;status:string}){
  const {client,member}=await requireAdmin();
  if(member.role!=="owner") return null;
  const {data,error}=await client.from("business_proposals").select("*").eq("contact_id",contact.id).order("created_at",{ascending:false}).limit(30);
  if(error) return <section className="section-block"><h2>Quotations</h2><p className="notice">Quotation workflow requires the customer-lifecycle database migration.</p></section>;
  const active=data?.find(p=>["Draft","Sent","Accepted"].includes(p.status));
  const editable=!["Won","Lost","Archived"].includes(status)&&(!active||active.status==="Draft");
  const validity=new Date();
  validity.setUTCDate(validity.getUTCDate()+30);
  const expiry=validity.toISOString().slice(0,10);
  return <section aria-labelledby="lead-quotations" className="lifecycle section-block">
    <div className="lifecycle-heading"><div><h2 id="lead-quotations">Quotations & onboarding</h2><p>Prepare, deliver, record the customer decision and create a delivery project.</p></div><Link className="text-link" href="/admin/proposals">All quotations</Link></div>
    <ol className="lifecycle-steps" aria-label="Quotation progress">{["Draft","Sent","Accepted","Project created"].map((step,i)=><li key={step} data-complete={Boolean(active&&(i===0||i===1&&active.status!=="Draft"||i===2&&active.status==="Accepted"||i===3&&active.project_id))}>{i+1}. {step}</li>)}</ol>
    {editable&&<details className="admin-card" open={active?.status==="Draft"||undefined}><summary>{active?"Edit draft quotation":"Prepare a new quotation"}</summary><QuotationEditor key={active?.id+":"+active?.version} lead={contact.id} draft={active} title={contact.subject.slice(0,140)} scope={contact.message.slice(0,5000)} expiry={expiry}/></details>}
    {active&&<ProposalControls proposal={active} status={status} organization={contact.organization}/>}
    {data?.length?<div className="section-block"><h3>Quotation history</h3><ul className="quotation-list">{data.map(p=><li key={p.id}><div><strong>{proposalReference(p.reference)} · {p.title}</strong><p>{p.status} · valid until {p.valid_until}</p></div><strong>{moneyLabel(p.total_minor,p.currency)}</strong><Link className="text-link" href={"/admin/proposals/"+p.id+"/print"}>View printable quotation</Link></li>)}</ul></div>:<p>No quotations recorded for this lead.</p>}
  </section>;
}

async function ProposalControls({proposal:p,status,organization}:{proposal:BusinessProposal;status:string;organization:string}){
  const {client}=await requireAdmin();
  const transitions=availableTransitions(p.status).filter(next=>next!=="Sent"&&next!=="Accepted"||!["Won","Lost","Archived"].includes(status)&&p.valid_until>=new Date().toISOString().slice(0,10));
  const organizations=p.status==="Accepted"&&!p.project_id&&status==="Won"?await client.from("organizations").select("id,name").order("name").limit(200):null;
  return <div className="admin-card section-block"><h3>{proposalReference(p.reference)} · {p.status}</h3><p>{p.title} — {moneyLabel(p.total_minor,p.currency)}</p><Link className="button button-secondary" href={"/admin/proposals/"+p.id+"/print"}>Open quotation / print PDF</Link>
    {transitions.length>0&&<form action={recordQuotationDecision} className="admin-form section-block"><input type="hidden" name="id" value={p.id}/><input type="hidden" name="lead" value={p.contact_id}/><input type="hidden" name="version" value={p.version}/>
      <label>Record status<select name="next" required><option value="">Choose status</option>{transitions.map(state=><option key={state}>{state}</option>)}</select></label>
      <label>Delivery, decision or withdrawal evidence<textarea name="evidence" minLength={8} maxLength={1000} required rows={3} placeholder="Record the actual email, conversation or reason and its date; do not include passwords."/></label>
      <p>Record only a real external delivery or client decision. Acceptance marks the lead Won; no communication is sent automatically.</p><button className="button button-primary" type="submit">Record quotation status</button>
    </form>}
    {p.project_id?<p><Link href={"/admin/clients?project="+p.project_id} className="button button-primary">Open delivery project</Link></p>:organizations&&!organizations.error&&<form action={onboardQuotation} className="admin-form section-block">
      <input type="hidden" name="id" value={p.id}/><input type="hidden" name="lead" value={p.contact_id}/><input type="hidden" name="version" value={p.version}/>
      <h3>Create client project</h3>
      <label>Existing organization (optional)<select name="organization"><option value="">Create a new organization</option>{organizations.data?.map(org=><option key={org.id} value={org.id}>{org.name}</option>)}</select></label>
      <label>New organization name (leave blank if using an existing one)<input name="organization_name" maxLength={140} placeholder={organization||"Client organization"}/></label>
      <label>Project name<input name="project_name" minLength={2} maxLength={140} required defaultValue={p.title}/></label>
      <p>This creates a private Discovery project with the quoted scope. Invitations and invoice creation remain separate owner actions.</p>
      <button className="button button-primary" type="submit">Create delivery project</button>
    </form>}
  </div>;
}

export async function CommercialDesk({status}:{status?:string}){
  const {client,member}=await requireAdmin();
  if(member.role!=="owner") return <p className="empty">Commercial records require the owner role.</p>;
  let query=client.from("business_proposals").select("*").order("updated_at",{ascending:false}).limit(100);
  const selected=proposalStates.find(state=>state===status);
  if(selected) query=query.eq("status",selected);
  const [proposals,invoices]=await Promise.all([query,client.rpc("invoice_summary",{})]);
  return <div className="lifecycle"><p>Private quotations and actual recorded invoice balances. No payment provider is enabled here.</p>
    <section className="section-block"><h2>Recorded invoices by currency</h2><p>Manual invoice records, not bank balances or verified processor settlement. Void records are excluded from pending and paid balances.</p>
      {invoices.error?<p className="notice">Invoice summaries require the customer-lifecycle migration.</p>:invoices.data?.length?<ul className="quotation-list">{invoices.data.map(row=><li key={row.currency+":"+row.status}><strong>{row.currency} {row.status}</strong><span>{row.record_count} invoices</span><strong>{row.currency} {row.total}</strong></li>)}</ul>:<p>No invoices recorded.</p>}
      <Link className="text-link" href="/admin/clients">Manage project invoices</Link>
    </section>
    <section className="section-block"><div className="lifecycle-heading"><h2>Quotations</h2><Link className="button button-primary" href="/admin/leads">Prepare from a lead</Link></div>
      <form className="toolbar" method="get"><label>Status<select name="status" defaultValue={status??""}><option value="">All statuses</option>{proposalStates.map(s=><option key={s}>{s}</option>)}</select></label><button className="button button-secondary self-end" type="submit">Filter quotations</button></form>
      {proposals.error?<p className="notice">Apply the reviewed customer-lifecycle migration before using quotations.</p>:proposals.data?.length?<ul className="quotation-list">{proposals.data.map(p=><li key={p.id}><div><strong>{proposalReference(p.reference)} · {p.title}</strong><p>{p.status} · {p.valid_until}</p></div><strong>{moneyLabel(p.total_minor,p.currency)}</strong><Link className="text-link" href={"/admin/leads/"+p.contact_id}>Open lead</Link><Link className="text-link" href={"/admin/proposals/"+p.id+"/print"}>Quotation</Link></li>)}</ul>:<p>No matching quotations.</p>}
      <p>Showing up to 100 most recently updated quotations.</p>
    </section>
  </div>;
}
