import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Editor } from "@/components/admin/editor";
import { TrafficChart } from "@/components/admin/chart";
import { BusinessAdmin } from "@/components/admin/business";
import { CommercialDesk } from "@/components/admin/proposals";
import { PortalAdmin } from "@/components/admin/portal";
import {ExperienceAdmin,experienceAdminRoutes} from "@/components/admin/experience-settings";
import { activateResume,addResume,approve,editImageMetadata,manageGithub,updateInbox,upload } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { signOut } from "@/lib/admin/auth-actions";
import { visualMediaStatus } from "@/lib/admin/media";
import { aiConfig,analyticsEnabled,contactEnabled } from "@/lib/config";
import { groups,locales } from "@/lib/content/model";
import { enquiryStates } from "@/lib/forms";
import type { AwaitedAdmin } from "@/lib/admin/types";
import type { MediaRow } from "@/lib/supabase/types";

const modules=["profile","homepage","projects","experience","education","leadership","skills","certifications","services","labs","journal",
  "gallery","workspace","now","resources","media","resume","messages","github","analytics","ai","translations","navigation","seo","settings","audit-logs",
  "philosophy","beyond-the-screen","achievements","roadmap","playground","business-card","presentation","project-architecture","project-changelog",
  "leads","quote-requests","consultation-requests","proposals","solutions","industries","products","faq","clients",
  ...experienceAdminRoutes] as const;
const title=(value:string)=>value.split("-").map(word=>word[0].toUpperCase()+word.slice(1)).join(" ");
type Query=Record<string,string|undefined>;
type Client=AwaitedAdmin["client"];

async function ContentArea({client,group,route,query}:{client:Client;group:keyof typeof groups;route:string[];query:Query}){
  const kind=groups[group];
  if(route.length>1){
    const id=route[1]==="new"&&route.length===2?null:route.length===3&&route[2]==="edit"&&z.uuid().safeParse(route[1]).success?route[1]:undefined;
    if(id===undefined) notFound();
    const [item,media,revisions]=await Promise.all([
      id?client.from("content_entries").select("*").eq("id",id).eq("kind",kind).maybeSingle():null,
      client.from("media_assets").select("*").eq("approved",true).limit(200),
      id?client.from("content_revisions").select("version,created_at,snapshot").eq("entry_id",id).order("version",{ascending:false}).limit(15):null
    ]);
    if(id&&!item?.data) notFound();
    return <Editor group={group} item={item?.data??null} media={media.data??[]} revisions={revisions?.data??[]}/>;
  }
  const isTranslation=group==="translations";
  const status=z.enum(["draft","published","archived"]).safeParse(query.status);
  let request=client.from("content_entries").select("*").order("updated_at",{ascending:false}).limit(100);
  request=isTranslation?request.in("locale",["fr","de"]):request.eq("kind",kind);
  if(status.success)request=request.eq("status",status.data);
  const {data,error}=await request;
  return <>
    {isTranslation?<p className="notice">Create a localized entry in its content section using the same slug and a different language. Review translated claims before publication.</p>:
      <Link className="button button-primary" href={"/admin/"+group+"/new"}>Create draft</Link>}
    <form className="actions" method="get" style={{marginBlock:12}}><label>Status<select name="status" defaultValue={status.success?status.data:""}>
      <option value="">All statuses</option><option>draft</option><option>published</option><option>archived</option></select></label>
      <Button type="submit">Filter</Button>
    </form>
    {error&&<p className="error-text">The content could not be loaded.</p>}
    {!error&&!data?.length&&<p className="empty">No matching content.</p>}
    {data?.map(item=>{
      const routeKey=Object.entries(groups).find(([,value])=>value===item.kind)?.[0]??group;
      return <article className="admin-card" key={item.id}><h2>{item.title}</h2><p>{item.locale.toUpperCase()} · {item.status} · Revision {item.version}</p>
        <Link className="button button-secondary" href={`/admin/${routeKey}/${item.id}/edit`}>Open editor</Link></article>;
    })}
  </>;
}

function ImageFields({asset}:{asset?:MediaRow}){
  return <>
    <label>Alternative text<input name="alt_text" maxLength={250} defaultValue={asset?.alt_text} required={asset?.approved}/></label>
    <div className="form-row">
      <label>Public credit<input name="credit" maxLength={160} defaultValue={asset?.credit??""}/></label>
      <label>License<input name="license_label" maxLength={100} defaultValue={asset?.license_label??""}/></label>
      <label>Public source URL<input name="source_url" type="url" maxLength={2048} defaultValue={asset?.source_url??""}/></label>
      <label>License URL<input name="license_url" type="url" maxLength={2048} defaultValue={asset?.license_url??""}/></label>
      <label>Horizontal crop focus (%)<input name="focal_x" type="number" min={0} max={100} defaultValue={asset?.focal_x??50}/></label>
      <label>Vertical crop focus (%)<input name="focal_y" type="number" min={0} max={100} defaultValue={asset?.focal_y??50}/></label>
    </div>
  </>;
}

