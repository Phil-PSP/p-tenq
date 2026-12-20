"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/i18n/paths";
import { homePhotos, type VisualAsset } from "@/lib/content/visual-assets";
import { ImageCredit, VisualImage } from "./visual-media";

const copy = {
  en: { gallery: "Engineering environments", previous: "Previous photo", next: "Next photo", topics: ["Software development", "Infrastructure and networks", "Engineering and construction", "Transportation and logistics"], approved: "Featured image" },
  fr: { gallery: "Environnements d’ingénierie", previous: "Photo précédente", next: "Photo suivante", topics: ["Développement logiciel", "Infrastructure et réseaux", "Ingénierie et construction", "Transport et logistique"], approved: "Image principale" },
  de: { gallery: "Technische Arbeitsumgebungen", previous: "Vorheriges Foto", next: "Nächstes Foto", topics: ["Softwareentwicklung", "Infrastruktur und Netzwerke", "Ingenieurwesen und Bau", "Transport und Logistik"], approved: "Titelbild" },
};

export function BusinessHeroPhotos({ locale, approvedHero }: { locale: Locale; approvedHero?: VisualAsset }) {
  const [index, setIndex] = useState(0);
  const t = copy[locale];
  const photos: VisualAsset[] = [approvedHero ?? homePhotos[0], ...homePhotos.slice(1)];
  const asset = photos[index];
  const title = index === 0 && approvedHero ? t.approved : t.topics[index];
  const move = (direction: number) => setIndex(current => (current + direction + photos.length) % photos.length);
  return <figure className="business-hero-art business-hero-photos" aria-label={t.gallery}>
    <VisualImage key={asset.src} asset={asset} locale={locale} shape="square" priority={index === 0} sizes="(max-width: 760px) 94vw, (max-width: 1200px) 47vw, 650px"/>
    <figcaption className="hero-photo-caption">
      <div className="hero-photo-controls">
        <p aria-live="polite" aria-atomic="true"><strong>{title}</strong><span>{index+1} / {photos.length}</span></p>
        <div className="hero-photo-buttons">
          <button type="button" aria-label={t.previous} onClick={() => move(-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
          <button type="button" aria-label={t.next} onClick={() => move(1)}><ChevronRight size={20} aria-hidden="true"/></button>
        </div>
      </div>
      <div className="hero-photo-pagination" role="group" aria-label={t.gallery}>{photos.map((photo,position)=>
        <button key={photo.src+position} type="button" aria-pressed={position===index} aria-label={position===0&&approvedHero?t.approved:t.topics[position]} onClick={()=>setIndex(position)}><span aria-hidden="true"/></button>
      )}</div>
      {asset.credit && <ImageCredit credit={asset.credit} locale={locale}/>}
      {asset.caption && <p className="visual-credit">{asset.caption[locale]}</p>}
    </figcaption>
  </figure>;
}

