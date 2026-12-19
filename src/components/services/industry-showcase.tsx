import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  HandHeart,
  HardHat,
  HeartPulse,
  ShoppingCart,
  Shirt,
  Store,
  Truck,
  Utensils,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MotionReveal } from "@/components/immersive/motion";
import { businessPaths } from "@/i18n/business";
import { localized, type Locale } from "@/i18n/paths";
import { realPhotos, type VisualAsset } from "@/lib/content/visual-assets";
import { ImageCredit } from "@/components/visual-media";
import type { servicesPageContent } from "@/lib/business/services-content";

type PageContent = ReturnType<typeof servicesPageContent>;
type Industry = PageContent["industries"][number];
type Service = PageContent["services"][number];
type LocalizedText = Record<Locale, string>;

interface IndustryProfile {
  category: LocalizedText;
  tagline: LocalizedText;
  cta: LocalizedText;
  alt: LocalizedText;
  accent: string;
  image?: string;
  serviceId: string;
}

const iconByIndustry: Record<string, LucideIcon> = {
  GraduationCap, HeartPulse, HardHat, Utensils, ShoppingCart,
  Truck, Shirt, Store, Building2, HandHeart,
};

const industryPhotos: Record<string, VisualAsset> = {
  GraduationCap: realPhotos.classroom,
  HardHat: realPhotos.construction,
  Utensils: realPhotos.hospitality,
  Truck: realPhotos.logistics,
};