async function Media({client}:{client:Client}){
  const [{data},visualStatus]=await Promise.all([
    client.from("media_assets").select("*").order("created_at",{ascending:false}).limit(100),
    visualMediaStatus(client),
  ]);
  return <><form className="admin-form" action={upload}>
    <label>Purpose<select name="kind"><option value="image">Portfolio image</option><option value="resume">Resume PDF</option><option value="resource">Resource PDF</option></select></label>
    <label>File (up to 4 MB)<input type="file" name="file" accept="image/png,image/jpeg,image/webp,application/pdf" required/></label>
    {visualStatus==="ready"?<details><summary>Image details</summary><ImageFields/></details>:
      <label>Alternative text<input name="alt_text" maxLength={250}/></label>}
    {visualStatus==="migration-required"&&<p>Apply the visual media migration to manage licensing and crop focus.</p>}
    {visualStatus==="unavailable"&&<p>Image metadata settings could not be loaded.</p>}
    <div><Button type="submit" variant="primary">Upload privately</Button></div>
  </form><h2 className="subhead">Media library</h2>
    <p>Choose an approved cover in each content editor. Set the homepage hero in <Link className="text-link" href="/admin/homepage">Homepage</Link> using the slug <code>enterprise-hero</code>. In <Link className="text-link" href="/admin/gallery">Gallery</Link>, use the project or product slug as the screenshot category.</p>
    {data?.map(asset=><article className="admin-card" key={asset.id}><h3>{asset.file_name}</h3><p>{asset.bucket} · {asset.approved?"Approved":"Pending approval"}</p>
      {asset.width&&asset.height&&<p>{asset.width} × {asset.height} px</p>}
      <div className="actions"><a className="button button-secondary" href={"/api/admin/media/"+asset.id}>Download media</a>
        {!asset.approved&&<form action={approve}><input type="hidden" name="id" value={asset.id}/><Button type="submit">Approve for portfolio use</Button></form>}</div>
      {visualStatus==="ready"&&asset.mime_type==="image/webp"&&<details><summary>Edit image details</summary><form className="admin-form" action={editImageMetadata}>
        <input type="hidden" name="id" value={asset.id}/><input type="hidden" name="revision" value={asset.media_revision}/>
        <ImageFields asset={asset}/><div><Button type="submit">Save image details</Button></div>
      </form></details>}
    </article>)}</>;
}

async function Resume({client}:{client:Client}){
  const [versions,media]=await Promise.all([client.from("resume_versions").select("*").order("created_at",{ascending:false}).limit(100),
    client.from("media_assets").select("id,file_name").eq("bucket","resume-documents").eq("approved",true).limit(100)]);
  return <><form className="admin-form" action={addResume}>
    <label>Version label<input name="version_label" required maxLength={80}/></label>
    <div className="form-row"><label>Language<select name="locale">{locales.map(locale=><option key={locale}>{locale}</option>)}</select></label>
      <label>Approved PDF<select name="media_id" required><option value="">Select a file</option>{media.data?.map(asset=><option key={asset.id} value={asset.id}>{asset.file_name}</option>)}</select></label></div>
    <label className="check"><input name="verified" type="checkbox" required/>The public CV has been verified</label>
    <div><Button type="submit" variant="primary">Save version</Button> <Link href="/admin/media">Manage files</Link></div>
  </form><h2 className="subhead">Resume versions</h2>
    {versions.data?.map(version=><article className="admin-card" key={version.id}><h3>{version.version_label}</h3><p>{version.locale.toUpperCase()} · {version.active?"Active":"Inactive"}</p>
      {!version.active&&<form action={activateResume}><input type="hidden" name="id" value={version.id}/><Button type="submit">Activate</Button></form>}</article>)}</>;
}

