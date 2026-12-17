"use client";

import { sectionCopy } from "@/i18n/services";
import type { Locale } from "@/i18n/paths";
import { principles } from "@/i18n/services";

export function ServicesArchitecture({ locale }: { locale: Locale }) {
  const c = sectionCopy;
  return (
    <section className="services-section" aria-labelledby="services-architecture-heading">
      <div className="services-section-head">
        <h2 id="services-architecture-heading">{c.architectureHeading[locale]}</h2>
        <p>{c.architectureIntro[locale]}</p>
      </div>
      <div className="services-principles">
        {principles.map((principle) => (
          <article key={principle.icon} className="principle-card">
            <svg className="principle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {principle.icon === "Target" && (
                <>
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
              {principle.icon === "ShieldCheck" && (
                <>
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                  <polyline points="8 10 12 14 16 10" />
                </>
              )}
              {principle.icon === "Layers" && (
                <>
                  <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
                  <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
                  <path d="M6 6h12M6 18h12" />
                </>
              )}
              {principle.icon === "Activity" && (
                <>
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </>
              )}
            </svg>
            <h4>{principle.title[locale]}</h4>
            <p>{principle.description[locale]}</p>
          </article>
        ))}
      </div>
      <p className="principle-disclaimer">
        These are engineering principles, not certifications or independently verified achievements.
      </p>
    </section>
  );
}