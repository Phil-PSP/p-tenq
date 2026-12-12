"use client";
import {useRef,type ReactNode} from "react";
import {ArrowLeft,ArrowRight} from "lucide-react";
import {useMotionPreference} from "./motion";

export function Showcase({children}:{children:ReactNode}){
  const list=useRef<HTMLDivElement>(null);
  const {level}=useMotionPreference();
  function move(direction:number){
    const area=list.current;
    if(!area)return;
    const width=area.firstElementChild?.getBoundingClientRect().width??area.clientWidth;
    area.scrollBy({left:direction*(width+16),behavior:level==="full"?"smooth":"instant"});
  }
  return <>
    <div className="showcase-controls" aria-label="Project carousel controls">
      <button className="icon-button" aria-label="Previous project" onClick={()=>move(-1)}><ArrowLeft size={19}/></button>
      <button className="icon-button" aria-label="Next project" onClick={()=>move(1)}><ArrowRight size={19}/></button>
    </div>
    <div className="showcase-track" ref={list} tabIndex={0} aria-label="Featured project showcase" role="region">{children}</div>
  </>;
}
