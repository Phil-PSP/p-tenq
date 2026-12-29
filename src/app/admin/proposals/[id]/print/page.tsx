import Link from "next/link";
import Image from "next/image";
import {notFound} from "next/navigation";
import {z} from "zod";
import {requireAdmin} from "@/lib/admin/auth";
import {moneyLabel,proposalReference} from "@/lib/business/proposals";
import {QuotationPrintButton} from "@/components/admin/quotation-print-button";
import {businessEmail,whatsappHref} from "@/lib/config";
import "./quotation-print.css";

export const dynamic="force-dynamic";

export default async function QuotationPrint({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  const {member,client}=await requireAdmin();
  if(member.role!=="owner"||!z.uuid().safeParse(id).success) notFound();
  const {data:proposal}=await client.from("business_proposals").select("*").eq("id",id).maybeSingle();
  if(!proposal) notFound();
  const {data:contact}=await client.from("contact_messages").select("full_name,organization,reference").eq("id",proposal.contact_id).maybeSingle();
  if(!contact) notFound();
  const ref=proposalReference(proposal.reference);
  return <>
    <div className="actions quotation-print-controls"><Link className="button button-secondary" href={"/admin/leads/"+proposal.contact_id}>Back to lead</Link><QuotationPrintButton/></div>
    <article className="quotation-document">
      <header className="quotation-letterhead"><Image src="/images/brand/p-tenq-mark.webp" alt="P-TENQ" width={170} height={48} style={{objectFit:"contain"}}/><div><strong>{ref}</strong><p>{proposal.status} · valid until {proposal.valid_until}</p></div></header>
      <div className="quotation-document-title"><p>Project quotation</p><h1>{proposal.title}</h1></div>
      <section><h2>Prepared for</h2><p>{contact.full_name}{contact.organization?" · "+contact.organization:""}</p><p>Enquiry reference: {contact.reference}</p></section>
      {proposal.status==="Sent"&&proposal.valid_until<new Date().toISOString().slice(0,10)&&<p className="quotation-draft">EXPIRED — request an updated quotation.</p>}
      {proposal.status==="Draft"&&<p className="quotation-draft">DRAFT — for review only; not yet recorded as delivered.</p>}
      {(proposal.status==="Declined"||proposal.status==="Withdrawn")&&<p className="quotation-draft">NOT CURRENT — {proposal.status.toLowerCase()} quotation.</p>}
      <section><h2>Scope and deliverables</h2><p className="quotation-prewrap">{proposal.scope}</p></section>
      <div className="quotation-table-wrap"><table><caption>Quoted deliverables ({proposal.currency})</caption><thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Unit price</th><th scope="col">Amount</th></tr></thead><tbody>{proposal.lines.map((line,i)=><tr key={i}><td>{line.description}</td><td>{line.quantity}</td><td>{moneyLabel(line.unit_minor,proposal.currency)}</td><td>{moneyLabel(line.unit_minor*line.quantity,proposal.currency)}</td></tr>)}</tbody><tfoot><tr><th scope="row" colSpan={3}>Total quotation</th><td>{moneyLabel(proposal.total_minor,proposal.currency)}</td></tr></tfoot></table></div>
      {proposal.terms&&<section><h2>Commercial notes</h2><p className="quotation-prewrap">{proposal.terms}</p></section>}
      <footer><p>This document is a quotation, not an invoice or payment receipt. Scope, dates and commercial terms are subject to the recorded agreement.</p>
      <p>{businessEmail&&<a href={"mailto:"+businessEmail}>{businessEmail}</a>} {whatsappHref&&<a href={whatsappHref}>Contact via WhatsApp</a>}</p><strong>P-TENQ · Technology built with purpose</strong></footer>
    </article>
  </>;
}
