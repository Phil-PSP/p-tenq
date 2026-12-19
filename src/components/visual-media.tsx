import Image from "next/image";
import type { Locale } from "@/i18n/paths";
import type { Entry } from "@/lib/content/model";
import type { VisualAsset, VisualCredit } from "@/lib/content/visual-assets";

const defaultSizes = "(max-width: 680px) calc(100vw - 32px), (max-width: 1180px) 48vw, 640px";

function requiresVisibleCredit(credit:VisualCredit):boolean {
  return !/^(pexels license|cc0(?: 1\.0)?)$/i.test(credit.license??"");
}

export function ImageCredit({ credit, locale="en" }: { credit: VisualCredit; locale?:Locale }) {
  if (!requiresVisibleCredit(credit)) return null;
  const caption={en:"Editorial photo, resized and cropped",fr:"Photo éditoriale, redimensionnée et recadrée",de:"Redaktionelles Foto, skaliert und zugeschnitten"}[locale];
  const license=credit.license||(credit.licenseUrl?{en:"License",fr:"Licence",de:"Lizenz"}[locale]:null);
  return <span className="visual-credit">
    {credit.editorial&&`${caption} · `}
    {credit.source ? <a href={credit.source}>{credit.name || credit.source}</a> : credit.name}
    {(credit.name || credit.source) && license && " · "}
    {credit.licenseUrl ? <a href={credit.licenseUrl}>{license}</a> : license}
  </span>;
}

export function VisualImage({ asset, locale, shape = "wide", sizes = defaultSizes, priority = false, className = "" }: {
  asset: VisualAsset; locale: Locale; shape?: "wide" | "square" | "portrait" | "screen";
  sizes?: string; priority?: boolean; className?: string;
}) {
  const [x, y] = asset.focal ?? [50, 50];
  return <div className={`visual-frame visual-frame-${shape} ${className}`}>
    <Image src={asset.src} alt={asset.alt?.[locale] ?? asset.alt?.en ?? ""} fill sizes={sizes}
      preload={priority} style={{ objectPosition: `${x}% ${y}%` }} />
  </div>;
}

export function VisualFigure({ asset, locale, priority, shape, className }: {
  asset: VisualAsset; locale: Locale; priority?: boolean; shape?: "wide" | "square" | "portrait" | "screen";
  className?: string;
}) {
  return <figure className={className}>
    <VisualImage asset={asset} locale={locale} shape={shape} priority={priority} />
    {(asset.caption || (asset.credit && requiresVisibleCredit(asset.credit))) && <figcaption className="visual-caption">{asset.caption && <span className="visual-credit">{asset.caption[locale]}</span>}
      {asset.credit && <ImageCredit credit={asset.credit} locale={locale} />}</figcaption>}
  </figure>;
}

export function entryVisual(entry: Entry | undefined, locale: Locale): VisualAsset | undefined {
  if (!entry?.media_url) return undefined;
  return { src: entry.media_url, alt: { [locale]: entry.media_alt ?? "" }, focal: entry.media_presentation?.focal,
    credit: entry.media_presentation?.credit };
}
