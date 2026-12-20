import Image from "next/image";
import Markdown from "react-markdown";
import { Code2, Network, Workflow, UsersRound, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/paths";
import { businessCopy } from "@/i18n/business";
import { founderCopy, type FounderProfile } from "@/lib/business/founder-profile";
import { businessIntakeEnabled, contactEnabled, localDrafts } from "@/lib/config";
import { BusinessLink } from "./business-link";
import { EnquiryChannels, hasEnquiryChannel } from "./enquiry-channels";
import { MotionReveal } from "./immersive/motion";
import { VisualFigure } from "./visual-media";

const icons = [Code2, Network, Workflow, UsersRound];

export function FounderPage({locale, profile, draftNotice, draftPortrait, children}: {
  locale: Locale; profile: FounderProfile; draftNotice?: string; draftPortrait?: string | null; children?: ReactNode;
}) {
  const t=founderCopy[locale];
  const c=businessCopy(locale);
  const enquiry=businessIntakeEnabled||contactEnabled||hasEnquiryChannel||localDrafts;
  return <div className="business business-inner founder-page" data-business-page="founder"><div className="site-width page">
    <header className={"founder-hero"+(profile.portrait||draftPortrait?" founder-hero-with-portrait":"")}>
      <div className="founder-hero-copy">
        <p className="founder-eyebrow">{t.label}</p>
        {draftNotice&&<p className="notice">{draftNotice}</p>}
        <h1 lang={profile.locale}>{profile.name}</h1>
        {profile.role&&<p className="founder-role" lang={profile.locale}>{profile.role}</p>}
        <p className="founder-summary" lang={profile.locale}>{profile.summary}</p>
        <div className="business-actions">
          <BusinessLink locale={locale} to="company" primary/>
          <BusinessLink locale={locale} to="solutions"/>
        </div>
      </div>
      {profile.portrait?<VisualFigure asset={profile.portrait} locale={locale} priority shape="portrait" className="founder-portrait"/>:
        draftPortrait&&<figure className="founder-portrait"><Image src={draftPortrait} alt={profile.name} width={280} height={340} unoptimized className="founder-draft-portrait"/></figure>}
    </header>
    <section className="founder-section founder-story" id="founder-story" aria-labelledby="founder-story-heading">
      <h2 id="founder-story-heading">{t.story}</h2>
      <div className="prose founder-bio" lang={profile.locale}><Markdown disallowedElements={["img"]}>{profile.body||profile.summary}</Markdown></div>
    </section>
    <section className="founder-section" id="founder-focus" aria-labelledby="founder-focus-heading">
      <h2 id="founder-focus-heading">{t.focus}</h2><p>{t.focusIntro}</p>
      <div className="founder-focus-grid">{t.areas.map(([title,description],index)=>{
        const Icon=icons[index];
        return <MotionReveal key={title} delay={index*.055}><article className="founder-focus-card">
          <Icon size={26} aria-hidden="true"/><h3>{title}</h3><p>{description}</p>
        </article></MotionReveal>;
      })}</div>
    </section>
    <section className="founder-section founder-vision" id="founder-vision" aria-labelledby="founder-vision-heading">
      <div><h2 id="founder-vision-heading">{t.vision}</h2><p>{t.visionText}</p></div>
      <ul>{t.principles.map(principle=><li key={principle}><CheckCircle2 aria-hidden="true" size={21}/><span>{principle}</span></li>)}</ul>
    </section>
    {children&&<div className="founder-section founder-portfolio">{children}</div>}
    <section className="company-final company-section founder-final" aria-labelledby="founder-final-heading">
      <h2 id="founder-final-heading">{t.next}</h2><p>{t.nextText}</p>
      <div className="business-actions">
        <BusinessLink locale={locale} to={enquiry?"contact":"services"} primary>{enquiry?c.discuss:c.labels.services}</BusinessLink>
        <BusinessLink locale={locale} to="philosophy"/>
      </div><EnquiryChannels locale={locale}/>
    </section>
  </div></div>;
}
