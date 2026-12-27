import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import type { ReactNode } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { messages } from "@/i18n/messages";
import { initialAppearanceScript } from "@/lib/adaptive-appearance";
import { Providers } from "@/components/providers";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import {brandIcons,publicBrandIcons} from "@/components/brand-lockup";
import { Assistant } from "@/components/assistant";
import { Analytics } from "@/components/analytics";
import { aiConfig, analyticsEnabled, localDrafts, siteUrl, whatsappHref } from "@/lib/config";
import { entries } from "@/lib/content/repository";
import { approvedBrand } from "@/lib/content/published-brand";
import { emptyBusinessLinks } from "@/lib/content/discovery";
import { solutionCategories, solutionsForCategory, solutionCategoryTitle } from "@/lib/business/solutions-content";
import { experienceLinks,initialMotionScript,flagDefaults,previewFlagDefaults } from "@/lib/immersive/model";
import { publicOptionsDefaults } from "@/lib/immersive/options";
import { experienceSettings } from "@/lib/immersive/settings";
import { AmbientAudio } from "@/components/immersive/optional-effects";
import "@fontsource-variable/geist";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "../globals.css";
import "../immersive.css";
import "../business.css";
import "../services.css";
import "../solutions.css";
import "../visual-experience.css";
import "../experience-lab.css";
import "../company-experience.css";
import "../adaptive.css";
import "../profile-experience.css";

export const revalidate=120;
const baseMetadata:Metadata={
  metadataBase:new URL(siteUrl),title:{default:"P-Tenq",template:"%s · P-Tenq"},
  description:"P-Tenq designs software, enterprise platforms, and digital workflows for business challenges.",
  icons:localDrafts?brandIcons:publicBrandIcons,
  alternates:{types:{"application/rss+xml":"/feed.xml"}},
  robots:localDrafts?{index:false,follow:false}:undefined
};
export function generateStaticParams(){return routing.locales.map(locale=>({locale}));}
export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
  const {locale}=await params;
  if(!hasLocale(routing.locales,locale)) notFound();
  const brand:Awaited<ReturnType<typeof approvedBrand>>=await approvedBrand(locale).catch(()=>({}));
  return {...baseMetadata,icons:brand.icon||brand.monogram?{icon:brand.icon??brand.monogram!,apple:brand.monogram}:baseMetadata.icons};
}
export default async function LocaleLayout({children,params}:{children:ReactNode;params:Promise<{locale:string}>}){
  const {locale}=await params;
  if(!hasLocale(routing.locales,locale)) notFound();
  setRequestLocale(locale);
  const t=messages[locale];
  const [items,{flags,appearance},brand,hidden]=await Promise.all([
    entries("navigation",locale).catch(()=>[]),
    experienceSettings().catch(()=>({flags:localDrafts?previewFlagDefaults:flagDefaults,appearance:publicOptionsDefaults})),
    approvedBrand(locale).catch(():Awaited<ReturnType<typeof approvedBrand>>=>({})),
    emptyBusinessLinks(locale).catch(()=>[]),
  ]);
  const solutions=solutionCategories.map(category=>({title:solutionCategoryTitle(category,locale),id:category.id,icon:category.icon,items:solutionsForCategory(category.id).map(solution=>({title:solution.title,href:"/solutions/"+solution.slug,description:solution.tagline}))}));
  const nav=items.filter(item=>item.href&&item.verified).slice(0,3)
    .map(item=>({title:item.title,href:item.href!}));
  const assistantEnabled=Boolean(aiConfig());
  const showAssistant=assistantEnabled||localDrafts;
  const ambient=flags.ambient_audio&&/^\/editorial\/[a-z0-9-]+\.(mp3|ogg|m4a)$/i.test(process.env.P_TENQ_AMBIENT_AUDIO_PATH??"")?process.env.P_TENQ_AMBIENT_AUDIO_PATH:undefined;
  return <html lang={locale} data-seasonal={flags.seasonal_effects} data-scroll-behavior="smooth" suppressHydrationWarning><body>
    <Script id="initial-appearance" strategy="beforeInteractive">{initialAppearanceScript}</Script>
    <Script id="initial-motion" strategy="beforeInteractive">{initialMotionScript(appearance.motion)}</Script>
    <Providers motion={appearance.motion} adaptive>
    <a className="skip" href="#main-content">{t.skip}</a>
    <Navigation locale={locale} custom={nav} immersive={experienceLinks(flags)} hidden={hidden} draftArtwork={localDrafts} approvedArtwork={brand.mark}
      solutions={solutions} assistantAvailable={showAssistant}/>
    {localDrafts&&<div className="preview-note">{t.preview}</div>}
    <main id="main-content" tabIndex={-1}>{children}</main>
    <Footer locale={locale} hidden={hidden} draftArtwork={localDrafts} approvedArtwork={brand.mark}/>
    {ambient&&<div className="site-width"><AmbientAudio src={ambient}/></div>}
    {(showAssistant||whatsappHref)&&<div className="contact-launchers">
      {showAssistant&&<Assistant locale={locale} enabled={assistantEnabled} speech={flags.ai_speech}/>}
      {whatsappHref&&<a className="whatsapp-launch" aria-label={t.whatsapp} href={whatsappHref} target="_blank" rel="noopener noreferrer">
        <span className="whatsapp-launch-icon" aria-hidden="true"><MessageCircle size={23}/><Phone size={10}/></span>
        WhatsApp
      </a>}
    </div>}
    {analyticsEnabled&&<Analytics/>}
  </Providers></body></html>;
}
