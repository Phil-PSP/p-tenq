import Link from "next/link";
import Image from "next/image";
import QRCode from "qrcode";
import {notFound} from "next/navigation";
import {ArrowLeft,ArrowUpRight,ExternalLink} from "lucide-react";
import {contactEnabled,siteUrl} from "@/lib/config";
import {localized} from "@/i18n/routing";
import {learning,learningTitle} from "@/i18n/learning";
import {entries,findEntry} from "@/lib/content/repository";
import {entryHref,type Entry,type Locale} from "@/lib/content/model";
import {publicClient} from "@/lib/supabase/server";
import {courseTopics} from "@/lib/courses";
import {experienceRoutes,routeFlags,experienceLinks,coreLinks,technologyCategories,type ExperienceRoute,type PublicLink} from "@/lib/immersive/model";
import {experienceSettings,bookingOptions} from "@/lib/immersive/settings";
import {experiments,type Experiment} from "@/lib/immersive/playground";
import {terminalSections,type TerminalData} from "@/lib/immersive/terminal";
import {estimationSchema} from "@/lib/immersive/collaboration";
import {newsletterReady} from "@/lib/immersive/newsletter";
import {Button} from "@/components/ui/button";
import {BrandLockup} from "@/components/brand-lockup";
import {EntryCard} from "@/components/entry-card";
import {ContactForm} from "@/components/contact-form";
import {Gallery} from "@/components/gallery";
import {Terminal} from "./terminal";
import {Desktop,type DesktopApp} from "./desktop";
import {ExperimentLoader} from "./playground/loader";
import {Universe,type Technology} from "./universe";
import {DownloadContact,Presentation,ShareActions,type Slide} from "./professional";
import {CollaborationForm} from "./collaboration";
import {GuestbookForm,NewsletterForm,ReportEntry} from "./community";

const approved=(collection:Entry[])=>collection.filter(item=>item.status==="published"&&item.verified);
const publicKinds=["about","projects","skills","experience","education","leadership","labs","journal","services","resources","gallery","now"] as const;
type Portfolio=Record<(typeof publicKinds)[number],Entry[]>;

async function portfolioData(locale:Locale):Promise<Portfolio>{
  const lists=await Promise.all(publicKinds.map(async kind=>[kind,approved(await entries(kind,locale)).slice(0,24)] as const));
  return Object.fromEntries(lists) as Portfolio;
}
function linksFor(items:Entry[],locale:Locale,take=5):PublicLink[]{
  return items.slice(0,take).map(item=>({title:item.title,summary:item.summary,href:localized(locale,entryHref(item))}));
}

function terminalData(data:Portfolio):TerminalData{
  return Object.fromEntries(Object.keys(terminalSections).flatMap(key=>{
    if(!Object.hasOwn(data,key))return [];
    const matching=data[key as keyof Portfolio];
    return [[key,matching.slice(0,5).map(item=>({title:item.title,summary:item.summary,href:entryHref(item)}))]];
  }));
}

function MiniList({items,locale}:{items:Entry[];locale:Locale}){
  return items.length?<ul className="os-list">{linksFor(items,locale).map(item=><li key={item.href+item.title}>
    <Link href={item.href} className="text-link">{item.title}</Link>{item.summary&&<p>{item.summary}</p>}
  </li>)}</ul>:<p className="empty">No approved entries have been published.</p>;
}

function technologyGroups(skills:Entry[],projects:Entry[],locale:Locale):Technology[]{
  const patterns=[/front|interface/i,/back|server/i,/database|data store/i,/artificial|machine|intelligent/i,/mobile/i,
    /cloud|devops|deployment/i,/infrastructure|network|support/i,/tool|version|method/i];
  const techs=new Map<string,Technology>();
  for(const skill of skills){
    const source=skill.category||skill.title;
    const found=patterns.findIndex(pattern=>pattern.test(source));
    const category=technologyCategories[found<0?7:found];
    for(const name of skill.tags.length?skill.tags:[skill.title]){
      const key=category+":"+name.toLowerCase();
      if(techs.has(key))continue;
      techs.set(key,{name,category,projects:linksFor(projects.filter(project=>project.tags.some(tag=>tag.toLowerCase()===name.toLowerCase())),locale)});
    }
  }
  return [...techs.values()];
}

