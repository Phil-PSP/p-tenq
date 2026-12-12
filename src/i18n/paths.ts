export const locales = ["en", "fr", "de"] as const;
export type Locale = (typeof locales)[number];

export function localized(locale: string, path: string) {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  return locale === "en" ? path : `/${locale}${path === "/" ? "" : path}`;
}