const industryProfiles: Record<string, IndustryProfile> = {
  GraduationCap: {
    category: { en: "Education technology", fr: "Technologie éducative", de: "Bildungstechnologie" },
    tagline: { en: "Engineering the future of learning.", fr: "Concevoir l’avenir de l’apprentissage.", de: "Die Zukunft des Lernens gestalten." },
    cta: { en: "Explore Education Solutions", fr: "Découvrir les solutions éducatives", de: "Bildungslösungen entdecken" },
    alt: { en: "A blue computer circuit illustration representing digital learning technology.", fr: "Une illustration bleue de circuit informatique représentant les technologies d’apprentissage numérique.", de: "Eine blaue Computerplatine als Sinnbild für digitale Lerntechnologie." },
    accent: "#60A5FA", image: "/images/industries/education.webp", serviceId: "SVC-012",
  },
  HeartPulse: {
    category: { en: "Healthcare technology", fr: "Technologie de la santé", de: "Gesundheitstechnologie" },
    tagline: { en: "Connected technology. Better coordinated care.", fr: "Une technologie connectée pour des soins mieux coordonnés.", de: "Vernetzte Technologie. Besser koordinierte Versorgung." },
    cta: { en: "Explore Healthcare Solutions", fr: "Découvrir les solutions de santé", de: "Lösungen für das Gesundheitswesen entdecken" },
    alt: { en: "An isometric hospital illustration with connected clinical spaces.", fr: "Une illustration isométrique d’un hôpital aux espaces de soins connectés.", de: "Eine isometrische Krankenhausillustration mit vernetzten Behandlungsbereichen." },
    accent: "#2DD4BF", image: "/images/industries/healthcare.webp", serviceId: "SVC-001",
  },
  HardHat: {
    category: { en: "Connected field operations", fr: "Opérations de terrain connectées", de: "Vernetzte Baustellenabläufe" },
    tagline: { en: "Every project. Every site. Connected.", fr: "Chaque projet. Chaque chantier. Connectés.", de: "Jedes Projekt. Jede Baustelle. Vernetzt." },
    cta: { en: "Explore Construction Solutions", fr: "Découvrir les solutions de construction", de: "Lösungen für das Bauwesen entdecken" },
    alt: { en: "A digital model of a construction site and its buildings.", fr: "Une maquette numérique d’un chantier et de ses bâtiments.", de: "Ein digitales Modell einer Baustelle mit ihren Gebäuden." },
    accent: "#FBBF24", image: "/images/industries/engineering-construction.webp", serviceId: "SVC-001",
  },
  Utensils: {
    category: { en: "Hospitality technology", fr: "Technologie de l’hôtellerie-restauration", de: "Technologie für Gastronomie und Gastgewerbe" },
    tagline: { en: "Smarter service. Memorable experiences.", fr: "Un service plus fluide. Des expériences mémorables.", de: "Besserer Service. Unvergessliche Erlebnisse." },
    cta: { en: "Explore Hospitality Solutions", fr: "Découvrir les solutions hôtelières", de: "Lösungen für das Gastgewerbe entdecken" },
    alt: { en: "An isometric restaurant illustration with food ordering and service interfaces.", fr: "Une illustration isométrique de restaurant avec des interfaces de commande et de service.", de: "Eine isometrische Restaurantillustration mit digitalen Bestell- und Serviceoberflächen." },
    accent: "#FB923C", image: "/images/industries/restaurants-hospitality.webp", serviceId: "SVC-003",
  },
  ShoppingCart: {
    category: { en: "Intelligent commerce", fr: "Commerce intelligent", de: "Intelligenter Handel" },
    tagline: { en: "Sell smarter. Grow with confidence.", fr: "Vendez mieux. Développez-vous avec confiance.", de: "Clever verkaufen. Mit Zuversicht wachsen." },
    cta: { en: "Explore Retail Solutions", fr: "Découvrir les solutions de commerce", de: "Einzelhandelslösungen entdecken" },
    alt: { en: "An illustrated retail store layout with connected customer touchpoints.", fr: "Un plan illustré de magasin avec des points de contact client connectés.", de: "Ein illustrierter Ladenplan mit vernetzten Kontaktpunkten für Kunden." },
    accent: "#A78BFA", image: "/images/industries/retail-ecommerce.webp", serviceId: "SVC-002",
  },
  Truck: {
    category: { en: "Connected mobility", fr: "Mobilité connectée", de: "Vernetzte Mobilität" },
    tagline: { en: "Keep your operations moving.", fr: "Gardez vos opérations en mouvement.", de: "Halten Sie Ihre Abläufe in Bewegung." },
    cta: { en: "Explore Logistics Solutions", fr: "Découvrir les solutions logistiques", de: "Logistiklösungen entdecken" },
    alt: { en: "An isometric logistics network showing a delivery vehicle, warehouse and route data.", fr: "Un réseau logistique isométrique montrant un véhicule de livraison, un entrepôt et des données de trajet.", de: "Ein isometrisches Logistiknetz mit Lieferfahrzeug, Lager und Routendaten." },
    accent: "#22D3EE", image: "/images/industries/transportation-logistics.webp", serviceId: "SVC-005",
  },
  Shirt: {
    category: { en: "Fashion technology", fr: "Technologie de la mode", de: "Mode-Technologie" },
    tagline: { en: "Where creativity meets intelligence.", fr: "Là où la créativité rencontre l’intelligence.", de: "Wo Kreativität auf Intelligenz trifft." },
    cta: { en: "Explore Fashion Solutions", fr: "Découvrir les solutions pour la mode", de: "Mode-Lösungen entdecken" },
    alt: { en: "A digital fashion display with clothing, accessories and product interfaces.", fr: "Une vitrine de mode numérique avec des vêtements, accessoires et interfaces produit.", de: "Eine digitale Modepräsentation mit Kleidung, Accessoires und Produktansichten." },
    accent: "#F472B6", image: "/images/industries/fashion-lifestyle.webp", serviceId: "SVC-008",
  },
  Store: {
    category: { en: "Business growth", fr: "Croissance des entreprises", de: "Unternehmenswachstum" },
    tagline: { en: "Big possibilities for growing businesses.", fr: "De grandes possibilités pour les entreprises en croissance.", de: "Große Möglichkeiten für wachsende Unternehmen." },
    cta: { en: "Explore Small Business Solutions", fr: "Découvrir les solutions pour PME", de: "Lösungen für kleine Unternehmen entdecken" },
    alt: { en: "An illustration of a growing small business with rising charts and a team.", fr: "Une illustration de petite entreprise en croissance, avec des graphiques en hausse et une équipe.", de: "Illustration eines wachsenden kleinen Unternehmens mit steigenden Kennzahlen und einem Team." },
    accent: "#4ADE80", image: "/images/industries/small-medium-enterprises.webp", serviceId: "SVC-010",
  },
  Building2: {
    category: { en: "Enterprise transformation", fr: "Transformation des entreprises", de: "Unternehmenstransformation" },
    tagline: { en: "Connected enterprises. Intelligent operations.", fr: "Des entreprises connectées. Des opérations intelligentes.", de: "Vernetzte Unternehmen. Intelligente Abläufe." },
    cta: { en: "Explore Enterprise Solutions", fr: "Découvrir les solutions pour entreprises", de: "Unternehmenslösungen entdecken" },
    alt: { en: "A leadership team reviewing business analytics in a conference room.", fr: "Une équipe de direction examine des indicateurs commerciaux en réunion.", de: "Ein Führungsteam bespricht Unternehmenskennzahlen in einem Konferenzraum." },
    accent: "#818CF8", image: "/images/industries/corporate-organizations.webp", serviceId: "SVC-010",
  },
  HandHeart: {
    category: { en: "Technology for impact", fr: "Technologie au service de l’impact", de: "Technologie für gesellschaftliche Wirkung" },
    tagline: { en: "Technology with a greater purpose.", fr: "La technologie au service d’un objectif plus grand.", de: "Technologie für einen größeren Zweck." },
    cta: { en: "Explore Nonprofit Solutions", fr: "Découvrir les solutions pour associations", de: "Lösungen für gemeinnützige Organisationen entdecken" },
    alt: { en: "A nonprofit team planning community programs around a table.", fr: "Une équipe associative planifie des programmes communautaires autour d’une table.", de: "Ein Team einer gemeinnützigen Organisation plant Gemeinschaftsprogramme." },
    accent: "#FB7185", image: "/images/industries/nonprofit-organizations.webp", serviceId: "SVC-001",
  },
};

