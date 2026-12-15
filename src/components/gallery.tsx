"use client";
import Image from "next/image";
import { useRef,useState } from "react";
import { X } from "lucide-react";
import type { Entry } from "@/lib/content/model";
import type { Locale } from "@/i18n/paths";
import { ImageCredit } from "./visual-media";

const galleryCopy = {
  en: { collection:"Image gallery", category:"Photo category", all:"All photographs", empty:"No photographs have been approved for publication.", view:"View", close:"Close photo", previous:"Previous photo", next:"Next photo", zoom:"Zoom photo", reset:"Reset zoom", compare:"Compare before and after", exit:"Exit comparison", after:"Show after image" },
  fr: { collection:"Galerie d’images", category:"Catégorie de photo", all:"Toutes les photos", empty:"Aucune photo n’a été approuvée pour publication.", view:"Voir", close:"Fermer la photo", previous:"Photo précédente", next:"Photo suivante", zoom:"Agrandir la photo", reset:"Réinitialiser le zoom", compare:"Comparer avant et après", exit:"Quitter la comparaison", after:"Afficher l’image après" },
  de: { collection:"Bildergalerie", category:"Fotokategorie", all:"Alle Fotos", empty:"Es wurden noch keine Fotos zur Veröffentlichung freigegeben.", view:"Ansehen", close:"Foto schließen", previous:"Vorheriges Foto", next:"Nächstes Foto", zoom:"Foto vergrößern", reset:"Zoom zurücksetzen", compare:"Vorher und nachher vergleichen", exit:"Vergleich beenden", after:"Nachher-Bild anzeigen" },
};

export function Gallery({items,locale="en",presentation="grid"}:{items:Entry[];locale?:Locale;presentation?:"grid"|"screens"}) {
  const t=galleryCopy[locale];
  const dialog=useRef<HTMLDialogElement>(null);
  const [active,setActive]=useState(0);
  const [category,setCategory]=useState("");
  const [zoom,setZoom]=useState(false);
  const [blend,setBlend]=useState<number|null>(null);
  const touch=useRef<number|null>(null);
  const approved=items.filter(item=>item.media_url);
  const categories=[...new Set(approved.map(item=>item.category).filter(Boolean))];
  const photos=approved.filter(item=>!category||item.category===category);
  const current=photos[active];
  const pair=current?.tags.find(tag=>tag.startsWith("comparison:"));
  const partners=pair?approved.filter(item=>item.status==="published"&&item.verified&&item.tags.includes(pair)):[];
  const before=partners.find(item=>item.tags.includes("before"));
  const after=partners.find(item=>item.tags.includes("after")&&item.id!==before?.id);
  const compare=before?.media_url&&after?.media_url&&blend!==null;
  const change=(amount:number)=>{if(!photos.length)return;setBlend(null);setZoom(false);setActive(index=>(index+amount+photos.length)%photos.length);};
  if (!approved.length) return <p className="empty">{t.empty}</p>;
  return <>{presentation==="grid"&&categories.length>0&&<div className="toolbar"><label>{t.category}<select value={category} onChange={event=>{
    setCategory(event.target.value);setActive(0);
  }}><option value="">{t.all}</option>{categories.map(value=><option key={value}>{value}</option>)}</select></label></div>}
  <div className={presentation==="screens"?"gallery-strip":"entry-grid"} role="region" aria-label={t.collection}>{photos.map((item,index)=>{
    const [x,y]=item.media_presentation?.focal??[50,50];
    return <figure key={item.id} className="entry-card">
    <button className="gallery-preview" aria-label={t.view+" "+item.title} onClick={()=>{setActive(index);setZoom(false);setBlend(null);dialog.current?.showModal();}}>
      <Image src={item.media_url!} fill sizes="(max-width: 680px) 90vw, 42vw" alt={item.media_alt??""}
        style={{objectPosition:`${x}% ${y}%`}}/>
    </button><figcaption className="entry-info">{item.title}{item.media_presentation?.credit&&<ImageCredit credit={item.media_presentation.credit} locale={locale}/>}</figcaption>
  </figure>;})}</div><dialog className="gallery-dialog" ref={dialog} aria-label={current?.title??t.collection} onKeyDown={event=>{
    if(event.key==="ArrowLeft")change(-1);if(event.key==="ArrowRight")change(1);
  }}>
    <button className="icon-button" onClick={()=>dialog.current?.close()} aria-label={t.close}><X size={20}/></button>
    {compare?<><div className="gallery-image"><Image src={before.media_url!} alt={before.media_alt??"Before"} fill sizes="90vw"/>
      <Image src={after.media_url!} alt={after.media_alt??"After"} fill sizes="90vw" style={{clipPath:`inset(0 ${100-blend}% 0 0)`}}/></div>
      <label>{t.after} ({blend}%)<input type="range" min={0} max={100} value={blend}
        onChange={event=>setBlend(Number(event.target.value))}/></label>
      <button type="button" className="button button-secondary" onClick={()=>setBlend(null)}>{t.exit}</button></>:
    current?.media_url&&<><div className="gallery-image" data-zoom={zoom} onTouchStart={event=>{touch.current=event.touches[0].clientX;}}
      onTouchEnd={event=>{if(touch.current===null)return;const amount=event.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(amount)>45)change(amount<0?1:-1);}}>
      <Image src={current.media_url} alt={current.media_alt??""} fill sizes="90vw"/></div>
    <p aria-live="polite">{photos.length>1&&`${active+1} / ${photos.length} · `}{current.summary||current.title}</p>
    <button type="button" className="button button-secondary" aria-pressed={zoom} onClick={()=>setZoom(value=>!value)}>{zoom?t.reset:t.zoom}</button>
    {before&&after&&<button type="button" className="button button-secondary" onClick={()=>{setZoom(false);setBlend(50);}}>{t.compare}</button>}</>}
    {photos.length>1&&<div className="actions"><button className="button button-secondary" onClick={()=>change(-1)}>{t.previous}</button>
      <button className="button button-secondary" onClick={()=>change(1)}>{t.next}</button></div>}
  </dialog></>;
}
