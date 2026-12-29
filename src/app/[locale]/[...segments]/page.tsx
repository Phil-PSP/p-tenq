import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import Markdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { EntryCard } from "@/components/entry-card";
import { ProjectList } from "@/components/project-list";
import { ContactForm } from "@/components/contact-form";
import { Gallery } from "@/components/gallery";
import { entryVisual, VisualFigure } from "@/components/visual-media";
import { LabsExperience, companyExperience } from "@/components/company-experience";
import { articlePhoto, articleFallbacks, stockPhoto } from "@/lib/content/visual-assets";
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
import { homeCopy } from "@/i18n/home";
import { learning, learningTitle } from "@/i18n/learning";
import { sectionCopy } from "@/i18n/sections";
import { localized } from "@/i18n/paths";
import { detailSections,journalSeries,locales,readingMinutes,sections,type Section,type Locale,type Entry } from "@/lib/content/model";
import { entries,findEntry,searchPreview,loadRecruiterContent } from "@/lib/content/repository";
import { businessIntakeEnabled,contactEnabled,localDrafts,siteUrl } from "@/lib/config";
import { searchSchema } from "@/lib/forms";
import { publicClient } from "@/lib/supabase/server";
import { businessCopy, businessPaths, type BusinessKey } from "@/i18n/business";
import { businessDescription, BusinessPageHead, CatalogPage, CompanyPage, FaqPage, isCatalogKind, StructuredData } from "@/components/business-page";
import { BusinessLink } from "@/components/business-home";
import { catalogEntries } from "@/lib/business/public";
import { BusinessIntake } from "@/components/business-intake";
import { EnquiryChannels, hasEnquiryChannel } from "@/components/enquiry-channels";
import { Home } from "@/components/home";
import { ServiceDetailPage, ServicesPage } from "@/components/services/services-page";
import { experienceLinks, routeFlags } from "@/lib/immersive/model";
import { experienceSettings } from "@/lib/immersive/settings";
import { approvedBrand } from "@/lib/content/published-brand";
import { emptyBusinessLinks, indexedLocales } from "@/lib/content/discovery";
import { approvedFounder } from "@/lib/business/founder-profile";
import { builtInServiceBySlug, servicesPageContent } from "@/lib/business/services-content";
import { solutionBySlug } from "@/lib/business/solutions-content";
import { SolutionsOverview, SolutionDetail } from "@/components/solutions/solutions-page";
import "../../immersive-features.css";
import { marketPage, marketPages } from "@/lib/business/market";
import { MarketCentre } from "@/components/market-centre";

type Params={locale:Locale;segments:string[]};
type Queries=Record<string,string|string[]|undefined>;
type Props={params:Promise<Params>;searchParams:Promise<Queries>};
const value=(query:Queries,key:string)=>typeof query[key]==="string"?query[key].slice(0,120):"";
const companyPages={founder:"founder",philosophy:"philosophy"} as const;
const labAliases={terminal:"terminal",playground:"playground",workspace:"os"} as const;
const businessPages=["company","work","insights","quote","consultation","estimator","faq","contact","labs"] as const;
const sectionPatch=(section:string)=>section==="request-quote"?"quote":section==="project-estimator"?"estimator":section;
const relocatedSections=new Set(["about","projects","case-studies","journal","philosophy"]);

