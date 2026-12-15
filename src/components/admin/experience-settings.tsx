import Link from "next/link";
import {Button} from "@/components/ui/button";
import {requireAdmin} from "@/lib/admin/auth";
import {bookingOptions,experienceSettings} from "@/lib/immersive/settings";
import {newsletterReady,newsletterTopics} from "@/lib/immersive/newsletter";
import {flagDefaults,homepageOrder,motionLevels,wallpaperLabels,wallpapers} from "@/lib/immersive/model";
import {prepareCampaign,releaseCampaign,saveAppearance,saveEstimates,saveFlags,moderateGuestbook,saveRetention} from "@/lib/admin/experience-actions";

const settingRoutes=["appearance","animations","homepage-sections","desktop","feature-flags","booking"];
export const experienceAdminRoutes=[...settingRoutes,"guestbook","newsletter","collaborations"];
type Client=Awaited<ReturnType<typeof requireAdmin>>["client"];

async function AppearancePanel({path,client,owner}:{path:string;client:Client;owner:boolean}){
  const [{appearance},records]=await Promise.all([experienceSettings(),client.from("feature_flags").select("feature_key,enabled")]);
  const known=new Map(records.data?.map(row=>[row.feature_key,row.enabled]));
  if(path==="booking")return <>
    <p className="notice">{bookingOptions().length?bookingOptions().map(item=>item.title).join(" · "):"No scheduling provider URL has been configured."}</p>
    <p>Set the approved provider URL in the deployment environment and use the feature flag to control visibility.</p>
    <Link className="text-link" href="/admin/feature-flags">Edit feature flags</Link>
  </>;
  return <>
    {path!=="feature-flags"&&<form className="admin-form" action={saveAppearance.bind(null,path)}>
      <label>Default motion<select name="motion" defaultValue={appearance.motion}>{motionLevels.map(value=><option key={value}>{value}</option>)}</select></label>
      <label>Default desktop wallpaper<select name="wallpaper" defaultValue={appearance.wallpaper}>
        {wallpapers.map(value=><option key={value} value={value}>{wallpaperLabels[value]}</option>)}
      </select></label>
      <label>Hidden homepage sections (comma-separated)<input name="hidden" defaultValue={appearance.hidden.join(", ")}/></label>
      <label>Homepage section order (comma-separated)<input name="order" defaultValue={appearance.order.join(", ")} placeholder={homepageOrder.join(", ")}/></label>
      <p>Section keys: {homepageOrder.join(", ")}. Change featured projects in the project editor.</p>
      <label className="check"><input type="checkbox" name="particles" defaultChecked={appearance.particles}/>Enable background particles</label>
      <div><Button type="submit" variant="primary">Save appearance</Button></div>
    </form>}
    <h2 className="subhead">Feature flags</h2><p className="notice">Public demos and profile features default to off. Enable them only after their content, media and service setup have been verified.</p>
    <form className="admin-form" action={saveFlags.bind(null,path)}>
      <div className="feature-grid">{Object.entries(flagDefaults).map(([name,fallback])=><label className="check" key={name}>
        <input type="checkbox" name={name} defaultChecked={known.get(name)??fallback} disabled={name==="client_portal"&&!owner}/>
        {name==="client_portal"?"Client portal (owner only)":name.replaceAll("_"," ")}
      </label>)}</div>
      <label className="check"><input type="checkbox" name="confirm_verified_content"/>I confirm the enabled public features use verified content and approved media, and their integrations are ready.</label>
      <div><Button type="submit" variant="primary">Save flags</Button></div>
    </form>
  </>;
}
async function Moderation({client}:{client:Client}){
  const [messages,reports,settings]=await Promise.all([
    client.from("guestbook_entries").select("*").order("created_at",{ascending:false}).limit(100),
    client.from("guestbook_reports").select("*").order("created_at",{ascending:false}).limit(200),
    client.from("experience_settings").select("configuration").eq("key","moderation").maybeSingle()
  ]);
  const data=settings.data?.configuration;
  const days=data&&typeof data==="object"&&!Array.isArray(data)?Number(data.guestbookDays??365):365;
  return <><form className="admin-form" action={saveRetention}><label>Retain guestbook entries (days)<input type="number" name="days" min={7} max={3650} defaultValue={days} required/></label>
    <div><Button type="submit">Save retention</Button></div></form>
    <h2 className="subhead">Moderation queue</h2>
    {messages.error?<p className="notice">Apply the immersive migration to enable moderation.</p>:
      !messages.data?.length?<p className="empty">There are no guestbook entries.</p>:messages.data.map(item=><article className="admin-card" key={item.id}>
        <h3>{item.display_name||"Visitor"}</h3><p>{item.moderation_status} · {item.created_at}</p><p>{item.message}</p>
        {reports.data?.filter(report=>report.entry_id===item.id).map(report=><p key={report.id}>Report: {report.reason}</p>)}
        <form action={moderateGuestbook} className="actions">
          <input type="hidden" name="id" value={item.id}/>
          <Button type="submit" name="operation" value="approve">Approve</Button><Button type="submit" name="operation" value="reject">Reject</Button>
          <label className="check"><input name="confirm" type="checkbox"/>Confirm removal</label>
          <Button type="submit" name="operation" value="delete">Delete entry</Button>
        </form>
      </article>)}
  </>;
}
async function NewsletterAdmin({client}:{client:Client}){
  const [campaigns,subscribers]=await Promise.all([
    client.from("newsletter_campaigns").select("*").order("created_at",{ascending:false}).limit(30),
    client.from("newsletter_subscribers").select("id,email,status,preference,consent_at").order("consent_at",{ascending:false}).limit(100)
  ]);
  return <><p className="notice">{newsletterReady?"Email provider configured. Live delivery requires explicit confirmation for each batch.":"Configure the newsletter sender, email provider and database before delivery."}</p>
    <form className="admin-form" action={prepareCampaign}>
      <label>Subject<input name="subject" minLength={3} maxLength={140} required/></label>
      <label>Topic<select name="topic">{newsletterTopics.map(topic=><option key={topic}>{topic}</option>)}</select></label>
      <label>Email body<textarea name="body" minLength={10} maxLength={12000} required/></label>
      <div className="actions"><Button type="submit" name="operation" value="save" variant="primary">Save campaign draft</Button>
        <Button type="submit" name="operation" value="test" disabled={!newsletterReady}>Send to configured test recipient</Button></div>
    </form>
    <h2 className="subhead">Campaigns</h2>
    {!campaigns.data?.length&&<p className="empty">No newsletter campaigns.</p>}
    {campaigns.data?.map(campaign=><article className="admin-card" key={campaign.id}><h3>{campaign.subject}</h3><p>{campaign.status} · {campaign.topic}</p>
      {campaign.status!=="sent"&&<form action={releaseCampaign} className="actions">
        <input type="hidden" name="id" value={campaign.id}/><label>Type SEND to confirm<input name="confirmation" required pattern="SEND"/></label>
        <Button type="submit" disabled={!newsletterReady}>{campaign.status==="draft"?"Start opted-in delivery":"Continue opted-in delivery"}</Button>
      </form>}</article>)}
    <h2 className="subhead">Recent subscribers</h2>
    {subscribers.data?.map(item=><p className="admin-card" key={item.id}>{item.email} · {item.status} · {item.preference}</p>)}
  </>;
}
async function CollaborationsAdmin({client}:{client:Client}){
  const [enquiries,setting]=await Promise.all([
    client.from("contact_messages").select("id,reference,full_name,subject,message,enquiry_status,created_at").not("collaboration","is",null)
      .order("created_at",{ascending:false}).limit(75),
    client.from("experience_settings").select("configuration").eq("key","estimator").maybeSingle()
  ]);
  const config=setting.data?.configuration;
  const rules=config&&typeof config==="object"&&!Array.isArray(config)?config.rules:[];
  return <><Link className="button button-secondary" href="/admin/messages">Manage enquiry status in the inbox</Link>
    <h2 className="subhead">Owner-configured estimation rules</h2>
    <form className="admin-form" action={saveEstimates}><label>JSON rules<textarea name="rules" defaultValue={JSON.stringify(rules??[],null,2)} required/></label>
      <p>Each rule contains category, complexity, scope, phases and timing. Add budget only if approved for public display.</p>
      <div><Button type="submit" variant="primary">Save estimation rules</Button></div></form>
    <h2 className="subhead">Project enquiries</h2>
    {!enquiries.data?.length&&<p className="empty">No project enquiries found.</p>}
    {enquiries.data?.map(item=><article className="admin-card" key={item.id}><h3>{item.subject}</h3><p>{item.reference} · {item.enquiry_status} · {item.full_name}</p><p>{item.message}</p></article>)}
  </>;
}
export async function ExperienceAdmin({path}:{path:string}){
  const {client,member}=await requireAdmin();
  if(path==="guestbook")return <Moderation client={client}/>;
  if(path==="newsletter")return <NewsletterAdmin client={client}/>;
  if(path==="collaborations")return <CollaborationsAdmin client={client}/>;
  return <AppearancePanel path={path} client={client} owner={member.role==="owner"}/>;
}
