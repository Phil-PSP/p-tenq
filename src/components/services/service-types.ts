import type { Locale } from "@/i18n/paths";

export interface ServiceCardData {
  id?: string;
  slug: string;
  title: string;
  tagline?: string;
  summary: string;
  category: string;
  categoryKey?: string;
  icon?: string;
  visualConcept?: string;
  capabilities?: readonly string[];
  locale?: Locale;
}

export interface ServiceSectionCopy {
  catalogueHeading: string;
  catalogueIntro: string;
  allCategories: string;
  filterLabel: string;
  searchLabel: string;
  searchPlaceholder: string;
  noMatches: string;
  emptyHeading: string;
  emptyIntro: string;
  quoteCta: string;
  consultationCta: string;
}
