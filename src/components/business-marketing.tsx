import Link from "next/link";
import { ArrowRight, ArrowUpRight, Binary, Braces, CheckCircle2, CloudCog, Compass, Eye, Handshake, Layers3, ShieldCheck } from "lucide-react";
import { marketingCopy } from "@/i18n/marketing";
import { businessCopy } from "@/i18n/business";
import { localized, type Locale } from "@/i18n/paths";
import { servicesPageContent } from "@/lib/business/services-content";
import { solutionBySlug } from "@/lib/business/solutions-content";
import { serviceIndustryPhotos, solutionPhoto, stockPhoto, type VisualAsset } from "@/lib/content/visual-assets";
import { MotionReveal } from "@/components/immersive/motion";
import { VisualFigure, VisualImage } from "@/components/visual-media";

type ShowcaseCard = { href:string; title:string; description:string; image?:VisualAsset };
function ShowcaseGrid({locale,items,className=""}:{locale:Locale;items:ShowcaseCard[];className?:string}){
  return <div className={"marketing-card-grid "+className}>{items.map(({href,title,description,image},index)=>
    <MotionReveal key={href+title} delay={Math.min(index%3,2)*.055} className="marketing-card-reveal">
      <Link href={localized(locale,href)} prefetch={false} className="marketing-card">
        {image&&<VisualImage locale={locale} asset={{...image,alt:undefined}} sizes="(max-width: 600px) 92vw, (max-width: 1000px) 45vw, 400px" className="marketing-card-photo"/>}
        <div className="marketing-card-body"><h3>{title}</h3><p>{description}</p><ArrowUpRight aria-hidden="true" size={20}/></div>
      </Link>
    </MotionReveal>)}</div>;
}

export function HomeSolutionHighlights({locale}:{locale:Locale}){
  const t=marketingCopy[locale];
  const items=t.solutions.filter(([slug])=>solutionBySlug(slug)).map(([slug,title,description])=>({
    href:"/solutions/"+slug,title,description,image:solutionPhoto(slug),
  }));
  return <ShowcaseGrid items={items} locale={locale} className="marketing-solution-grid"/>;
}

const industryPaths:Record<string,string>={
  GraduationCap:"digital-workplace-collaboration",
  HeartPulse:"booking-reservation-systems",
  HardHat:"project-site-management",
  Utensils:"smart-inventory-management",
  ShoppingCart:"digital-commerce-payments",
  Truck:"fleet-dispatch-management",
};

export function HomeIndustryHighlights({locale}:{locale:Locale}){
  const items=servicesPageContent(locale).industries.filter(item=>industryPaths[item.icon]).map(item=>({
    href:"/solutions/"+industryPaths[item.icon],title:item.name,description:item.description,image:serviceIndustryPhotos[item.icon],
  }));
  return <ShowcaseGrid items={items} locale={locale} className="marketing-industry-grid"/>;
}

export function CompanyTeaser({locale}:{locale:Locale}){
  const t=marketingCopy[locale];
  return <div className="marketing-company-teaser">
    <MotionReveal><VisualFigure asset={{...stockPhoto("company-office"),caption:{en:marketingCopy.en.imageNote,fr:marketingCopy.fr.imageNote,de:marketingCopy.de.imageNote}}} locale={locale} className="marketing-editorial-photo"/></MotionReveal>
    <div>
      <h2 id="business-company-heading">{t.companyTitle}</h2>
      <p>{t.companyIntro}</p>
      <Link href={localized(locale,"/company")} prefetch={false} className="business-button business-secondary">{t.companyLink}<ArrowRight size={18} aria-hidden="true"/></Link>
    </div>
  </div>;
}

const principleIcons=[Compass,Layers3,ShieldCheck,Handshake,CheckCircle2,Eye];
const focusIcons=[Braces,Binary,CloudCog];

export function CompanyFocus({locale}:{locale:Locale}){
  const t=marketingCopy[locale];
  return <section id="company-focus" className="company-section" aria-labelledby="company-focus-heading">
    <h2 id="company-focus-heading">{t.focusHeading}</h2>
    <div className="marketing-principle-grid">{t.focus.map(([title,description],index)=>{
      const Icon=focusIcons[index];
      return <MotionReveal key={title} delay={index*.06}><article className="marketing-principle"><Icon size={27} aria-hidden="true"/><h3>{title}</h3><p>{description}</p></article></MotionReveal>;
    })}</div>
  </section>;
}

export function CompanyPrinciples({locale}:{locale:Locale}){
  const t=marketingCopy[locale];
  return <section id="company-principles" className="company-section" aria-labelledby="company-principles-heading">
    <h2 id="company-principles-heading">{t.principlesTitle}</h2>
    <div className="marketing-principle-grid">{t.principles.map(([title,description],index)=>{
      const Icon=principleIcons[index];
      return <MotionReveal key={title} delay={(index%3)*.06}><article className="marketing-principle"><Icon size={25} aria-hidden="true"/><h3>{title}</h3><p>{description}</p></article></MotionReveal>;
    })}</div>
  </section>;
}

export function CompanyStory({locale}:{locale:Locale}){
  const t=marketingCopy[locale];
  return <section id="company-story" className="company-section marketing-story" aria-labelledby="company-story-heading">
    <div><h2 id="company-story-heading">{t.storyHeading}</h2><p>{t.story}</p></div>
    <MotionReveal><VisualFigure asset={stockPhoto("home-workflow")} locale={locale} className="marketing-editorial-photo"/></MotionReveal>
  </section>;
}

export function CompanyDelivery({locale}:{locale:Locale}){
  const t=marketingCopy[locale];
  const c=businessCopy(locale);
  return <section id="company-delivery" className="company-section" aria-labelledby="company-delivery-heading">
    <h2 id="company-delivery-heading">{c.processHeading}</h2><p>{t.processIntro}</p>
    <ol className="marketing-delivery">{c.steps.map(([title,description],index)=><li key={title}>
      <span aria-hidden="true">{String(index+1).padStart(2,"0")}</span><div><h3>{title}</h3><p>{description}</p></div>
    </li>)}</ol>
  </section>;
}

export function CompanyResources({locale}:{locale:Locale}){
  const t=marketingCopy[locale];
  return <section id="company-resources" className="company-section" aria-labelledby="company-resources-heading">
    <h2 id="company-resources-heading">{t.resourcesTitle}</h2><p>{t.resourcesIntro}</p>
    <div className="company-resource-spreads">{t.resources.map(([path,title,description],index)=><Link key={path} href={localized(locale,path)} prefetch={false} className="marketing-resource company-resource-spread">
      <VisualImage locale={locale} asset={{...stockPhoto((["service-software","labs-workbench","industry-education"] as const)[index]),alt:undefined}} sizes="(max-width: 700px) 95vw, 40vw" className="company-resource-photo"/>
      <div><h3>{title}</h3><p>{description}</p><ArrowUpRight size={24} aria-hidden="true"/></div>
    </Link>)}</div>
  </section>;
}

