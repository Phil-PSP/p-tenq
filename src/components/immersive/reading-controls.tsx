"use client";

import {useEffect,useState} from "react";
import {Button} from "@/components/ui/button";

export function ReadingControls({slug}:{slug:string}){
  const [stored,setStored]=useState(false);
  const [size,setSize]=useState("standard");
  const [focus,setFocus]=useState(false);
  const [progress,setProgress]=useState(0);
  useEffect(()=>{
    const timer=window.setTimeout(()=>{
      try{
        setStored(localStorage.getItem("ptenq.bookmark."+slug)==="saved");
        const scale=localStorage.getItem("ptenq.reading.size");
        if(scale==="large"||scale==="largest")setSize(scale);
      }catch{}
    },0);
    let frame=0;
    function update(){
      frame=0;
      const article=document.getElementById("journal-body");
      if(!article)return;
      const area=article.getBoundingClientRect();
      setProgress(Math.min(100,Math.max(0,Math.round((innerHeight*.4-area.top)/Math.max(1,area.height)*100))));
    }
    function onScroll(){if(!frame)frame=requestAnimationFrame(update);}
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("resize",onScroll);onScroll();
    return ()=>{window.clearTimeout(timer);window.removeEventListener("scroll",onScroll);window.removeEventListener("resize",onScroll);cancelAnimationFrame(frame);};
  },[slug]);
  useEffect(()=>{
    const article=document.getElementById("journal-body");
    if(article)article.dataset.size=size;
    try{localStorage.setItem("ptenq.reading.size",size);}catch{}
  },[size]);
  useEffect(()=>{
    if(focus)document.body.dataset.reading="focus";
    return ()=>{delete document.body.dataset.reading;};
  },[focus]);
  return <div className="reading-controls">
    <div className="actions">
      <Button aria-pressed={stored} onClick={()=>{const next=!stored;setStored(next);
        try{if(next)localStorage.setItem("ptenq.bookmark."+slug,"saved");else localStorage.removeItem("ptenq.bookmark."+slug);}catch{}
      }}>{stored?"Remove bookmark":"Bookmark article"}</Button>
      <Button aria-pressed={focus} onClick={()=>setFocus(value=>!value)}>{focus?"Exit reading mode":"Reading mode"}</Button>
      <label>Text size<select value={size} onChange={event=>setSize(event.target.value)}><option value="standard">Standard</option>
        <option value="large">Large</option><option value="largest">Largest</option></select></label>
    </div>
    <progress aria-label="Article reading progress" value={progress} max={100}/>
  </div>;
}
