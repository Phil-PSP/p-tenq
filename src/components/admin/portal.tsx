import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { clientPortalEnabled } from "@/lib/config";
import { maxSupportingBytes } from "@/lib/business/intake";
import { itemKinds, itemStates, projectStages } from "@/lib/business/portal";
import { managePortal } from "@/lib/business/portal-actions";
import type { ClientProject } from "@/lib/supabase/types";

function ProjectEditor({organizations,project}:{organizations:{id:string;name:string}[];project?:ClientProject}){
  return <form className="admin-form admin-card" action={managePortal}>
    <h2>{project?"Edit project":"Create a project"}</h2>
    <input type="hidden" name="operation" value="project"/>
    {project&&<><input type="hidden" name="project" value={project.id}/><input type="hidden" name="organization" value={project.organization_id}/></>}
    {!project&&<label>Client organization<select name="organization" required><option value="">Select an organization</option>
      {organizations.map(org=><option key={org.id} value={org.id}>{org.name}</option>)}</select></label>}
    <label>Project name<input name="name" required minLength={2} maxLength={140} defaultValue={project?.name}/></label>
    <label>Project summary<textarea name="summary" maxLength={5000} defaultValue={project?.summary}/></label>
    <div className="form-row"><label>Project stage<select name="stage" defaultValue={project?.stage}>
      {projectStages.map(stage=><option key={stage}>{stage}</option>)}</select></label>
      <label>Progress (%)<input name="progress" type="number" min={0} max={100} defaultValue={project?.progress??0} required/></label></div>
    <button className="button button-primary" type="submit">{project?"Update project":"Create project"}</button>
  </form>;
}

export async function PortalAdmin({query}:{query:Record<string,string|undefined>}){
  const {client,member}=await requireAdmin();
  if(member.role!=="owner") return <p className="empty">Client administration requires the owner role.</p>;
  const [organizations,projects,flag]=await Promise.all([
    client.from("organizations").select("id,name").order("name").limit(100),
    client.from("client_projects").select("*").order("created_at",{ascending:false}).limit(100),
    client.from("feature_flags").select("enabled").eq("feature_key","client_portal").maybeSingle(),
  ]);
  if(organizations.error||projects.error) return <p className="error-text">Client administration requires the portal migration.</p>;
  const items=projects.data??[];
  const orgs=organizations.data??[];
  const project=items.find(item=>item.id===query.project)??items[0];
  const ready=clientPortalEnabled&&flag.data?.enabled===true&&Boolean(process.env.RESEND_API_KEY&&process.env.CONTACT_FROM_EMAIL);
  return <>
    <p className="notice">{ready?"Client portal and invitation email configured.":"Invitations require the portal environment setting, feature flag and invitation email configuration."}</p>
    <div className="feature-grid">
      <form className="admin-form admin-card" action={managePortal}><h2>New client organization</h2>
        <input type="hidden" name="operation" value="organization"/>
        <label>Organization name<input name="name" minLength={2} maxLength={140} required/></label>
        <button className="button button-primary" type="submit">Create organization</button>
      </form>
      {!!orgs.length&&<ProjectEditor organizations={orgs}/>}
    </div>
    {!!items.length&&<nav className="actions" aria-label="Client projects">{items.map(item=>
      <Link className="button button-secondary" aria-current={item.id===project?.id?"page":undefined} key={item.id} href={"/admin/clients?project="+item.id}>{item.name}</Link>)}</nav>}
    {project&&<ProjectAdministration project={project} ready={ready}/>}
  </>;
}

