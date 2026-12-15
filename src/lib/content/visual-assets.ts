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
    "education-management":{src:"/images/solutions/education-lab.webp",focal:[54,47],caption:illustrativeScene},
    "project-site-management":{src:"/images/solutions/site-planning.webp",focal:[51,45],caption:illustrativeScene},
    "restaurant-operations":{src:"/images/solutions/hospitality-operations.webp",focal:[56,55],caption:illustrativeScene},
    "fleet-logistics":{src:"/images/solutions/logistics-dock.webp",focal:[48,56],caption:illustrativeScene},
  },
};

export function topicVisual(kind: CatalogKind, slug: string): VisualAsset | undefined {
  return catalogVisuals[kind]?.[slug];
}