export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {locale,segments}=await params;
  if(!locales.includes(locale)) notFound();
  const [section,slug]=segments;
  const path="/"+segments.join("/");
  const market=marketPage(path);
  if(market) return {title:market.title,description:market.summary,alternates:{canonical:localized("en",path)},robots:localDrafts||locale!=="en"?{index:false,follow:!localDrafts}:undefined,openGraph:{title:market.title,description:market.summary,url:localized("en",path),siteName:"P-TENQ",type:"website"}};
  const mapped=sectionPatch(section);
  const c=businessCopy(locale);
  const company=section==="company"&&slug&&Object.hasOwn(companyPages,slug)?companyPages[slug as keyof typeof companyPages]:null;
  const builtInSolution=section==="solutions"&&slug?solutionBySlug(slug):undefined;
  const catalogResult=isCatalogKind(section)&&section!=="services"&&slug&&!builtInSolution?(await catalogEntries(section,locale)):null;
  const catalog=catalogResult?.entries.find(item=>item.slug===slug)??null;
  const builtInService=section==="services"&&slug?builtInServiceBySlug(locale,slug):undefined;
  const aliased=slug&&section==="labs"&&Object.hasOwn(labAliases,slug)?experienceRoutes[labAliases[slug as keyof typeof labAliases]]:null;
  const editorial=slug&&(section==="work"||section==="insights")?await findEntry(section==="work"?"projects":"journal",slug,locale):null;
  const businessKey=company??(isCatalogKind(section)?section:businessPages.find(item=>item===mapped));
  if(section==="solutions"&&!slug){
    const title="Intelligent Business & Enterprise Solutions | P-TENQ";
    const description="Discover intelligent business solutions including enterprise ERP, workflow automation, project management, digital commerce, business intelligence, workforce management, fleet tracking, inventory management and connected IT infrastructure.";
    const canonical=localized(locale,"/solutions");
    return {title,description,alternates:{canonical,languages:Object.fromEntries(locales.map(language=>[language,localized(language,"/solutions")]))},robots:localDrafts?{index:false,follow:false}:undefined,
      openGraph:{title,description,url:canonical,siteName:"P-Tenq",locale,type:"website",images:["/images/solutions/operations-flow.webp"]},
      twitter:{card:"summary_large_image",title,description,images:["/images/solutions/operations-flow.webp"]}};
  }
  if(builtInSolution){
    const canonicalPath="/solutions/"+builtInSolution.slug;
    const canonical=localized(locale,canonicalPath);
    return {title:builtInSolution.title+" | P-TENQ",description:builtInSolution.summary,
      alternates:{canonical,languages:Object.fromEntries(locales.map(language=>[language,localized(language,canonicalPath)]))},robots:localDrafts?{index:false,follow:false}:undefined,
      openGraph:{title:builtInSolution.title,description:builtInSolution.summary,url:canonical,siteName:"P-Tenq",locale,type:"website",images:["/images/solutions/operations-flow.webp"]},
      twitter:{card:"summary_large_image",title:builtInSolution.title,description:builtInSolution.summary,images:["/images/solutions/operations-flow.webp"]}};
  }
  if(section==="services"&&!slug){
    const content=servicesPageContent(locale);
    const title=content.hero.heading+" "+content.hero.accent+" | P-TENQ";
    const description=content.hero.description;
    const canonical=localized(locale,"/services");
    return {title,description,alternates:{canonical,languages:Object.fromEntries(locales.map(language=>[language,localized(language,"/services")]))},robots:localDrafts?{index:false,follow:false}:undefined,
      openGraph:{title,description,url:canonical,siteName:"P-Tenq",locale,type:"website"},
      twitter:{card:"summary",title,description}};
  }
  if(builtInService){
    const canonicalPath="/services/"+builtInService.slug;
    const canonical=localized(locale,canonicalPath);
    return {title:builtInService.title+" | P-TENQ",description:builtInService.summary,
      alternates:{canonical,languages:Object.fromEntries(locales.map(language=>[language,localized(language,canonicalPath)]))},
      robots:localDrafts?{index:false,follow:false}:undefined,
      openGraph:{title:builtInService.title,description:builtInService.summary,url:canonical,siteName:"P-Tenq",locale,type:"website"},
      twitter:{card:"summary",title:builtInService.title,description:builtInService.summary}};
  }
  if(company==="founder"&&!localDrafts){
    const founder=approvedFounder(locale);
    if(founder&&!(await entries("about",locale).catch(()=>[])).some(item=>item.verified&&item.status==="published")){
      const title=[founder.name,founder.role].filter(Boolean).join(" — ");
      const canonical=localized(locale,path);
      const languages=await indexedLocales(path);
      const images=founder.portrait?[{url:founder.portrait.src,alt:founder.portrait.alt?.[locale]??founder.name}]:undefined;
      return {title,description:founder.summary,alternates:{canonical,languages:Object.fromEntries(languages.map(language=>[language,localized(language,path)]))},
        openGraph:{title,description:founder.summary,url:canonical,siteName:"P-Tenq",locale,type:"profile",images},twitter:{card:"summary",title,description:founder.summary,images}};
    }
  }
  if(businessKey){
    const title=catalog?.title??editorial?.title??aliased?.[0]??c.labels[businessKey];
    const description=catalog?.summary??editorial?.summary??aliased?.[2]??businessDescription(locale,businessKey);
    const canonical=localized(locale,path);
    const record=editorial??catalog?.entry;
    const lab=section==="labs"&&slug&&!aliased?await findEntry("labs",slug,locale):null;
    const [brand,languages]=await Promise.all([approvedBrand(locale),indexedLocales(path,record??lab??undefined)]);
    const indexable=languages.includes(locale)&&(!slug||Boolean(record||lab||company||aliased));
    const social={url:editorial?.media_url??catalog?.entry?.media_url??brand.social??"/editorial/enterprise-architecture.webp",alt:editorial?.media_alt??catalog?.entry?.media_alt??""};
    return {title,description,alternates:{canonical,languages:Object.fromEntries(languages.map(language=>[language,localized(language,path)]))},
      robots:indexable?undefined:{index:false,follow:!localDrafts},
      openGraph:{title,description,url:canonical,siteName:"P-Tenq",locale,type:section==="insights"&&slug?"article":"website",images:[social]},
      twitter:{card:"summary_large_image",title,description,images:[social]}};
  }
  if(Object.hasOwn(experienceRoutes,section)){
    const copy=experienceRoutes[section as ExperienceRoute];
    const demo=section==="playground"&&slug&&Object.hasOwn(experiments,slug)?experiments[slug as Experiment]:null;
    return {title:demo?demo[0]:copy[0],description:demo?demo[1]:copy[2],alternates:{canonical:localized(locale,path)},
      robots:localDrafts||section==="newsletter"?{index:false,follow:false}:undefined};
  }
  const seo=await findEntry("seo",segments.join("-"),locale);
  const dynamic=slug&&detailSections.some(key=>key===section)?await findEntry(section as Entry["kind"],slug,locale):null;
  const sectionMeta=Object.hasOwn(sections,section)?sectionCopy(locale,section as Section):null;
  const t=messages[locale]??messages.en;
  const localizedTitle=section==="about"?t.about:section==="projects"?t.work:section==="contact"?t.contact:
    section==="search"?t.search:section==="resume"?t.resume:section==="services"?t.services:undefined;
  const title=seo?.title||dynamic?.title||localizedTitle||sectionMeta?.[0]||"P-Tenq";
  const description=seo?.summary||dynamic?.summary||sectionMeta?.[2]||t.intro;
  const socialImage=dynamic?.media_url?{url:dynamic.media_url,alt:dynamic.media_alt}:undefined;
  const languages=await indexedLocales(path,dynamic||undefined);
  return {title,description,alternates:{canonical:localized(locale,path),
    languages:Object.fromEntries(languages.map(language=>[language,localized(language,path)]))},
    openGraph:{title,description,url:localized(locale,path),siteName:"P-Tenq",type:section==="journal"&&slug?"article":"website",locale,
      images:socialImage?[socialImage]:undefined},
    twitter:{card:socialImage?"summary_large_image":"summary",title,description,images:socialImage?[socialImage]:undefined},
    robots:languages.includes(locale)?undefined:{index:false,follow:!localDrafts}};
}

