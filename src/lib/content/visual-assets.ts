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

// These are licensed stock photographs of illustrative environments, not client
// projects, company employees or verified product screenshots. Provenance remains
// in docs/VISUAL_ASSET_MANIFEST.md; the Pexels license does not require display credits.
const photoDescriptions = {
  "home-engineering": "Men Sitting at the Desks in an Office and Using Computers",
  "home-infrastructure": "Server Racks on Data Center",
  "home-construction": "Construction Site Meeting with Engineers in Hard Hats",
  "home-logistics": "Modern Warehouse Operations with Employees and Forklift",
  "services-hero": "Engineers in Meeting",
  "service-software": "Developer working on code in a modern office",
  "service-web": "Web Developer Working on Laptop at Office Desk",
  "service-mobile": "Smartphone Screen with App Interface in Focus",
  "service-ai": "Woman in Yellow Long Sleeve Shirt Looking at Computer Data",
  "service-network": "Electronics Engineer Fixing Cables on Server",
  "service-cybersecurity": "Security Officer in Dark Control Room with Monitors",
  "service-cloud": "Server Racks on Data Center",
  "service-design": "People Drawing Designs On Papers",
  "service-data": "Professional Analyzing Data on Computer Screen",
  "service-consulting": "A Group of People Having a Meeting in the Office",
  "service-support": "Technician Repairing Computer Equipment in Workshop",
  "service-training": "Focused Students in IT Workshop in Accra",
  "solution-erp": "Coworkers Reading Documents Together",
  "solution-automation": "Crop anonymous woman working with documents sitting at table with computer",
  "solution-project": "Woman Wearing White Helmet while Holding a Tablet inside the House",
  "solution-procurement": "Employees Looking at the Clipboard while Standing Near Metal Shelves",
  "solution-assistant": "Call Center Agent using a Laptop",
  "solution-analytics": "Business Analysis on Tablet with Graphs and Charts",
  "solution-documents": "Professional Man Reviewing Documents in Office",
  "solution-predictive": "Woman in a Beige Jacket Analyzing the Graph on her Laptop",
  "solution-commerce": "A Person Holding a Payment Terminal",
  "solution-crm": "People in a Business Meeting",
  "solution-omnichannel": "Call Center Agents Working",
  "solution-booking": "A Female Tourist Talking to the Female Receptionist of the Hotel",
  "solution-hr": "Professional Job Interview in Modern Office Setting",
  "solution-attendance": "A Woman Scanning Her Fingerprint",
  "solution-field": "Technician working on electrical control panel",
  "solution-workplace": "Colleagues Looking at a Laptop",
  "solution-fleet": "Fleet of White Vans Parked in a Row Outdoors",
  "solution-inventory": "Photo of a Man Scanning Products in a Warehouse",
  "solution-asset": "A Man Checking Machinery at an Industrial Plant",
  "solution-iot": "Engineer at Control Room Monitoring Screens",
  "solution-connected": "Cables Connected on Server",
  "solution-modernization": "IT Technician Working in Data Center Server Room",
  "solution-access": "Smartphone NFC Access Control in Modern Building",
  "solution-continuity": "Home studio equipment data storage backup",
  "industry-education": "Teacher Assisting Student in Computer Lab Classroom",
  "industry-healthcare": "Female doctor using desktop computer sitting on chair in clinic",
  "industry-construction": "Man and Woman Working in a Construction Site",
  "industry-hospitality": "Cozy Restaurant Kitchen with Staff and Diners",
  "industry-retail": "Woman in Tropical Print Dress Ordering in Front of Cashier Behind the Counter",
  "industry-logistics": "Shipping Containers at a Cargo Port",
  "industry-fashion": "Clothes Racks in a Boutique",
  "industry-small-business": "A Woman using a Laptop at the Counter",
  "industry-corporate": "People in the Office Having a Meeting",
  "industry-nonprofit": "A Group of Volunteers Boxing Relief Good",
  "bundle-education": "Computer classroom with focused students",
  "bundle-healthcare": "A Doctor and a Nurse Working Together in a Hospital",
  "bundle-construction": "Construction Workers at Building Site",
  "bundle-hospitality": "Restaurant Staff Using POS System in Kitchen",
  "bundle-retail": "Cashier at Supermarket Checkout Counter",
  "bundle-logistics": "Aerial Shot of a Freighter with Cargo Containers",
  "bundle-fashion": "Woman Shopping in a Clothing Store",
  "bundle-manufacturing": "Industrial Workers Operating Machinery in Factory",
  "bundle-corporate": "Businesspeople Having a Meeting",
  "bundle-nonprofit": "Two Volunteers Packing the Charity Goods",
  "home-workflow": "Colleagues Working Together",
  "company-office": "Colleagues Working in an Office",
  "insights-editorial": "Laptop and Notebook on a Desk",
  "article-software": "A Person Doing Computer Programming",
  "article-infrastructure": "Close Up Photo of Ethernet Cables on Network Switch",
  "article-operations": "Thoughtful businessman making notes in planner",
  "article-data": "Businessman Analyzing Data on Digital Tablet",
  "product-landscape": "Modern laptop and smartphone on table in office",
  "labs-workbench": "Working with Computer Hardware"
} as const;
type PhotoKey = keyof typeof photoDescriptions;
export function stockPhoto(key: PhotoKey): VisualAsset {
  return {src: "/images/editorial/photography/" + key + ".webp", focal: [50,50], alt: {en:photoDescriptions[key]}};
}

