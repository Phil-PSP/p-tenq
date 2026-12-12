import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import Markdown from "react-markdown";
import { Home } from "@/components/home";
import { Button } from "@/components/ui/button";
import { EntryCard } from "@/components/entry-card";
import { ProjectList } from "@/components/project-list";
import { ContactForm } from "@/components/contact-form";
import { Gallery } from "@/components/gallery";
import { PrintButton } from "@/components/print-button";
import { ArticleBody,Highlight } from "@/components/article-body";
import { ExperiencePage } from "@/components/immersive/experience-page";
import { ArchitectureExplorer } from "@/components/immersive/architecture";
import { CaseStudyFullscreen,ShareActions } from "@/components/immersive/professional";
import { GitHubActivity } from "@/components/immersive/github-activity";
import {experienceRoutes,type ExperienceRoute} from "@/lib/immersive/model";
import {experiments,type Experiment} from "@/lib/immersive/playground";
import {readDiagram} from "@/lib/immersive/architecture";
import { messages } from "@/i18n/messages";
import { sectionCopy } from "@/i18n/sections";
import { localized } from "@/i18n/routing";
import { detailSections,journalSeries,locales,sections,type Section,type Locale,type Entry } from "@/lib/content/model";
import { entries,findEntry,searchPublished } from "@/lib/content/repository";
import { editorialPhoto } from "@/lib/content/editorial-photo";
import { contactEnabled,localDrafts,siteUrl } from "@/lib/config";
import { searchSchema } from "@/lib/forms";
import { publicClient } from "@/lib/supabase/server";
import { activeResume } from "@/lib/documents";

type Params={locale:Locale;segments?:string[]};
type Queries=Record<string,string|string[]|undefined>;
type Props={params:Promise<Params>;searchParams:Promise<Queries>};
const value=(query:Queries,key:string)=>typeof query[key]==="string"?query[key].slice(0,120):"";
const pathOf=(segments:string[])=>segments.length?"/"+segments.join("/"):"/";

export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {locale,segments=[]}=await params;
  const [section,slug]=segments;
  const path=pathOf(segments);
  if(section&&Object.hasOwn(experienceRoutes,section)){
    const copy=experienceRoutes[section as ExperienceRoute];
    const demo=section==="playground"&&slug&&Object.hasOwn(experiments,slug)?experiments[slug as Experiment]:null;
    return {title:demo?demo[0]:copy[0],description:demo?demo[1]:copy[2],alternates:{canonical:localized(locale,path)},
      robots:localDrafts||section==="newsletter"?{index:false,follow:false}:undefined};
  }
  const seo=await findEntry("seo",segments.join("-")||"home",locale);
  const dynamic=slug&&detailSections.some(key=>key===section)?await findEntry(section as Entry["kind"],slug,locale):null;
  const sectionMeta=section&&Object.hasOwn(sections,section)?sectionCopy(locale,section as Section):null;
  const t=messages[locale]??messages.en;
  const localizedTitle=section==="about"?t.about:section==="projects"?t.work:section==="contact"?t.contact:
    section==="search"?t.search:section==="resume"?t.resume:section==="services"?t.services:undefined;
  const title=seo?.title||dynamic?.title||localizedTitle||sectionMeta?.[0]||"P-Tenq — Qhophi Etornam";
  const description=seo?.summary||dynamic?.summary||sectionMeta?.[2]||t.intro;
  const socialImage=dynamic?.media_url?{url:dynamic.media_url,alt:dynamic.media_alt}:
    !section?{url:editorialPhoto.src,alt:t.editorialPhotoAlt}:undefined;
  return {title,description,alternates:{canonical:localized(locale,path),
    languages:Object.fromEntries(locales.map(language=>[language,localized(language,path)]))},
    openGraph:{title,description,url:localized(locale,path),siteName:"P-Tenq",type:section==="journal"&&slug?"article":"website",locale,
      images:socialImage?[socialImage]:undefined},
    twitter:{card:socialImage?"summary_large_image":"summary",title,description,images:socialImage?[socialImage]:undefined},
    robots:localDrafts||section==="search"?{index:false,follow:false}:undefined};
}

function EntryList({items,locale}:{items:Entry[];locale:Locale}) {
  if(!items.length) return <p className="empty">{messages[locale].empty}</p>;
  return <div className="entry-grid">{items.map(item=><EntryCard key={item.id} entry={item} locale={locale}/>)}</div>;
}

function Fallback({locale,items}:{locale:Locale;items:Entry[]}){
  return locale!=="en"&&items.some(item=>item.locale!==locale)?<p className="notice">{messages[locale].fallback}</p>:null;
}