async function ProjectAdministration({project,ready}:{project:ClientProject;ready:boolean}){
  const {client}=await requireAdmin();
  const [assignments,members,items,documents]=await Promise.all([
    client.from("project_members").select("user_id").eq("project_id",project.id).limit(100),
    client.from("organization_members").select("user_id,invited_email").eq("organization_id",project.organization_id).limit(150),
    client.from("project_items").select("*").eq("project_id",project.id).order("created_at",{ascending:false}).limit(100),
    client.from("project_documents").select("id,name").eq("project_id",project.id).limit(100),
  ]);
  const tickets=(items.data??[]).filter(item=>item.kind==="support").map(item=>item.id);
  const replies=tickets.length?await client.from("ticket_messages").select("*").in("ticket_id",tickets).order("created_at").limit(200):null;
  const projectField=<input type="hidden" name="project" value={project.id}/>;
  return <section className="section-block"><h2>{project.name}</h2>
    <ProjectEditor project={project} organizations={[]}/>
    <div className="feature-grid">
      <form className="admin-form admin-card" action={managePortal}><h3>Invite a client</h3>{projectField}
        <input type="hidden" name="operation" value="invite"/>
        <label>Email<input type="email" name="email" maxLength={254} required/></label>
        <button className="button button-primary" disabled={!ready} type="submit">Send invitation</button>
      </form>
      <section className="admin-card"><h3>Project access</h3>
        {assignments.data?.length?assignments.data.map(assignment=><form key={assignment.user_id} action={managePortal} className="actions">
          {projectField}<input type="hidden" name="customer" value={assignment.user_id}/><input type="hidden" name="operation" value="revoke"/>
          <span>{members.data?.find(item=>item.user_id===assignment.user_id)?.invited_email??assignment.user_id}</span>
          <button className="button button-secondary" type="submit">Revoke access</button>
        </form>):<p>No clients are assigned to this project.</p>}
      </section>
    </div>
    <form className="admin-form admin-card" action={managePortal}><h3>Share a document</h3>
      {projectField}<input type="hidden" name="operation" value="document"/>
      <label>PDF up to {maxSupportingBytes/1024} KB<input type="file" name="document" accept="application/pdf,.pdf" required/></label>
      <button className="button button-primary" type="submit">Share privately</button>
      {!!documents.data?.length&&<ul>{documents.data.map(doc=><li key={doc.id}>{doc.name}</li>)}</ul>}
    </form>
    <form className="admin-form admin-card" action={managePortal}><h3>Add a project record</h3>
      {projectField}<input type="hidden" name="operation" value="item"/>
      <label>Record type<select name="kind">{itemKinds.filter(kind=>kind!=="feedback"&&kind!=="support").map(kind=><option key={kind}>{kind}</option>)}</select></label>
      <label>Title or invoice reference<input name="title" minLength={2} maxLength={180} required/></label>
      <label>Details<textarea name="body" maxLength={5000}/></label>
      <div className="form-row"><label>Due date<input name="due_date" type="date"/></label>
        <label>Initial status<select name="status"><option value="">Use default</option>{[...new Set(Object.values(itemStates).flat())].filter(Boolean).map(value=><option key={value}>{value}</option>)}</select></label>
        <label>Invoice amount<input name="amount" type="number" min="0" step="0.01"/></label>
        <label>Invoice currency<select name="currency"><option value="">Select currency</option>{["GHS","USD","EUR","GBP"].map(value=><option key={value}>{value}</option>)}</select></label></div>
      <button className="button button-primary" type="submit">Save record</button>
    </form>
    <h3 className="subhead">Project records and support tickets</h3>
    {(items.data??[]).map(item=><article className="admin-card" key={item.id}>
      <h4>{item.title}</h4><p>{item.kind}{item.status&&" · "+item.status}</p><p style={{whiteSpace:"pre-wrap"}}>{item.body}</p>
      {item.currency&&<p>{item.currency} {item.amount}</p>}
      {item.status&&Object.hasOwn(itemStates,item.kind)&&<form className="actions" action={managePortal}>
        {projectField}<input type="hidden" name="item" value={item.id}/><input type="hidden" name="operation" value="status"/>
        <label>Status<select name="status" defaultValue={item.status}>{itemStates[item.kind as keyof typeof itemStates].map(status=><option key={status}>{status}</option>)}</select></label>
        <button className="button button-secondary" type="submit">Update status</button>
      </form>}
      {item.kind==="support"&&<>
        <ol>{(replies?.data??[]).filter(reply=>reply.ticket_id===item.id).map(reply=><li key={reply.id}><time dateTime={reply.created_at}>{reply.created_at.slice(0,10)}</time><p>{reply.body}</p></li>)}</ol>
        {item.status!=="Closed"&&<form className="admin-form" action={managePortal}>{projectField}
          <input type="hidden" name="operation" value="reply"/><input type="hidden" name="ticket" value={item.id}/>
          <label>Ticket reply<textarea name="body" minLength={2} maxLength={5000} required/></label>
          <button className="button button-secondary" type="submit">Send reply</button>
        </form>}
      </>}
    </article>)}
  </section>;
}
