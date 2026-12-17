"use client";

import { sectionCopy } from "@/i18n/services";
import type { Locale } from "@/i18n/paths";
import { BusinessLink } from "@/components/business-link";

export function ServicesCta({ locale }: { locale: Locale }) {
  const c = sectionCopy;
  return (
    <section className="services-cta" aria-labelledby="services-final-heading">
      <h2 id="services-final-heading">{c.finalHeading[locale]}</h2>
      <p>{c.finalIntro[locale]}</p>
      <div className="services-cta-actions">
        <BusinessLink locale={locale} to="quote" primary>{c.quoteCta[locale]}</BusinessLink>
        <BusinessLink locale={locale} to="consultation">{c.consultationCta[locale]}</BusinessLink>
      </div>
    </section>
  );
}