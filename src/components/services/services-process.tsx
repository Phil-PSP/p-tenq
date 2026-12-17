"use client";

import { sectionCopy } from "@/i18n/services";
import type { Locale } from "@/i18n/paths";

const stages = [
  { title: "Discover", description: "Understand the business, users, challenges and requirements." },
  { title: "Architect", description: "Define the technical architecture, data model, interfaces and security requirements." },
  { title: "Develop", description: "Implement the solution using maintainable engineering practices." },
  { title: "Validate", description: "Test functionality, accessibility, performance and security." },
  { title: "Deploy", description: "Prepare and release the approved solution into its intended environment." },
  { title: "Improve", description: "Monitor, maintain and improve the system based on feedback." },
];

export function ServicesProcess({ locale }: { locale: Locale }) {
  const c = sectionCopy;
  const labels: Record<string, Record<Locale, string>> = {
    Discover: { en: "Discover", fr: "Découvrir", de: "Erkunden" },
    Architect: { en: "Architect", fr: "Architecturer", de: "Architektur" },
    Develop: { en: "Develop", fr: "Développer", de: "Entwickeln" },
    Validate: { en: "Validate", fr: "Valider", de: "Validieren" },
    Deploy: { en: "Deploy", fr: "Déployer", de: "Bereitstellen" },
    Improve: { en: "Improve", fr: "Améliorer", de: "Verbessern" },
  };
  const descriptions: Record<string, Record<Locale, string>> = {
    Discover: {
      en: "Understand the business, users, challenges and requirements.",
      fr: "Comprendre l'entreprise, les utilisateurs, les défis et les exigences.",
      de: "Geschäft, Nutzer, Herausforderungen und Anforderungen verstehen.",
    },
    Architect: {
      en: "Define the technical architecture, data model, interfaces and security requirements.",
      fr: "Définir l'architecture technique, le modèle de données, les interfaces et les exigences de sécurité.",
      de: "Technische Architektur, Datenmodell, Schnittstellen und Sicherheitsanforderungen definieren.",
    },
    Develop: {
      en: "Implement the solution using maintainable engineering practices.",
      fr: "Implémenter la solution en utilisant des pratiques d'ingénierie maintenables.",
      de: "Die Lösung unter Verwendung wartbarer Entwicklungspraktiken implementieren.",
    },
    Validate: {
      en: "Test functionality, accessibility, performance and security.",
      fr: "Tester les fonctionnalités, l'accessibilité, les performances et la sécurité.",
      de: "Funktionalität, Barrierefreiheit, Leistung und Sicherheit testen.",
    },
    Deploy: {
      en: "Prepare and release the approved solution into its intended environment.",
      fr: "Préparer et déployer la solution approuvée dans son environnement cible.",
      de: "Die genehmigte Lösung in ihrer Zielumgebung vorbereiten und bereitstellen.",
    },
    Improve: {
      en: "Monitor, maintain and improve the system based on feedback.",
      fr: "Surveiller, maintenir et améliorer le système en fonction des retours.",
      de: "Das System basierend auf Feedback überwachen, warten und verbessern.",
    },
  };

  return (
    <section className="services-section" aria-labelledby="services-process-heading">
      <div className="services-section-head">
        <h2 id="services-process-heading">{c.processHeading[locale]}</h2>
        <p>{c.processIntro[locale]}</p>
      </div>
      <ol className="services-process engineering-flow">
        {stages.map((stage, index) => (
          <li key={stage.title}>
            <details name="engineering-process" open={index === 0}>
              <summary>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                {labels[stage.title][locale]}
              </summary>
              <p>{descriptions[stage.title][locale]}</p>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}