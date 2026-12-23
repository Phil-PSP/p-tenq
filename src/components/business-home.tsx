import Link from "next/link";
import Image from "next/image";
import Markdown from "react-markdown";
import { ArrowDown, ArrowUpRight, Boxes, Building2, Cloud, Code2, Network, PanelsTopLeft, Workflow } from "lucide-react";
import { businessCopy, businessPaths, type BusinessKey } from "@/i18n/business";
import { localized, type Locale } from "@/i18n/paths";
import { entries } from "@/lib/content/repository";
import { businessIntakeEnabled, contactEnabled, localDrafts } from "@/lib/config";
import { approvedFounder } from "@/lib/business/founder-profile";
import { enterprisePreview } from "@/lib/business/editorial-preview";
import type { CatalogEntry } from "@/lib/business/public";
import { builtInServices } from "@/lib/business/services-content";
import { marketingCopy } from "@/i18n/marketing";
import { CompanyTeaser, HomeIndustryHighlights, HomeSolutionHighlights } from "./business-marketing";
import { EntryCard } from "@/components/entry-card";
import { MotionReveal } from "@/components/immersive/motion";
import { entryVisual, ImageCredit, VisualFigure, VisualImage } from "@/components/visual-media";
import { topicVisual, articleFallbacks } from "@/lib/content/visual-assets";
import { BusinessHeroPhotos } from "./business-hero-photos";
import { CinematicBanner, ProductExperience } from "./experience-lab";
import { ProjectEvidence } from "./project-evidence";
import { draftPortraitSrc } from "@/lib/content/draft-brand";
import { EnquiryChannels, hasEnquiryChannel } from "./enquiry-channels";
import type { ReactNode } from "react";

const serviceIcons = [Code2, PanelsTopLeft, Workflow, Boxes, Network, Cloud, Building2];

export function BusinessSection({id, title, intro, children, contentLang}: {id:string; title:string; intro?:string; children:ReactNode;contentLang?:string}) {
  return <section id={id} className="site-width business-section" aria-labelledby={id+"-heading"}>
    <div className="business-section-head"><h2 id={id+"-heading"} lang={contentLang}>{title}</h2>{intro&&<p lang={contentLang}>{intro}</p>}</div>
    {children}
  </section>;
}

export function BusinessLink({locale, to, children, primary=false}: {locale:Locale; to:BusinessKey; children?:ReactNode; primary?:boolean}) {
  return <Link prefetch={false} className={primary?"business-button business-primary":"business-button business-secondary"}
    href={localized(locale,businessPaths[to])}>{children??businessCopy(locale).labels[to]}<ArrowUpRight size={17} aria-hidden="true"/></Link>;
}

export function TopicGrid({items, base, locale, headingLevel=3}: {items:CatalogEntry[]; base:"services"|"solutions"|"industries"|"products"; locale:Locale;headingLevel?:2|3}) {
  const Heading=headingLevel===2?"h2":"h3";
  return <div className={"business-grid business-grid-"+base}>{items.map((item,index)=>{
    const Icon=serviceIcons[index%serviceIcons.length];
    const image=entryVisual(item.entry,locale) ?? topicVisual(base,item.slug);
    return <div className="business-topic" key={item.slug}>
      <Link href={localized(locale,businessPaths[base]+"/"+item.slug)} className="business-tile" prefetch={false} lang={item.locale}>
        {image&&<VisualImage asset={{...image,alt:undefined}} locale={locale} shape={base==="products"?"screen":"wide"} sizes="(max-width: 680px) 95vw, (max-width: 1100px) 50vw, 460px" className="business-tile-media"/>}
        <div className="business-tile-copy"><div className="business-tile-icons"><Icon size={22} aria-hidden="true"/><ArrowUpRight size={17} aria-hidden="true"/></div>
          <Heading>{item.title}</Heading><p>{item.summary}</p>
          {!!item.capabilities?.length&&<ul className="business-tile-capabilities">{item.capabilities.slice(0,3).map(capability=><li key={capability}>{capability}</li>)}</ul>}
          {item.stage&&<span className="business-stage">{item.stage}</span>}
        </div>
      </Link>
      {image?.credit&&<div className="business-tile-credit"><ImageCredit credit={image.credit} locale={locale}/></div>}
      {image?.caption&&<p className="business-tile-credit visual-credit">{image.caption[locale]}</p>}
    </div>;
  })}</div>;
}

export function BusinessFaq({locale,query=""}: {locale:Locale;query?:string}) {
  const c=businessCopy(locale);
  const filtered=c.faq.filter(pair=>pair.join(" ").toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)));
  return <div className="business-faq">{filtered.length?filtered.map(([question,answer])=><details key={question}>
    <summary>{question}</summary><p>{answer}</p>
  </details>):<p className="empty">{c.contentEmpty}</p>}</div>;
}

