"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { localized, type Locale } from "@/i18n/paths";
import { businessChallenges, sectionCopy } from "@/i18n/services";

export function ServicesSolutions({ locale }: { locale: Locale }) {
  const c = sectionCopy;
  return (
    <section className="services-section" aria-labelledby="services-solutions-heading">
      <div className="services-section-head">
        <h2 id="services-solutions-heading">{c.solutionsHeading[locale]}</h2>
        <p>{c.solutionsIntro[locale]}</p>
      </div>
      <div className="services-solutions-grid" role="table" aria-label={c.solutionsHeading[locale]}>
        {businessChallenges.map((challenge, index) => (
          <>
            <div key={`problem-${index}`} role="columnheader">
              <strong>{challenge.problem[locale]}</strong>
            </div>
            <div key={`solution-${index}`}>
              <Link href={localized(locale, challenge.href)} className="service-detail-link" prefetch={false}>
                {challenge.solution[locale]} <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </>
        ))}
      </div>
    </section>
  );
}