function EntryList({items,locale}:{items:Entry[];locale:Locale}) {
  if(!items.length) return <p className="empty">{messages[locale].empty}</p>;
  const photos=articleFallbacks(items);
  return <div className="entry-grid">{items.map(item=><EntryCard key={item.id} entry={item} locale={locale} editorialPhoto={photos.get(item.slug)??null}/>)}</div>;
}

function Fallback({locale,items}:{locale:Locale;items:Entry[]}){
  return locale!=="en"&&items.some(item=>item.locale!==locale)?<p className="notice">{messages[locale].fallback}</p>:null;
}

async function Recruiter({locale,recruiter}:{locale:Locale;recruiter:boolean}){
  const groups=["experience","education","leadership","skills","projects","certifications"] as const;
  const {resume,about,lists}=await loadRecruiterContent(locale);
  if(!localDrafts&&!about.length&&!resume) notFound();
  const visible=lists.map((items,index)=>index===groups.length-1?items.filter(item=>item.verified&&item.status==="published"):items);
  return <>
    <div className="actions" style={{marginTop:0,marginBottom:20}}>
      {resume&&<Button variant="primary" asChild><a href={`/api/resume/download?locale=${locale}`}><Download size={17}/>{{en:"Download CV",fr:"Télécharger le CV",de:"Lebenslauf herunterladen"}[locale]} ({resume.locale.toUpperCase()})</a></Button>}
      {recruiter?<PrintButton/>:about.length>0&&<Button asChild><Link href={localized(locale,"/recruiter")}>{messages[locale].recruiter}</Link></Button>}
      <Button asChild><Link href={localized(locale,"/contact")}>{messages[locale].contact}</Link></Button>
    </div>
    {recruiter&&<ShareActions url={siteUrl+localized(locale,"/recruiter")} title="Recruiter overview · P-Tenq"/>}
    {about[0]?.summary&&<div className="prose" lang={about[0].locale}><p>{about[0].summary}</p></div>}
    {visible.map((items,index)=>items.length>0&&<section key={groups[index]}><h2 className="subhead">{sectionCopy(locale,groups[index])[0]}</h2>
      <Fallback locale={locale} items={items}/><EntryList items={items.slice(0,index>2?4:3)} locale={locale}/></section>)}
  </>;
}

