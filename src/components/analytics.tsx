"use client";
import { useEffect,useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "./ui/button";
import type { eventNames } from "@/lib/forms";
type EventName=(typeof eventNames)[number];
const send=(event:EventName,path:string)=>fetch("/api/analytics/event",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({event,path}),keepalive:true}).catch(()=>{});
export function Analytics(){
  const pathname=usePathname();
  const [consent,setConsent]=useState(false);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const timer=window.setTimeout(()=>{setConsent(localStorage.getItem("ptenq.analytics")==="yes");setReady(true);},0);
    return ()=>window.clearTimeout(timer);
  },[]);
  useEffect(()=>{
    if(!consent) return;
    const stripped=pathname.replace(/^\/(fr|de)(?=\/|$)/,"")||"/";
    void send("page_view",stripped);
    const detail=stripped.split("/").length===3;
    if(detail&&stripped.startsWith("/projects/")) void send("project_view",stripped);
    if(detail&&stripped.startsWith("/journal/")) void send("article_view",stripped);
    if(stripped==="/case-studies") void send("case_study_view",stripped);
    const listener=(event:MouseEvent)=>{
      const target=event.target instanceof Element?event.target.closest("a"):null;
      if(target instanceof HTMLAnchorElement && target.hostname==="github.com") void send("github_link_click",stripped);
    };
    document.addEventListener("click",listener);
    return ()=>document.removeEventListener("click",listener);
  },[pathname,consent]);
  return ready&&pathname.endsWith("/privacy")?<div className="site-width" style={{paddingBottom:24}}><Button onClick={()=>{
    localStorage.setItem("ptenq.analytics",consent?"no":"yes");setConsent(!consent);
  }}>{consent?"Disable optional analytics":"Enable optional analytics"}</Button></div>:null;
}
