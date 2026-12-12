import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { Home } from "@/components/home";
import { messages } from "@/i18n/messages";
import { localized, locales } from "@/i18n/paths";
import { localDrafts, siteUrl } from "@/lib/config";
import { editorialPhoto } from "@/lib/content/editorial-photo";
import { findEntry } from "@/lib/content/repository";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) notFound();

  const seo = await findEntry("seo", "home", locale);
  const title = seo?.title || "P-Tenq — Qhophi Etornam";
  const description = seo?.summary || messages[locale].intro;
  const canonical = localized(locale, "/");
  const photo = { url: editorialPhoto.src, alt: messages[locale].editorialPhotoAlt };

  return {
    title,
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

  const structured = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Qhophi Etornam",
    url: siteUrl,
    sameAs: ["https://github.com/Phil-PSP"],
  };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replaceAll("<", "\\u003c") }} />
    <Home locale={locale} />
  </>;
}