async function SectionContent({section,locale,query}:{section:Section;locale:Locale;query:Queries}) {
  const href=(path:string)=>localized(locale,path);
  const t=messages[locale];
  const home=homeCopy(locale);
  if (section==="contact") {
    if(!contactEnabled) return hasEnquiryChannel?null:<p>{home.contactSetup}</p>;
    const isDemo=value(query,"enquiry")==="demo";
    const product=isDemo&&value(query,"product")?(await catalogEntries("products",locale)).entries.find(item=>item.entry&&item.slug===value(query,"product")):null;
    const demoText={en:"Demonstration request",fr:"Demande de démonstration",de:"Demo-Anfrage"}[locale];
    return <ContactForm privacyUrl={href("/privacy")} locale={locale} initialType={isDemo?"Business Collaboration":undefined}
      initialSubject={isDemo?[demoText,product?.title].filter(Boolean).join(" · "):undefined}/>;
  }
  if (section==="resume"||section==="recruiter") return <Recruiter locale={locale} recruiter={section==="recruiter"}/>;
  if (section==="search") {
    const search=searchSchema.parse(value(query,"q"));
    const [results,hidden]=await Promise.all([search?searchPreview(search,locale):Promise.resolve([]),emptyBusinessLinks(locale)]);
    const marketing=Object.keys(businessPaths) as BusinessKey[];
    const copy=businessCopy(locale);
    const navigation=[
      ...marketing.filter(key=>key!=="estimator"&&!hidden.some(item=>item===key)).map(key=>({path:businessPaths[key],title:key==="founder"&&approvedFounder(locale)?`${copy.labels[key]} — ${approvedFounder(locale)!.name}`:copy.labels[key],description:businessDescription(locale,key)})),
      ...(Object.keys(sections) as Section[]).filter(key=>!relocatedSections.has(key)&&!["search","privacy","terms"].includes(key)&&
        !marketing.some(marketingKey=>businessPaths[marketingKey]==="/"+key)).map(key=>{
        const [title,,description]=sectionCopy(locale,key);
        return {path:"/"+key,title,description};
      }),
    ];
    const marketNavigation=marketPages.map(item=>({path:item.path,title:item.title,description:item.summary}));
    const combined=[...marketNavigation,...navigation.filter(item=>!marketNavigation.some(page=>page.path===item.path))];
    const matching=search?combined.filter(page=>[page.title,page.description].join(" ").toLocaleLowerCase(locale).includes(search.toLocaleLowerCase(locale))):[];
    return <><form method="get" className="toolbar"><label>{t.search}<input type="search" name="q" maxLength={120} placeholder={t.searchPlaceholder} defaultValue={search}/></label>
      <div style={{alignSelf:"end"}}><Button variant="primary" type="submit">{t.search}</Button></div></form>
      {!!search&&<p role="status" className="notice">{results.length+matching.length} results</p>}
      <ul className="entry-grid">{matching.map(page=><li key={page.path}><Link className="admin-card block" href={href(page.path)}>{page.title}</Link></li>)}
      {results.map(item=><li key={item.id}><Link className="admin-card block" href={href(item.link)}><strong><Highlight value={item.title} query={search}/></strong>
        <p><Highlight value={item.summary} query={search}/></p></Link></li>)}</ul></>;
  }
  if (section==="privacy"||section==="terms") {
    const policy=await findEntry("settings",section==="privacy"?"privacy-policy":"terms-of-service",locale);
    if(policy?.verified&&policy.status==="published"&&policy.body) return <><Fallback items={[policy]} locale={locale}/>
      <article className="prose" lang={policy.locale}><Markdown disallowedElements={["img"]}>{policy.body}</Markdown></article></>;
    if(!localDrafts) notFound();
    return <div className="prose">
    {section==="privacy"?<><p>Draft for owner review. If the enquiry form is enabled, submitted details are stored to respond to the request. The public form does not expose the inbox.</p>
    <p>When enabled, optional analytics aggregate approved events by day and page without storing raw IP addresses in analytics records. The AI assistant processes questions through the configured model provider.</p>
    <p>Guestbook submissions are held for moderation. Approved posts display the submitted message and optional display name. The newsletter stores your email, consent and preferences, confirms the address by email, and provides an unsubscribe link.</p>
    <p>Contact P-Tenq through the enquiry page for privacy requests. Hosting and configured providers may process operational logs.</p></>:
    <><p>Draft for owner review. The portfolio describes professional work, technology interests and experiments. Project availability and development stage are stated on each approved project page.</p>
    <p>Third-party repositories and resources retain their own licenses. Follow their terms when reusing their content.</p></>}
  </div>;
  }
  if (section==="open-source") {
    const {data}=await publicClient()?.from("github_repositories").select("*").eq("approved",true).order("stars",{ascending:false}).limit(50)??{data:null};
    return <div className="section-block">{data?.length?<GitHubActivity repos={data}/>:<p className="empty">No public repositories have been selected and synced.</p>}</div>;
  }
  if (section==="journey"){
    const lists=await Promise.all((["education","experience","leadership"] as const).map(kind=>entries(kind,locale)));
    return <>{lists.map((items,index)=><section key={index}><h2 className="subhead">{["Education","Experience","Leadership"][index]}</h2>
      <Fallback locale={locale} items={items}/><EntryList items={items} locale={locale}/></section>)}</>;
  }
  const kind=section==="case-studies"?"projects":section;
  const items=await entries(kind,locale);
  if (section==="projects"||section==="case-studies") return <><Fallback locale={locale} items={items}/>
    <ProjectList items={items} locale={locale} query={value(query,"q")} category={value(query,"category")} stage={value(query,"stage")} path="/work"
      technology={value(query,"technology")} order={value(query,"order")} page={/^\d{1,3}$/.test(value(query,"page"))?Number(value(query,"page")):1}/></>;
  if (section==="gallery") return <Gallery items={items} locale={locale}/>;
  if (section==="journal"){
    const seriesNames=[...new Set(items.filter(item=>item.status==="published").map(item=>journalSeries(item.tags)).filter(Boolean))];
    const selected=value(query,"series");
    const search=value(query,"q").trim().toLocaleLowerCase(locale);
    const category=value(query,"category");
    const categories=[...new Set(items.map(item=>item.category).filter(Boolean))];
    const shown=items.filter(item=>(!selected||item.status==="published"&&journalSeries(item.tags)===selected)&&
      (!category||item.category===category)&&(!search||[item.title,item.summary,...item.tags].join(" ").toLocaleLowerCase(locale).includes(search)));
    return <><form className="toolbar" method="get">
      <label>{t.search}<input type="search" name="q" maxLength={120} defaultValue={search}/></label>
      {!!categories.length&&<label>{{en:"Category",fr:"Catégorie",de:"Kategorie"}[locale]}<select name="category" defaultValue={category}><option value="">{t.categories}</option>
        {categories.map(name=><option key={name}>{name}</option>)}</select></label>}
      {!!seriesNames.length&&<label>{{en:"Article series",fr:"Série d’articles",de:"Artikelserie"}[locale]}<select name="series" defaultValue={selected}><option value="">{t.categories}</option>
        {seriesNames.map(name=><option key={name}>{name}</option>)}</select></label>}<div className="self-end"><Button type="submit">{t.search}</Button></div>
    </form><Fallback locale={locale} items={shown}/><EntryList items={shown} locale={locale}/></>;
  }
  if (section==="about"||section==="philosophy") return <><Fallback locale={locale} items={items}/>
    {items.length?items.map(item=><article className="prose" key={item.id} lang={item.locale}>
      <h2>{item.title}</h2><Markdown disallowedElements={["img"]}>{item.body}</Markdown></article>):<p className="empty">{t.empty}</p>}
    <div className="actions"><Button asChild><Link href={href(section==="about"?"/journey":"/labs")}>{section==="about"?t.aboutCta:"Explore the labs"}</Link></Button></div></>;
  if (section==="resources") return <>
    <article className="admin-card">
      <h2>{learningTitle[locale]}</h2><p>{learning[locale].intro}</p>
      <div className="actions"><Button asChild><Link href={href("/courses")} prefetch={false}>{learning[locale].browse}<ArrowUpRight size={16}/></Link></Button></div>
    </article>
    {items.length?<div className="entry-grid section-block">{items.map(item=><article key={item.id} className="admin-card">
    <h2>{item.title}</h2><p>{item.summary}</p><div className="prose"><Markdown disallowedElements={["img"]}>{item.body}</Markdown></div>
    {item.file_id&&<Button asChild><a href={"/api/resources/"+item.slug+"?locale="+locale}>Download<Download size={14}/></a></Button>}
    {item.href&&<Button asChild><a href={item.href.startsWith("/")?href(item.href):item.href}>Open resource<ArrowUpRight size={14}/></a></Button>}
    </article>)}</div>:<p className="empty">{t.empty}</p>}
  </>;
  return <><Fallback locale={locale} items={items}/><EntryList items={items} locale={locale}/></>;
}

