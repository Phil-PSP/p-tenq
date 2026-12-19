import type { ServiceSlug } from "@/i18n/services";

// Stable service IDs own canonical paths and all supported legacy aliases.
export const routeById: Record<string, { slug: string; aliases: readonly string[]; translation?: ServiceSlug }> = {
  "SVC-001": { slug: "software-engineering", aliases: ["custom-software-development", "custom-software-engineering"], translation: "custom-software-engineering" },
  "SVC-002": { slug: "web-development", aliases: ["website-design-development", "web-mobile-development"], translation: "web-development" },
  "SVC-003": { slug: "mobile-app-development", aliases: ["mobile-application-development"], translation: "mobile-app-development" },
  "SVC-004": { slug: "ai-automation", aliases: ["artificial-intelligence-automation"], translation: "ai-automation" },
  "SVC-005": { slug: "it-infrastructure", aliases: ["it-infrastructure-networking"], translation: "it-infrastructure" },
  "SVC-006": { slug: "cybersecurity", aliases: ["cybersecurity-data-protection"], translation: "cybersecurity" },
  "SVC-007": { slug: "cloud-deployment", aliases: ["cloud-computing-devops", "cloud-devops"], translation: "cloud-devops" },
  "SVC-008": { slug: "ui-ux-design", aliases: ["ui-ux-product-design"], translation: "ui-ux-design" },
  "SVC-009": { slug: "database-development-data-analytics", aliases: [] },
  "SVC-010": { slug: "technology-consulting", aliases: ["it-consulting-digital-transformation"], translation: "technology-consulting" },
  "SVC-011": { slug: "maintenance-support", aliases: ["software-maintenance-technical-support"], translation: "maintenance-support" },
  "SVC-012": { slug: "software-engineering-training", aliases: [] },
};
