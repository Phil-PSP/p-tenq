"use client";

import Link from "next/link";
import {useEffect,useRef,useState,type KeyboardEvent} from "react";
import {useTheme} from "next-themes";
import { localized } from "@/i18n/routing";
import type {Locale} from "@/lib/content/model";
import {coreLinks,type PublicLink,type MotionLevel} from "@/lib/immersive/model";
import {useMotionPreference} from "./motion";

const motions:MotionLevel[]=["full","reduced","minimal"];

export function CommandResults({locale,query,links,close,ready}:{locale:Locale;query:string;links:PublicLink[];close:()=>void;ready:boolean}){
  const [remote,setRemote]=useState<{query:string;items:PublicLink[]}>();
  const list=useRef<HTMLDivElement>(null);
  const {setTheme}=useTheme();
  const {setPreference}=useMotionPreference();
  const term=query.trim().toLowerCase();
  const navigation=[...coreLinks,...links].filter(item=>item.title.toLowerCase().includes(term)).slice(0,term?9:6);
  const content=remote?.query===term?remote.items:[];
  const actions=[
    {title:"Open P-Tenq AI",run:()=>document.dispatchEvent(new Event("ptenq:assistant"))},
    ...["light","dark","system"].map(theme=>({title:theme+" theme",run:()=>setTheme(theme)})),
    ...motions.map(level=>({title:level+" motion",run:()=>setPreference(level)}))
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
    if(choices[destination]){event.preventDefault();choices[destination].focus();}
  }
  return <div className="command-results" ref={list} onKeyDown={navigate}>
    {!!navigation.length&&<div role="group" aria-label="Pages"><h3>Pages</h3>{navigation.map(item=>
      <Link key={item.href} onClick={close} href={localized(locale,item.href)}>{item.title}</Link>)}</div>}
    {!!content.length&&<div role="group" aria-label="Published content"><h3>Published content</h3>{content.map(item=>
      <Link key={item.href+item.title} onClick={close} href={localized(locale,item.href)}>{item.title}</Link>)}</div>}
    {!!actions.length&&<div role="group" aria-label="Actions"><h3>Actions</h3>{actions.map(item=>
      <button key={item.title} type="button" onClick={()=>{close();item.run();}}>{item.title}</button>)}</div>}
    {term&&!navigation.length&&!content.length&&!actions.length&&<p className="command-empty">No quick matches. Search the full portfolio above.</p>}
  </div>;
}
