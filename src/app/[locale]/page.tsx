import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "next-intl";
import { BusinessHome } from "@/components/business-home";
import { businessCopy } from "@/i18n/business";
import { localized, locales } from "@/i18n/paths";
import { localDrafts } from "@/lib/config";
import { findEntry } from "@/lib/content/repository";
import { approvedBrand } from "@/lib/content/published-brand";
import { visuals } from "@/lib/content/visual-assets";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) notFound();

  const [seo,brand] = await Promise.all([findEntry("seo", "home", locale),approvedBrand(locale)]);
  const copy = businessCopy(locale);
  const title = seo?.title || "P-Tenq | "+copy.eyebrow;
  const description = seo?.summary || copy.intro;
  const canonical = localized(locale, "/");
  const photo = { url: brand.social??visuals.core.src, alt: "" };

  return {
    title:{absolute:title},
    description,
    alternates: {
      canonical,
      languages: Object.fromEntries(locales.map(language => [language, localized(language, "/")])),
    },
    openGraph: { title, description, url: canonical, siteName: "P-Tenq", type: "website", locale, images: [photo] },
    twitter: { card: "summary_large_image", title, description, images: [photo] },
    robots: localDrafts ? { index: false, follow: false } : undefined,
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) notFound();
  // Private editorial fixtures can change after a preview build. Never bake them into the homepage.
  if(localDrafts) await connection();
  return <BusinessHome locale={locale} />;
}
