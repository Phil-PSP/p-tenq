"use client";

import Link from "next/link";
import {useEffect,useRef,useState,type KeyboardEvent} from "react";
import {useTheme} from "next-themes";
import { localized } from "@/i18n/paths";
import type {Locale} from "@/lib/content/model";
import {type PublicLink,type MotionLevel} from "@/lib/immersive/model";
import {appearanceCopy,useAdaptiveAppearance} from "@/components/adaptive-appearance";
import {interfaceStyles} from "@/lib/adaptive-appearance";
import {useMotionPreference} from "./motion";

const motions:MotionLevel[]=["full","reduced","minimal"];

export function CommandResults({locale,query,links,close,ready,assistantAvailable}:{locale:Locale;query:string;links:PublicLink[];close:()=>void;ready:boolean;assistantAvailable?:boolean}){
  const [remote,setRemote]=useState<{query:string;items:PublicLink[]}>();
  const list=useRef<HTMLDivElement>(null);
  const {setTheme}=useTheme();
  const {setPreference}=useMotionPreference();
  const {update}=useAdaptiveAppearance();
  const term=query.trim().toLowerCase();
  const labels={en:{pages:"Pages",published:"Published content",actions:"Actions",empty:"No quick matches. Search all public content above.",theme:["Light theme","Dark theme","System theme"],motion:["Full motion","Reduced motion","Minimal motion"]},fr:{pages:"Pages",published:"Contenu publié",actions:"Actions",empty:"Aucun résultat rapide. Recherchez dans le contenu public.",theme:["Thème clair","Thème sombre","Thème système"],motion:["Animations complètes","Animations réduites","Animations minimales"]},de:{pages:"Seiten",published:"Veröffentlichte Inhalte",actions:"Aktionen",empty:"Keine schnellen Treffer. Suchen Sie in öffentlichen Inhalten.",theme:["Helles Design","Dunkles Design","Systemdesign"],motion:["Volle Bewegung","Weniger Bewegung","Minimale Bewegung"]}}[locale];
  const navigation=Array.from(new Map(links.filter(item=>item.href.startsWith("/")&&!item.href.startsWith("//")).map(item=>[item.href,item])).values()).filter(item=>(item.title+" "+item.href).toLowerCase().includes(term)).slice(0,term?10:6);
  const content=remote?.query===term?remote.items:[];
  const actions=[
    ...(assistantAvailable?[{title:"P-Tenq AI",run:()=>document.dispatchEvent(new Event("ptenq:assistant"))}]:[]),
    ...["light","dark","system"].map((theme,i)=>({title:labels.theme[i],run:()=>setTheme(theme)})),
    ...motions.map((level,i)=>({title:labels.motion[i],run:()=>setPreference(level)})),
    ...interfaceStyles.map((style,i)=>({title:appearanceCopy[locale].style+": "+appearanceCopy[locale].styles[i],run:()=>update({style})}))
  ].filter(item=>item.title.toLowerCase().includes(term)).slice(0,7);

  useEffect(()=>{
    if(!ready||term.length<2) return;
    const controller=new AbortController();
    const timer=window.setTimeout(async()=>{
      try{
        const response=await fetch("/api/search?published=1&locale="+locale+"&q="+encodeURIComponent(term),{signal:controller.signal});
        if(!response.ok)return;
        const {results}=await response.json() as {results:PublicLink[]};
        setRemote({query:term,items:results.slice(0,6)});
      }catch{}
    },220);
    return ()=>{controller.abort();window.clearTimeout(timer);};
  },[locale,term,ready]);

  function navigate(event:KeyboardEvent){
    if(event.key!=="ArrowDown"&&event.key!=="ArrowUp")return;
    const choices=Array.from(list.current?.querySelectorAll<HTMLElement>("a, button")??[]);
    const index=choices.indexOf(document.activeElement as HTMLElement);
    const destination=event.key==="ArrowDown"?Math.min(index+1,choices.length-1):Math.max(0,index-1);
    if(event.key==="ArrowUp"&&index===0){event.preventDefault();list.current?.closest("dialog")?.querySelector<HTMLInputElement>("input")?.focus();return;}
    if(choices[destination]){event.preventDefault();choices[destination].focus();}
  }
  return <div className="command-results" ref={list} onKeyDown={navigate}>
    {!!navigation.length&&<div role="group" aria-label={labels.pages}><h3>{labels.pages}</h3>{navigation.map(item=>
      <Link key={item.href} onClick={close} href={localized(locale,item.href)}>{item.title}</Link>)}</div>}
    {!!content.length&&<div role="group" aria-label={labels.published}><h3>{labels.published}</h3>{content.map(item=>
      <Link key={item.href+item.title} onClick={close} href={localized(locale,item.href)}>{item.title}</Link>)}</div>}
    {!!actions.length&&<div role="group" aria-label={labels.actions}><h3>{labels.actions}</h3>{actions.map(item=>
      <button key={item.title} type="button" onClick={()=>{close();item.run();}}>{item.title}</button>)}</div>}
    {term&&!navigation.length&&!content.length&&!actions.length&&<p className="command-empty">{labels.empty}</p>}
  </div>;
}
