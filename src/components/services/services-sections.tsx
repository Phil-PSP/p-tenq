import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/paths";
import { localized } from "@/i18n/paths";
import type { Entry } from "@/lib/content/model";
import type { servicesPageContent } from "@/lib/business/services-content";

type Content = ReturnType<typeof servicesPageContent>;

export function ServicesSections({ locale, content, catalogue, configurator, approvedProjects, showDraftProjects }: {
  locale: Locale;
  content: Content;
  catalogue: ReactNode;
  configurator: ReactNode;
  approvedProjects: Entry[];
  showDraftProjects: boolean;
}) {
  const copy = content.sectionCopy;
  const portfolio = showDraftProjects
    ? content.projects.map((project) => ({
      slug: "", name: project.name, category: project.category, description: project.description,
      relatedServices: project.relatedServices.map((slug: string) => content.services.find((service) => service.slug === slug)?.title ?? slug),
      status: "draft" as const,
    }))
    : approvedProjects.map((project) => ({
      slug: project.slug, name: project.title, category: project.category, description: project.summary,
      relatedServices: [], status: "published" as const,
    }));

  return <>
    <section className="services-section" aria-labelledby="services-architecture-heading">
      <div className="services-section-head"><h2 id="services-architecture-heading">{copy.architectureHeading[locale]}</h2><p>{copy.architectureIntro[locale]}</p></div>
      <div className="services-principles">{content.principles.map((item) => <article key={item.icon} className="principle-card">
        <span className="principle-icon" aria-hidden="true">{item.icon === "ShieldCheck" ? "◇" : item.icon === "Activity" ? "⌁" : item.icon === "Layers" ? "▤" : "◎"}</span>
        <h3>{item.title[locale]}</h3><p>{item.description[locale]}</p>
      </article>)}</div>
      <p className="principle-disclaimer">{({ en: "Engineering principles guide delivery; they are not certification claims.", fr: "Ces principes guident la réalisation et ne constituent pas des affirmations de certification.", de: "Diese Entwicklungsgrundsätze leiten die Umsetzung; sie sind keine Zertifizierungsangaben." })[locale]}</p>
    </section>

    {catalogue}

    <section className="services-section services-featured" aria-labelledby="services-featured-heading">
      <div className="services-section-head"><h2 id="services-featured-heading">{({ en: "Featured capabilities", fr: "Compétences à la une", de: "Ausgewählte Kompetenzen" })[locale]}</h2><p>{content.hero.description}</p></div>
      <ul className="services-featured-list">{content.featured.map((service) => <li key={service.id}>
        <span>{service.id}</span>{service.capabilities[0] ?? service.summary}
      </li>)}</ul>
    </section>

    <section className="services-section" aria-labelledby="services-solutions-heading">
      <div className="services-section-head"><h2 id="services-solutions-heading">{copy.solutionsHeading[locale]}</h2><p>{copy.solutionsIntro[locale]}</p></div>
      <div className="services-challenges">{content.challenges.map((item, index) => <article className="challenge-card" key={item.challenge}>
        <span className="challenge-number">{String(index + 1).padStart(2, "0")}</span><h3>{item.challenge}</h3><p>{item.description}</p>
        <p className="challenge-solution">{item.solution}</p>
      </article>)}</div>
    </section>

    <section className="services-section" aria-labelledby="services-industries-heading">
      <div className="services-section-head"><h2 id="services-industries-heading">{({ en: "Industries we support", fr: "Secteurs que nous accompagnons", de: "Branchen, die wir unterstützen" })[locale]}</h2>
        <p>{({ en: "Technology services shaped around the requirements of each industry.", fr: "Des services technologiques adaptés aux exigences de chaque secteur.", de: "Technologieleistungen, abgestimmt auf die Anforderungen jeder Branche." })[locale]}</p></div>
      <div className="services-industries">{content.industries.map((industry) => <article className="industry-card" key={industry.name}>
        <h3>{industry.name}</h3><p>{industry.description}</p><ul>{industry.solutions.map((item) => <li key={item}>{item}</li>)}</ul>
      </article>)}</div>
    </section>

    <section className="services-section" aria-labelledby="services-why-heading">
      <div className="services-section-head"><h2 id="services-why-heading">{({ en: "Why work with P-TENQ", fr: "Pourquoi travailler avec P-TENQ", de: "Warum mit P-TENQ arbeiten" })[locale]}</h2></div>
      <div className="services-why">{content.why.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>
    </section>

    <section className="services-section" aria-labelledby="services-process-heading">
      <div className="services-section-head"><h2 id="services-process-heading">{copy.processHeading[locale]}</h2><p>{copy.processIntro[locale]}</p></div>
      <ol className="services-process engineering-flow">{content.process.map((item, index) => <li key={item.title}>
        <details name="engineering-process" open={index === 0}><summary><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{item.title}</summary>
          <p>{item.description}</p><ul>{item.outputs.map((output) => <li key={output}>{output}</li>)}</ul>
        </details>
      </li>)}</ol>
    </section>

    <section className="services-section" aria-labelledby="services-technologies-heading">
      <div className="services-section-head"><h2 id="services-technologies-heading">{copy.technologiesHeading[locale]}</h2><p>{copy.technologiesIntro[locale]}</p></div>
      <div className="services-technologies">{content.technologies.map((group) => <article className="tech-group" key={group.name}>
        <h3>{group.name}</h3><ul className="tech-items">{group.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
      </article>)}</div>
      <p className="principle-disclaimer">{({ en: "Technology choices depend on project requirements and provider setup.", fr: "Le choix des technologies dépend des exigences du projet et de la configuration des fournisseurs.", de: "Die Technologiewahl richtet sich nach den Projektanforderungen und der Anbieterkonfiguration." })[locale]}</p>
    </section>

    {portfolio.length > 0 && <section className="services-section" aria-labelledby="services-projects-heading">
      <div className="services-section-head"><h2 id="services-projects-heading">{copy.projectsHeading[locale]}</h2><p>{copy.projectsIntro[locale]}</p></div>
      {showDraftProjects && <p className="services-draft-notice" role="note">{({ en: "Portfolio concepts for local review; these are not public client case studies.", fr: "Concepts de portfolio pour validation locale ; ils ne constituent pas des études de cas clients publiées.", de: "Portfolio-Konzepte zur lokalen Prüfung; dies sind keine veröffentlichten Kundenreferenzen." })[locale]}</p>}
      <div className="services-projects">{portfolio.map((project, index) => <article className="service-project-card" key={`${project.status}-${project.name}-${index}`}>
        {project.status === "draft" && <span className="service-project-status">{({ en: "Draft concept", fr: "Concept brouillon", de: "Entwurf" })[locale]}</span>}
        <p className="service-category">{project.category}</p>
        <h3>{project.slug ? <Link href={localized(locale, `/work/${project.slug}`)} prefetch={false}>{project.name}</Link> : project.name}</h3>
        <p>{project.description}</p>
        {!!project.relatedServices.length && <ul>{project.relatedServices.map((name: string) => <li key={name}>{name}</li>)}</ul>}
      </article>)}</div>
    </section>}

    {configurator}

    <section className="services-section services-faq" aria-labelledby="services-faq-heading">
      <div className="services-section-head"><h2 id="services-faq-heading">{copy.faqHeading[locale]}</h2><p>{copy.faqIntro[locale]}</p></div>
      <div className="business-faq">{content.faqs.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </section>
  </>;
}
