import { defineRouting } from "next-intl/routing";
import { locales } from "@/lib/content/model";
export const routing = defineRouting({locales,defaultLocale:"en",localePrefix:"as-needed",localeDetection:false});
export function localized(locale: string, path: string) {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  return locale === "en" ? path : `/${locale}${path === "/" ? "" : path}`;
}
