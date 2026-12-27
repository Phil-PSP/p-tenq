import Link from "next/link";
import Markdown from "react-markdown";
import { notFound } from "next/navigation";
import { approvedFounder } from "@/lib/business/founder-profile";
import { FounderPage } from "./founder-page";
import { CompanySectionNav, EngineeringPhilosophy, companyExperience } from "./company-experience";
import { CompanyPerspective } from "./company-editorial";
import { businessCopy, type BusinessKey } from "@/i18n/business";
import { localized, type Locale } from "@/i18n/paths";
import { catalogEntries } from "@/lib/business/public";
import { catalogKinds, industrySolutions, solutionServices, type CatalogKind } from "@/lib/business/catalog";
import { entryHref, type Entry } from "@/lib/content/model";
import { entries, findEntry } from "@/lib/content/repository";
import { businessIntakeEnabled, contactEnabled, localDrafts, siteUrl } from "@/lib/config";
import { marketingCopy } from "@/i18n/marketing";
import { MotionReveal } from "./immersive/motion";
import { CompanyDelivery, CompanyFocus, CompanyPrinciples, CompanyResources, CompanyStory } from "./business-marketing";
import { EnquiryChannels, hasEnquiryChannel } from "./enquiry-channels";
import { BusinessFaq, BusinessLink, BusinessProcess, TopicGrid } from "./business-home";
import { EntryCard } from "./entry-card";
import { Gallery } from "./gallery";
import { enterprisePreview } from "@/lib/business/editorial-preview";
import { draftPortraitSrc } from "@/lib/content/draft-brand";
import { entryVisual, VisualFigure } from "./visual-media";
import { productLandscape, stockPhoto, topicVisual, visuals, type VisualAsset } from "@/lib/content/visual-assets";
import type { ReactNode } from "react";

const draftNotice={
  en:"Draft for owner review. Confirm classification, scope and permission before publication.",
  fr:"Brouillon pour validation. Vérifiez la classification, le périmètre et les droits avant publication.",
  de:"Entwurf zur Freigabe. Prüfen Sie Einstufung, Umfang und Rechte vor der Veröffentlichung.",
};

const pageVisuals: Partial<Record<BusinessKey,VisualAsset>>={company:visuals.studio,labs:visuals.labs,insights:visuals.editorial,products:productLandscape};

export function BusinessPageHead({locale,section,title,description,children,art,actions,eyebrow}: {
  locale:Locale;section:BusinessKey;title?:string;description?:string;children:ReactNode;art?:VisualAsset;actions?:ReactNode;eyebrow?:string;
}) {
  const c=businessCopy(locale);
  const visual=art??(!title?pageVisuals[section]:undefined);
  const heading=title??c.labels[section];
  return <div className="business business-inner" data-business-page={section}><div className="site-width page">
    <header className={"business-page-head"+(visual?" business-page-head-visual":"")}>
      <div>{eyebrow&&<p className="company-hero-label">{eyebrow}</p>}<h1>{heading}</h1>{description&&description!==heading&&<p>{description}</p>}{actions}</div>
      {visual&&<VisualFigure asset={visual} locale={locale} priority className="business-page-art"/>}
    </header>
    {children}
  </div></div>;
}

export function businessDescription(locale:Locale,section:BusinessKey) {
  const c=businessCopy(locale);
  const descriptions:Partial<Record<BusinessKey,string>>={
    services:c.serviceIntro, solutions:c.challengeHeading, industries:c.industryHeading, work:c.workHeading,
    products:{en:"Explore software for organizing operations, connecting data and supporting everyday workflows.",
      fr:"Découvrez des logiciels pour organiser les opérations, relier les données et soutenir le travail quotidien.",
      de:"Entdecken Sie Software, die Abläufe organisiert, Daten verbindet und die tägliche Arbeit unterstützt."}[locale],
    company:c.companyIntro, founder:approvedFounder(locale)?.summary??c.founderIntro, insights:c.insightsHeading,
    quote:c.finalIntro, consultation:c.discuss, philosophy:c.principlesHeading,
  };
  return descriptions[section]??c.labels[section];
}

export function StructuredData({data}:{data:Record<string,unknown>}) {
  if(localDrafts) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replaceAll("<","\\u003c")}}/>;
}

