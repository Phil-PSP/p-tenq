import Link from "next/link";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import { messages } from "@/i18n/messages";
import { learningTitle } from "@/i18n/learning";
import { localized } from "@/i18n/routing";
import type {Locale} from "@/lib/content/model";
import {BrandLockup} from "@/components/brand-lockup";
export function Footer({locale}:{locale:Locale}) {
  const t=messages[locale];
  return <footer className="site-footer"><div className="site-width">
    <div className="footer-top"><div><Link href={localized(locale,"/")} aria-label="P-Tenq home"><BrandLockup/></Link><p>{t.footer}</p></div>
    <div className="footer-links"><Link href={localized(locale,"/recruiter")}>{t.recruiter}</Link><Link href={localized(locale,"/contact")}>{t.contact}</Link>
      <Link href={localized(locale,"/courses")} prefetch={false}>{learningTitle[locale]}</Link>
      <a href="https://github.com/Phil-PSP">GitHub <ArrowUpRight size={14}/></a><a href="#top">{t.top}<ArrowUp size={14}/></a></div></div>
    <div className="footer-base"><span>© {new Date().getUTCFullYear()} Qhophi Etornam</span><div><Link href={localized(locale,"/privacy")}>{t.privacy}</Link><Link href={localized(locale,"/terms")}>{t.terms}</Link></div></div>
  </div></footer>;
}
