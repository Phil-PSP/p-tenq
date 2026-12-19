import type { Locale } from "@/i18n/paths";
import type { CatalogKind } from "@/lib/business/catalog";

export type VisualCredit = { name?: string; source?: string; license?: string; licenseUrl?: string; editorial?: boolean };
export type VisualAsset = {
  src: string;
  alt?: Partial<Record<Locale, string>>;
  focal?: readonly [number, number];
  credit?: VisualCredit;
  caption?: Record<Locale, string>;
};

const illustrativeScene={en:"Illustrative scene",fr:"Scène illustrative",de:"Illustrative Szene"};
export const productLandscape:VisualAsset={src:"/images/editorial/product-landscape.webp",focal:[64,52],caption:illustrativeScene};

export const visuals = {
  core: { src: "/images/brand/digital-core.webp", focal: [50, 48] },
  software: { src: "/images/services/software-engineering.webp", focal: [52, 50] },
  workflow: { src: "/images/solutions/operations-flow.webp", focal: [56, 49] },
  infrastructure: { src: "/images/services/network-infrastructure.webp", focal: [57, 50] },
  studio: { src: "/images/editorial/company-engineering.webp", focal: [54, 52] },
  recovery: { src: "/images/brand/recovery-signal.webp", focal: [57, 52] },
  learning: { src: "/editorial/course-workbench.webp", focal: [63, 50] },
  labs: { src: "/editorial/enterprise-architecture.webp", focal: [57, 48] },
  editorial: { src: "/editorial/motherboard.webp", focal: [51, 50], credit: { name: "Nenad Stojković", editorial:true,
    source: "https://commons.wikimedia.org/wiki/File:Old_pc_motherboard_with_blue_neon_light.jpg", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/" } },
} satisfies Record<string, VisualAsset>;

export const industryVisuals: Record<string, VisualAsset> = {
  "construction-engineering": {
    src: "/images/industries/steel-frame.webp", focal: [51, 51],
    alt: { en: "Exposed steel framework on a construction site", fr: "Ossature métallique sur un chantier", de: "Offenes Stahltragwerk auf einer Baustelle" },
    credit: { name: "Wikideas1", editorial:true, source: "https://commons.wikimedia.org/wiki/File:Steel_frame_structure.jpg", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" },
  },
  hospitality: {
    src: "/images/industries/hotel-lobby.webp", focal: [51, 57],
    alt: { en: "An empty hotel lobby with lounge seating", fr: "Hall d’hôtel vide avec des fauteuils", de: "Leere Hotellobby mit Sitzgelegenheiten" },
    credit: { name: "Michael Coghlan", editorial:true, source: "https://commons.wikimedia.org/wiki/File:Empty_Hotel_Lobby_(50216817267).jpg", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/" },
  },
  education: {
    src: "/images/industries/computer-classroom.webp", focal: [50, 49],
    alt: { en: "Rows of computers in a classroom", fr: "Rangées d’ordinateurs dans une salle de cours", de: "Computerreihen in einem Unterrichtsraum" },
    credit: { name: "Darklanlan", editorial:true, source: "https://commons.wikimedia.org/wiki/File:CComputer_lab.jpg", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" },
  },
  "transportation-logistics": {
    src: "/images/industries/container-port.webp", focal: [52, 49],
    alt: { en: "Shipping containers at the Port of Rotterdam", fr: "Conteneurs maritimes au port de Rotterdam", de: "Frachtcontainer im Hafen von Rotterdam" },
    credit: { name: "Luke Price", editorial:true, source: "https://commons.wikimedia.org/wiki/File:Containers,_Port_of_Rotterdam_(9703431992).jpg", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/" },
  },
  "retail-commerce": {
    src:"/images/industries/retail-checkout.webp",focal:[60,52],caption:illustrativeScene,
    alt:{en:"A retail counter with a checkout terminal",fr:"Comptoir de magasin avec terminal de caisse",de:"Ladentheke mit Kassenterminal"},
  },
  "professional-services": {
    src:"/images/industries/professional-studio.webp",focal:[53,49],caption:illustrativeScene,
    alt:{en:"People discussing work around a laptop",fr:"Discussion de travail autour d’un ordinateur",de:"Arbeitsgespräch an einem Laptop"},
  },
};

// Editorial photography represents real environments, not P-TENQ client work.
export const realPhotos = {
  workbench: {
    src: "/editorial/course-workbench.webp", focal: [63,50],
    alt: { en: "Laptop and code display at a software development workspace", fr: "Ordinateur portable et écran de code dans un espace de développement", de: "Laptop und Code-Anzeige an einem Entwicklungsarbeitsplatz" },
    credit: { name: "Daniil Komov", editorial: true, source: "https://www.pexels.com/photo/modern-workspace-with-laptop-and-code-display-34804016/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/" },
  },
  serverRack: {
    src: "/editorial/server-rack.webp", focal: [50,50],
    alt: { en: "Blue-lit server racks in a data center", fr: "Baies de serveurs éclairées en bleu dans un centre de données", de: "Blau beleuchtete Serverracks in einem Rechenzentrum" },
    credit: { name: "Panumas Nikhomkhai", editorial: true, source: "https://www.pexels.com/photo/close-up-of-a-blue-server-rack-in-datacenter-37730211/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/" },
  },
  hardware: { ...visuals.editorial, alt: { en: "Computer motherboard and electronic components", fr: "Carte mère et composants électroniques", de: "Computer-Mainboard und elektronische Komponenten" } },
  construction: industryVisuals["construction-engineering"],
  classroom: industryVisuals.education,
  hospitality: industryVisuals.hospitality,
  logistics: industryVisuals["transportation-logistics"],
} satisfies Record<string, VisualAsset>;

const servicePhotos: Record<string, VisualAsset> = {
  "software-engineering": realPhotos.workbench,
  "custom-software-development": realPhotos.workbench,
  "website-design-development": realPhotos.workbench,
  "artificial-intelligence-automation": realPhotos.workbench,
  "ai-automation": realPhotos.workbench,
  "it-infrastructure": realPhotos.serverRack,
  "it-infrastructure-networking": realPhotos.serverRack,
  "cloud-deployment": realPhotos.serverRack,
  "cloud-computing-devops": realPhotos.serverRack,
  "cybersecurity-data-protection": realPhotos.serverRack,
  "database-development-data-analytics": realPhotos.serverRack,
  "software-maintenance-technical-support": realPhotos.hardware,
  "software-engineering-training": realPhotos.classroom,
};
export function servicePhoto(slug: string): VisualAsset | undefined {
  return servicePhotos[slug];
}
export function solutionPhoto(slug: string, category: string): VisualAsset {
  if (slug === "project-site-management" || slug === "field-service-management") return realPhotos.construction;
  if (slug === "booking-reservation-systems") return realPhotos.hospitality;
  if (category === "assets-logistics" || slug === "procurement-supply-chain") return realPhotos.logistics;
  if (category === "infrastructure-security") return realPhotos.serverRack;
  return realPhotos.workbench;
}
export function articlePhoto(slug: string, tags: string[]): VisualAsset {
  const topic = [slug,...tags].join(" ").toLowerCase();
  if (/fleet|logistic|transport|supply.chain/.test(topic)) return realPhotos.logistics;
  if (/construction|site.management/.test(topic)) return realPhotos.construction;
  if (/education|school|learning|training/.test(topic)) return realPhotos.classroom;
  if (/server|cloud|network|security|infrastructure|database/.test(topic)) return realPhotos.serverRack;
  if (/hardware|computer.repair|electronics/.test(topic)) return realPhotos.hardware;
  return realPhotos.workbench;
}

const catalogVisuals:Partial<Record<CatalogKind,Record<string,VisualAsset>>>= {
  industries:industryVisuals,
  services:{
    "software-engineering":visuals.software,
    "it-infrastructure":visuals.infrastructure,
    "cloud-deployment":{src:"/images/services/cloud-deployment.webp",focal:[65,53],caption:illustrativeScene},
    "ai-automation":{src:"/images/services/ai-automation.webp",focal:[61,52],caption:illustrativeScene},
  },
  solutions:{
    "digital-business-operations":visuals.workflow,
    "education-management":realPhotos.classroom,
    "project-site-management":realPhotos.construction,
    "restaurant-operations":realPhotos.hospitality,
    "fleet-logistics":realPhotos.logistics,
  },
};

export function topicVisual(kind: CatalogKind, slug: string): VisualAsset | undefined {
  return (kind === "services" ? servicePhoto(slug) : undefined) ?? catalogVisuals[kind]?.[slug];
}
