import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { messages } from "@/i18n/messages";
import { learningTitle } from "@/i18n/learning";
import { businessCopy, businessPaths, type BusinessKey } from "@/i18n/business";
import { localized } from "@/i18n/routing";
import type {Locale} from "@/lib/content/model";
import {BrandLockup} from "@/components/brand-lockup";
import { businessEmail, businessPhone, whatsappHref } from "@/lib/config";
import { entries } from "@/lib/content/repository";
export async function Footer({locale,hidden=[],draftArtwork=false,approvedArtwork}:{locale:Locale;hidden?:BusinessKey[];draftArtwork?:boolean;approvedArtwork?:string}) {
  const t=messages[locale];
  const c=businessCopy(locale);
  const settings=await entries("settings",locale).catch(()=>[]);
  const privacy=settings.find(item=>item.slug==="privacy-policy"&&item.verified&&item.status==="published");
  const terms=settings.find(item=>item.slug==="terms-of-service"&&item.verified&&item.status==="published");
  return <footer className="site-footer"><div className="site-width">
    <div className="footer-top"><div><Link href={localized(locale,"/")} aria-label={"P-Tenq · "+c.home}><BrandLockup draftArtwork={draftArtwork} approvedArtwork={approvedArtwork}/></Link><p>{c.eyebrow}</p></div>
    <div className="business-footer-links">{(["services","solutions","products","industries","work","company","founder","insights","contact","faq"] as const).filter(key=>!hidden.includes(key)).map(key=>
      <Link key={key} href={localized(locale,businessPaths[key])} prefetch={false}>{c.labels[key]}</Link>)}
      <Link href={localized(locale,"/courses")} prefetch={false}>{learningTitle[locale]}</Link>
      <Link href={localized(locale,"/project-estimator")}>{{en:"Project estimator",fr:"Estimateur de projet",de:"Projektschätzung"}[locale]}</Link>
      <Link href={localized(locale,"/resources")}>{{en:"Resources",fr:"Ressources",de:"Ressourcen"}[locale]}</Link>
      <Link href={localized(locale,"/support")}>{{en:"Support centre",fr:"Assistance",de:"Support"}[locale]}</Link>
      {businessEmail&&<a href={"mailto:"+businessEmail}>{businessEmail}</a>}
      {businessPhone&&<a href={"tel:"+businessPhone}>{businessPhone}</a>}
      {whatsappHref&&<a href={whatsappHref}>WhatsApp</a>}
      <a href="#top">{t.top}<ArrowUp size={14}/></a></div></div>
    <div className="footer-base"><span>© {new Date().getUTCFullYear()} P-Tenq</span><div>
      {(draftArtwork||privacy?.status==="published")&&<Link href={localized(locale,"/privacy")}>{t.privacy}</Link>}
      {(draftArtwork||terms?.status==="published")&&<Link href={localized(locale,"/terms")}>{t.terms}</Link>}</div></div>
  </div></footer>;
}
