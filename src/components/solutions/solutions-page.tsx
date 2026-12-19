import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CircleAlert, Compass, Network, Radio, Workflow } from "lucide-react";
import type { Locale } from "@/i18n/paths";
import { localized } from "@/i18n/paths";
import { siteUrl } from "@/lib/config";
import source from "@/lib/business/solutions-spec-data.json";
import { solutionCategories, solutions, solutionUrl, solutionCategoryTitle, type Solution } from "@/lib/business/solutions-content";
import { BusinessProcess, BusinessSection } from "@/components/business-home";
import { StructuredData } from "@/components/business-page";
import { realPhotos, solutionPhoto, type VisualAsset } from "@/lib/content/visual-assets";
import { ImageCredit, VisualFigure } from "@/components/visual-media";
import type { Entry } from "@/lib/content/model";
import { BusinessEcosystem, DigitalMaturityAssessment, OperationsCommandCentre, SolutionCategoryNav, SolutionFinder, BusinessLab } from "./solutions-widgets";
import { SolutionsCatalogue, SolutionIllustration } from "./solutions-catalogue";

const challengeIcons=[Workflow,Network,Compass,Radio,Workflow,Compass,Radio,Network];
const industryAssets:Record<string,string>={
  "Engineering & Construction":"engineering-construction","Education":"education","Healthcare":"healthcare","Restaurants & Hospitality":"restaurants-hospitality","Retail & E-Commerce":"retail-ecommerce","Transportation & Logistics":"transportation-logistics","Manufacturing":"steel-frame","Corporate Organizations":"corporate-organizations","Fashion & Lifestyle":"fashion-lifestyle","Nonprofit Organizations":"nonprofit-organizations",
};
const industryPhotos: Record<string, VisualAsset> = {
  "Engineering & Construction": realPhotos.construction,
  "Education": realPhotos.classroom,
  "Restaurants & Hospitality": realPhotos.hospitality,
  "Transportation & Logistics": realPhotos.logistics,
  "Manufacturing": realPhotos.construction,
};
const labels={
  en:{synthetic:"Synthetic example",industry:"Industry bundle",modules:"Configurable solution modules",industries:"Industries",capabilities:"Key capabilities",outcomes:"Potential outcomes",deliverables:"Possible deliverables",potential:"Potential connected capabilities",prerequisite:"Availability depends on project requirements, supported data sources, integration permissions and system design. These examples do not indicate a live connection.",related:"Related solutions",quote:"Request a custom solution",consult:"Book a strategy consultation",finder:"Use the Solution Finder",portfolio:"Approved project examples",noPortfolio:"Project examples will appear here after publication permission and verification.",services:"Engineering process",faq:"Frequently asked questions",final:"Stop managing complexity. Start building possibilities.",english:"Solution details are currently provided in English.",view:"Explore solution",assessment:"Illustrative self-assessment, not a certified technology or security audit.",challenge:"The business challenge",proposed:"A configurable approach",demo:"Experience this solution",architecture:"Connected architecture",scope:"Potential deliverables; final scope is agreed during consultation.",privacy:"Privacy and information safeguards"},
  fr:{synthetic:"Exemple synthétique",industry:"Offre sectorielle",modules:"Modules de solution configurables",industries:"Secteurs",capabilities:"Fonctionnalités clés",outcomes:"Résultats possibles",deliverables:"Livrables possibles",potential:"Fonctionnalités connectées envisageables",prerequisite:"La disponibilité dépend des besoins, des sources de données, des autorisations d’intégration et de la conception. Il ne s’agit pas d’une connexion en direct.",related:"Solutions associées",quote:"Demander une solution personnalisée",consult:"Réserver une consultation stratégique",finder:"Utiliser le sélecteur de solutions",portfolio:"Projets approuvés",noPortfolio:"Les exemples de projets seront affichés après autorisation de publication et vérification.",services:"Étapes d’ingénierie",faq:"Questions fréquentes",final:"Simplifiez vos opérations. Ouvrez de nouvelles possibilités.",english:"Les détails des solutions sont actuellement disponibles en anglais.",view:"Découvrir la solution",assessment:"Auto-évaluation indicative, non certifiée en technologie ou sécurité.",challenge:"Le défi opérationnel",proposed:"Une approche configurable",demo:"Découvrir cette solution",architecture:"Architecture connectée",scope:"Livrables possibles ; le périmètre final est convenu en consultation.",privacy:"Confidentialité et protection des informations"},
  de:{synthetic:"Synthetisches Beispiel",industry:"Branchenpaket",modules:"Konfigurierbare Lösungsmodule",industries:"Branchen",capabilities:"Wichtige Funktionen",outcomes:"Mögliche Ergebnisse",deliverables:"Mögliche Liefergegenstände",potential:"Mögliche verbundene Funktionen",prerequisite:"Die Verfügbarkeit hängt von Anforderungen, Datenquellen, Integrationsberechtigungen und Systemdesign ab. Es besteht keine Live-Verbindung.",related:"Verwandte Lösungen",quote:"Individuelle Lösung anfragen",consult:"Strategiegespräch buchen",finder:"Lösungsfinder verwenden",portfolio:"Freigegebene Projektbeispiele",noPortfolio:"Projektbeispiele erscheinen nach Veröffentlichungsfreigabe und Prüfung.",services:"Engineering-Ablauf",faq:"Häufige Fragen",final:"Komplexität reduzieren. Möglichkeiten schaffen.",english:"Lösungsdetails sind derzeit auf Englisch verfügbar.",view:"Lösung ansehen",assessment:"Orientierende Selbsteinschätzung, kein zertifiziertes Technologie- oder Sicherheitsaudit.",challenge:"Die betriebliche Herausforderung",proposed:"Ein konfigurierbarer Ansatz",demo:"Diese Lösung erleben",architecture:"Verbundene Architektur",scope:"Mögliche Ergebnisse; der endgültige Umfang wird im Gespräch vereinbart.",privacy:"Datenschutz und Informationssicherheit"},
} satisfies Record<Locale,Record<string,string>>;

