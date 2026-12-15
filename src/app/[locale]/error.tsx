"use client";
import { usePathname } from "next/navigation";
import { messages } from "@/i18n/messages";
import type { Locale } from "@/lib/content/model";
export default function ErrorPage({reset}:{reset:()=>void}){
  const pathname=usePathname();
  const locale=(pathname.match(/^\/(fr|de)(?:\/|$)/)?.[1]??"en") as Locale;
  const t=messages[locale];
  return <div className="site-width page"><header className="page-head"><h1>{t.errorTitle}</h1><p>{t.errorDescription}</p></header>
    <button onClick={reset} type="button" className="button button-primary">{t.retry}</button></div>;
}
