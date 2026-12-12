"use client";

import { createContext,useCallback,useContext,useEffect,useId,useState,type ReactNode } from "react";
import { LazyMotion,domAnimation,m,useReducedMotion } from "motion/react";
import { motionLevels,motionStorageKey,type MotionLevel } from "@/lib/immersive/model";

export const timing={micro:150,button:200,card:300,section:650,hero:900,page:350} as const;
export const easing={standard:[.22,1,.36,1],entrance:[.16,1,.3,1],exit:[.4,0,1,1]} as const;
const MotionContext=createContext({level:"minimal" as MotionLevel,preference:"full" as MotionLevel,setPreference:(_value:MotionLevel)=>{void _value;}});

export function MotionPreferenceProvider({initial,children}:{initial:MotionLevel;children:ReactNode}){
  const [preference,set]=useState(initial);
  const [ready,setReady]=useState(false);
  const systemReduced=useReducedMotion();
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
  return <MotionContext.Provider value={{level,preference,setPreference}}><LazyMotion features={domAnimation}>{children}</LazyMotion></MotionContext.Provider>;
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
  return <m.div className={className} initial={false} whileInView={level==="full"?{y:[10,0],opacity:[.9,1]}:undefined}
    viewport={{once:true,amount:.16}} transition={{duration:timing.section/1000,delay,ease:easing.entrance}}>{children}</m.div>;
}