export async function CatalogPage({locale,kind,slug}:{locale:Locale;kind:CatalogKind;slug?:string}) {
  const c=businessCopy(locale);
  const result=await catalogEntries(kind,locale);
  const collection=result.entries;
  if(!slug) return <BusinessPageHead locale={locale} section={kind} description={businessDescription(locale,kind)}>
    {collection.length>0&&<TopicGrid items={collection} base={kind} locale={locale} headingLevel={2}/>}
    {!collection.length&&kind!=="solutions"&&<p className="prose">{c.purpose}</p>}
    {kind==="solutions"&&<section className="section-block"><h2>{c.processHeading}</h2><BusinessProcess locale={locale}/></section>}
    <div className="business-actions"><BusinessLink locale={locale} to="quote" primary/><BusinessLink locale={locale} to="consultation"/></div>
  </BusinessPageHead>;
  const item=collection.find(value=>value.slug===slug);
  if(!item) notFound();
  const linkedKind=kind==="solutions"?"services":"solutions";
  const linkedSlugs=kind==="industries"?industrySolutions[slug]:kind==="solutions"?solutionServices[slug]:item.entry?.tags;
  const linkedResult=linkedSlugs?.length?await catalogEntries(linkedKind,locale):{entries:[]};
  const [projects,gallery]=await Promise.all([entries("projects",locale),
    kind==="products"&&item.entry?entries("gallery",locale):Promise.resolve([])]);
  const linked=linkedResult.entries;
  const related=projects.filter(project=>project.verified&&project.status==="published"&&(project.slug===slug||project.tags.includes(slug)));
  const screenshots=gallery.filter(asset=>asset.verified&&asset.status==="published"&&asset.category===slug&&asset.media_url);
  const relatedCatalog=linked.filter(candidate=>linkedSlugs?.includes(candidate.slug));
  const cover=entryVisual(item.entry,locale);
  return <BusinessPageHead locale={locale} section={kind} title={item.title} description={item.summary} art={kind==="products"?undefined:cover??topicVisual(kind,slug)}>
    {item.entry&&kind==="services"&&<StructuredData data={{"@context":"https://schema.org","@type":"Service",name:item.title,description:item.summary,
      url:siteUrl+localized(locale,entryHref(item.entry)),provider:{"@type":"Organization",name:"P-Tenq",url:siteUrl}}}/>}
    <article lang={item.locale}>
      {item.draftBody&&<p className="notice" lang={locale}>{draftNotice[locale]}</p>}
      {item.stage&&<p className="business-stage">{item.stage}</p>}
      {kind==="products"&&cover&&<VisualFigure asset={cover} locale={locale} priority shape="screen" className="business-product-device"/>}
      {(item.entry?.body||item.draftBody)&&<div className="prose"><Markdown disallowedElements={["img"]}>{item.entry?.body||item.draftBody}</Markdown></div>}
      {item.capabilities&&<section className="section-block"><h2>{{en:"Capabilities",fr:"Capacités",de:"Leistungsumfang"}[locale]}</h2>
        <ul className="business-values">{item.capabilities.map(value=><li key={value}>{value}</li>)}</ul>
      </section>}
    </article>
    {screenshots.length>0&&<section className="section-block"><h2>{{en:"Product screenshots",fr:"Captures du produit",de:"Produktansichten"}[locale]}</h2><Gallery items={screenshots} locale={locale} presentation="screens"/></section>}
    {kind==="services"&&<section className="section-block"><h2>{c.processHeading}</h2><BusinessProcess locale={locale}/></section>}
    {related.length>0&&<section className="section-block"><h2>{c.labels.work}</h2><div className="entry-grid">{related.map(project=><EntryCard key={project.id} entry={project} locale={locale}/>)}</div></section>}
    {relatedCatalog.length>0&&<section className="section-block"><h2>{c.labels[linkedKind]}</h2><TopicGrid items={relatedCatalog} base={linkedKind} locale={locale}/></section>}
    <div className="business-actions">
      {kind==="products"&&item.entry?<Link className="business-button business-primary" href={localized(locale,"/contact")+"?"+new URLSearchParams({enquiry:"demo",product:slug})}>
        {{en:"Request a demonstration",fr:"Demander une démonstration",de:"Demo anfragen"}[locale]}</Link>:
        kind!=="products"&&<BusinessLink locale={locale} to="consultation" primary/>}
      <BusinessLink locale={locale} to="quote"/>
    </div>
  </BusinessPageHead>;
}

