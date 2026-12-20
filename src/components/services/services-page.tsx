import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BusinessLink } from "@/components/business-link";
import { BusinessPageHead } from "@/components/business-page";
import { localized, type Locale } from "@/i18n/paths";
import { businessIntakeEnabled, localDrafts } from "@/lib/config";
import type { Entry } from "@/lib/content/model";
import { builtInServiceBySlug, builtInServices, servicesPageContent } from "@/lib/business/services-content";
import { servicePhoto } from "@/lib/content/visual-assets";
import { ServicesCatalogue } from "./services-catalogue";
import { serviceExamples } from "@/lib/business/business-examples";
import { BusinessExampleFlow, exampleHeading } from "@/components/business-example";
import type { ServiceCardData } from "./service-types";
import { ServicesHero } from "./services-hero";
import { ServicesSections } from "./services-sections";
import { ServicesConfigurator } from "./services-configurator";

export function ServicesPage({ locale, approvedProjects }: { locale: Locale; approvedProjects: Entry[] }) {
  const content = servicesPageContent(locale);
  const catalogueItems: ServiceCardData[] = content.services.map((item) => ({
    id: item.id, slug: item.slug, title: item.title, tagline: item.tagline, summary: item.summary,
    category: item.category, categoryKey: item.categoryKey, icon: item.icon, visualConcept: item.visualConcept,
    capabilities: item.capabilities, locale,
  }));
  const catalogue = <ServicesCatalogue locale={locale} items={catalogueItems} categories={content.categories} copy={{
    catalogueHeading: content.sectionCopy.catalogueHeading[locale],
    catalogueIntro: content.sectionCopy.catalogueIntro[locale],
    allCategories: content.categories.find((item) => item.key === "all")?.label ?? "All",
    filterLabel: ({ en: "Category", fr: "Catégorie", de: "Kategorie" })[locale],
    searchLabel: ({ en: "Search services", fr: "Rechercher des services", de: "Leistungen suchen" })[locale],
    searchPlaceholder: ({ en: "Search by name, capability or technology", fr: "Rechercher par nom, capacité ou technologie", de: "Nach Name, Fähigkeit oder Technologie suchen" })[locale],
    noMatches: ({ en: "Try another search or category.", fr: "Essayez une autre recherche ou catégorie.", de: "Versuchen Sie eine andere Suche oder Kategorie." })[locale],
    emptyHeading: content.sectionCopy.emptyStateHeading[locale], emptyIntro: content.sectionCopy.emptyStateIntro[locale],
    quoteCta: content.sectionCopy.quoteCta[locale], consultationCta: content.sectionCopy.consultationCta[locale],
  }} />;
  const configurator = <ServicesConfigurator locale={locale} services={content.services.map((item) => item.title)}
    industries={content.industries.map((item) => item.name)} options={content.configuratorOptions}
    copy={content.sectionCopy} enabled={businessIntakeEnabled} />;

  return <div className="site-width page services-wrapper">
    {localDrafts && <p className="services-draft-notice" role="note">
      {({ en: "Local review mode: portfolio concepts remain drafts. Public service information is available without CMS publication.", fr: "Mode de validation locale : les concepts de portfolio restent des brouillons. Les services publics ne nécessitent pas de publication dans le CMS.", de: "Lokaler Prüfmodus: Portfolio-Konzepte bleiben Entwürfe. Öffentliche Leistungsinformationen benötigen keine CMS-Veröffentlichung." })[locale]}
    </p>}
    <ServicesHero locale={locale} content={content.hero} />
    <ServicesSections locale={locale} content={content} catalogue={catalogue} configurator={configurator}
      approvedProjects={approvedProjects} showDraftProjects={localDrafts} />
    <section className="services-consultation" aria-labelledby="services-consultation-heading">
      <div><h2 id="services-consultation-heading">{({ en: "Need help choosing a service?", fr: "Besoin d’aide pour choisir un service ?", de: "Sie brauchen Hilfe bei der Auswahl?" })[locale]}</h2>
        <p>{({ en: "Talk through your goals, constraints and next steps with P-TENQ.", fr: "Échangez avec P-TENQ sur vos objectifs, vos contraintes et les prochaines étapes.", de: "Besprechen Sie Ihre Ziele, Rahmenbedingungen und nächsten Schritte mit P-TENQ." })[locale]}</p></div>
      <BusinessLink locale={locale} to="consultation" primary>{content.sectionCopy.consultationCta[locale]}</BusinessLink>
    </section>
    <section className="services-cta" aria-labelledby="services-final-heading">
      <h2 id="services-final-heading">{content.sectionCopy.finalHeading[locale]}</h2>
      <p>{content.sectionCopy.finalIntro[locale]}</p><div className="services-cta-actions">
        <BusinessLink locale={locale} to="quote" primary>{content.sectionCopy.quoteCta[locale]}</BusinessLink>
        <BusinessLink locale={locale} to="consultation">{content.sectionCopy.consultationCta[locale]}</BusinessLink>
      </div>
    </section>
  </div>;
}