export function SolutionsOverview({locale,approvedProjects}:{locale:Locale;approvedProjects:Entry[]}) {
  const text=labels[locale];
  const faq=sourceFaq;
  return <div className="solutions-page" lang={locale}>
    <StructuredData data={{"@context":"https://schema.org","@type":"CollectionPage",name:"Intelligent Business & Enterprise Solutions | P-TENQ",description:"Discover configurable business and enterprise software solutions.",url:siteUrl+localized(locale,"/solutions"),inLanguage:locale,mainEntity:{"@type":"ItemList",numberOfItems:solutions.length,itemListElement:solutions.map((item,index)=>({"@type":"ListItem",position:index+1,name:item.title,url:siteUrl+solutionUrl(locale,item.slug)}))}}}/>
    <section className="sol-hero"><div className="sol-hero-grid site-width"><div className="sol-hero-copy"><div lang="en"><p className="sol-eyebrow"><i/>{source.hero.eyebrow}</p><h1>{source.hero.heading}<span>{source.hero.accent_heading}</span></h1><p className="sol-hero-description">{source.hero.description}</p><div className="sol-hero-actions"><Link className="sol-primary-btn" href="#solution-finder">{source.hero.primary_cta.label}<ArrowRight size={18}/></Link><Link className="sol-secondary-btn" href="#all-solutions">{source.hero.secondary_cta.label}<ArrowUpRight size={17}/></Link></div><div className="sol-hero-proof"><span><i/>24 configurable solutions</span><span><i/>6 connected categories</span><span><i/>Built around your workflows</span></div></div>{locale!=="en"&&<p className="sol-language-fallback" lang={locale}>{text.english}</p>}</div><OperationsCommandCentre locale={locale}/></div><div className="sol-hero-orbit" aria-hidden="true"/></section>

    <BusinessSection id="business-challenges" title={source.challenges.heading} intro={source.challenges.description} contentLang="en">
      <div className="sol-challenge-grid" lang="en">{source.challenges.items.map((item,index)=>{const Icon=challengeIcons[index];const destination=item.solution_slugs[0];return <Link href={solutionUrl(locale,destination)} className="sol-challenge-card" key={item.title}><span className="sol-challenge-icon"><Icon size={22}/></span><span className="sol-challenge-number">0{index+1}</span><h3>{item.title}</h3><p>{item.description}</p><span className="sol-challenge-cta">Find a way forward<ArrowRight size={16}/></span></Link>;})}</div>
    </BusinessSection>

    <BusinessSection id="all-solutions" title={source.catalogue.heading} intro={source.catalogue.description} contentLang="en">
      <SolutionCategoryNav locale={locale}/><SolutionsCatalogue locale={locale}/>
    </BusinessSection>

    <section id="solution-finder" className="sol-feature-section"><div className="site-width sol-feature-wrap"><div className="sol-section-heading" lang="en"><p className="sol-eyebrow">{source.finder.eyebrow}</p><h2>{source.finder.heading}</h2><p>{source.finder.description}</p><span className="sol-rule-engine-note"><i/>Private on this device · No account · Rule-based results</span></div><SolutionFinder locale={locale}/></div></section>

    <BusinessSection id="connected-ecosystem" title={source.ecosystem.heading} intro={source.ecosystem.description} contentLang="en"><BusinessEcosystem locale={locale}/></BusinessSection>

    <section id="business-lab" className="sol-feature-section sol-feature-lab"><div className="site-width"><div className="sol-section-heading" lang="en"><p className="sol-eyebrow">LOCAL BUSINESS LAB · INTERACTIVE EXAMPLES</p><h2>{source.businessLab.heading}</h2><p>{source.businessLab.description}</p></div><BusinessLab locale={locale}/></div></section>

    <BusinessSection id="industry-bundles" title={source.industryBundles.heading} intro={source.industryBundles.description} contentLang="en">
      <div className="sol-industry-grid" lang="en">{source.industryBundles.bundles.map((bundle,index)=>{const asset=industryAssets[bundle.industry]??"corporate-organizations";const photo=industryPhotos[bundle.industry];return <article className="sol-industry-card" key={bundle.industry}><div className="sol-industry-image"><Image src={photo?.src??`/images/industries/${asset}.webp`} alt={photo?.alt?.[locale]??""} width={600} height={360} sizes="(max-width: 680px) 94vw, (max-width: 1100px) 45vw, 30vw"/><span>{bundle.industry}</span><i/></div><div className="sol-industry-body">{photo?.credit&&<ImageCredit credit={photo.credit} locale={locale}/>}<span className="sol-industry-label">{text.industry} · {String(index+1).padStart(2,"0")}</span><h3>{bundle.title}</h3><p>{bundle.description}</p><strong>{text.modules}</strong><ul>{bundle.modules.map(slug=>{const solution=solutions.find(item=>item.slug===slug);return solution&&<li key={slug}><Link href={solutionUrl(locale,slug)}>{solution.title}<ArrowUpRight size={14}/></Link></li>;})}</ul><Link className="sol-text-link" href={localized(locale,"/consultation")}>{source.industryBundles.cta}<ArrowRight size={16}/></Link></div></article>;})}</div><p className="sol-disclaimer"><CircleAlert size={16}/>{source.industryBundles.disclaimer}</p>
    </BusinessSection>

    <section id="digital-assessment" className="sol-feature-section"><div className="site-width sol-feature-wrap"><div className="sol-section-heading" lang="en"><p className="sol-eyebrow">A PRACTICAL STARTING POINT</p><h2>{source.assessment.heading}</h2><p>{source.assessment.description}</p></div><DigitalMaturityAssessment locale={locale}/></div></section>

    <BusinessSection id="real-time-capabilities" title={source.intelligence.heading} intro={source.intelligence.description} contentLang="en"><div className="sol-intelligence-grid" lang="en">{source.intelligence.capabilities.map((item,index)=><article key={item.title}><span><span className="sol-intel-index">0{index+1}</span><ArrowUpRight size={16}/></span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div><div className="sol-prerequisite-note" lang="en"><CircleAlert size={18}/><p>{source.intelligence.important}</p></div></BusinessSection>

    {approvedProjects.length>0?<BusinessSection id="approved-projects" title={text.portfolio}><div className="entry-grid">{approvedProjects.slice(0,6).map(project=><article className="sol-approved-project" key={project.id}><p className="sol-kicker">PUBLISHED PROJECT</p><h3>{project.title}</h3><p>{project.summary}</p><Link href={localized(locale,`/work/${project.slug}`)}>View approved project<ArrowRight size={15}/></Link></article>)}</div></BusinessSection>:null}

    <BusinessSection id="engineering-process" title={source.process.heading} intro={source.process.description} contentLang="en"><BusinessProcess locale={locale}/></BusinessSection>

    <BusinessSection id="solutions-faq" title={source.faq.heading} contentLang="en"><div className="sol-faq" lang="en">{faq.map(item=><details key={item.question}><summary>{item.question}<span/></summary><p>{item.answer}</p></details>)}</div></BusinessSection>

    <section className="sol-final-cta"><div className="site-width sol-final-inner"><div><p className="sol-eyebrow">P-TENQ · BUSINESS SOLUTIONS</p><h2>{text.final}</h2><p>{source.conversion.description}</p></div><div><Link className="sol-primary-btn" href={localized(locale,"/request-quote")}>{source.conversion.primary_cta}<ArrowRight size={17}/></Link><Link className="sol-secondary-btn" href={localized(locale,"/consultation")}>{source.conversion.secondary_cta}<ArrowUpRight size={16}/></Link><Link className="sol-tertiary-link" href="#solution-finder">{source.conversion.tertiary_cta}</Link></div></div></section>
  </div>;
}

export function SolutionDetail({locale,solution}:{locale:Locale;solution:Solution}) {
  const text=labels[locale];
  const category=solutionCategories.find(item=>item.id===solution.category)!;
  const related=solution.related_solutions.map(slug=>solutions.find(item=>item.slug===slug)).filter((item):item is Solution=>Boolean(item));
  const categoryIndex=solutionCategories.findIndex(item=>item.id===solution.category);
  return <div className="solutions-page sol-detail-page" lang={locale}>
    <StructuredData data={{"@context":"https://schema.org","@type":"Service",name:solution.title,description:solution.summary,url:siteUrl+solutionUrl(locale,solution.slug),provider:{"@type":"Organization",name:"P-TENQ",url:siteUrl},serviceType:solution.title,inLanguage:locale}}/>
    <section className="sol-detail-hero"><div className="site-width"><div className="sol-detail-grid"><div className="sol-detail-copy"><span className="sol-category-pill">{solutionCategoryTitle(category,locale)}</span><p className="sol-eyebrow">{solution.id} · {solution.short_title??solution.title}</p><h1>{solution.title}</h1><p className="sol-detail-tagline">{solution.tagline}</p><p>{solution.summary}</p><div className="sol-hero-actions"><Link className="sol-primary-btn" href={localized(locale,"/request-quote")}>{solution.cta}<ArrowRight size={17}/></Link><Link className="sol-secondary-btn" href={localized(locale,"/consultation")}>{text.consult}<ArrowUpRight size={16}/></Link></div><p className="sol-language-note" lang={locale}>{text.english}</p></div><VisualFigure asset={solutionPhoto(solution.slug,solution.category)} locale={locale} priority className="sol-detail-photo"/></div></div></section>
    <BusinessSection id="solution-challenge" title={text.challenge} contentLang={locale}><div className="sol-detail-challenge" lang="en"><span><CircleAlert size={21}/></span><p>{solution.challenge}</p></div><p className="sol-detail-description" lang="en">{solution.description}</p></BusinessSection>
    <BusinessSection id="solution-proposed" title={text.proposed} contentLang={locale}><div className="sol-proposed-grid" lang="en"><SolutionIllustration slug={solution.slug} index={categoryIndex} title={solution.short_title??solution.title}/><p>{solution.description}</p></div></BusinessSection>
    <BusinessSection id="solution-capabilities" title={text.capabilities}><ul className="sol-detail-list" lang="en">{solution.capabilities.map((item,index)=><li key={item}><i><span>{String(index+1).padStart(2,"0")}</span></i>{item}</li>)}</ul></BusinessSection>
    <BusinessSection id="solution-experience" title={text.demo} contentLang={locale}><BusinessLab locale={locale} initialDemo={demoIndex(solution.slug)}/></BusinessSection>
    <BusinessSection id="solution-potential" title={text.potential} intro={text.prerequisite} contentLang={locale}><div className="sol-potential-list" lang="en">{solution.real_time_features.map(item=><span key={item}><Radio size={16}/>{item}</span>)}</div></BusinessSection>
    <BusinessSection id="solution-outcomes" title={text.outcomes}><div className="sol-outcomes-grid" lang="en">{solution.outcomes.map((item,index)=><article key={item}><strong>0{index+1}</strong><h3>{item}</h3></article>)}</div></BusinessSection>
    <BusinessSection id="solution-deliverables" title={text.deliverables} contentLang={locale}><ul className="sol-deliverable-list" lang="en">{solution.deliverables.map(item=><li key={item}><i/><span>{item}</span></li>)}</ul><p className="sol-scope-note" lang={locale}>{text.scope}</p></BusinessSection>
    <BusinessSection id="solution-architecture" title={text.architecture} contentLang={locale}><div className="sol-architecture" lang="en">{[{name:"User experience",detail:"Responsive web and mobile interfaces",icon:"01"},{name:"Business logic",detail:"Rules, roles and workflow automation",icon:"02"},{name:"Data and integration",detail:"Approved sources, APIs and managed records",icon:"03"},{name:"Access controls",detail:"Authentication, permissions and audit",icon:"04"}].map((item,index)=><article key={item.icon}><span>{item.icon}</span><i/><strong>{item.name}</strong><p>{item.detail}</p>{index<3&&<ArrowRight size={15}/>}</article>)}</div></BusinessSection>
    {!!solution.industries?.length&&<BusinessSection id="solution-industries" title={text.industries}><div className="sol-industry-tags" lang="en">{solution.industries.map(item=><span key={item}>{item}</span>)}</div></BusinessSection>}
    {solution.privacy_requirements&&<BusinessSection id="solution-privacy" title={text.privacy} contentLang={locale}><p className="sol-prerequisite-note" lang="en">{solution.privacy_requirements}</p></BusinessSection>}
    <BusinessSection id="solution-related" title={text.related}><div className="sol-related-grid">{related.map((item,index)=><Link href={solutionUrl(locale,item.slug)} key={item.slug}><SolutionIllustration slug={item.slug} index={index} title={item.short_title??item.title}/><span>{item.title}<ArrowRight size={16}/></span></Link>)}</div></BusinessSection>
    <section className="sol-detail-cta"><div className="site-width"><div><p className="sol-eyebrow">{solution.id} · P-TENQ</p><h2>{solution.cta}</h2><p>Explore the right scope for your workflows, integrations and operating environment.</p></div><div><Link className="sol-primary-btn" href={localized(locale,"/request-quote")}>{text.quote}<ArrowRight size={17}/></Link><Link className="sol-secondary-btn" href={localized(locale,"/consultation")}>{text.consult}<ArrowUpRight size={16}/></Link><Link className="sol-tertiary-link" href={solutionUrl(locale)}>{text.finder}</Link></div></div></section>
  </div>;
}

const sourceFaq=source.faq.items;

function demoIndex(slug:string) {
  if(slug.includes("procurement"))return 0;
  if(slug.includes("inventory"))return 1;
  if(slug.includes("fleet")||slug.includes("asset-equipment"))return 2;
  if(slug.includes("assistant")||slug.includes("document-intelligence"))return 3;
  if(slug.includes("project")||slug.includes("field-service"))return 4;
  if(slug.includes("analytics")||slug.includes("predictive"))return 5;
  if(slug.includes("iot"))return 6;
  if(slug.includes("booking"))return 7;
  return 0;
}

