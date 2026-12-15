import { z } from "zod";
import type { VisualCredit } from "./visual-assets";

import { locales } from "@/i18n/paths";
export { locales, type Locale } from "@/i18n/paths";
export { sections, type Section } from "@/i18n/sections";

export const detailSections = ["projects", "labs", "journal"] as const;

export const groups = {
  profile:"about", homepage:"homepage", projects:"projects", experience:"experience", education:"education",
  leadership:"leadership", skills:"skills", certifications:"certifications", services:"services",
  solutions:"solutions", industries:"industries", products:"products", faq:"faq",
  labs:"labs", journal:"journal", gallery:"gallery", workspace:"workspace", now:"now", resources:"resources",
  translations:"translations", navigation:"navigation", seo:"seo", settings:"settings", philosophy:"philosophy",
  "beyond-the-screen":"beyond-the-screen", achievements:"achievements",roadmap:"roadmap",playground:"playground",
  "project-architecture":"project-architecture","project-changelog":"project-changelog",
  "business-card":"business-card",presentation:"presentation"
} as const;

export const safeUrl = z.string().max(2048).refine(value => {
  if (/^\/(?![\\/])[a-z0-9/%?&=._#-]*$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
}, "Use a root-relative or HTTPS link");

export const contentSchema = z.object({
  kind: z.enum(Object.values(groups)),
  slug: z.string().min(1).max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  locale: z.enum(locales),
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().max(450),
  body: z.string().trim().max(30000),
  category: z.string().trim().max(80),
  tags: z.array(z.string().min(1).max(60)).max(24),
  stage: z.string().trim().max(70),
  featured: z.boolean(),
  sort_order: z.number().int().min(0).max(9999),
  verified: z.boolean(),
  href: safeUrl.nullable(),
  media_id: z.uuid().nullable(),
  file_id: z.uuid().nullable(),
  scheduled_at: z.iso.datetime({offset:true}).nullable()
});

export type EntryInput = z.infer<typeof contentSchema>;
export type Entry = EntryInput & {
  id: string;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  created_at?: string;
  updated_at?: string;
  media_url?: string;
  media_alt?: string;
  media_presentation?: { width: number | null; height: number | null; focal: readonly [number, number]; credit?: VisualCredit };
  version?: number;
};

export type Source = { title: string; summary: string; href: string };
export const entryHref = ({kind,slug}: Pick<Entry,"kind" | "slug">) => {
  if(kind==="projects") return "/work/"+slug;
  if(kind==="journal") return "/insights/"+slug;
  if(kind==="about") return "/company/founder";
  if(kind==="philosophy") return "/company/philosophy";
  return ["services","solutions","industries","products","labs"].some(section=>section===kind)?`/${kind}/${slug}`:`/${kind}`;
};

export function journalSeries(tags:readonly string[]){
  const tag=tags.find(value=>value.toLowerCase().startsWith("series:"));
  return tag?.slice(7).trim()||"";
}

export function readingMinutes(body:string){
  return Math.max(1,Math.ceil(body.trim().split(/\s+/).length/225));
}

export function filterEntries<T extends Pick<Entry,"title"|"summary"|"tags"|"category"|"stage">>(
  items: T[], query: string, category: string, stage = ""
) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return items.filter(item => {
    const searchable = [item.title,item.summary,item.category,item.stage,...item.tags].join(" ").toLocaleLowerCase();
    return (!category || item.category === category) && (!stage || item.stage === stage) &&
      terms.every(term => searchable.includes(term));
  });
}