async function Inbox({client,query}:{client:Client;query:Query}){
  const selected=z.enum(enquiryStates).safeParse(query.state);
  const request=client.from("contact_messages").select("*").order("created_at",{ascending:false}).limit(100);
  const {data,error}=await (selected.success?request.eq("enquiry_status",selected.data):request);
  return <><form method="get" className="actions" style={{marginBlock:12}}><label>Enquiry status<select name="state" defaultValue={query.state??""}>
    <option value="">All statuses</option>{enquiryStates.map(state=><option key={state}>{state}</option>)}</select></label><Button type="submit">Filter</Button></form>
    {error||!data?.length?<p className="empty">{error?"Inbox unavailable.":"No enquiries match this filter."}</p>:data.map(item=><article className="admin-card" key={item.id}>
      <h2>{item.subject}</h2><p>{item.reference} · {item.enquiry_type} · {item.created_at.slice(0,10)}</p>
      <p>{item.full_name} · <a className="underline" href={"mailto:"+item.email}>{item.email}</a>{item.organization&&" · "+item.organization}</p>
      <p style={{whiteSpace:"pre-wrap"}}>{item.message}</p><p>{[item.phone,item.budget_range,item.preferred_timeline,"Notification "+item.notification_status,
        item.acknowledgement_status&&"Acknowledgement "+item.acknowledgement_status].filter(Boolean).join(" · ")}</p>
      <form action={updateInbox} className="actions"><input type="hidden" name="id" value={item.id}/>
        <label>Status<select name="state" defaultValue={item.enquiry_status}>{enquiryStates.map(state=><option key={state}>{state}</option>)}</select></label><Button type="submit">Update status</Button></form>
    </article>)}</>;
}

async function Github({client}:{client:Client}){
  const {data}=await client.from("github_repositories").select("*").order("name").limit(100);
  return <><form className="admin-form" action={manageGithub}><label>Public repository name under Phil-PSP<input name="name" maxLength={100} required/></label>
    <div><Button type="submit" name="operation" value="approve" variant="primary">Select repository</Button></div></form>
    <h2 className="subhead">Selected repositories</h2>{data?.map(item=><article className="admin-card" key={item.name}>
      <h3>{item.name}</h3><p>{item.approved?"Selected":"Hidden"} · {item.synced_at??"Awaiting sync"}</p>
      {item.approved&&<form action={manageGithub} className="actions"><input type="hidden" name="name" value={item.name}/>
        <Button type="submit" name="operation" value="sync">Sync public metadata</Button><Button type="submit" name="operation" value="hide">Hide</Button></form>}
    </article>)}</>;
}

async function Metrics({client,query}:{client:Client;query:Query}){
  const now=new Date();
  const days=[1,7,30,90].includes(Number(query.days))?Number(query.days):30;
  const date=z.iso.date();
  const from=date.safeParse(query.from);
  const to=date.safeParse(query.to);
  const end=to.success?to.data:now.toISOString().slice(0,10);
  const start=from.success&&from.data<=end?from.data:new Date(now.getTime()-(days-1)*86400000).toISOString().slice(0,10);
  const [metrics,usage]=await Promise.all([client.from("analytics_daily").select("*").gte("day",start).lte("day",end).order("day").limit(3000),
    client.from("ai_usage_daily").select("*").gte("day",start).lte("day",end).limit(365)]);
  const traffic=new Map<string,number>();
  const totals=new Map<string,number>();
  const pages=new Map<string,number>();
  for(const row of metrics.data??[]){
    totals.set(row.event,(totals.get(row.event)??0)+row.count);
    if(row.event==="page_view"){
      traffic.set(row.day,(traffic.get(row.day)??0)+row.count);
      pages.set(row.path,(pages.get(row.path)??0)+row.count);
    }
  }
  const rows=[...traffic].map(([day,count])=>({day,count}));
  return <><form className="toolbar" method="get"><label>Date range<select name="days" defaultValue={days}><option value="1">Today</option>
    <option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></label>
    <label>Custom start date<input type="date" name="from" defaultValue={query.from}/></label>
    <label>Custom end date<input type="date" name="to" defaultValue={query.to}/></label><div><Button type="submit">Apply dates</Button></div></form>
    {metrics.error?<p className="empty">Analytics unavailable.</p>:!metrics.data?.length?<p className="empty">No recorded events in this date range.</p>:<>
      <h2 className="subhead">Page views by UTC day</h2>{!!rows.length&&<><TrafficChart data={rows}/><details className="notice"><summary>Read chart data</summary>
        <ul>{rows.map(row=><li key={row.day}>{row.day} · {row.count} views</li>)}</ul></details></>}
      <div className="feature-grid">{[...totals].map(([name,count])=><div className="feature" key={name}><h3>{count}</h3><p>{name.replaceAll("_"," ")}</p></div>)}</div>
      <h2 className="subhead">Most viewed pages</h2><ol>{[...pages].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([path,count])=><li key={path}>{path} · {count}</li>)}</ol>
    </>}
    <h2 className="subhead">AI usage</h2><p>{(usage.data??[]).reduce((total,row)=>total+row.requests,0)} requests · {(usage.data??[]).reduce((total,row)=>total+row.input_tokens+row.output_tokens,0)} tokens ·
      USD {(usage.data??[]).reduce((total,row)=>total+Number(row.reserved_cost),0).toFixed(2)} reserved</p>
  </>;
}