const sectionCopy: Record<Locale, { eyebrow: string; heading: string; description: string; viewAll: string; showLess: string }> = {
  en: {
    eyebrow: "Industry-specific engineering",
    heading: "Different industries. Limitless possibilities.",
    description: "Every industry has unique challenges. We engineer intelligent digital solutions around the people, processes and objectives that make your business different.",
    viewAll: "View all capabilities", showLess: "Show less",
  },
  fr: {
    eyebrow: "Ingénierie adaptée à chaque secteur",
    heading: "Des secteurs différents. Des possibilités sans limites.",
    description: "Chaque secteur a ses propres défis. Nous concevons des solutions numériques intelligentes autour des personnes, des processus et des objectifs qui distinguent votre activité.",
    viewAll: "Voir toutes les capacités", showLess: "Réduire",
  },
  de: {
    eyebrow: "Branchenspezifische Entwicklung",
    heading: "Unterschiedliche Branchen. Unbegrenzte Möglichkeiten.",
    description: "Jede Branche hat eigene Herausforderungen. Wir entwickeln intelligente digitale Lösungen, die sich an den Menschen, Abläufen und Zielen Ihres Unternehmens orientieren.",
    viewAll: "Alle Leistungen ansehen", showLess: "Weniger anzeigen",
  },
};

export function IndustryShowcase({ locale, industries, services }: {
  locale: Locale;
  industries: Industry[];
  services: Service[];
}) {
  const copy = sectionCopy[locale];

  return (
    <section className="services-section services-industry-showcase" aria-labelledby="services-industries-heading">
      <div className="services-section-head">
        <p className="industry-showcase-eyebrow">{copy.eyebrow}</p>
        <h2 id="services-industries-heading">{copy.heading}</h2>
        <p>{copy.description}</p>
      </div>
      <div className="services-industries">
        {industries.map((industry, index) => {
          const profile = industryProfiles[industry.icon];
          const photo = industryPhotos[industry.icon];
          const Icon = iconByIndustry[industry.icon] ?? Building2;
          const relatedService = services.find((service) => service.id === profile?.serviceId);
          const href = localized(locale, relatedService
            ? "/services/" + relatedService.slug
            : businessPaths.consultation);
          const visibleCapabilities = industry.solutions.slice(0, 4);
          const remainingCapabilities = industry.solutions.slice(4);

          return (
            <MotionReveal key={industry.icon} className="industry-card-reveal" delay={Math.min(index, 9) * 0.045}>
              <article className="industry-card" style={{ "--industry-accent": profile?.accent ?? "var(--blue)" } as CSSProperties}>
                <div className={"industry-card-media" + (profile?.image ? "" : " industry-card-media-fallback")}>
                  {profile?.image
                    ? <Image
                      className="industry-card-image"
                      src={photo?.src ?? profile.image}
                      alt={photo?.alt?.[locale] ?? profile.alt[locale]}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      quality={75}
                      loading="lazy"
                    />
                    : <div className="industry-card-fallback-art" aria-hidden="true"><Icon /></div>}
                  <div className="industry-card-image-overlay" aria-hidden="true" />
                  <span className="industry-card-icon" aria-hidden="true"><Icon /></span>
                </div>
                <div className="industry-card-body">
                  {photo?.credit && <ImageCredit credit={photo.credit} locale={locale}/> }
                  <p className="industry-card-category">{profile?.category[locale] ?? "Industry"}</p>
                  <h3>{industry.name}</h3>
                  <p className="industry-card-tagline">{profile?.tagline[locale]}</p>
                  <p className="industry-card-description">{industry.description}</p>
                  <ul className="industry-card-capabilities">
                    {visibleCapabilities.map((capability) => <li key={capability}>{capability}</li>)}
                  </ul>
                  {remainingCapabilities.length > 0 && <details className="industry-card-more">
                    <summary>
                      <span className="industry-view-all">{copy.viewAll}</span>
                      <span className="industry-show-less">{copy.showLess}</span>
                    </summary>
                    <ul className="industry-card-capabilities">
                      {remainingCapabilities.map((capability) => <li key={capability}>{capability}</li>)}
                    </ul>
                  </details>}
                  <Link className="industry-card-cta" href={href} prefetch={false}>
                    {profile?.cta[locale] ?? copy.viewAll}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </MotionReveal>
          );
        })}
      </div>
    </section>
  );
}
