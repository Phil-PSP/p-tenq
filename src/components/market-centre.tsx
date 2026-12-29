import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Download, LifeBuoy } from "lucide-react";
import { type Locale, localized } from "@/i18n/paths";
import { products, industries, guides, marketPage } from "@/lib/business/market";
import { catalogEntries } from "@/lib/business/public";
import { solutionBySlug } from "@/lib/business/solutions-content";
import { clientPortalEnabled } from "@/lib/config";
import { experienceSettings } from "@/lib/immersive/settings";
import { entries } from "@/lib/content/repository";
import { EntryCard } from "./entry-card";
import { ProductExperience } from "./experience-lab";
import { EnquiryChannels } from "./enquiry-channels";
import { BusinessIntake } from "./business-intake";
import "./market-centre.css";

export async function MarketCentre({path,locale}:{path:string;locale:Locale}){
  const page=marketPage(path)!;
  const href=(route:string)=>localized(locale,route);
  const product=products.find(item=>path==="/products/"+item.slug);
  const industry=industries.find(item=>path==="/industries/"+item.slug);
  const guide=guides.find(item=>path==="/resources/"+item.slug);
  const picture=product?.image??(industry?"/images/industries/"+industry.image:undefined);
  const kind=path==="/products"?"products":path==="/industries"?"industries":null;
  const cms=kind?(await catalogEntries(kind,locale)).entries.filter(item=>item.entry&&!(kind==="products"?products:industries).some(known=>known.slug===item.slug)):[];
  const portalAvailable=path==="/support"&&clientPortalEnabled&&(await experienceSettings()).flags.client_portal;
  const documents=path==="/resources"?(await entries("resources",locale)).filter(item=>item.status==="published"&&item.verified):[];
  return <div className="market-centre site-width page" lang="en">
    {locale!=="en"&&<p className="notice" lang={locale}>{locale==="fr"?"Cette ressource est disponible en anglais.":"Diese Ressource ist auf Englisch verfügbar."}</p>}
    <header className={"market-banner"+(picture?" market-banner-image":"")}>
      <div><h1>{page.title}</h1><p>{page.summary}</p>
        {product&&<p className="market-stage">{product.stage}</p>}
        <div className="actions"><Link className="button button-primary" href={href(path==="/project-estimator"?"/request-quote":"/project-estimator")}>{path==="/project-estimator"?"Request a formal quote":"Estimate your project"}<ArrowUpRight aria-hidden="true" size={17}/></Link>
          <Link className="button button-secondary" href={href("/contact")}>Talk to P-TENQ</Link></div></div>
      {picture&&<Image src={picture} alt="" width={1000} height={700} priority sizes="(max-width: 720px) 100vw, 45vw"/>}
    </header>
    {kind&&<section className="market-section"><h2>{kind==="products"?"Explore the demonstrations":"Explore industry workflows"}</h2>
      <div className="market-list">{(kind==="products"?products:industries).map(item=><article key={item.slug}>
        <Image src={kind==="products"?item.image:"/images/industries/"+item.image} alt="" width={520} height={340} sizes="(max-width: 720px) 100vw, 28vw"/>
        <div>{"stage" in item&&<p className="market-stage">{item.stage}</p>}<h3><Link href={href("/"+kind+"/"+item.slug)}>{item.title}</Link></h3><p>{item.summary}</p><Link className="text-link" href={href("/"+kind+"/"+item.slug)}>Explore {item.title}<ArrowUpRight aria-hidden="true" size={16}/></Link></div>
      </article>)}</div>
      {cms.length>0&&<><h2>Published catalogue</h2><ul>{cms.map(item=><li key={item.slug}><Link href={href("/"+kind+"/"+item.slug)}>{item.title}</Link><p>{item.summary}</p></li>)}</ul></>}
    </section>}
    {product&&<><section className="market-section market-editorial"><div><h2>The problem</h2><p>{product.challenge}</p></div><div><h2>What you can explore</h2><ul>{product.features.map(feature=><li key={feature}>{feature}</li>)}</ul><p>{product.implementation}</p>{"source" in product&&<a className="text-link" href={product.source}>View public source code <ArrowUpRight size={16} aria-hidden="true"/></a>}</div></section>
      {product.slug!=="unismartassist"&&<ProductExperience locale={locale} initialDemo={product.slug==="it-service-desk"?"desk":"checkout"}/>}
      <Link className="text-link" href={href("/solutions/"+product.solution)}>Explore related solutions <ArrowUpRight aria-hidden="true" size={16}/></Link></>}
    {industry&&<><section className="market-section market-editorial"><div><h2>What needs to improve</h2><p>{industry.pain}</p></div><div><h2>A practical implementation path</h2><ol>{industry.workflow.map(step=><li key={step}>{step}</li>)}</ol><p>These are proposed applications, not claims of completed client deployments. Discovery determines the exact scope.</p></div></section>
      <section className="market-section"><h2>Recommended solutions</h2><ul className="market-links">{industry.solutions.map(slug=>{const solution=solutionBySlug(slug);return solution&&<li key={slug}><Link href={href("/solutions/"+slug)}><strong>{solution.title}</strong><ArrowUpRight size={18} aria-hidden="true"/></Link><p>{solution.summary}</p></li>;})}</ul></section></>}
    {path==="/resources"&&<section className="market-section"><h2>Practical guides</h2><ul className="market-links">{guides.map(item=><li key={item.slug}><Link href={href("/resources/"+item.slug)}><strong>{item.title}</strong><ArrowUpRight aria-hidden="true" size={17}/></Link><p>{item.summary}</p></li>)}</ul>
      <div className="market-callout"><div><h2>Company profile</h2><p>Download our concise introduction, areas of focus, delivery approach and contact pathways. Open or print it to PDF when needed.</p></div><a className="button button-primary" href="/documents/p-tenq-company-profile.html" download><Download size={17} aria-hidden="true"/> Download company profile</a></div>
      {!!documents.length&&<><h2>Published resources</h2><div className="entry-grid">{documents.map(item=><EntryCard key={item.id} entry={item} locale={locale}/>)}</div></>}
    </section>}
    {guide&&<article className="market-section prose"><h2>Checklist</h2><ol>{guide.steps.map(step=><li key={step}>{step}</li>)}</ol><p>Use this as a starting point, and validate requirements with the project owner before implementation.</p><Link href={href("/resources")}>All guides</Link></article>}
    {path==="/support"&&<section className="market-section"><div className="market-editorial"><div><LifeBuoy aria-hidden="true" size={30}/><h2>Get project support</h2><p>For an existing project, use the support tickets in your invited client account when access has been activated. Otherwise contact us using the available channels below.</p><p>Include your project reference, what happened, expected behavior, and any error message. Do not send passwords, access tokens or sensitive customer records.</p></div><div><h2>Common questions</h2>{[["How do I report an issue?","Use the project support ticket or contact P-TENQ with the details needed to reproduce it."],["Can I track progress?","Invited clients can view their assigned project records, milestones and files when the portal is enabled."],["How do I ask for a change?","Explain the requested outcome and its priority. Scope and cost are reviewed before work begins."]].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div><EnquiryChannels locale={locale}/><div className="actions">{portalAvailable&&<Link className="button button-primary" href="/client">Client portal sign-in</Link>}<Link className="text-link" href={href("/contact")}>Open contact page</Link></div></section>}
    {path==="/project-estimator"&&<section className="market-section"><h2>Build your project brief</h2><BusinessIntake mode="estimator" locale={locale}/><p>Need help choosing a service? <Link href={href("/solutions")+"#solution-finder"}>Use the solution finder</Link> for rule-based recommendations.</p></section>}
    {(product||industry)&&<section className="market-callout"><div><h2>Start with a focused discovery</h2><p>Discuss your requirements, constraints, budget and acceptance criteria before committing to a solution.</p></div><Link className="button button-primary" href={href("/consultation")}>Book a consultation</Link></section>}
  </div>;
}
