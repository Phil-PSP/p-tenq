import Link from "next/link";
import type { Locale } from "@/i18n/paths";
import { localized } from "@/i18n/paths";
import { VisualFigure } from "@/components/visual-media";
import { stockPhoto } from "@/lib/content/visual-assets";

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
      <VisualFigure asset={stockPhoto("services-hero")} locale={locale} priority className="services-hero-art services-hero-photo"/>
    </div>
    <div className="services-hero-bottom"><a href="#services-catalogue">{content.primaryCta}<span aria-hidden="true"> ↓</span></a></div>
  </section>;
}
