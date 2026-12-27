"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { getImageProps } from "next/image";
import type { Locale } from "@/i18n/paths";
import { homePhotos, type VisualAsset } from "@/lib/content/visual-assets";
import { useMotionPreference } from "./immersive/motion";
import { ImageCredit, VisualImage } from "./visual-media";

const copy = {
  en: {
    gallery:"Homepage highlights", previous:"Previous photo", next:"Next photo", pause:"Pause carousel", play:"Play carousel",
    topics:["Software development","Infrastructure and networks","Engineering and construction","Transportation and logistics"], approved:"Featured image",
    slides:[
      ["Keep your business connected.","Design dependable networks, IT infrastructure and connected workspaces that support your team's everyday operations."],
      ["Connect the office to the worksite.","Coordinate projects, site activity, equipment and reporting through software engineered around your workflows."],
      ["Keep your operations moving.","Bring fleet coordination, inventory, dispatch and delivery information together so teams can make clearer decisions."],
    ],
  },
  fr: {
    gallery:"Points forts de l’accueil", previous:"Photo précédente", next:"Photo suivante", pause:"Mettre le carrousel en pause", play:"Lire le carrousel",
    topics:["Développement logiciel","Infrastructure et réseaux","Ingénierie et construction","Transport et logistique"], approved:"Image principale",
    slides:[
      ["Gardez votre entreprise connectée.","Concevez des réseaux fiables, des infrastructures informatiques et des espaces de travail connectés pour soutenir vos activités quotidiennes."],
      ["Reliez le bureau au chantier.","Coordonnez les projets, les activités de chantier, les équipements et les rapports grâce à des logiciels adaptés à vos processus."],
      ["Faites avancer vos opérations.","Réunissez la gestion de la flotte, des stocks, des expéditions et des livraisons pour faciliter les décisions de vos équipes."],
    ],
  },
  de: {
    gallery:"Startseiten-Highlights", previous:"Vorheriges Foto", next:"Nächstes Foto", pause:"Karussell anhalten", play:"Karussell starten",
    topics:["Softwareentwicklung","Infrastruktur und Netzwerke","Ingenieurwesen und Bau","Transport und Logistik"], approved:"Titelbild",
    slides:[
      ["Halten Sie Ihr Unternehmen vernetzt.","Entwerfen Sie zuverlässige Netzwerke, IT-Infrastruktur und vernetzte Arbeitsplätze für den täglichen Betrieb Ihrer Teams."],
      ["Verbinden Sie Büro und Baustelle.","Koordinieren Sie Projekte, Baustellenaktivitäten, Geräte und Berichte mit Software, die zu Ihren Abläufen passt."],
      ["Halten Sie Ihre Abläufe in Bewegung.","Verbinden Sie Flottenkoordination, Lagerbestand, Disposition und Lieferinformationen, damit Teams fundierte Entscheidungen treffen können."],
    ],
  },
} as const;

const slideInterval=8000;
const imageSizes="(max-width: 760px) 100vw, 52vw";

