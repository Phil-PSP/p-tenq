"use client";

import { sectionCopy } from "@/i18n/services";
import type { Locale } from "@/i18n/paths";

export function ServicesTechnologies({ locale }: { locale: Locale }) {
  const c = sectionCopy;
  const groups = [
    { group: { en: "Frontend", fr: "Frontend", de: "Frontend" }[locale], items: ["React", "Next.js", "TypeScript", "Tailwind CSS"] },
    { group: { en: "Backend", fr: "Backend", de: "Backend" }[locale], items: ["Node.js", "Python"] },
    { group: { en: "Database", fr: "Base de données", de: "Datenbank" }[locale], items: ["PostgreSQL", "Supabase"] },
    { group: { en: "Infrastructure", fr: "Infrastructure", de: "Infrastruktur" }[locale], items: ["Docker", "GitHub", "CI/CD"] },
    { group: { en: "AI", fr: "IA", de: "KI" }[locale], items: ["Approved AI APIs"] },
  ];
  return (
    <section className="services-section" aria-labelledby="services-technologies-heading">
      <div className="services-section-head">
        <h2 id="services-technologies-heading">{c.technologiesHeading[locale]}</h2>
        <p>{c.technologiesIntro[locale]}</p>
      </div>
      <div className="services-technologies">
        {groups.map((group) => (
          <article key={group.group} className="tech-group">
            <h4>{group.group}</h4>
            <ul className="tech-items">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}