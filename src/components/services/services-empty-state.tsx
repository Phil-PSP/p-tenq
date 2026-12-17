"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { localized, type Locale } from "@/i18n/paths";
import { businessPaths } from "@/i18n/business";
import { sectionCopy } from "@/i18n/services";

export function ServicesEmptyState({ locale }: { locale: Locale }) {
  const c = sectionCopy;
  return (
    <section className="services-empty" aria-labelledby="services-empty-heading">
      <h2 id="services-empty-heading">{c.emptyStateHeading[locale]}</h2>
      <p>{c.emptyStateIntro[locale]}</p>
      <div className="services-actions">
        <Link
          className="business-button business-primary"
          href={localized(locale, businessPaths.quote)}
          prefetch={false}
        >
          {c.quoteCta[locale]} <ChevronRight size={17} aria-hidden="true" />
        </Link>
        <Link
          className="business-button business-secondary"
          href={localized(locale, businessPaths.consultation)}
          prefetch={false}
        >
          {c.consultationCta[locale]} <ChevronRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}