import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { consultationStates, leadStates } from "@/lib/business/intake";
import { LeadQuotations } from "./proposals";
import { updateLead } from "@/lib/business/admin-actions";

const appointmentDate=new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"});

export async function BusinessAdmin({module,id,query}:{module:"leads"|"quote-requests"|"consultation-requests";id?:string;query:Record<string,string|undefined>}){
  const {client}=await requireAdmin();
  if(id){
    if(!z.uuid().safeParse(id).success) notFound();
    const [contact,lead,business,activity]=await Promise.all([
      client.from("contact_messages").select("*").eq("id",id).maybeSingle(),
      client.from("leads").select("*").eq("contact_id",id).maybeSingle(),
      client.from("business_requests").select("*").eq("contact_id",id).maybeSingle(),
      client.from("lead_activity").select("*").eq("contact_id",id).order("created_at",{ascending:false}).limit(50),
    ]);
    if(!contact.data||!lead.data) notFound();
    const item=contact.data;
    const details=business.data?.details;
    return <>
      <Link href="/admin/leads" className="text-link">All leads</Link>
      <article className="admin-card section-block"><h2>{item.subject}</h2>
        <p>{item.reference} · {business.data?.kind??item.enquiry_type} · {item.created_at.slice(0,10)}</p>
        <p>{item.full_name} · <a href={"mailto:"+item.email}>{item.email}</a>{item.organization?" · "+item.organization:""}</p>
        <p style={{whiteSpace:"pre-wrap"}}>{item.message}</p>
        {details&&typeof details==="object"&&!Array.isArray(details)&&<dl>{Object.entries(details).filter(([,value])=>Boolean(value)).map(([key,value])=>
          <div key={key}><dt><strong>{key.replaceAll("_"," ")}</strong></dt><dd style={{whiteSpace:"pre-wrap"}}>{String(value)}</dd></div>)}</dl>}
        {business.data?.kind==="quote"&&details&&typeof details==="object"&&!Array.isArray(details)&&details.has_attachment===true&&
          <a className="button button-secondary" href={"/api/admin/business/attachment/"+id}>Download supporting PDF</a>}
        <p>Admin email status {item.notification_status}</p>
        {business.data&&<p>Requester acknowledgement {business.data.acknowledgement_status}</p>}
      </article>
      <form action={updateLead} className="admin-form section-block">
        <input type="hidden" name="id" value={id}/><input type="hidden" name="version" value={lead.data.version}/>
        <div className="form-row"><label>Lead status<select name="status" defaultValue={lead.data.status}>{leadStates.map(status=><option key={status}>{status}</option>)}</select></label>
          <label>Follow-up date<input type="date" name="follow_up" defaultValue={lead.data.follow_up??""}/></label></div>
        {business.data?.appointment_status&&<>
          <div className="form-row">
            <label>Consultation status<select name="appointment" defaultValue={business.data.appointment_status}>
              {consultationStates.map(status=><option key={status}>{status}</option>)}</select></label>
            <label>Confirm or change appointment time (UTC)<input type="datetime-local" name="appointment_time"/></label>
          </div>
          {business.data.appointment_at&&<p>Recorded appointment <time dateTime={business.data.appointment_at}>{appointmentDate.format(new Date(business.data.appointment_at))} UTC</time></p>}
        </>}
        <label>Internal note<textarea name="note" maxLength={4000} rows={4}/></label>
        <button className="button button-primary" type="submit">Save lead</button>
      </form>
      <LeadQuotations contact={item} status={lead.data.status}/>
      <section className="section-block"><h2>Lead history</h2>{activity.data?.length?<ol>{activity.data.map(event=><li key={event.id} className="admin-card">
        <time dateTime={event.created_at}>{event.created_at.slice(0,10)}</time>
        {event.old_status!==event.new_status&&<p>{event.old_status} → {event.new_status}</p>}
        {event.old_appointment!==event.new_appointment&&<p>Consultation {event.old_appointment} → {event.new_appointment}</p>}
        {event.appointment_at&&<p>Appointment <time dateTime={event.appointment_at}>{appointmentDate.format(new Date(event.appointment_at))} UTC</time></p>}
        {event.note&&<p style={{whiteSpace:"pre-wrap"}}>{event.note}</p>}
      </li>)}</ol>:<p className="empty">No status changes or notes recorded.</p>}</section>
    </>;
  }
  const kind=module==="quote-requests"?"quote":module==="consultation-requests"?"consultation":"";
  const status=z.enum(leadStates).safeParse(query.status).data??"";
  const term=(query.q??"").slice(0,120);
  const {data,error}=await client.rpc("list_enterprise_leads",{request_kind:kind,lead_status:status,term});
  const exported=new URLSearchParams({kind,status,q:term});
  return <>
    <form method="get" className="toolbar"><label>Search name, company, subject or reference<input type="search" name="q" maxLength={120} defaultValue={term}/></label>
      <label>Lead status<select name="status" defaultValue={status}><option value="">All statuses</option>{leadStates.map(value=><option key={value}>{value}</option>)}</select></label>
      <button className="button button-primary self-end" type="submit">Filter</button>
      <a className="button button-secondary self-end" href={"/api/admin/business/export?"+exported.toString()}>Export matching leads</a>
    </form>
    {error?<p className="error-text">Leads could not be loaded. Check the enterprise migration.</p>:data?.length?<ul>{data.map(item=>
      <li key={item.contact_id} className="admin-card"><h2><Link href={"/admin/leads/"+item.contact_id}>{item.subject}</Link></h2>
        <p>{item.reference} · {item.kind} · {item.status}</p><p>{item.full_name}{item.organization?" · "+item.organization:""}</p>
        {item.follow_up&&<p>Follow-up {item.follow_up}</p>}
      </li>)}</ul>:<p className="empty">No leads match these filters.</p>}
  </>;
}