async function Audit({client}:{client:Client}){
  const {data,error}=await client.from("audit_logs").select("*").order("created_at",{ascending:false}).limit(100);
  return error||!data?.length?<p className="empty">{error?"Audit log unavailable.":"No administrative changes have been recorded."}</p>:
    <ul>{data.map(entry=><li className="admin-card" key={entry.id}><strong>{entry.operation} · {entry.entity}</strong>
      <p>{entry.created_at} · {entry.record_id} · {entry.actor??"Service operation"}</p></li>)}</ul>;
}

async function Overview({client,owner}:{client:Client;owner:boolean}){
  const today=new Date().toISOString().slice(0,10);
  const [followUps,openLeads,activeProjects,tickets,awaitingDecision,awaitingOnboarding]=await Promise.all([
    client.from("leads").select("contact_id,status,follow_up",{count:"exact"}).lte("follow_up",today).not("status","in","(Won,Lost,Archived)").order("follow_up").limit(8),
    client.from("leads").select("contact_id",{count:"exact",head:true}).not("status","in","(Won,Lost,Archived)"),
    owner?client.from("client_projects").select("id",{count:"exact",head:true}).neq("stage","Completed"):null,
    owner?client.from("project_items").select("id,project_id,title,status",{count:"exact"}).eq("kind","support").in("status",["Open","In Progress"]).order("created_at",{ascending:false}).limit(8):null,
    owner?client.from("business_proposals").select("id",{count:"exact",head:true}).eq("status","Sent"):null,
    owner?client.from("business_proposals").select("id",{count:"exact",head:true}).eq("status","Accepted").is("project_id",null):null,
  ]);
  const [projects,posts,messages,media,leads,won,lost]=await Promise.all([client.from("content_entries").select("id",{count:"exact",head:true}).eq("kind","projects").eq("status","published"),
    client.from("content_entries").select("id",{count:"exact",head:true}).eq("kind","journal").eq("status","published"),
    client.from("contact_messages").select("id",{count:"exact",head:true}).eq("enquiry_status","New"),
    client.from("media_assets").select("id",{count:"exact",head:true}).eq("approved",false),
    client.from("leads").select("contact_id",{count:"exact",head:true}),
    client.from("leads").select("contact_id",{count:"exact",head:true}).eq("status","Won"),
    client.from("leads").select("contact_id",{count:"exact",head:true}).eq("status","Lost")]);
  const cards=[["Published projects",projects.count,"projects"],["Published articles",posts.count,"journal"],["New enquiries",messages.count,"messages"],["Media awaiting approval",media.count,"media"]] as const;
  return <><p>Manage enquiries, client delivery and published content in one place. All counts are from authorized database records.</p><div className="feature-grid"><Link className="feature" href="/admin/leads"><h3>{openLeads.count??"Unavailable"}</h3><p>Open leads</p></Link><Link className="feature" href="/admin/leads"><h3>{followUps.count??"Unavailable"}</h3><p>Follow-ups due (UTC)</p></Link>{owner&&<><Link className="feature" href="/admin/clients"><h3>{activeProjects?.count??"Unavailable"}</h3><p>Active client projects</p></Link><Link className="feature" href="/admin/clients"><h3>{tickets?.count??"Unavailable"}</h3><p>Open support tickets</p></Link><Link className="feature" href="/admin/proposals?status=Sent"><h3>{awaitingDecision?.count??"Unavailable"}</h3><p>Quotations awaiting decision</p></Link><Link className="feature" href="/admin/proposals?status=Accepted"><h3>{awaitingOnboarding?.count??"Unavailable"}</h3><p>Accepted · awaiting onboarding</p></Link></>}</div>
    <section className="section-block"><h2>Action queue</h2><h3>Due lead follow-ups</h3>{followUps.error?<p>Follow-ups unavailable.</p>:!followUps.data?.length?<p>No due follow-ups.</p>:<ul>{followUps.data.map(lead=><li key={lead.contact_id}><Link href={"/admin/leads/"+lead.contact_id}>Review {lead.status.toLowerCase()} lead</Link> · <time dateTime={lead.follow_up??undefined}>{lead.follow_up}</time></li>)}</ul>}{owner&&<><h3>Support inbox</h3>{tickets?.error?<p>Support queue unavailable.</p>:!tickets?.data?.length?<p>No open tickets.</p>:<ul>{tickets.data.map(ticket=><li key={ticket.id}><Link href={"/admin/clients?project="+ticket.project_id}>{ticket.title}</Link> · {ticket.status}</li>)}</ul>}</>}</section>
    <div className="feature-grid">{cards.map(([label,count,path])=><Link className="feature" href={"/admin/"+path} key={path}><h3>{count??"Unavailable"}</h3><p>{label}</p></Link>)}</div>
    <h2 className="subhead">Business overview</h2><p>{leads.count??"Unavailable"} leads · {won.count??"Unavailable"} won · {lost.count??"Unavailable"} lost
      {won.count!==null&&lost.count!==null&&won.count+lost.count>0&&" · "+Intl.NumberFormat("en",{style:"percent",maximumFractionDigits:1}).format(won.count/(won.count+lost.count))+" win rate"}</p>
    <h2 className="subhead">Integrations</h2><p>Contact {contactEnabled?"configured":"unconfigured"} · Optional analytics {analyticsEnabled?"enabled":"disabled"} · AI {aiConfig()?"configured":"disabled"}</p>
    <h2 className="subhead">Recent activity</h2><Audit client={client}/></>;
}