export function BusinessProcess({locale}: {locale:Locale}) {
  return <ol className="business-process engineering-flow">{businessCopy(locale).steps.map(([title,description],index)=><li key={title}>
    <details name="engineering-process" open={index===0}><summary><span aria-hidden="true">{String(index+1).padStart(2,"0")}</span>{title}</summary><p>{description}</p></details>
  </li>)}</ol>;
}

export async function BusinessHome({locale}: {locale:Locale}) {
  const c=businessCopy(locale);
  const t=marketingCopy[locale];
  const experienceLinks={"en":["Try the demos","See public projects"],"fr":["Essayer les démos","Voir les projets publics"],"de":["Demos ausprobieren","Öffentliche Projekte"]}[locale];
  const [projects,articles,skills,founder,homepage]=await Promise.all([
    entries("projects",locale),entries("journal",locale),entries("skills",locale),entries("about",locale).catch(()=>[]),entries("homepage",locale),
  ]);
  // Use the same public catalogue as /services, even when the optional CMS is empty.
  const selectedIds=["SVC-001","SVC-002","SVC-003","SVC-004","SVC-005","SVC-006"];
  const services:CatalogEntry[]=builtInServices(locale).filter(item=>selectedIds.includes(item.id)).map(item=>({
    slug:item.slug,title:item.title,summary:item.summary,locale,capabilities:item.capabilities.slice(0,2),
  }));
  const publishedProjects=projects.filter(item=>item.verified&&item.status==="published");
  const work=publishedProjects.length?publishedProjects:localDrafts?projects:[];
  const featured=work.toSorted((left,right)=>Number(right.featured)-Number(left.featured)).slice(0,4);
  const writing=articles.filter(item=>item.verified&&item.status==="published"||localDrafts&&item.featured).slice(0,3);
  const writingPhotos=articleFallbacks(writing);
  const profile=founder.find(item=>item.verified&&item.status==="published")??(localDrafts?founder[0]:undefined);
  const draftFounder=!profile&&localDrafts?(await enterprisePreview())?.founder:null;
  const baseline=!profile&&!draftFounder?approvedFounder(locale):undefined;
  const founderStory=profile?{name:profile.title,summary:profile.summary,locale:profile.locale,role:undefined}:
    draftFounder?{name:draftFounder.name,summary:draftFounder.summary,locale:"en",role:undefined}:baseline;
  const technologies=skills.filter(item=>item.verified&&item.status==="published").slice(0,12);
  const portrait=entryVisual(profile,locale)??baseline?.portrait;
  const copy=(slug:string)=>homepage.find(item=>item.slug===slug&&item.locale===locale);
  const heroEntry=copy("enterprise-hero");
  const hero=entryVisual(heroEntry,locale);
  const intro=copy("home-introduction");
  const requestEnabled=businessIntakeEnabled||localDrafts;
  const enquiryAvailable=requestEnabled||contactEnabled||hasEnquiryChannel;
  const previewPortrait=profile?.status==="draft"||draftFounder?draftPortraitSrc():null;
  return <div className="business">
    <section className="business-hero">
      <div className="site-width business-hero-grid">
        <div className="business-hero-content">
          <p className="business-eyebrow"><span aria-hidden="true"/>{c.eyebrow}</p>
          <h1>{heroEntry?.title||c.headline}</h1><p className="business-hero-intro">{heroEntry?.summary||c.intro}</p>
          <div className="business-actions"><BusinessLink locale={locale} to={requestEnabled?"quote":enquiryAvailable?"contact":"services"} primary>{enquiryAvailable?c.start:c.labels.services}</BusinessLink>
            {featured.length>0?<BusinessLink locale={locale} to="work">{c.explore}</BusinessLink>:<BusinessLink locale={locale} to="solutions">{t.solutionsLink}</BusinessLink>}</div>
        </div>
        <BusinessHeroPhotos locale={locale} approvedHero={hero}/>
      </div>
      <div className="site-width business-hero-bottom"><a href={services.length?"#business-services":"#business-solutions"}><ArrowDown size={17} aria-hidden="true"/>{services.length?c.labels.services:c.labels.solutions}</a><a href="#product-lab">{experienceLinks[0]}<ArrowDown size={17} aria-hidden="true"/></a><a href="#project-evidence">{experienceLinks[1]}<ArrowDown size={17} aria-hidden="true"/></a></div>
    </section>
    <div className="business-intro"><div className="site-width"><h2>{intro?.title||c.introduction}</h2>
      {intro?.summary?<div lang={intro.locale}><Markdown disallowedElements={["img"]}>{intro.summary}</Markdown></div>:<p>{c.purpose}</p>}</div></div>
    <BusinessSection id="business-services" title={copy("home-capabilities")?.title||c.serviceHeading} intro={copy("home-capabilities")?.summary||c.serviceIntro}>
      <MotionReveal><TopicGrid items={services} base="services" locale={locale}/></MotionReveal>
      <div className="business-actions"><BusinessLink locale={locale} to="services">{t.servicesLink}</BusinessLink></div>
    </BusinessSection>
    <CinematicBanner locale={locale}/>
    {featured.length>0&&<BusinessSection id="business-work" title={copy("home-work")?.title||c.workHeading}>
      <MotionReveal><div className="entry-grid business-work">{featured.map(item=><EntryCard key={item.id} entry={item} locale={locale}/>)}</div></MotionReveal>
      <div className="business-actions"><BusinessLink locale={locale} to="work"/></div>
    </BusinessSection>}
    <BusinessSection id="business-solutions" title={copy("home-challenges")?.title||t.solutionsTitle} intro={t.solutionsIntro}>
      <HomeSolutionHighlights locale={locale}/>
      <div className="business-actions"><BusinessLink locale={locale} to="solutions">{t.solutionsLink}</BusinessLink></div>
    </BusinessSection>
    <ProductExperience locale={locale}/>
    <ProjectEvidence locale={locale}/>
    <BusinessSection id="business-industries" title={t.industriesTitle} intro={t.industriesIntro}>
      <HomeIndustryHighlights locale={locale}/>
      <div className="business-actions"><Link href={localized(locale,"/solutions")+"#industry-bundles"} prefetch={false} className="business-button business-secondary">{t.industriesLink}<ArrowUpRight size={17} aria-hidden="true"/></Link></div>
    </BusinessSection>
    <section id="business-company" className="site-width business-section" aria-labelledby="business-company-heading"><CompanyTeaser locale={locale}/></section>
    <BusinessSection id="business-process" title={c.processHeading}><BusinessProcess locale={locale}/></BusinessSection>
    <BusinessSection id="business-engagement" title={c.engagementHeading} intro={c.engagementIntro}>
      <div className="business-grid company-purpose">{c.engagements.map(([title,description])=><article className="business-tile" key={title}><h3>{title}</h3><p>{description}</p></article>)}</div>
      {enquiryAvailable&&<div className="business-actions"><BusinessLink locale={locale} to={requestEnabled?"quote":"contact"}>{requestEnabled?c.labels.quote:c.discuss}</BusinessLink></div>}
    </BusinessSection>
    <BusinessSection id="business-principles" title={c.principlesHeading}><ul className="business-values marketing-value-list">{c.values.map(value=><li key={value}>{value}</li>)}</ul></BusinessSection>
    {technologies.length>0&&<BusinessSection id="business-technology" title={c.technologyHeading}><ul className="tags">{technologies.map(item=><li key={item.id}>{item.title}</li>)}</ul></BusinessSection>}
    {founderStory&&<BusinessSection id="business-founder" title={copy("home-founder")?.title||c.founderHeading}>
      <div className="business-founder-story">
        <div lang={founderStory.locale}><h3>{founderStory.name}</h3>{founderStory.role&&<p className="founder-teaser-role">{founderStory.role}</p>}<p>{founderStory.summary||c.founderIntro}</p><div className="business-actions"><BusinessLink locale={locale} to="founder"/></div></div>
        {portrait&&<VisualFigure asset={portrait} locale={locale} shape="portrait"/>}
        {previewPortrait&&<Image src={previewPortrait} alt={founderStory.name} width={280} height={340} unoptimized className="business-portrait"/>}
      </div>
    </BusinessSection>}
    {writing.length>0&&<BusinessSection id="business-insights" title={copy("home-insights")?.title||c.insightsHeading}>
      <div className="entry-grid">{writing.map(item=><EntryCard key={item.id} entry={item} locale={locale} editorialPhoto={writingPhotos.get(item.slug)??null}/>)}</div>
      <div className="business-actions"><BusinessLink locale={locale} to="insights"/></div>
    </BusinessSection>}
    {writing.length===0&&<section className="site-width business-section marketing-learning"><div><h2>{t.learning}</h2><p>{t.resources[2][2]}</p></div><Link className="business-button business-secondary" href={localized(locale,"/courses")} prefetch={false}>{t.resources[2][1]}<ArrowUpRight size={17} aria-hidden="true"/></Link></section>}
    <BusinessSection id="business-faq" title={c.labels.faq}><BusinessFaq locale={locale}/></BusinessSection>
    <div className="business-final"><BusinessSection id="business-contact" title={copy("home-contact")?.title||c.finalHeading} intro={copy("home-contact")?.summary||c.finalIntro}>
      <div className="business-actions"><BusinessLink locale={locale} to={enquiryAvailable?"contact":"services"} primary>{enquiryAvailable?c.discuss:c.labels.services}</BusinessLink>{requestEnabled&&<BusinessLink locale={locale} to="consultation"/>}</div>
      <EnquiryChannels locale={locale}/>
    </BusinessSection></div>
  </div>;
}

