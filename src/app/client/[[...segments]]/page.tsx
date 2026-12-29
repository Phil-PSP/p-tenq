import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { acceptClientInvite,clientPassword,clientSignIn,clientSignOut,sendClientMessage } from "@/lib/business/portal-actions";
import { itemKinds,portalSession } from "@/lib/business/portal";

const labels={
  milestone:"Milestones",deliverable:"Deliverables",announcement:"Announcements",support:"Support tickets",
  feedback:"Project feedback",invoice:"Invoice and payment records",notification:"Notifications",
} as const;
type Query=Record<string,string|string[]|undefined>;
const string=(value:Query[string])=>typeof value==="string"?value.slice(0,300):"";

export default async function ClientPage({params,searchParams}: {params:Promise<{segments?:string[]}>;searchParams:Promise<Query>}){
  const [session,{segments=[]},query]=await Promise.all([portalSession(),params,searchParams]);
  if(!session) notFound();
  const [section,id]=segments;
  const status=string(query.message);
  if(segments.length>2||id&&section!=="projects") notFound();
  if(section==="accept"){
    const token=string(query.token);
    const type=string(query.type);
    if(!token||!["invite","magiclink"].includes(type)) notFound();
    return <><h1>Accept your invitation</h1><form className="admin-form section-block" action={acceptClientInvite}>
      <input type="hidden" name="token" value={token}/><input type="hidden" name="type" value={type}/>
      <button className="button button-primary" type="submit">Accept and sign in</button>
    </form></>;
  }
  if(section==="login"){
    if(session.user) redirect("/client");
    return <><h1>Client sign-in</h1><p>Use the account associated with your project invitation.</p>
      {status&&<p className="notice" role="status">{status}</p>}
      <form action={clientSignIn} className="admin-form section-block">
        <label>Email<input type="email" name="email" autoComplete="username" required maxLength={254}/></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={120}/></label>
        <button className="button button-primary" type="submit">Sign in</button>
      </form>
    </>;
  }
  if(!session.user) redirect("/client/login");
  if(section&&section!=="account"&&section!=="projects") notFound();
  if(section==="projects"&&!z.uuid().safeParse(id).success) notFound();
  return <>
    <nav className="actions" aria-label="Client portal">
      <Link className="button button-quiet" href="/client">Projects</Link>
      <Link className="button button-quiet" href="/client/account">Account settings</Link>
      <form action={clientSignOut}><button className="button button-quiet" type="submit">Sign out</button></form>
    </nav>
    {status&&<p className="notice" role="status">{status}</p>}
    {section==="account"?<><h1>Account settings</h1><p>{session.user.email}</p>
      <form className="admin-form section-block" action={clientPassword}>
        <label>New password (at least 12 characters)<input type="password" name="password" autoComplete="new-password" required minLength={12} maxLength={120}/></label>
        <button type="submit" className="button button-primary">Save password</button>
      </form></>:id?<ProjectDetails id={id}/>:<Dashboard/>}
  </>;
}

async function Dashboard(){
  const session=await portalSession();
  const {client}=session!;
  const {data,error}=await client.from("client_projects").select("id,name,stage,progress,summary").order("created_at",{ascending:false}).limit(100);
  const updates=data?.length?await client.from("project_items").select("id,project_id,title,created_at")
    .in("project_id",data.map(project=>project.id)).in("kind",["notification","announcement"]).order("created_at",{ascending:false}).limit(8):null;
  const tickets=data?.length?await client.from("project_items").select("id,project_id,title,status",{count:"exact"}).in("project_id",data.map(project=>project.id)).eq("kind","support").in("status",["Open","In Progress"]).limit(8):null;
  return <><h1>Your projects</h1><p>Review your assigned work, delivery progress, documents and support requests.</p>{!error&&data?.length? <div className="feature-grid"><div className="feature"><h3>{data.length}</h3><p>Projects displayed (up to 100)</p></div><div className="feature"><h3>{data.filter(item=>item.stage==="Completed").length}</h3><p>Completed within this list</p></div><div className="feature"><h3>{tickets?.count??"Unavailable"}</h3><p>Open tickets in these projects</p></div></div>:null}{error||!data?.length?<p className="empty">{error?"Projects are temporarily unavailable.":"There are no projects assigned to this account."}</p>:
    <ul className="feature-grid section-block">{data.map(item=><li key={item.id} className="admin-card">
      <h2><Link href={"/client/projects/"+item.id}>{item.name}</Link></h2>
      <p>{item.stage} · {item.progress}%</p><progress aria-label={item.name+" progress"} value={item.progress} max={100}/><p>{item.summary}</p><Link className="text-link" href={"/client/projects/"+item.id}>View project details</Link>
    </li>)}</ul>}
    {!!tickets?.data?.length&&<section className="section-block"><h2>Open support requests</h2><ul>{tickets.data.map(ticket=><li key={ticket.id}><Link href={"/client/projects/"+ticket.project_id+"#record-"+ticket.id}>{ticket.title}</Link> · {ticket.status}</li>)}</ul></section>}
    {!!updates?.data?.length&&<section className="section-block"><h2>Recent updates</h2><ul className="feature-grid">{updates.data.map(update=>
      <li key={update.id} className="admin-card">
        <h3><Link href={"/client/projects/"+update.project_id+"#record-"+update.id}>{update.title}</Link></h3>
        <p>{data?.find(project=>project.id===update.project_id)?.name} · <time dateTime={update.created_at}>{update.created_at.slice(0,10)}</time></p>
      </li>)}</ul></section>}
  </>;
}