async function Detail({section,slug,locale}:{section:typeof detailSections[number];slug:string;locale:Locale}) {
  const item=await findEntry(section,slug,locale);
  if(!item) notFound();
  const cover=entryVisual(item,locale)??(section==="journal"?articlePhoto(item.slug,item.tags):undefined);
  const collection=await entries(section,locale);
  const related=collection.filter(entry=>entry.id!==item.id&&entry.status===item.status&&
    (entry.category===item.category&&Boolean(entry.category)||entry.tags.some(tag=>item.tags.includes(tag)))).slice(0,3);
  const count=readingMinutes(item.body);
  const [diagramEntry,changelog]=section==="projects"?await Promise.all([findEntry("project-architecture",slug,locale),entries("project-changelog",locale)]):[null,[]];
  const diagram=diagramEntry?.status==="published"&&diagramEntry.verified&&["Implemented","Proposed"].includes(diagramEntry.stage)?readDiagram(diagramEntry.body):null;
  const releases=changelog.filter(entry=>entry.category===slug&&entry.status==="published"&&entry.verified);
  const screenshots=section==="projects"?(await entries("gallery",locale)).filter(asset=>asset.status==="published"&&asset.verified&&asset.category===slug&&asset.media_url):[];
  const articles=section==="journal"?collection.filter(article=>article.status==="published").sort((a,b)=>(b.published_at??"").localeCompare(a.published_at??"")):[];
  const series=section==="journal"&&item.status==="published"?journalSeries(item.tags):"";
  const sequence=series?articles.filter(article=>journalSeries(article.tags)===series):articles;
  const readingIndex=sequence.findIndex(article=>article.id===item.id);
  const author=section==="journal"&&item.verified&&item.status==="published"&&item.tags.includes("author:founder")?
    (await entries("about",locale)).find(profile=>profile.verified&&profile.status==="published"):null;
  const readingCopy={
    en:{minutes:"min read",nav:"Related article navigation",newer:"Newer article",older:"Older article"},
    fr:{minutes:"min de lecture",nav:"Navigation des articles",newer:"Article suivant",older:"Article précédent"},
    de:{minutes:"Min. Lesezeit",nav:"Artikelnavigation",newer:"Neuerer Artikel",older:"Älterer Artikel"},
  }[locale];
  return <article id={section==="projects"?"case-study":undefined} className="site-width page">
    <header className="page-head">
      <p className="eyebrow">{item.category||sectionCopy(locale,section)[0]}{item.stage&&" · "+item.stage}</p>
      <h1>{item.title}</h1><p>{item.summary}</p>
      {section==="journal"&&<p>{item.published_at&&<><time dateTime={item.published_at}>{Intl.DateTimeFormat(locale,{dateStyle:"medium",timeZone:"UTC"}).format(new Date(item.published_at))}</time>{" · "}</>}
        {count} {readingCopy.minutes}{author&&<>{" · "}<Link className="text-link" href={localized(locale,"/company/founder")}>{author.title}</Link></>}</p>}
    </header>
    {section==="journal"&&item.verified&&item.status==="published"&&<StructuredData data={{"@context":"https://schema.org","@type":"Article",
      headline:item.title,description:item.summary,datePublished:item.published_at,dateModified:item.updated_at??item.published_at,
      publisher:{"@type":"Organization",name:"P-Tenq"},url:siteUrl+localized(locale,"/insights/"+slug),inLanguage:item.locale,
      author:author?{"@type":"Person",name:author.title,url:siteUrl+localized(locale,"/company/founder")}:undefined}}/>}
    {section==="projects"&&<div className="actions" style={{marginBottom:16}}><CaseStudyFullscreen/></div>}
    <Fallback locale={locale} items={[item]}/>
    {cover&&<VisualFigure asset={cover} locale={locale} priority shape={section==="projects"?"screen":"wide"} className={section==="projects"?"business-product-device":"business-article-cover"}/>}
    {item.body?<ArticleBody body={item.body} locale={item.locale} toc={section!=="labs"} journal={section==="journal"} slug={slug}/>:<p className="empty">{messages[locale].empty}</p>}
    {diagram&&<ArchitectureExplorer diagram={diagram} status={diagramEntry?.stage==="Implemented"?"Implemented":"Proposed"}/>}
    {!!screenshots.length&&<section><h2 className="subhead">{{en:"Project screenshots",fr:"Captures du projet",de:"Projektansichten"}[locale]}</h2><Gallery items={screenshots} locale={locale} presentation="screens"/></section>}
    {!!releases.length&&<section><h2 className="subhead">Development timeline</h2><ol className="immersive-timeline">{releases.map(release=><li key={release.id}>
      <p className="stage">{[release.stage,release.published_at?.slice(0,10)].filter(Boolean).join(" · ")}</p><h3>{release.title}</h3><p>{release.summary}</p>
      <div className="prose"><Markdown disallowedElements={["img"]}>{release.body}</Markdown></div></li>)}</ol></section>}
    {!!item.tags.length&&<ul className="tags">{item.tags.filter(tag=>!tag.startsWith("author:")&&!tag.startsWith("work:")).map((tag,index)=><li key={tag+index}>{tag}</li>)}</ul>}
    {item.href&&<div className="actions"><Button asChild><a href={item.href.startsWith("/")?localized(locale,item.href):item.href}>Project link<ArrowUpRight size={15}/></a></Button></div>}
    {section!=="labs"&&<ShareActions url={siteUrl+localized(locale,(section==="projects"?"/work/":"/insights/")+slug)} title={item.title}/>}
    {readingIndex>=0&&<nav className="actions" aria-label={readingCopy.nav}>
      {series&&<Link className="text-link" href={localized(locale,"/insights")+"?series="+encodeURIComponent(series)}>{series}</Link>}
      {sequence[readingIndex-1]&&<Link className="text-link" href={localized(locale,"/insights/"+sequence[readingIndex-1].slug)}>{readingCopy.newer}</Link>}
      {sequence[readingIndex+1]&&<Link className="text-link" href={localized(locale,"/insights/"+sequence[readingIndex+1].slug)}>{readingCopy.older}</Link>}
    </nav>}
    {!!related.length&&<section><h2 className="subhead">Related {section==="journal"?"articles":section==="labs"?"experiments":"projects"}</h2>
      <EntryList items={related} locale={locale}/></section>}
  </article>;
}