export function BusinessHeroCarousel({locale,approvedHero,eyebrow,headline,intro,children,launchpad}:{
  locale:Locale;approvedHero?:VisualAsset;eyebrow:string;headline:string;intro:string;children:ReactNode;launchpad?:ReactNode;
}){
  const [index,setIndex]=useState(0);
  const [playing,setPlaying]=useState(true);
  const [hovered,setHovered]=useState(false);
  const [focused,setFocused]=useState(false);
  const {level}=useMotionPreference();
  const grid=useRef<HTMLDivElement>(null);
  const touchStart=useRef<{x:number;y:number}|null>(null);
  const warmedImages=useRef<HTMLImageElement[]>([]);
  const t=copy[locale];
  const photos:VisualAsset[]=[approvedHero??homePhotos[0],...homePhotos.slice(1)];
  const slides=[{title:headline,description:intro},...t.slides.map(([title,description])=>({title,description}))];
  const asset=photos[index];
  const slide=slides[index];
  const topic=index===0&&approvedHero?t.approved:t.topics[index];
  const auto=level==="full"&&playing;
  const rotating=auto&&!hovered&&!focused;

  // Warm responsive image variants without adding hidden slides or competing with the first hero image.
  useEffect(()=>{
    warmedImages.current=homePhotos.slice(1).map(asset=>{
      const {props}=getImageProps({src:asset.src,alt:"",fill:true,sizes:imageSizes});
      const image=new window.Image();
      image.fetchPriority="low";
      image.sizes=props.sizes??imageSizes;
      if(props.srcSet)image.srcset=props.srcSet;
      image.src=props.src;
      return image;
    });
    return ()=>{warmedImages.current=[];};
  },[]);

  useEffect(()=>{
    if(!rotating)return;
    const timer=window.setInterval(()=>{
      const bounds=grid.current?.getBoundingClientRect();
      if(document.visibilityState!=="visible"||!bounds||bounds.bottom<=0||bounds.top>=window.innerHeight)return;
      setIndex(current=>(current+1)%homePhotos.length);
    },slideInterval);
    return ()=>window.clearInterval(timer);
  },[rotating]);

  function select(position:number){
    setPlaying(false);
    setIndex(position);
  }
  function move(direction:number){
    setPlaying(false);
    setIndex(current=>(current+direction+photos.length)%photos.length);
  }

  return <div ref={grid} className="site-width business-hero-grid" role="region" aria-label={t.gallery}
    onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
    onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setFocused(false);}}>
    <div className="business-hero-content">
      <div className="business-hero-slide-copy" aria-live={rotating?"off":"polite"} aria-atomic="true"><div key={index} className="business-hero-slide-frame">
        <p className="business-eyebrow"><span aria-hidden="true"/>{index===0?eyebrow:t.topics[index]}</p>
        <h1>{slide.title}</h1>
        <p className="business-hero-intro">{slide.description}</p>
      </div></div>
      {children}
    </div>
    <figure className="business-hero-art business-hero-photos" aria-label={t.gallery} onTouchStart={event=>{const touch=event.touches[0];touchStart.current={x:touch.clientX,y:touch.clientY};}} onTouchCancel={()=>{touchStart.current=null;}} onTouchEnd={event=>{const start=touchStart.current;touchStart.current=null;if(!start)return;const touch=event.changedTouches[0];if(!touch)return;const dx=touch.clientX-start.x,dy=touch.clientY-start.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);}}>
      <VisualImage key={asset.src} asset={asset} locale={locale} shape="square" priority={index===0} sizes={imageSizes}/>
      <figcaption className="hero-photo-caption">
        <div className="hero-photo-controls">
          <p><strong>{topic}</strong><span>{index+1} / {photos.length}</span></p>
          <div className="hero-photo-buttons">
            {level==="full"&&<button type="button" aria-label={playing?t.pause:t.play} onClick={()=>setPlaying(current=>!current)}>{playing?<Pause size={19} aria-hidden="true"/>:<Play size={19} aria-hidden="true"/>}</button>}
            <button type="button" aria-label={t.previous} onClick={()=>move(-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
            <button type="button" aria-label={t.next} onClick={()=>move(1)}><ChevronRight size={20} aria-hidden="true"/></button>
          </div>
        </div>
        <div className="hero-photo-pagination" role="group" aria-label={t.gallery}>{photos.map((photo,position)=>
          <button key={photo.src+position} type="button" aria-pressed={position===index} aria-label={position===0&&approvedHero?t.approved:t.topics[position]} onClick={()=>select(position)}><span aria-hidden="true"/></button>
        )}</div>
        {asset.credit&&<ImageCredit credit={asset.credit} locale={locale}/>}
        {asset.caption&&<p className="visual-credit">{asset.caption[locale]}</p>}
      </figcaption>
    </figure>
    {launchpad}
  </div>;
}
