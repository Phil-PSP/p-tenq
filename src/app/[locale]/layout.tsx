import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { messages } from "@/i18n/messages";
import { Providers } from "@/components/providers";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import {brandIcons} from "@/components/brand-lockup";
import { Assistant } from "@/components/assistant";
import { Analytics } from "@/components/analytics";
import { aiConfig, analyticsEnabled, localDrafts, siteUrl } from "@/lib/config";
import { entries } from "@/lib/content/repository";
import { experienceLinks,initialMotionScript } from "@/lib/immersive/model";
import { experienceSettings } from "@/lib/immersive/settings";
import { AmbientAudio } from "@/components/immersive/optional-effects";
import "@fontsource-variable/geist";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "../globals.css";
import "../immersive.css";
import "../immersive-features.css";

export const metadata:Metadata={
  metadataBase:new URL(siteUrl),title:{default:"P-Tenq — Qhophi Etornam",template:"%s · P-Tenq"},
  description:"The software, professional journey and engineering interests of Qhophi Etornam.",
  icons:brandIcons,
  alternates:{types:{"application/rss+xml":"/feed.xml"}},
  robots:localDrafts?{index:false,follow:false}:undefined
};
export function generateStaticParams(){return routing.locales.map(locale=>({locale}));}
export default async function LocaleLayout({children,params}:{children:ReactNode;params:Promise<{locale:string}>}){
  const {locale}=await params;
  if(!hasLocale(routing.locales,locale)) notFound();
  setRequestLocale(locale);
  const t=messages[locale];
  const [items,{flags,appearance}]=await Promise.all([entries("navigation",locale),experienceSettings()]);
  const nav=items.filter(item=>item.href&&item.verified).slice(0,3)
    .map(item=>({title:item.title,href:item.href!}));
  const ambient=flags.ambient_audio&&/^\/editorial\/[a-z0-9-]+\.(mp3|ogg|m4a)$/i.test(process.env.P_TENQ_AMBIENT_AUDIO_PATH??"")?process.env.P_TENQ_AMBIENT_AUDIO_PATH:undefined;
  return <html lang={locale} data-seasonal={flags.seasonal_effects} data-scroll-behavior="smooth" suppressHydrationWarning><body>
    <script dangerouslySetInnerHTML={{__html:initialMotionScript(appearance.motion)}}/>
    <Providers motion={appearance.motion}>
    <a className="skip" href="#main-content">{t.skip}</a>
    <Navigation locale={locale} custom={nav} immersive={experienceLinks(flags)}/>
    {localDrafts&&<div className="preview-note">{t.preview}</div>}
    <main id="main-content" tabIndex={-1}>{children}</main>
    <Footer locale={locale}/>
    {ambient&&<div className="site-width"><AmbientAudio src={ambient}/></div>}
    <Assistant locale={locale} enabled={Boolean(aiConfig())} speech={flags.ai_speech}/>
    {analyticsEnabled&&<Analytics/>}
  </Providers></body></html>;
}
