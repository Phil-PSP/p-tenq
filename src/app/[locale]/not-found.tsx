import Link from "next/link";
import { getLocale } from "next-intl/server";
import { messages } from "@/i18n/messages";
import { localized } from "@/i18n/routing";
import type { Locale } from "@/lib/content/model";
import { VisualImage } from "@/components/visual-media";
import { visuals } from "@/lib/content/visual-assets";
export default async function NotFound(){
  const locale=await getLocale() as Locale;
  const t=messages[locale];
  return <div className="site-width page recovery-layout"><div><header className="page-head"><h1>{t.notFoundTitle}</h1><p>{t.notFoundDescription}</p></header>
    <Link className="button button-primary" href={localized(locale,"/")}>{t.homeLink}</Link></div>
    <VisualImage asset={visuals.recovery} locale={locale} className="recovery-visual"/></div>;
}