async function PresentationRoute({data,locale}:{data:Portfolio;locale:Locale}){
  const href=(path:string)=>localized(locale,path);
  const config=approved(await entries("presentation",locale));
  const featured=data.projects.filter(item=>item.featured);
  const image=featured.find(item=>item.media_url);
  const slide=(slug:string,title:string,summary:string,items:PublicLink[],notes:string):Slide=>{
    const custom=config.find(item=>item.slug===slug);
    return {title:custom?.title??title,summary:custom?.summary||summary,notes:custom?.body||notes,items,
      ...(custom?.media_url?{image:{url:custom.media_url,alt:custom.media_alt??""}}:{})};
  };
  const presentation=[
    slide("introduction","P-Tenq portfolio","Engineering ideas into digital reality.",[],"Introduce P-Tenq and the scope of this presentation."),
    slide("about","About Me",data.about[0]?.summary??"Explore the published biography.",linksFor(data.about,locale,1),"Describe your background in your own words."),
    slide("experience","Professional Experience","Published experience and technical responsibilities.",linksFor(data.experience,locale,3),"Discuss the responsibility you held and what you learned."),
    slide("skills","Technical Capabilities","Approved skill categories and tools.",linksFor(data.skills,locale,4),"Connect each skill to a verified example."),
    {...slide("projects","Featured Projects","Selected published project work.",linksFor(featured,locale,4),"Explain the problem and what was actually delivered."),
      ...(image?.media_url?{image:{url:image.media_url,alt:image.media_alt??""}}:{})},
    slide("approach","Engineering Approach","Discover, design, build and validate.",[{title:"Engineering philosophy",href:href("/philosophy")}],"Describe the choices you made and why."),
    slide("leadership","Leadership","Published leadership and collaboration milestones.",linksFor(data.leadership,locale,4),"Discuss specific responsibilities and contributions."),
    slide("labs","P-Tenq Labs","Experiments and technical explorations.",linksFor(data.labs,locale,3),"Describe what a prototype demonstrated and what remains open."),
    slide("future","Future Ambitions","Current published objectives and development milestones.",linksFor(data.now,locale,3),"Distinguish ambitions from completed work."),
    slide("contact","Contact","Continue the conversation through P-Tenq.",[{title:"Contact",href:href("/contact")},{title:"Collaboration enquiry",href:href("/collaborate")}],"Invite questions and direct visitors to the portfolio.")
  ];
  return <Presentation slides={presentation} exit={href("/")}/>;
}

async function PublicMilestones({route,locale,query}:{route:"roadmap"|"achievements";locale:Locale;query:Record<string,string|string[]|undefined>}){
  const base=approved(await entries(route,locale));
  const extra=route==="achievements"?[...approved(await entries("certifications",locale)),...approved(await entries("leadership",locale)),...approved(await entries("education",locale))]:[];
  const items=[...base,...extra];
  const categories=[...new Set(items.map(item=>item.category||item.kind))];
  const chosen=typeof query.category==="string"?query.category:"";
  const filtered=chosen?items.filter(item=>(item.category||item.kind)===chosen):items;
  return <>
    {!!items.length&&<form className="toolbar" method="get"><label>Category<select name="category" defaultValue={chosen}><option value="">All categories</option>
      {categories.map(category=><option key={category}>{category}</option>)}</select></label><div className="self-end"><Button type="submit">Filter</Button></div></form>}
    {filtered.length?<ol className="immersive-timeline">{filtered.map(item=><li key={item.id}>
      <p className="stage">{[item.stage,item.published_at?.slice(0,10)].filter(Boolean).join(" · ")}</p>
      <EntryCard entry={item} locale={locale}/>
      {item.kind==="achievements"&&item.file_id&&<Button asChild><Link prefetch={false} download
        href={"/api/achievements/"+item.slug+"/document?locale="+locale}>Download approved document</Link></Button>}
    </li>)}</ol>:<p className="empty">{items.length?"No milestones match this category.":"No verified milestones have been published."}</p>}
  </>;
}

