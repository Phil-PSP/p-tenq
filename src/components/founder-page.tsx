import Image from "next/image";
import Markdown from "react-markdown";
import Link from "next/link";
import { Code2, Network, Workflow, UsersRound, CheckCircle2, BookOpen, Lightbulb, Compass, ArrowUpRight, ArrowDown, ExternalLink, ShieldCheck, Handshake, Layers3 } from "lucide-react";
import type { ReactNode } from "react";
import { localized, type Locale } from "@/i18n/paths";
import { businessCopy } from "@/i18n/business";
import { founderCopy, type FounderProfile } from "@/lib/business/founder-profile";
import { founderNarrative } from "@/lib/business/founder-narrative";
import { businessIntakeEnabled, contactEnabled, localDrafts } from "@/lib/config";
import { BusinessLink } from "./business-link";
import { EnquiryChannels, hasEnquiryChannel } from "./enquiry-channels";
import { MotionReveal } from "./immersive/motion";
import { VisualFigure } from "./visual-media";

const icons = [Code2, Network, Workflow, UsersRound];
const foundationIcons = [BookOpen, Layers3, UsersRound];
const leadershipIcons = [Compass, Handshake, ShieldCheck];
const futureIcons = [Workflow, Network, Lightbulb];
const sectionAnchors = ["founder-story", "founder-focus", "founder-leadership", "founder-vision", "founder-collaboration"];

export function FounderPage({locale, profile, draftNotice, draftPortrait, children}: {
  locale: Locale; profile: FounderProfile; draftNotice?: string; draftPortrait?: string | null; children?: ReactNode;
}) {
  const t=founderCopy[locale];
  const n=founderNarrative[locale];
  const c=businessCopy(locale);
  const enquiry=businessIntakeEnabled||contactEnabled||hasEnquiryChannel||localDrafts;
  return <div className="business business-inner founder-page" data-business-page="founder"><div className="site-width page">
    <header className={"founder-hero"+(profile.portrait||draftPortrait?" founder-hero-with-portrait":"")}>
      <div className="founder-hero-copy">
        <p className="founder-eyebrow">{t.label}</p>
        {draftNotice&&<p className="notice">{draftNotice}</p>}
        <h1 lang={profile.locale}>{profile.name}</h1>
        {profile.role&&<p className="founder-role" lang={profile.locale}>{profile.role}</p>}
        <p className="founder-tagline">{n.tagline}</p>
        <p className="founder-summary" lang={profile.locale}>{profile.summary}</p>
        <div className="business-actions">
          <a href="#founder-story" className="business-button business-primary">{n.readStory}<ArrowDown size={17} aria-hidden="true"/></a>
          <BusinessLink locale={locale} to="company"/>
        </div>
      </div>
      {profile.portrait?<div className="founder-portrait-column">
        <VisualFigure asset={profile.portrait} locale={locale} priority shape="portrait" className="founder-portrait"/>
        {!draftNotice&&<a className="founder-portrait-link" href={profile.portrait.src} target="_blank" rel="noopener noreferrer">{n.viewPortrait}<ExternalLink size={16} aria-hidden="true"/></a>}
      </div>:
        draftPortrait&&<figure className="founder-portrait"><Image src={draftPortrait} alt={profile.name} width={280} height={340} unoptimized className="founder-draft-portrait"/></figure>}
    </header>
    <nav className="founder-section-nav" aria-label={n.navigation}>{n.sections.map((label,index)=><a key={sectionAnchors[index]} href={"#"+sectionAnchors[index]}>{label}</a>)}</nav>
    <section className={"founder-section founder-story"+(profile.storyPortrait?" founder-story-with-photo":"")} id="founder-story" aria-labelledby="founder-story-heading">
      <div className="founder-story-copy">
        <h2 id="founder-story-heading">{t.story}</h2>
        <div className="prose founder-bio" lang={profile.locale}><Markdown disallowedElements={["img"]}>{profile.body||profile.summary}</Markdown></div>
      </div>
      {profile.storyPortrait&&<div className="founder-story-photo">
        <VisualFigure asset={profile.storyPortrait} locale={locale} shape="portrait" className="founder-full-portrait"/>
        {!draftNotice&&<a className="founder-portrait-link founder-full-portrait-link" href={profile.storyPortrait.src} target="_blank" rel="noopener noreferrer">{n.fullPortraitLink}<ExternalLink size={16} aria-hidden="true"/></a>}
      </div>}
    </section>
    <section className="founder-section founder-background" id="founder-background" aria-labelledby="founder-background-heading">
      <div className="founder-section-intro"><h2 id="founder-background-heading">{n.background}</h2><p>{n.backgroundIntro}</p></div>
      <div className="founder-editorial-grid">{n.foundations.map(([title,description],index)=>{
        const Icon=foundationIcons[index];
        return <MotionReveal key={title} delay={index*.06}><article className="founder-editorial-card">
          <Icon size={28} aria-hidden="true"/><h3>{title}</h3><p>{description}</p>
        </article></MotionReveal>;
      })}</div>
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
    <section className="founder-section founder-leadership" id="founder-leadership" aria-labelledby="founder-leadership-heading">
      <div className="founder-leadership-intro"><h2 id="founder-leadership-heading">{n.leadership}</h2><p>{n.leadershipText}</p></div>
      <div className="founder-editorial-grid">{n.leadershipCards.map(([title,description],index)=>{
        const Icon=leadershipIcons[index];
        return <MotionReveal key={title} delay={index*.06}><article className="founder-editorial-card">
          <Icon size={28} aria-hidden="true"/><h3>{title}</h3><p>{description}</p>
        </article></MotionReveal>;
      })}</div>
    </section>
    <section className="founder-section founder-vision" id="founder-vision" aria-labelledby="founder-vision-heading">
      <div><h2 id="founder-vision-heading">{t.vision}</h2><p>{t.visionText}</p></div>
      <ul>{t.principles.map(principle=><li key={principle}><CheckCircle2 aria-hidden="true" size={21}/><span>{principle}</span></li>)}</ul>
    </section>
    <section className="founder-section founder-future" id="founder-future" aria-labelledby="founder-future-heading">
      <div className="founder-section-intro"><h2 id="founder-future-heading">{n.future}</h2><p>{n.futureIntro}</p></div>
      <div className="founder-editorial-grid">{n.futureCards.map(([title,description,path],index)=>{
        const Icon=futureIcons[index];
        return <MotionReveal key={path} delay={index*.06}><article className="founder-editorial-card founder-future-card">
          <Icon size={28} aria-hidden="true"/><h3>{title}</h3><p>{description}</p>
          <Link href={localized(locale,path)} prefetch={false} className="founder-card-link" aria-label={n.explore+": "+title}>{n.explore}<ArrowUpRight size={17} aria-hidden="true"/></Link>
        </article></MotionReveal>;
      })}</div>
    </section>
    <section className="founder-section founder-collaboration" id="founder-collaboration" aria-labelledby="founder-collaboration-heading">
      <div className="founder-section-intro"><h2 id="founder-collaboration-heading">{n.collaboration}</h2><p>{n.collaborationIntro}</p></div>
      <ol className="founder-steps">{n.collaborationSteps.map(([title,description])=><li key={title}><h3>{title}</h3><p>{description}</p></li>)}</ol>
      <div className="business-actions"><BusinessLink locale={locale} to="services" primary/><BusinessLink locale={locale} to="solutions"/></div>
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