async function CompanyOverview({locale}:{locale:Locale}){
  const c=businessCopy(locale);
  const t=marketingCopy[locale];
  const [company,founders,articles]=await Promise.all([findEntry("homepage","company-overview",locale),entries("about",locale).catch(()=>[]),entries("journal",locale)]);
  const publishedFounder=founders.find(item=>item.verified&&item.status==="published");
  const baseline=approvedFounder(locale);
  const founderAvailable=Boolean(publishedFounder||baseline||(localDrafts&&(founders.length||Boolean((await enterprisePreview())?.founder))));
  const founderPhoto=entryVisual(publishedFounder,locale)??(!publishedFounder?baseline?.portrait:undefined);
  const enquiryAvailable=contactEnabled||hasEnquiryChannel||localDrafts;
  const quoteAvailable=businessIntakeEnabled||localDrafts;
  return <BusinessPageHead locale={locale} section="company" title={company?.title||t.companyHero} eyebrow={c.labels.company}
    description={company?.summary||t.companyHeroIntro} art={{...visuals.studio,caption:{en:marketingCopy.en.imageNote,fr:marketingCopy.fr.imageNote,de:marketingCopy.de.imageNote}}}
    actions={<div className="business-actions"><BusinessLink locale={locale} to="services" primary>{t.servicesLink}</BusinessLink><BusinessLink locale={locale} to="solutions">{t.solutionsLink}</BusinessLink></div>}>
    <StructuredData data={{"@context":"https://schema.org","@type":"Organization",name:"P-Tenq",url:siteUrl,description:c.companyIntro}}/>
    {company?.body&&<article lang={company.locale} className="prose company-editorial"><Markdown disallowedElements={["img"]}>{company.body}</Markdown></article>}
    <CompanySectionNav locale={locale}/>
    <CompanyStory locale={locale}/>
    <CompanyPerspective locale={locale}/>
    <section id="company-purpose" className="company-section company-purpose-section" aria-label={{en:"Mission and vision",fr:"Mission et vision",de:"Mission und Vision"}[locale]}>
      <MotionReveal><article className="company-purpose-card"><h2>{{en:"Our mission",fr:"Notre mission",de:"Unsere Mission"}[locale]}</h2><p>{c.mission}</p></article></MotionReveal>
      <MotionReveal delay={.08}><article className="company-purpose-card"><h2>{{en:"Our vision",fr:"Notre vision",de:"Unsere Vision"}[locale]}</h2><p>{c.vision}</p></article></MotionReveal>
    </section>
    <CompanyFocus locale={locale}/>
    <CompanyPrinciples locale={locale}/>
    <CompanyDelivery locale={locale}/>
    {founderAvailable&&<section id="company-founder" className="company-section" aria-labelledby="company-founder-heading"><h2 id="company-founder-heading">{c.founderHeading}</h2>
      <div className="business-founder-story">
        <div lang={publishedFounder?.locale??locale}>{(publishedFounder||baseline)&&<h3>{publishedFounder?.title??baseline?.name}</h3>}{!publishedFounder&&baseline?.role&&<p className="founder-teaser-role">{baseline.role}</p>}<p>{publishedFounder?.summary||baseline?.summary||c.founderIntro}</p><div className="business-actions"><BusinessLink locale={locale} to="founder"/></div></div>
        {founderPhoto&&<VisualFigure asset={founderPhoto} locale={locale} shape="portrait"/>}
      </div>
    </section>}
    <CompanyResources locale={locale}/>
    {articles.some(item=>item.verified&&item.status==="published"||localDrafts&&item.status==="draft")&&<div className="business-actions"><BusinessLink locale={locale} to="insights"/></div>}
    <section className="company-final company-section" aria-labelledby="company-final-heading">
      <h2 id="company-final-heading">{t.finalTitle}</h2><p>{t.finalIntro}</p>
      <div className="business-actions"><BusinessLink locale={locale} to={quoteAvailable?"quote":enquiryAvailable?"contact":"services"} primary>{quoteAvailable?c.labels.quote:enquiryAvailable?c.discuss:t.servicesLink}</BusinessLink>
        <BusinessLink locale={locale} to={quoteAvailable?"consultation":"solutions"}>{quoteAvailable?c.labels.consultation:t.solutionsLink}</BusinessLink></div>
      <EnquiryChannels locale={locale}/>
    </section>
  </BusinessPageHead>;
}

