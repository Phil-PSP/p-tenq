import { useRef, type CSSProperties, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Brain, Cloud, Code2, Database, Globe, GraduationCap, Layout, LifeBuoy, Network, Server, Shield, Smartphone } from "lucide-react";
import { localized, type Locale } from "@/i18n/paths";
import { MotionReveal, useMotionPreference } from "@/components/immersive/motion";
import type { ServiceCardData } from "./service-types";
import { servicePhoto } from "@/lib/content/visual-assets";
import { VisualFigure } from "@/components/visual-media";
import { ServiceIllustration } from "./service-illustration";

const icons: Record<string, typeof Code2> = {
  Code2, Globe, Smartphone, Brain, Cloud, Shield, Server, Layout, LifeBuoy, Database, GraduationCap, Network,
};

export function ServiceCard({ entry, locale, index = 0 }: { entry: ServiceCardData; locale: Locale; index?: number }) {
  const photo = servicePhoto(entry.slug);
  const cardRef = useRef<HTMLElement>(null);
  const Icon = icons[entry.icon ?? ""] ?? Code2;
  const { level } = useMotionPreference();
  const motionEnabled = level === "full";
  const moveWithPointer = (event: PointerEvent<HTMLElement>) => {
    if (!motionEnabled || event.pointerType === "touch") return;
    const card = cardRef.current;
    if (!card) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.setProperty("--magnet-x", `${x * 10}px`);
    card.style.setProperty("--magnet-y", `${y * 8}px`);
    card.style.setProperty("--magnet-rotate-x", `${y * -2.1}deg`);
    card.style.setProperty("--magnet-rotate-y", `${x * 2.4}deg`);
  };
  const resetPointer = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.removeProperty("--magnet-x");
    card.style.removeProperty("--magnet-y");
    card.style.removeProperty("--magnet-rotate-x");
    card.style.removeProperty("--magnet-rotate-y");
  };
  return <MotionReveal className="service-card-reveal" delay={Math.min(index, 11) * 0.055}>
    <article ref={cardRef} onPointerMove={moveWithPointer} onPointerLeave={resetPointer}
      className={`service-card${motionEnabled ? " service-card-motion" : ""}`} lang={entry.locale ?? locale}
      style={{ "--service-breath-delay": `${(index % 5) * -0.55}s` } as CSSProperties}>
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
