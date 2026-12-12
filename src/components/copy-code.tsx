"use client";
import { useRef,useState,type ReactNode } from "react";
import { Button } from "./ui/button";

export function CopyCode({children}:{children:ReactNode}){
  const pre=useRef<HTMLPreElement>(null);
  const [status,setStatus]=useState("");
  return <div className="code-block"><Button onClick={async()=>{
    try{await navigator.clipboard.writeText(pre.current?.innerText??"");setStatus("Code copied");}
    catch{setStatus("Could not copy code");}
  }}>Copy code</Button><span role="status" className="sr-only">{status}</span><pre ref={pre}>{children}</pre></div>;
}