function AdminAi(){
  const config=aiConfig();
  return <><p className="notice">{config?"Provider and limits configured.":"The assistant is disabled or its provider configuration is incomplete."}</p>
    {config&&<div className="admin-card"><p>{config.provider} · {config.model}</p><p>{config.dailyRequests} requests per UTC day · {config.outputTokens} output tokens per request · USD {config.dailyCost} daily reservation limit</p></div>}
    <p>The assistant indexes approved text as part of database publication. Update published sources through the content editor.</p>
    <div className="actions"><Link className="button button-secondary" href="/admin/analytics">View recorded usage</Link></div></>;
}

export default async function CommandCentre({params,searchParams}:{params:Promise<{segments?:string[]}>;searchParams:Promise<Query>}){
  const [session,{segments=[]},query]=await Promise.all([requireAdmin(),params,searchParams]);
  const [group]=segments;
  if(group&&!modules.some(item=>item===group)) notFound();
  const isContent=group&&Object.hasOwn(groups,group);
  const businessModule=group==="leads"||group==="quote-requests"||group==="consultation-requests"?group:null;
  if(!isContent&&segments.length>(group==="leads"?2:1)) notFound();
  const client=session.client;
  const name=group?title(group):"Command Centre";
  const priorities=["leads","quote-requests","consultation-requests","proposals","clients","messages","analytics","homepage","services","solutions","products","industries","resources","settings"];
  const moduleLink=(module:string)=><Link key={module} href={"/admin/"+module} aria-current={module===group?"page":undefined}>{title(module)}</Link>;
  return <><nav className="admin-nav" aria-label="Administration modules"><Link href="/admin">Overview</Link>
    {priorities.filter(module=>modules.some(item=>item===module)&&(module!=="proposals"||session.member.role==="owner")).map(moduleLink)}
    <details open={Boolean(group&&!priorities.includes(group))}><summary>All content and settings</summary><div className="admin-nav">{modules.filter(module=>!priorities.includes(module)).map(moduleLink)}</div></details>
    <form action={signOut}><Button variant="quiet" type="submit">Sign out</Button></form></nav>
    <h1>{name}</h1>
    {query.message&&<p className="notice" role="status">{query.message.slice(0,300)}</p>}
    {!group?<Overview client={client} owner={session.member.role==="owner"}/>:isContent?<ContentArea client={client} group={group as keyof typeof groups} route={segments} query={query}/>:
      businessModule?<BusinessAdmin module={businessModule} id={segments[1]} query={query}/>:group==="clients"?<PortalAdmin query={query}/>:group==="proposals"?<CommercialDesk status={query.status}/>:
      group==="media"?<Media client={client}/>:group==="resume"?<Resume client={client}/>:group==="messages"?<Inbox client={client} query={query}/>:
      group==="analytics"?<Metrics client={client} query={query}/>:group==="github"?<Github client={client}/>:group==="ai"?<AdminAi/>:
      experienceAdminRoutes.includes(group)?<ExperienceAdmin path={group}/>:<Audit client={client}/>}
  </>;
}
