"use client";

import {useEffect,useRef,useState} from "react";
import {useMotionPreference} from "./motion";

const titles=["Software Developer","IT Professional","Technology Innovator","Systems Builder","Continuous Learner"];
export function RotatingTitle(){
  const {level}=useMotionPreference();
  const ref=useRef<HTMLParagraphElement>(null);
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  useEffect(()=>{
    if(level!=="full"||paused||!ref.current) return;
    let visible=false;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});
    observer.observe(ref.current);
    const timer=window.setInterval(()=>{if(visible&&!document.hidden)setIndex(value=>(value+1)%titles.length);},3850);
    return ()=>{observer.disconnect();window.clearInterval(timer);};
  },[level,paused]);
  return <p ref={ref} className="hero-role"><span key={level==="full"?index:0}>{titles[level==="full"?index:0]}</span>
    {level==="full"&&<button aria-label={paused?"Resume rotating titles":"Pause rotating titles"} aria-pressed={paused}
      type="button" onClick={()=>setPaused(value=>!value)}>{paused?"Resume":"Pause"}</button>}
  </p>;
}
