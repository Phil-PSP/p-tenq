"use client";

import dynamic from "next/dynamic";
import { useEffect,useState } from "react";
import { useMotionPreference } from "./motion";
const Sphere=dynamic(()=>import("./particle-sphere"),{ssr:false});

export function ParticleLayer(){
  const {level}=useMotionPreference();
  const [eligible,setEligible]=useState(false);
  useEffect(()=>{
    if(level!=="full") return;
    const media=matchMedia("(min-width: 950px) and (pointer: fine)");
    const device=navigator as Navigator&{deviceMemory?:number;connection?:{saveData?:boolean}};
    if(device.connection?.saveData||(device.deviceMemory??8)<4||navigator.hardwareConcurrency<4) return;
    const update=()=>setEligible(media.matches);
    const timer=window.setTimeout(update,650);
    media.addEventListener("change",update);
    return ()=>{window.clearTimeout(timer);media.removeEventListener("change",update);};
  },[level]);
  return level==="full"&&eligible?<Sphere/>:null;
}