export async function ExperiencePage({route,slug,locale,query,draftArtwork=false}:{
  route:ExperienceRoute;slug?:string;locale:Locale;query:Record<string,string|string[]|undefined>;draftArtwork?:boolean
}){
  const href=(path:string)=>localized(locale,path);
  const {flags,appearance}=await experienceSettings();
  const flag=routeFlags[route];
  const enabled=!flag||flags[flag];
  if(!enabled&&!["book-meeting","guestbook","newsletter"].includes(route))notFound();
  if(slug&&(route!=="playground"||!Object.hasOwn(experiments,slug)))notFound();
  const demo=slug?experiments[slug as Experiment]:undefined;
  const [label,title,description]=experienceRoutes[route];
  let body:React.ReactNode;
  if(route==="playground"){
    const settings=approved(await entries("playground",locale));
    if(demo&&settings.some(item=>item.slug===slug&&item.stage==="Disabled"))notFound();
    body=demo?<><Link className="text-link" href={href("/playground")}><ArrowLeft size={15}/>All experiments</Link><ExperimentLoader slug={slug as Experiment}/></>:
      <div className="feature-grid">{Object.entries(experiments).filter(([id])=>!settings.some(item=>item.slug===id&&item.stage==="Disabled"))
        .map(([id,[name,summary]])=><Link key={id} className="feature playground-teaser" href={href("/playground/"+id)}>
          <h3>{settings.find(item=>item.slug===id)?.title??name}</h3><p>{settings.find(item=>item.slug===id)?.summary||summary}</p><ArrowUpRight size={17}/></Link>)}</div>;
  }else if(route==="os"||route==="terminal"||route==="presentation"||route==="technology-universe"){
    const data=await portfolioData(locale);
    const known=[...coreLinks,...experienceLinks(flags)];
    if(route==="terminal")body=<Terminal locale={locale} data={terminalData(data)} links={known}/>;
    else if(route==="presentation")body=<PresentationRoute data={data} locale={locale}/>;
    else if(route==="technology-universe")body=<Universe technologies={technologyGroups(data.skills,data.projects,locale)}/>;
    else{
      const publicRepos=await publicClient()?.from("github_repositories").select("name,url").eq("approved",true).limit(8);
      const mini=(id:DesktopApp["id"],name:string,path:string,items:Entry[]):DesktopApp=>({id,name,href:href(path),content:<MiniList locale={locale} items={items}/>});
      const apps:DesktopApp[]=[
        mini("about","About Me","/about",data.about),mini("projects","Projects","/projects",data.projects),
        ...(flags.developer_terminal?[{id:"terminal" as const,name:"Terminal",href:href("/terminal"),content:<Terminal locale={locale} data={terminalData(data)} links={known}/>}]:[]),
        {id:"resume",name:"Resume",href:href("/resume"),content:<MiniList locale={locale} items={data.experience}/>},
        {id:"gallery",name:"Gallery",href:href("/gallery"),content:<Gallery items={data.gallery}/>},
        {id:"assistant",name:"P-Tenq AI"},
        mini("resources","File Explorer","/resources",data.resources),mini("journal","Engineering Journal","/journal",data.journal),
        {id:"courses",name:learningTitle[locale],href:href("/courses"),content:<ul className="os-list">
          {courseTopics.map(topic=><li key={topic}><Link className="text-link" prefetch={false} href={href("/courses")+"?topic="+topic+"#course-catalog"}>
            {learning[locale].topics[topic][0]}</Link></li>)}</ul>},
        {id:"github",name:"GitHub",href:href("/open-source"),content:publicRepos?.data?.length?<ul className="os-list">
          {publicRepos.data.map(repo=><li key={repo.name}><a className="text-link" href={repo.url}>{repo.name}</a></li>)}</ul>:<p className="empty">No approved repositories have synced.</p>},
        ...(flags.playground?[{id:"playground" as const,name:"Playground",href:href("/playground"),content:<ul className="os-list">
          {Object.entries(experiments).map(([id,[title]])=><li key={id}><Link className="text-link" href={href("/playground/"+id)}>{title}</Link></li>)}</ul>}]:[]),
        {id:"contact",name:"Contact",href:href("/contact"),content:contactEnabled?<ContactForm privacyUrl={href("/privacy")} locale={locale}/>:<p className="notice">Enquiry delivery is awaiting configuration.</p>},
        {id:"settings",name:"Settings"}
      ];
      body=<Desktop apps={apps} wallpaper={appearance.wallpaper} exit={href("/")}/>;
    }
  }else if(route==="card"){
    const [profile,about]=await Promise.all([findEntry("business-card","profile",locale),entries("about",locale)]);
    const card=profile?.status==="published"&&profile.verified?profile:undefined;
    const portrait=card?.media_url?card:approved(about).find(item=>item.media_url);
    const address=siteUrl+href("/");
    const qr=await QRCode.toDataURL(address,{width:230,margin:2,errorCorrectionLevel:"M"});
    body=<div className="business-card"><div><BrandLockup variant="monogram" draftArtwork={draftArtwork}/>
      <h2>{card?.title??"P-Tenq"}</h2><p>{card?.summary||"Portfolio and professional links."}</p>
      <div className="actions"><DownloadContact/>{card?.href&&<a className="button button-secondary" href={card.href}>Professional link <ExternalLink size={15}/></a>}</div>
      <ShareActions url={address} title={card?.title??"P-Tenq portfolio"} print/>
    </div><figure>{portrait?.media_url&&<Image src={portrait.media_url} alt={portrait.media_alt??"Approved profile image"} width={200} height={200}/>}
      <Image src={qr} alt="QR code linking to the P-Tenq portfolio" width={184} height={184} unoptimized/>
      <figcaption>{new URL(address).host}</figcaption>
    </figure></div>;
  }else if(route==="collaborate"){
    const stored=flags.project_estimator?await publicClient()?.from("experience_settings").select("configuration").eq("key","estimator").maybeSingle():null;
    const parsed=estimationSchema.safeParse(stored?.data?.configuration?.valueOf()&&
      typeof stored.data.configuration==="object"&&!Array.isArray(stored.data.configuration)?stored.data.configuration.rules:undefined);
    body=<CollaborationForm enabled={contactEnabled} rules={parsed.success?parsed.data:[]} privacy={href("/privacy")}/>;
  }else if(route==="book-meeting"){
    body=enabled?<div className="demo-panel"><p>The scheduling provider displays available appointments in your timezone and handles booking confirmation and cancellation.</p>
      <div className="actions">{bookingOptions().map(option=><Button key={option.title} variant="primary" asChild><a href={option.url}>{option.title}<ExternalLink size={15}/></a></Button>)}</div>
    </div>:<p className="notice">Online booking is unavailable. <Link className="text-link" href={href("/contact")}>Send an enquiry</Link></p>;
  }else if(route==="roadmap"||route==="achievements")body=<PublicMilestones route={route} locale={locale} query={query}/>;
  else if(route==="guestbook"){
    const list=enabled?await publicClient()?.from("guestbook_entries").select("id,display_name,message,approved_at")
      .eq("moderation_status","approved").order("approved_at",{ascending:false}).limit(30):null;
    body=enabled&&contactEnabled?<><GuestbookForm enabled/><h2 className="subhead">Guestbook messages</h2>
      {list?.data?.length?<ul className="entry-grid">{list.data.map(item=><li key={item.id} className="feature guestbook-entry">
        <h3>{item.display_name||"Visitor"}</h3><p>{item.message}</p><ReportEntry id={item.id}/>
      </li>)}</ul>:<p className="empty">No messages have been approved yet.</p>}</>:<p className="notice">The guestbook is currently unavailable.</p>;
  }else{
    const manage=typeof query.manage==="string"?query.manage:undefined;
    const confirm=typeof query.confirm==="string"?query.confirm:undefined;
    body=manage&&contactEnabled?<NewsletterForm enabled kind="manage" token={manage}/>:
      confirm&&enabled&&contactEnabled?<NewsletterForm enabled kind="confirm" token={confirm}/>:
      enabled&&newsletterReady?<NewsletterForm enabled/>:<p className="notice">Newsletter subscriptions are currently unavailable.</p>;
  }
  return <div className={`site-width page immersive-page immersive-page-${route}`}>
    <header className="page-head"><p className="eyebrow">{label}</p><h1>{demo?.[0]??title}</h1><p>{demo?.[1]??description}</p></header>
    {body}
  </div>;
}