async function Recruiter({locale,recruiter}:{locale:Locale;recruiter:boolean}){
  const [resume,about,...lists]=await Promise.all([activeResume(locale),entries("about",locale),...(["experience","education","leadership","skills","projects","certifications"] as const)
    .map(kind=>entries(kind,locale))]);
  return <>
    <div className="actions" style={{marginTop:0,marginBottom:20}}>
      {resume?<Button variant="primary" asChild><a href={`/api/resume/download?locale=${locale}`}><Download size={17}/>Download approved CV ({resume.locale.toUpperCase()})</a></Button>:
        <p className="empty">An approved CV is currently unavailable.</p>}
      {recruiter?<PrintButton/>:<Button asChild><Link href={localized(locale,"/recruiter")}>{messages[locale].recruiter}</Link></Button>}
      <Button asChild><Link href={localized(locale,"/contact")}>{messages[locale].contact}</Link></Button>
    </div>
    {recruiter&&<ShareActions url={siteUrl+localized(locale,"/recruiter")} title="Recruiter overview · Qhophi Etornam"/>}
    {about[0]?.summary&&<div className="prose" lang={about[0].locale}><p>{about[0].summary}</p></div>}
    {lists.map((items,index)=><section key={index}><h2 className="subhead">{["Experience","Education","Leadership","Technical skills","Selected projects","Certifications"][index]}</h2>
      <Fallback locale={locale} items={items}/><EntryList items={items.slice(0,index>2?4:3)} locale={locale}/></section>)}
  </>;
}

async function SectionContent({section,locale,query}:{section:Section;locale:Locale;query:Queries}) {
  const href=(path:string)=>localized(locale,path);
  const t=messages[locale];
  if (section==="contact") return contactEnabled?<ContactForm privacyUrl={href("/privacy")}/>:
    <div className="notice"><p>The enquiry form is awaiting service configuration.</p><a className="underline" href="https://github.com/Phil-PSP">View the public GitHub profile</a></div>;
  if (section==="resume"||section==="recruiter") return <Recruiter locale={locale} recruiter={section==="recruiter"}/>;
  if (section==="search") {
    const search=searchSchema.parse(value(query,"q"));
    const results=search?await searchPublished(search,locale):[];
    const matching=search?(Object.keys(sections) as Section[]).filter(key=>key!=="search"&&sectionCopy(locale,key).join(" ").toLowerCase().includes(search.toLowerCase())):[];
    return <><form method="get" className="toolbar"><label>{t.search}<input type="search" name="q" maxLength={120} placeholder={t.searchPlaceholder} defaultValue={search}/></label>
      <div style={{alignSelf:"end"}}><Button variant="primary" type="submit">{t.search}</Button></div></form>
      {!!search&&<p role="status" className="notice">{results.length+matching.length} results</p>}
      <ul className="entry-grid">{matching.map(key=><li key={key}><Link className="admin-card block" href={href("/"+key)}>{sectionCopy(locale,key)[0]}</Link></li>)}
      {results.map(item=><li key={item.id}><Link className="admin-card block" href={href(item.link)}><strong><Highlight value={item.title} query={search}/></strong>
        <p><Highlight value={item.summary} query={search}/></p></Link></li>)}</ul></>;
  }
  if (section==="privacy"||section==="terms") return <div className="prose">
    {section==="privacy"?<><p>Draft for owner review. If the enquiry form is enabled, submitted details are stored to respond to the request. The public form does not expose the inbox.</p>
    <p>When enabled, optional analytics aggregate approved events by day and page without storing raw IP addresses in analytics records. The AI assistant processes questions through the configured model provider.</p>
    <p>Guestbook submissions are held for moderation. Approved posts display the submitted message and optional display name. The newsletter stores your email, consent and preferences, confirms the address by email, and provides an unsubscribe link.</p>
    <p>Contact P-Tenq through the enquiry page for privacy requests. Hosting and configured providers may process operational logs.</p></>:
    <><p>Draft for owner review. The portfolio describes professional work, technology interests and experiments. Project availability and development stage are stated on each approved project page.</p>
    <p>Third-party repositories and resources retain their own licenses. Follow their terms when reusing their content.</p></>}
  </div>;
  if (section==="open-source") {
    const {data}=await publicClient()?.from("github_repositories").select("*").eq("approved",true).order("stars",{ascending:false}).limit(50)??{data:null};
    return <><Button asChild><a href="https://github.com/Phil-PSP">GitHub profile<ArrowUpRight size={16}/></a></Button>
      <div className="section-block">{data?.length?<GitHubActivity repos={data}/>:<p className="empty">No public repositories have been selected and synced.</p>}</div></>;
  }
  if (section==="journey"){
    const lists=await Promise.all((["education","experience","leadership"] as const).map(kind=>entries(kind,locale)));
    return <>{lists.map((items,index)=><section key={index}><h2 className="subhead">{["Education","Experience","Leadership"][index]}</h2>
      <Fallback locale={locale} items={items}/><EntryList items={items} locale={locale}/></section>)}</>;
  }
  const kind=section==="case-studies"?"projects":section;
  const items=await entries(kind,locale);
  if (section==="projects"||section==="case-studies") return <><Fallback locale={locale} items={items}/>
    <ProjectList items={items} locale={locale} query={value(query,"q")} category={value(query,"category")} stage={value(query,"stage")} path={"/"+section}
      technology={value(query,"technology")} order={value(query,"order")} page={/^\d{1,3}$/.test(value(query,"page"))?Number(value(query,"page")):1}/></>;
  if (section==="gallery") return <Gallery items={items}/>;
  if (section==="journal"){
    const seriesNames=[...new Set(items.filter(item=>item.status==="published").map(item=>journalSeries(item.tags)).filter(Boolean))];
    const selected=value(query,"series");
    const shown=selected?items.filter(item=>item.status==="published"&&journalSeries(item.tags)===selected):items;
    return <>{!!seriesNames.length&&<form className="toolbar" method="get">
      <label>Article series<select name="series" defaultValue={selected}><option value="">All articles</option>
        {seriesNames.map(name=><option key={name}>{name}</option>)}</select></label><div className="self-end"><Button type="submit">Filter articles</Button></div>
    </form>}<Fallback locale={locale} items={shown}/><EntryList items={shown} locale={locale}/></>;
  }
  if (section==="about"||section==="philosophy") return <><Fallback locale={locale} items={items}/>
    {items.length?items.map(item=><article className="prose" key={item.id} lang={item.locale}>
      <h2>{item.title}</h2><Markdown disallowedElements={["img"]}>{item.body}</Markdown></article>):<p className="empty">{t.empty}</p>}
    <div className="actions"><Button asChild><Link href={href(section==="about"?"/journey":"/labs")}>{section==="about"?t.aboutCta:"Explore the labs"}</Link></Button></div></>;
  if (section==="resources") return items.length?<div className="entry-grid">{items.map(item=><article key={item.id} className="admin-card">
    <h2>{item.title}</h2><p>{item.summary}</p><div className="prose"><Markdown disallowedElements={["img"]}>{item.body}</Markdown></div>
    {item.file_id&&<Button asChild><a href={"/api/resources/"+item.slug+"?locale="+locale}>Download<Download size={14}/></a></Button>}
    {item.href&&<Button asChild><a href={item.href.startsWith("/")?href(item.href):item.href}>Open resource<ArrowUpRight size={14}/></a></Button>}
  </article>)}</div>:<p className="empty">{t.empty}</p>;
  return <><Fallback locale={locale} items={items}/><EntryList items={items} locale={locale}/></>;
}