export function ServiceDetailPage({ locale, slug }: { locale: Locale; slug: string }) {
  const service = builtInServiceBySlug(locale, slug);
  if (!service) notFound();
  const example = serviceExamples[service.id];
  const related = builtInServices(locale).filter((item) => item.slug !== service.slug && item.categoryKey === service.categoryKey).slice(0, 3);
  return <BusinessPageHead locale={locale} section="services" title={service.title} description={service.summary} art={servicePhoto(service.slug)}>
    <article className="service-detail" lang={locale}>
      <p className="eyebrow">{service.id} · {service.category}</p><p className="service-tagline">{service.tagline}</p>
      <p>{service.description}</p>
      {example && <section className="service-practical-example" aria-labelledby="service-example-heading">
        <h2 id="service-example-heading">{exampleHeading[locale]}</h2>
        <BusinessExampleFlow example={example} locale={locale}/>
      </section>}
      <div className="service-detail-grid">
        <section><h2>{({ en: "Capabilities", fr: "Capacités", de: "Leistungsumfang" })[locale]}</h2><ul>{service.capabilities.map((item) => <li key={item}>{item}</li>)}</ul></section>
        <section><h2>{({ en: "Business benefits", fr: "Bénéfices métier", de: "Geschäftlicher Nutzen" })[locale]}</h2><ul>{service.benefits.map((item) => <li key={item}>{item}</li>)}</ul></section>
        <section><h2>{({ en: "Deliverables", fr: "Livrables", de: "Ergebnisse" })[locale]}</h2><ul>{service.deliverables.map((item) => <li key={item}>{item}</li>)}</ul></section>
        <section><h2>{({ en: "Relevant technologies", fr: "Technologies associées", de: "Passende Technologien" })[locale]}</h2><ul>{service.technologies.map((item) => <li key={item}>{item}</li>)}</ul></section>
      </div>
      {related.length > 0 && <section className="service-related" aria-labelledby="service-related-heading">
        <h2 id="service-related-heading">{({ en: "Related services", fr: "Services associés", de: "Verwandte Leistungen" })[locale]}</h2>
        <ul>{related.map((item) => <li key={item.slug}><Link href={localized(locale, `/services/${item.slug}`)}>{item.title}<ArrowRight size={15} aria-hidden="true" /></Link></li>)}</ul>
      </section>}
      <div className="business-actions"><BusinessLink locale={locale} to="quote" primary>{service.cta}</BusinessLink>
        <BusinessLink locale={locale} to="consultation" />
        <Link className="business-button business-secondary" href={localized(locale, "/services")}>{({ en: "All services", fr: "Tous les services", de: "Alle Leistungen" })[locale]} <ArrowRight size={17} aria-hidden="true"/></Link>
      </div>
    </article>
  </BusinessPageHead>;
}