export const productLandscape = stockPhoto("product-landscape");
export const visuals = {
  core: { src: "/images/brand/digital-core.webp", focal: [50, 48] },
  software: stockPhoto("service-software"),
  workflow: stockPhoto("home-workflow"),
  infrastructure: stockPhoto("service-network"),
  studio: stockPhoto("company-office"),
  recovery: { src: "/images/brand/recovery-signal.webp", focal: [57, 52] },
  learning: { src: "/editorial/course-workbench.webp", focal: [63, 50] },
  labs: stockPhoto("labs-workbench"),
  editorial: stockPhoto("insights-editorial"),
} satisfies Record<string,VisualAsset>;

export const homePhotos = [
  stockPhoto("home-engineering"), stockPhoto("home-infrastructure"),
  stockPhoto("home-construction"), stockPhoto("home-logistics"),
] as const;

export const industryVisuals: Record<string, VisualAsset> = {
  "construction-engineering": stockPhoto("industry-construction"),
  hospitality: stockPhoto("industry-hospitality"),
  education: stockPhoto("industry-education"),
  "transportation-logistics": stockPhoto("industry-logistics"),
  "retail-commerce": stockPhoto("industry-retail"),
  "professional-services": stockPhoto("industry-corporate"),
  healthcare: stockPhoto("industry-healthcare"),
  manufacturing: stockPhoto("bundle-manufacturing"),
  nonprofit: stockPhoto("industry-nonprofit"),
};

export const serviceIndustryPhotos: Record<string, VisualAsset> = {
  "GraduationCap": stockPhoto("industry-education"),
  "HeartPulse": stockPhoto("industry-healthcare"),
  "HardHat": stockPhoto("industry-construction"),
  "Utensils": stockPhoto("industry-hospitality"),
  "ShoppingCart": stockPhoto("industry-retail"),
  "Truck": stockPhoto("industry-logistics"),
  "Shirt": stockPhoto("industry-fashion"),
  "Store": stockPhoto("industry-small-business"),
  "Building2": stockPhoto("industry-corporate"),
  "HandHeart": stockPhoto("industry-nonprofit"),
};

export const solutionIndustryPhotos: Record<string, VisualAsset> = {
  "Engineering & Construction": stockPhoto("bundle-construction"),
  "Education": stockPhoto("bundle-education"),
  "Healthcare": stockPhoto("bundle-healthcare"),
  "Restaurants & Hospitality": stockPhoto("bundle-hospitality"),
  "Retail & E-Commerce": stockPhoto("bundle-retail"),
  "Transportation & Logistics": stockPhoto("bundle-logistics"),
  "Manufacturing": stockPhoto("bundle-manufacturing"),
  "Corporate Organizations": stockPhoto("bundle-corporate"),
  "Fashion & Lifestyle": stockPhoto("bundle-fashion"),
  "Nonprofit Organizations": stockPhoto("bundle-nonprofit"),
};

