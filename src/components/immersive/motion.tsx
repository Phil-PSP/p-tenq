"use client";

import { createContext,useCallback,useContext,useEffect,useId,useRef,useState,useSyncExternalStore,type ReactNode } from "react";
import { motionLevels,motionStorageKey,type MotionLevel } from "@/lib/immersive/model";
import type { Locale } from "@/lib/content/model";

export const timing={instant:100,micro:150,fast:220,normal:350,reveal:500,slow:800} as const;
export const easing={standard:[.22,1,.36,1],entrance:[.16,1,.3,1],exit:[.4,0,1,1]} as const;
const MotionContext=createContext({level:"minimal" as MotionLevel,preference:"full" as MotionLevel,setPreference:(_value:MotionLevel)=>{void _value;}});
const reducedMotionQuery="(prefers-reduced-motion: reduce)";

function subscribeToSystemMotion(notify:()=>void){
  const media=window.matchMedia(reducedMotionQuery);
  media.addEventListener("change",notify);
  return ()=>media.removeEventListener("change",notify);
}

function systemReducesMotion(){
  return window.matchMedia(reducedMotionQuery).matches;
}

function serverReducesMotion(){
  return false;
}

export function MotionPreferenceProvider({initial,children}:{initial:MotionLevel;children:ReactNode}){
  const [preference,set]=useState(initial);
  const [ready,setReady]=useState(false);
  const systemReduced=useSyncExternalStore(subscribeToSystemMotion,systemReducesMotion,serverReducesMotion);
  const level=systemReduced&&preference==="full"?"reduced":preference;
  useEffect(()=>{
    const timer=window.setTimeout(()=>{
      try{
        const stored=localStorage.getItem(motionStorageKey);
        if(motionLevels.some(value=>value===stored)) set(stored as MotionLevel);
      }catch{}
      setReady(true);
    },0);
    return ()=>window.clearTimeout(timer);
  },[]);
  useEffect(()=>{
    if(!ready)return;
    document.documentElement.dataset.motion=level;
    document.documentElement.dataset.motionReady="true";
    return ()=>{delete document.documentElement.dataset.motionReady;};
  },[level,ready]);
  const setPreference=useCallback((value:MotionLevel)=>{
    set(value);
    try{localStorage.setItem(motionStorageKey,value);}catch{}
  },[]);
  return <MotionContext.Provider value={{level,preference,setPreference}}>{children}</MotionContext.Provider>;
}

export const useMotionPreference=()=>useContext(MotionContext);

const motionLabels:Record<Locale,{label:string;full:string;reduced:string;minimal:string}>={
  en:{label:"Motion",full:"Full motion",reduced:"Reduced motion",minimal:"Minimal motion"},
  fr:{label:"Animations",full:"Animations complètes",reduced:"Animations réduites",minimal:"Animations minimales"},
  de:{label:"Bewegung",full:"Volle Bewegung",reduced:"Weniger Bewegung",minimal:"Minimale Bewegung"}
};
export function MotionControl({locale="en"}:{locale?:Locale}){
  const {preference,setPreference}=useMotionPreference();
  const id=useId();
  const labels=motionLabels[locale];
  return <div className="motion-choice"><label htmlFor={id}>{labels.label}</label><select id={id} value={preference} onChange={event=>setPreference(event.target.value as MotionLevel)}>
    <option value="full">{labels.full}</option><option value="reduced">{labels.reduced}</option><option value="minimal">{labels.minimal}</option>
  </select></div>;
}

export function MotionReveal({children,className,delay=0,distance=10,startOpacity=.72,duration=timing.reveal/1000}:{children:ReactNode;className?:string;delay?:number;distance?:number;startOpacity?:number;duration?:number}){
  const {level}=useMotionPreference();
  const ref=useRef<HTMLDivElement>(null);
  const revealed=useRef(false);

  useEffect(()=>{
    const element=ref.current;
    if(!element||revealed.current||level!=="full"||!window.IntersectionObserver||!element.animate) return;

    let animation:Animation|undefined;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry?.isIntersecting||entry.intersectionRatio<.12) return;
      observer.disconnect();
      revealed.current=true;
      // Native animation starts synchronously when visible. No hidden SSR state
      // and no deferred library download that can miss a quickly-scrolling card.
      animation=element.animate([
        {transform:`translate3d(0,${distance}px,0)`,opacity:startOpacity},
        {transform:"translate3d(0,0,0)",opacity:1}
      ],{duration:duration*1000,delay:delay*1000,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"});
    },{threshold:.12});
    observer.observe(element);

    return ()=>{
      observer.disconnect();
      animation?.cancel();
    };
  },[delay,level,distance,startOpacity,duration]);

  return <div ref={ref} className={className}>{children}</div>;
}