async function ProjectDetails({id}:{id:string}){
  const {client}= (await portalSession())!;
  const {data:project}=await client.from("client_projects").select("*").eq("id",id).maybeSingle();
  if(!project) notFound();
  const [records,docs]=await Promise.all([
    client.from("project_items").select("*").eq("project_id",id).order("created_at",{ascending:false}).limit(200),
    client.from("project_documents").select("id,name").eq("project_id",id).order("created_at",{ascending:false}).limit(100),
  ]);
  const tickets=(records.data??[]).filter(item=>item.kind==="support").map(item=>item.id);
  const replies=tickets.length?await client.from("ticket_messages").select("*").in("ticket_id",tickets).order("created_at").limit(200):null;
  return <article><h1>{project.name}</h1><p>{project.stage}</p><p style={{whiteSpace:"pre-wrap"}}>{project.summary}</p>
    <label className="section-block">Project progress {project.progress}%<progress value={project.progress} max={100}/></label>
    {(records.error||docs.error)&&<p className="notice">Some project records could not be loaded.</p>}
    {itemKinds.map(kind=>{
      const list=(records.data??[]).filter(item=>item.kind===kind);
      return list.length>0&&<section key={kind} className="section-block"><h2>{labels[kind]}</h2>
        {list.map(item=><article key={item.id} id={"record-"+item.id} className="admin-card"><h3>{item.title}</h3>
          {item.status&&<p>{item.status}</p>}
          {item.due_date&&<p>Due <time dateTime={item.due_date}>{new Intl.DateTimeFormat("en",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(item.due_date))}</time></p>}
          {item.currency&&item.amount!==null&&<p>{new Intl.NumberFormat("en",{style:"currency",currency:item.currency}).format(item.amount)}</p>}
          <p style={{whiteSpace:"pre-wrap"}}>{item.body}</p>
          {kind==="support"&&<>
            <ol>{(replies?.data??[]).filter(reply=>reply.ticket_id===item.id).map(reply=><li key={reply.id}><time dateTime={reply.created_at}>{reply.created_at.slice(0,10)}</time><p>{reply.body}</p></li>)}</ol>
            {item.status!=="Closed"&&<MessageForm id={id} kind="reply" ticket={item.id}/>}
          </>}
        </article>)}
      </section>;
    })}
    <section className="section-block"><h2>Project documents</h2>{docs.data?.length?<ul>{docs.data.map(doc=><li key={doc.id}>
      <a className="text-link" href={"/api/client/file/"+doc.id}>{doc.name}</a></li>)}</ul>:<p className="empty">No documents have been shared.</p>}</section>
    <div className="feature-grid section-block"><section className="admin-card"><h2>Open a support ticket</h2><MessageForm id={id} kind="support"/></section>
      <section className="admin-card"><h2>Share project feedback</h2><MessageForm id={id} kind="feedback"/></section></div>
  </article>;
}

function MessageForm({id,kind,ticket}:{id:string;kind:"support"|"feedback"|"reply";ticket?:string}){
  return <form action={sendClientMessage} className="admin-form">
    <input type="hidden" name="project" value={id}/><input type="hidden" name="kind" value={kind}/>
    {ticket?<input type="hidden" name="ticket" value={ticket}/>:<label>Title<input name="title" minLength={2} maxLength={180} required/></label>}
    <label>{ticket?"Reply":"Message"}<textarea name="body" minLength={2} maxLength={5000} rows={3} required/></label>
    <button className="button button-secondary" type="submit">{ticket?"Send reply":"Send"}</button>
  </form>;
}
