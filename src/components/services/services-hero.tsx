import Link from "next/link";
import type { Locale } from "@/i18n/paths";
import { localized } from "@/i18n/paths";

export interface ServicesHeroContent {
  eyebrow: string;
  heading: string;
  accent: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
}

export function ServicesHero({ locale, content }: { locale: Locale; content: ServicesHeroContent }) {
  return <section className="services-hero" aria-labelledby="services-hero-heading">
    <div className="services-hero-grid">
      <div className="services-hero-content">
        <p className="services-eyebrow"><span aria-hidden="true" />{content.eyebrow}</p>
        <h1 id="services-hero-heading">{content.heading}<span>{content.accent}</span></h1>
        <p className="services-hero-intro">{content.description}</p>
        <div className="services-actions">
          <a className="business-button business-primary" href="#services-catalogue">{content.primaryCta}</a>
          <Link className="business-button business-secondary" href={localized(locale, "/quote")} prefetch={false}>{content.secondaryCta}</Link>
        </div>
      </div>
      <figure className="services-hero-art" aria-hidden="true">
        <svg viewBox="0 0 600 400" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs><linearGradient id="services-tech-gradient" x1="0" y1="0" x2="600" y2="400" gradientUnits="userSpaceOnUse">
            <stop className="services-art-gradient-start"/><stop className="services-art-gradient-end" offset="1"/></linearGradient></defs>
          <rect className="services-art-surface" width="600" height="400" rx="24"/>
          <g stroke="url(#services-tech-gradient)" strokeWidth="2" opacity=".72">
            <path d="M48 210 128 210 204 140 280 210 356 112 432 210 510 276 570 190"/>
            <path d="M128 210v94m152-94v94m152-94v94M204 140V72m152 40V64m154 212v-76" opacity=".5"/>
          </g>
          <g className="services-art-nodes" fill="#34D399" stroke="#0B1425" strokeWidth="4"><circle cx="48" cy="210" r="7"/><circle cx="128" cy="210" r="7"/>
            <circle cx="204" cy="140" r="7"/><circle cx="280" cy="210" r="7"/><circle cx="356" cy="112" r="7"/>
            <circle cx="432" cy="210" r="7"/><circle cx="510" cy="276" r="7"/><circle cx="570" cy="190" r="7"/></g>
          <rect className="services-art-label" x="76" y="316" width="448" height="42" rx="8"/>
          <text className="services-art-label-text" x="300" y="342" textAnchor="middle" fontFamily="monospace" fontSize="12" letterSpacing="2">
            {locale === "en" ? "SOFTWARE · DATA · CLOUD · SECURITY" : locale === "fr" ? "LOGICIEL · DONNÉES · CLOUD · SÉCURITÉ" : "SOFTWARE · DATEN · CLOUD · SICHERHEIT"}
          </text>
        </svg>
      </figure>
    </div>
    <div className="services-hero-bottom"><a href="#services-catalogue">{content.primaryCta}<span aria-hidden="true"> ↓</span></a></div>
  </section>;
}