export default async function Page({params,searchParams}:Props){
  const {locale,segments}=await params;
  if(!locales.includes(locale)) notFound();
  const [section,slug,sub]=segments;
  const query=await searchParams;
  if(section==="labs"&&slug&&Object.hasOwn(labAliases,slug)&&segments.length<4){
    const route=labAliases[slug as keyof typeof labAliases];
    if(sub&&route!=="playground") notFound();
    return <ExperiencePage route={route} slug={sub} locale={locale} query={query} draftArtwork={localDrafts}/>;
  }
  if(segments.length>2) notFound();
  const marketPath="/"+segments.join("/");
  if(marketPage(marketPath)) return <MarketCentre path={marketPath} locale={locale}/>;
  if(isCatalogKind(section)){
    if(section==="solutions"&&!slug){
      let projects:Entry[]=[];
      if(!localDrafts){try{projects=(await entries("projects",locale)).filter(item=>item.status==="published"&&item.verified);}catch{/* Approved portfolio items are optional. */}}
      return <SolutionsOverview locale={locale} approvedProjects={projects}/>;
    }
    if(section==="solutions"&&slug&&solutionBySlug(slug)) return <SolutionDetail locale={locale} solution={solutionBySlug(slug)!}/>;
    if(section==="services"&&!slug){
      let projects:Entry[]=[];
      if(!localDrafts){
        try { projects=(await entries("projects",locale)).filter(item=>item.status==="published"&&item.verified); }
        catch { /* Published projects are optional enhancements to the built-in services catalogue. */ }
      }
      return <ServicesPage locale={locale} approvedProjects={projects}/>;
    }
    if(section==="services"&&slug&&builtInServiceBySlug(locale,slug)) return <ServiceDetailPage locale={locale} slug={slug}/>;
    return <CatalogPage kind={section} locale={locale} slug={slug}/>;
  }
  if(section==="company"){
    if(slug&&!Object.hasOwn(companyPages,slug)) notFound();
    const key=slug?companyPages[slug as keyof typeof companyPages]:"company";
    return <CompanyPage locale={locale} section={key} portfolio={key==="founder"?<Recruiter locale={locale} recruiter={false}/>:undefined}/>;
  }
  if(section==="work"||section==="insights"){
    const key=section==="work"?"projects":"journal";
    if(slug) return <Detail section={key} locale={locale} slug={slug}/>;
    const collection=await entries(key,locale);
    const overview=await findEntry("homepage",section==="work"?"home-work":"home-insights",locale);
    return <BusinessPageHead locale={locale} section={section} description={overview?.summary||businessDescription(locale,section)}>
      {collection.length>0?<SectionContent section={key} locale={locale} query={query}/>:
        <div className="business-actions"><BusinessLink locale={locale} to={section==="work"?"contact":"labs"}/></div>}
    </BusinessPageHead>;
  }
  if(!slug&&(section==="request-quote"||section==="consultation"||section==="project-estimator")){
    if(section==="project-estimator"&&!(await experienceSettings()).flags.project_estimator) notFound();
    const key=section==="request-quote"?"quote":section==="consultation"?"consultation":"estimator";
    const copy=key==="estimator"?null:await findEntry("homepage",key+"-overview",locale);
    return <BusinessPageHead locale={locale} section={key} title={copy?.title} description={copy?.summary||businessDescription(locale,key)}>
      <BusinessIntake locale={locale} mode={key}/>
    </BusinessPageHead>;
  }
  if(!slug&&section==="faq") return <FaqPage locale={locale} query={value(query,"q")}/>;
  if(!slug&&section==="contact"){
    const copy=await findEntry("homepage","contact-overview",locale);
    return <BusinessPageHead locale={locale} section="contact" title={copy?.title} description={copy?.summary||businessCopy(locale).finalIntro}>
      <EnquiryChannels locale={locale}/>
      <SectionContent section="contact" locale={locale} query={query}/>
      {copy?.body&&<article className="prose section-block" lang={copy.locale}><Markdown disallowedElements={["img"]}>{copy.body}</Markdown></article>}
      {(businessIntakeEnabled||hasEnquiryChannel||localDrafts)&&<div className="business-actions"><BusinessLink locale={locale} to="quote"/><BusinessLink locale={locale} to="consultation"/></div>}
    </BusinessPageHead>;
  }
  if(section==="labs"&&slug==="portfolio"&&localDrafts) return <Home locale={locale}/>;
  if(section==="labs"&&!slug){
    const {flags}=await experienceSettings();
    const links=experienceLinks(flags).filter(item=>(item.href.startsWith("/labs/")||Object.hasOwn(routeFlags,item.href.slice(1)))&&
      !["/newsletter","/guestbook","/book-meeting"].includes(item.href));
    const items=await entries("labs",locale);
    const copy=companyExperience[locale];
    return <BusinessPageHead locale={locale} section="labs" title={copy.labs} description={copy.labsIntro} art={stockPhoto("labs-workbench")}
      actions={<div className="business-actions"><a className="business-button business-primary" href="#engineering-workbench">{copy.workbench}</a><Link className="business-button business-secondary" href={localized(locale,"/courses")}>{learningTitle[locale]}</Link></div>}>
      <LabsExperience locale={locale}/>
      {links.length>0&&<ul className="company-lab-links">{links.map(item=><li key={item.href}><Link href={localized(locale,item.href)} className="text-link">{item.title}<ArrowUpRight size={16} aria-hidden="true"/></Link></li>)}</ul>}
      {localDrafts&&<Link className="button button-secondary" href={localized(locale,"/labs/portfolio")}>{sectionCopy(locale,"about")[0]}</Link>}
      {items.length>0&&<section className="section-block"><Fallback locale={locale} items={items}/><EntryList items={items} locale={locale}/></section>}
    </BusinessPageHead>;
  }
  if(Object.hasOwn(experienceRoutes,section)){
    if(segments.length>2)notFound();
    return <ExperiencePage route={section as ExperienceRoute} slug={slug} locale={locale} query={query} draftArtwork={localDrafts}/>;
  }
  if(!Object.hasOwn(sections,section)||segments.length>2) notFound();
  const key=section as Section;
  if (slug) {
    if (!detailSections.some(value=>value===key)||!/^[a-z0-9-]{1,90}$/.test(slug)) notFound();
    return <Detail section={key as typeof detailSections[number]} locale={locale} slug={slug}/>;
  }
  if((key==="recruiter"||key==="resume")&&!localDrafts){
    const content=await loadRecruiterContent(locale);
    if(!content.about.length&&!content.resume) notFound();
  }
  const [label,title,description]=sectionCopy(locale,key);
  return <div className="site-width page"><header className="page-head"><p className="eyebrow">{label}</p><h1>{title}</h1><p>{description}</p></header>
    <Suspense fallback={<p role="status">Loading content…</p>}><SectionContent section={key} locale={locale} query={await searchParams}/></Suspense></div>;
}