async function Detail({section,slug,locale}:{section:typeof detailSections[number];slug:string;locale:Locale}) {
  const item=await findEntry(section,slug,locale);
  if(!item) notFound();
  const collection=await entries(section,locale);
  const related=collection.filter(entry=>entry.id!==item.id&&entry.status===item.status&&
    (entry.category===item.category&&Boolean(entry.category)||entry.tags.some(tag=>item.tags.includes(tag)))).slice(0,3);
  const count=Math.max(1,Math.ceil(item.body.trim().split(/\s+/).length/225));
  const [diagramEntry,changelog]=section==="projects"?await Promise.all([findEntry("project-architecture",slug,locale),entries("project-changelog",locale)]):[null,[]];
  const diagram=diagramEntry?.status==="published"&&diagramEntry.verified&&["Implemented","Proposed"].includes(diagramEntry.stage)?readDiagram(diagramEntry.body):null;
  const releases=changelog.filter(entry=>entry.category===slug&&entry.status==="published"&&entry.verified);
  const screenshots=section==="projects"?(await entries("gallery",locale)).filter(asset=>asset.status==="published"&&asset.verified&&asset.category===slug&&asset.media_url):[];
  const articles=section==="journal"?collection.filter(article=>article.status==="published").sort((a,b)=>(b.published_at??"").localeCompare(a.published_at??"")):[];
  const series=section==="journal"&&item.status==="published"?journalSeries(item.tags):"";
  const sequence=series?articles.filter(article=>journalSeries(article.tags)===series):articles;
  const readingIndex=sequence.findIndex(article=>article.id===item.id);
  return <article id={section==="projects"?"case-study":undefined} className="site-width page">
    <Link className="button button-quiet" href={localized(locale,"/"+section)}><ArrowLeft size={16}/>{sectionCopy(locale,section)[0]}</Link>
    <header className="page-head">
      <p className="eyebrow">{item.category||sectionCopy(locale,section)[0]}{item.stage&&" · "+item.stage}</p>
      <h1>{item.title}</h1><p>{item.summary}</p>
      {section==="journal"&&<p>{item.published_at&&Intl.DateTimeFormat(locale,{dateStyle:"medium",timeZone:"UTC"}).format(new Date(item.published_at))} · {count} min read</p>}
    </header>
    {section==="projects"&&<div className="actions" style={{marginBottom:16}}><CaseStudyFullscreen/></div>}
    <Fallback locale={locale} items={[item]}/>
    {item.media_url&&<div className={section==="projects"?"hero-art project-device":"hero-art"} style={{marginBottom:23,maxWidth:800}}><Image src={item.media_url} alt={item.media_alt??""} fill sizes="(max-width:680px) 95vw, 760px"/></div>}
    {item.body?<ArticleBody body={item.body} locale={item.locale} toc={section!=="labs"} journal={section==="journal"} slug={slug}/>:<p className="empty">{messages[locale].empty}</p>}
    {diagram&&<ArchitectureExplorer diagram={diagram} status={diagramEntry?.stage==="Implemented"?"Implemented":"Proposed"}/>}
    {!!screenshots.length&&<section><h2 className="subhead">Project screenshots</h2><Gallery items={screenshots}/></section>}
    {!!releases.length&&<section><h2 className="subhead">Development timeline</h2><ol className="immersive-timeline">{releases.map(release=><li key={release.id}>
      <p className="stage">{[release.stage,release.published_at?.slice(0,10)].filter(Boolean).join(" · ")}</p><h3>{release.title}</h3><p>{release.summary}</p>
      <div className="prose"><Markdown disallowedElements={["img"]}>{release.body}</Markdown></div></li>)}</ol></section>}
    {!!item.tags.length&&<ul className="tags">{item.tags.map((tag,index)=><li key={tag+index}>{tag}</li>)}</ul>}
    {item.href&&<div className="actions"><Button asChild><a href={item.href.startsWith("/")?localized(locale,item.href):item.href}>Project link<ArrowUpRight size={15}/></a></Button></div>}
    {section!=="labs"&&<ShareActions url={siteUrl+localized(locale,"/"+section+"/"+slug)} title={item.title}/>}
    {readingIndex>=0&&<nav className="actions" aria-label="Related article navigation">
      {series&&<Link className="text-link" href={localized(locale,"/journal")+"?series="+encodeURIComponent(series)}>{series}</Link>}
      {sequence[readingIndex-1]&&<Link className="text-link" href={localized(locale,"/journal/"+sequence[readingIndex-1].slug)}>Newer article</Link>}
      {sequence[readingIndex+1]&&<Link className="text-link" href={localized(locale,"/journal/"+sequence[readingIndex+1].slug)}>Older article</Link>}
    </nav>}
    {!!related.length&&<section><h2 className="subhead">Related {section==="journal"?"articles":section==="labs"?"experiments":"projects"}</h2>
      <EntryList items={related} locale={locale}/></section>}
  </article>;
}

