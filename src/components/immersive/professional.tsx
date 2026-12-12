"use client";

import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import Image from "next/image";
import {ArrowLeft,ArrowRight,Download,Maximize,Minimize,Share2} from "lucide-react";
import {Button} from "@/components/ui/button";
import type { PublicLink } from "@/lib/immersive/model";
import {useMotionPreference} from "./motion";

export function ShareActions({url,title,print=false}:{url:string;title:string;print?:boolean}){
  const [notice,setNotice]=useState("");
  async function copy(){
    try{await navigator.clipboard.writeText(url);setNotice("Link copied.");}catch{setNotice("Clipboard unavailable.");}
  }
  async function share(){
    if(!navigator.share){await copy();return;}
    try{await navigator.share({url,title});}
    catch(error){if(!(error instanceof DOMException)||error.name!=="AbortError")setNotice("Sharing is unavailable.");}
  }
  return <><div className="actions"><Button onClick={()=>void share()}><Share2 size={15}/>Share</Button>
    <Button onClick={()=>void copy()}>Copy link</Button>{print&&<Button onClick={()=>window.print()}>Print</Button>}
    </div><p role="status">{notice}</p></>;
}

export type Slide={title:string;summary:string;items:PublicLink[];notes:string;image?:{url:string;alt:string}};
export function Presentation({slides,exit}:{slides:Slide[];exit:string}){
  const {level}=useMotionPreference();
  const [current,setCurrent]=useState(0);
  const [fullscreen,setFullscreen]=useState(false);
  const [notice,setNotice]=useState("");
  const stage=useRef<HTMLDivElement>(null);
  const touch=useRef<number|null>(null);
  const move=(direction:number)=>setCurrent(previous=>Math.min(slides.length-1,Math.max(0,previous+direction)));
  useEffect(()=>{
    function sync(){setFullscreen(document.fullscreenElement===stage.current);}
    document.addEventListener("fullscreenchange",sync);
    return ()=>document.removeEventListener("fullscreenchange",sync);
  },[]);
  async function toggle(){
    try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.current?.requestFullscreen();}
    catch{setNotice("Fullscreen is unavailable on this device.");}
  }
  const slide=slides[current];
  return <div className="presentation-stage" ref={stage} data-motion-level={level} role="region" aria-label="P-Tenq presentation" tabIndex={0}
    onKeyDown={event=>{
      if(event.target!==event.currentTarget)return;
      if(event.key==="ArrowRight"||event.key==="ArrowLeft"){event.preventDefault();move(event.key==="ArrowRight"?1:-1);}
      if(event.key==="Home")setCurrent(0);
      if(event.key==="End")setCurrent(slides.length-1);
    }}
    onTouchStart={event=>{touch.current=event.touches[0].clientX;}} onTouchEnd={event=>{
      if(touch.current===null)return;
      const difference=event.changedTouches[0].clientX-touch.current;touch.current=null;
      if(Math.abs(difference)>46)move(difference<0?1:-1);
    }}>
    <div className="presentation-toolbar"><span>Slide {current+1} of {slides.length}</span><div>
      <Button onClick={()=>void toggle()}>{fullscreen?<Minimize size={16}/>:<Maximize size={16}/>} {fullscreen?"Exit fullscreen":"Fullscreen"}</Button>
      <Link className="button button-secondary" href={exit}>Exit presentation</Link>
    </div></div>
    <progress aria-label="Presentation progress" value={current+1} max={slides.length}/>
    <section className={`slide-content ${slide.image?"slide-image":""}`} key={current} aria-live="polite">
      <div><h2>{slide.title}</h2><p>{slide.summary}</p><ul>{slide.items.map(item=><li key={item.href+item.title}>
        <Link className="text-link" href={item.href}>{item.title}</Link>{item.summary&&<p>{item.summary}</p>}</li>)}</ul></div>
      {slide.image&&<div className="slide-media"><Image src={slide.image.url} alt={slide.image.alt} fill sizes="(max-width:720px) 95vw, 42vw"/></div>}
    </section>
    <div className="slide-controls"><Button disabled={!current} onClick={()=>move(-1)}><ArrowLeft size={16}/>Previous slide</Button>
      <Button disabled={current===slides.length-1} onClick={()=>move(1)}>Next slide<ArrowRight size={16}/></Button></div>
    <details className="slide-notes"><summary>Presenter notes</summary><p>{slide.notes}</p></details>
    <p role="status" className="sr-only">{notice}</p>
  </div>;
}
export function DownloadContact(){return <Button variant="primary" asChild><Link href="/api/card/vcard" prefetch={false} download><Download size={16}/>Download vCard</Link></Button>;}

export function CaseStudyFullscreen(){
  const [active,setActive]=useState(false);
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    const change=()=>setActive(document.fullscreenElement?.id==="case-study");
    document.addEventListener("fullscreenchange",change);
    return ()=>document.removeEventListener("fullscreenchange",change);
  },[]);
  return <><Button onClick={async()=>{
    try{
      const article=document.getElementById("case-study");
      if(!article?.requestFullscreen)throw new Error();
      if(active)await document.exitFullscreen();else await article.requestFullscreen();
    }catch{setNotice("Fullscreen is unavailable on this device.");}
  }}>{active?<Minimize size={16}/>:<Maximize size={16}/>} {active?"Exit fullscreen":"Fullscreen case study"}</Button>
    <span role="status" className="sr-only">{notice}</span></>;
}