export async function CompanyPage({locale,section,portfolio}:{locale:Locale;section:"company"|"founder"|"philosophy";portfolio?:ReactNode}) {
  if(section==="company") return <CompanyOverview locale={locale}/>;
  const collection=await entries(section==="founder"?"about":"philosophy",locale).catch(()=>[]);
  const published=collection.filter(item=>item.verified&&item.status==="published");
  const profile=published[0];
  const localProfile=localDrafts?collection[0]:null;
  const draftFounder=section==="founder"&&!profile&&!localProfile?(await enterprisePreview())?.founder:null;
  if(section==="founder"){
    const record=profile??localProfile;
    if(record||draftFounder){
      const preview=Boolean(!profile);
      const name=record?.title??draftFounder!.name;
      const summary=record?.summary??draftFounder!.summary;
      const body=record?.body??draftFounder!.body;
      return <FounderPage locale={locale} profile={{name,summary,body,locale:record?.locale??"en",portrait:entryVisual(record??undefined,locale)}}
        draftNotice={preview?draftNotice[locale]:undefined} draftPortrait={preview?draftPortraitSrc():null}>
        {profile&&<StructuredData data={{"@context":"https://schema.org","@type":"Person",name:profile.title,url:siteUrl+localized(locale,"/company/founder"),description:profile.summary}}/>}
        {portfolio}
      </FounderPage>;
    }
    const baseline=approvedFounder(locale);
    if(!baseline) notFound();
    return <FounderPage locale={locale} profile={baseline}>
      <StructuredData data={{"@context":"https://schema.org","@type":"Person",name:baseline.name,jobTitle:baseline.role,url:siteUrl+localized(locale,"/company/founder"),
        description:baseline.summary,image:baseline.portrait?siteUrl+baseline.portrait.src:undefined,worksFor:{"@type":"Organization",name:"P-Tenq",url:siteUrl}}}/>
    </FounderPage>;
  }
  const renderProfile=(item:Entry)=>{
    const photo=entryVisual(item,locale);
    return <article lang={item.locale} className="prose">
    <h2>{item.title}</h2>{photo&&<VisualFigure asset={photo} locale={locale} shape="portrait" className="business-profile-portrait"/>}
    {item.summary&&<p>{item.summary}</p>}
    <Markdown disallowedElements={["img"]}>{item.body}</Markdown>
  </article>;};
  return <BusinessPageHead locale={locale} section={section} title={companyExperience[locale].philosophy}
    description={companyExperience[locale].philosophyIntro} art={stockPhoto("service-software")}
    actions={<div className="business-actions"><a className="business-button business-primary" href="#engineering-principles">{companyExperience[locale].principleHeading}</a></div>}>
    {published.map(item=><div key={item.id}>{renderProfile(item)}</div>)}
    {published.length===0&&localProfile&&renderProfile(localProfile)}
    <EngineeringPhilosophy locale={locale}/>
  </BusinessPageHead>;
}

export async function FaqPage({locale,query}:{locale:Locale;query:string}) {
  const c=businessCopy(locale);
  const saved=(await entries("faq",locale)).filter(item=>item.verified&&item.status==="published"||localDrafts&&item.status==="draft");
  const extra=saved.filter(item=>
    [item.title,item.summary,item.body].join(" ").toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)));
  return <BusinessPageHead locale={locale} section="faq">
    <form className="toolbar business-search" method="get"><label>{{en:"Search questions",fr:"Rechercher une question",de:"Fragen durchsuchen"}[locale]}<input name="q" type="search" defaultValue={query} maxLength={120}/></label>
      <button className="button button-primary" type="submit">{{en:"Search",fr:"Rechercher",de:"Suchen"}[locale]}</button></form>
    {!extra.length&&<BusinessFaq locale={locale} query={query}/>}
    {extra.length>0&&<div className="business-faq">{extra.map(item=><details key={item.id} lang={item.locale}><summary>{item.title}</summary><div className="prose"><Markdown disallowedElements={["img"]}>{item.body||item.summary}</Markdown></div></details>)}</div>}
    <div className="business-actions"><BusinessLink locale={locale} to="contact" primary>{c.discuss}</BusinessLink></div>
  </BusinessPageHead>;
}

export function isCatalogKind(value:string):value is CatalogKind {
  return catalogKinds.some(kind=>kind===value);
}