export default async function Page({params,searchParams}:Props){
  const {locale,segments=[]}=await params;
  if(!locales.includes(locale)) notFound();
  const [section,slug]=segments;
  if (!section) {
    const structured={"@context":"https://schema.org","@type":"Person",name:"Qhophi Etornam",url:siteUrl,sameAs:["https://github.com/Phil-PSP"]};
    return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replaceAll("<","\\u003c")}}/><Home locale={locale}/></>;
  }
  if(Object.hasOwn(experienceRoutes,section)){
    if(segments.length>2)notFound();
    return <ExperiencePage route={section as ExperienceRoute} slug={slug} locale={locale} query={await searchParams}/>;
  }
  if(!Object.hasOwn(sections,section)||segments.length>2) notFound();
  const key=section as Section;
  if (slug) {
    if (!detailSections.some(value=>value===key)||!/^[a-z0-9-]{1,90}$/.test(slug)) notFound();
    return <Detail section={key as typeof detailSections[number]} locale={locale} slug={slug}/>;
  }
  const [label,title,description]=sectionCopy(locale,key);
  return <div className="site-width page"><header className="page-head"><p className="eyebrow">{label}</p><h1>{title}</h1><p>{description}</p></header>
    <Suspense fallback={<p role="status">Loading content…</p>}><SectionContent section={key} locale={locale} query={await searchParams}/></Suspense></div>;
}
