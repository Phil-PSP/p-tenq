"use client";
import Image from "next/image";
import { useRef,useState } from "react";
import { X } from "lucide-react";
import type { Entry } from "@/lib/content/model";
export function Gallery({items}:{items:Entry[]}) {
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
  if (!approved.length) return <p className="empty">No photographs have been approved for publication.</p>;
  return <>{categories.length>0&&<div className="toolbar"><label>Photo category<select value={category} onChange={event=>{
    setCategory(event.target.value);setActive(0);
  }}><option value="">All photographs</option>{categories.map(value=><option key={value}>{value}</option>)}</select></label></div>}
  <div className="entry-grid">{photos.map((item,index)=><figure key={item.id} className="entry-card">
    <button className="gallery-preview" aria-label={"View "+item.title} onClick={()=>{setActive(index);setZoom(false);setBlend(null);dialog.current?.showModal();}}>
      <Image src={item.media_url!} fill sizes="(max-width: 680px) 100vw, 45vw" alt={item.media_alt??""}/>
    </button><figcaption className="entry-info">{item.title}</figcaption>
  </figure>)}<dialog className="gallery-dialog" ref={dialog} aria-label={current?.title??"Photo viewer"} onKeyDown={event=>{
    if(event.key==="ArrowLeft")change(-1);if(event.key==="ArrowRight")change(1);
  }}>
    <button className="icon-button" onClick={()=>dialog.current?.close()} aria-label="Close photo"><X size={20}/></button>
    {compare?<><div className="gallery-image"><Image src={before.media_url!} alt={before.media_alt??"Before"} fill sizes="90vw"/>
      <Image src={after.media_url!} alt={after.media_alt??"After"} fill sizes="90vw" style={{clipPath:`inset(0 ${100-blend}% 0 0)`}}/></div>
      <label>Show after image ({blend}%)<input type="range" min={0} max={100} value={blend}
        onChange={event=>setBlend(Number(event.target.value))}/></label>
      <button type="button" className="button button-secondary" onClick={()=>setBlend(null)}>Exit comparison</button></>:
    current?.media_url&&<><div className="gallery-image" data-zoom={zoom} onTouchStart={event=>{touch.current=event.touches[0].clientX;}}
      onTouchEnd={event=>{if(touch.current===null)return;const amount=event.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(amount)>45)change(amount<0?1:-1);}}>
      <Image src={current.media_url} alt={current.media_alt??""} fill sizes="90vw"/></div>
    <p aria-live="polite">{current.summary||current.title}</p>
    <button type="button" className="button button-secondary" aria-pressed={zoom} onClick={()=>setZoom(value=>!value)}>{zoom?"Reset zoom":"Zoom photo"}</button>
    {before&&after&&<button type="button" className="button button-secondary" onClick={()=>{setZoom(false);setBlend(50);}}>Compare before and after</button>}</>}
    {photos.length>1&&<div className="actions"><button className="button button-secondary" onClick={()=>change(-1)}>Previous photo</button>
      <button className="button button-secondary" onClick={()=>change(1)}>Next photo</button></div>}
  </dialog></div></>;
}