const servicePhotos: Record<string, VisualAsset> = {
  "custom-software-development": stockPhoto("service-software"),
  "website-design-development": stockPhoto("service-web"),
  "mobile-application-development": stockPhoto("service-mobile"),
  "artificial-intelligence-automation": stockPhoto("service-ai"),
  "it-infrastructure-networking": stockPhoto("service-network"),
  "cybersecurity-data-protection": stockPhoto("service-cybersecurity"),
  "cloud-computing-devops": stockPhoto("service-cloud"),
  "ui-ux-product-design": stockPhoto("service-design"),
  "database-development-data-analytics": stockPhoto("service-data"),
  "it-consulting-digital-transformation": stockPhoto("service-consulting"),
  "software-maintenance-technical-support": stockPhoto("service-support"),
  "software-engineering-training": stockPhoto("service-training"),
  "software-engineering": stockPhoto("service-software"),
  "it-infrastructure": stockPhoto("service-network"),
  "cloud-deployment": stockPhoto("service-cloud"),
  "ai-automation": stockPhoto("service-ai"),
};
export function servicePhoto(slug: string): VisualAsset | undefined {
  return servicePhotos[slug];
}

const solutionPhotos: Record<string, VisualAsset> = {
  "enterprise-resource-planning": stockPhoto("solution-erp"),
  "business-process-automation": stockPhoto("solution-automation"),
  "project-site-management": stockPhoto("solution-project"),
  "procurement-supply-chain": stockPhoto("solution-procurement"),
  "ai-business-assistants": stockPhoto("solution-assistant"),
  "business-intelligence-analytics": stockPhoto("solution-analytics"),
  "document-intelligence": stockPhoto("solution-documents"),
  "predictive-analytics": stockPhoto("solution-predictive"),
  "digital-commerce-payments": stockPhoto("solution-commerce"),
  "customer-relationship-management": stockPhoto("solution-crm"),
  "omnichannel-customer-support": stockPhoto("solution-omnichannel"),
  "booking-reservation-systems": stockPhoto("solution-booking"),
  "human-resource-management": stockPhoto("solution-hr"),
  "smart-attendance-workforce": stockPhoto("solution-attendance"),
  "field-service-management": stockPhoto("solution-field"),
  "digital-workplace-collaboration": stockPhoto("solution-workplace"),
  "fleet-dispatch-management": stockPhoto("solution-fleet"),
  "smart-inventory-management": stockPhoto("solution-inventory"),
  "asset-equipment-tracking": stockPhoto("solution-asset"),
  "iot-remote-monitoring": stockPhoto("solution-iot"),
  "connected-it-infrastructure": stockPhoto("solution-connected"),
  "cloud-digital-modernization": stockPhoto("solution-modernization"),
  "cybersecurity-access-control": stockPhoto("solution-access"),
  "business-continuity-recovery": stockPhoto("solution-continuity"),
  "digital-business-operations": stockPhoto("solution-erp"),
  "education-management": stockPhoto("industry-education"),
  "restaurant-operations": stockPhoto("solution-booking"),
  "fleet-logistics": stockPhoto("solution-fleet"),
};
export function solutionPhoto(slug: string): VisualAsset | undefined {
  return solutionPhotos[slug];
}

// Missing article artwork is optional; use only relevant editorial imagery and
// never repeat a fallback on a single listing or misrepresent it as project evidence.
export function articlePhoto(slug: string, tags: string[]): VisualAsset | undefined {
  const topic = [slug,...tags].join(" ").toLowerCase();
  if (/server|cloud|network|security|infrastructure|hardware/.test(topic)) return stockPhoto("article-infrastructure");
  if (/analytics|database|data|prediction/.test(topic)) return stockPhoto("article-data");
  if (/business|operation|workflow|project.management|productivity/.test(topic)) return stockPhoto("article-operations");
  if (/software|code|coding|development|programming|web.design/.test(topic)) return stockPhoto("article-software");
  return undefined;
}

export function articleFallbacks(items: readonly {kind:string;slug:string;tags:string[];media_url?:string|null}[], excludedSrc?:string): Map<string,VisualAsset> {
  const used = new Set(items.flatMap(item=>item.media_url?[item.media_url]:[]));
  if (excludedSrc) used.add(excludedSrc);
  const result = new Map<string,VisualAsset>();
  for (const item of items) {
    if (item.kind !== "journal" || item.media_url) continue;
    const photo = articlePhoto(item.slug,item.tags);
    if (photo && !used.has(photo.src)) { result.set(item.slug,photo); used.add(photo.src); }
  }
  return result;
}

export function topicVisual(kind: CatalogKind, slug: string): VisualAsset | undefined {
  if (kind === "services") return servicePhoto(slug);
  if (kind === "solutions") return solutionPhoto(slug);
  if (kind === "industries") return industryVisuals[slug];
  return undefined;
}
