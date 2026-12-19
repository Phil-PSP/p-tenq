import Link from "next/link";
import { ArrowUpRight, Brain, Cloud, Code2, Database, Globe, GraduationCap, Layout, LifeBuoy, Network, Server, Shield, Smartphone } from "lucide-react";
import { localized, type Locale } from "@/i18n/paths";
import { MotionReveal } from "@/components/immersive/motion";
import type { ServiceCardData } from "./service-types";
import { servicePhoto } from "@/lib/content/visual-assets";
import { VisualFigure } from "@/components/visual-media";
import { ServiceIllustration } from "./service-illustration";

const icons: Record<string, typeof Code2> = {
  Code2, Globe, Smartphone, Brain, Cloud, Shield, Server, Layout, LifeBuoy, Database, GraduationCap, Network,
};

export function ServiceCard({ entry, locale, index = 0 }: { entry: ServiceCardData; locale: Locale; index?: number }) {
  const photo = servicePhoto(entry.slug);
  const Icon = icons[entry.icon ?? ""] ?? Code2;
  return <MotionReveal className="service-card-reveal" delay={(index % 3) * .075} distance={24} startOpacity={.25} duration={.65}>
    <article className="service-card" data-service-id={entry.id} lang={entry.locale ?? locale}>
      <div className="service-card-header">
        <span className="service-icon-wrap"><Icon className="service-icon" aria-hidden="true" /></span>
        <span className="service-category">{entry.category}</span>
      </div>
      {photo ? <VisualFigure asset={photo} locale={locale} className="service-card-photo"/> : entry.id && <ServiceIllustration serviceId={entry.id} className="service-card-art" />}
      {entry.id && <p className="service-number">{entry.id}</p>}
      <h3><Link href={localized(locale, `/services/${entry.slug}`)} prefetch={false} className="service-detail-link">
        {entry.title} <ArrowUpRight size={15} aria-hidden="true" />
      </Link></h3>
      {entry.tagline && <p className="service-tagline">{entry.tagline}</p>}
      <p>{entry.summary}</p>
      {!!entry.capabilities?.length && <ul className="service-capabilities">
        {entry.capabilities.slice(0, 4).map((capability) => <li key={capability}>{capability}</li>)}
      </ul>}
    </article>
  </MotionReveal>;
}
