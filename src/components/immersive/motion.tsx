"use client";

import { createContext,useCallback,useContext,useEffect,useId,useRef,useState,useSyncExternalStore,type ReactNode } from "react";
import { motionLevels,motionStorageKey,type MotionLevel } from "@/lib/immersive/model";

export const timing={micro:150,button:200,card:300,section:650,hero:900,page:350} as const;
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

export function MotionControl(){
  const {preference,setPreference}=useMotionPreference();
  const id=useId();
  return <div className="motion-choice"><label htmlFor={id}>Motion</label><select id={id} value={preference} onChange={event=>setPreference(event.target.value as MotionLevel)}>
    <option value="full">Full motion</option><option value="reduced">Reduced motion</option><option value="minimal">Minimal motion</option>
  </select></div>;
}

export function MotionReveal({children,className,delay=0}:{children:ReactNode;className?:string;delay?:number}){
  const {level}=useMotionPreference();
  const ref=useRef<HTMLDivElement>(null);
  const revealed=useRef(false);

  useEffect(()=>{
    const element=ref.current;
    if(!element||revealed.current||level!=="full"||!window.IntersectionObserver||!element.animate) return;

    let disposed=false;
    let cancel:(()=>void)|undefined;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry?.isIntersecting||entry.intersectionRatio<.16) return;
      observer.disconnect();
      void import("motion/mini").then(({animate})=>{
        if(disposed) return;
        revealed.current=true;
        const animation=animate(element,{transform:["translateY(10px)","translateY(0)"],opacity:[.9,1]},
          {duration:timing.section/1000,delay,ease:[...easing.entrance]});
        cancel=()=>animation.cancel();
      }).catch(()=>{
        // The section stays visible if the animation library fails to load.
      });
    },{threshold:.16});
    observer.observe(element);

    return ()=>{
      disposed=true;
      observer.disconnect();
      cancel?.();
    };
  },[delay,level]);

  return <div ref={ref} className={className}>{children}</div>;
}
