"use client";

import Link from "next/link";
import {useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {useTheme} from "next-themes";
import {Button} from "@/components/ui/button";
import type {Locale} from "@/lib/content/model";
import {localized} from "@/i18n/routing";
import type {PublicLink} from "@/lib/immersive/model";
import {matchesCommand,runTerminal,type TerminalData} from "@/lib/immersive/terminal";
import {useMotionPreference} from "./motion";

type Line={command:string;lines:string[];links?:PublicLink[]};
export function Terminal({locale,data,links,onExit}:{locale:Locale;data:TerminalData;links:PublicLink[];onExit?:()=>void}){
  const router=useRouter();
  const {setTheme}=useTheme();
  const {level}=useMotionPreference();
  const input=useRef<HTMLInputElement>(null);
  const log=useRef<HTMLDivElement>(null);
  const [value,setValue]=useState("");
  const [history,setHistory]=useState<string[]>([]);
  const [position,setPosition]=useState(-1);
  const [output,setOutput]=useState<Line[]>([]);
  const [copy,setCopy]=useState("");
  const [matrix,setMatrix]=useState(false);
  const suggestions=value.trim()?matchesCommand(value).slice(0,7):["help","projects","skills","github","resume"];
  function execute(raw:string){
    const command=raw.trim().slice(0,120);
    if(!command)return;
    const response=runTerminal(command,data,links,history,new Date());
    setHistory(previous=>[...previous,command].slice(-60));
    setValue("");setPosition(-1);
    const action=response.action;
    if(action?.type==="clear"){setOutput([]);return;}
    if(action?.type==="exit"){if(onExit)onExit();else router.push(localized(locale,"/"));return;}
    if(action?.type==="open"){router.push(localized(locale,action.path));return;}
    if(action?.type==="theme")setTheme(action.value);
    if(action?.type==="matrix")setMatrix(true);
    setOutput(previous=>[...previous,{command,lines:response.lines,links:response.links}].slice(-30));
    window.requestAnimationFrame(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight;});
  }
  return <section className="terminal" aria-label="Developer terminal">
    <header><strong>ptenq@portfolio</strong><Button variant="quiet" onClick={async()=>{
      try{await navigator.clipboard.writeText(output.map(item=>["> "+item.command,...item.lines,...(item.links??[]).map(link=>link.title+" "+link.href)].join("\n")).join("\n\n"));setCopy("Output copied.");}
      catch{setCopy("Clipboard unavailable.");}
    }}>Copy output</Button></header>
    {matrix&&<div className={`terminal-matrix ${level==="full"?"matrix-moving":""}`}>
      <p aria-hidden="true">01001101 01000001 01010100 01010010 01001001 01011000</p>
      <Button onClick={()=>setMatrix(false)}>Exit matrix mode</Button>
    </div>}
    <div className="terminal-log" role="log" ref={log} aria-label="Terminal output" tabIndex={0}>
      <p>Type <strong>help</strong> to explore the portfolio.</p>
      {output.map((item,index)=><div key={index} className="terminal-line"><strong>&gt; {item.command}</strong>
        {item.lines.map((line,index)=><p key={index}>{line}</p>)}
        {item.links?.map((link,index)=><Link key={index} href={localized(locale,link.href)}>{link.title}</Link>)}
      </div>)}
    </div>
    <form className="terminal-input" onSubmit={event=>{event.preventDefault();execute(value);}}>
      <label htmlFor="terminal-command" className="sr-only">Terminal command</label><span aria-hidden="true">$</span>
      <input ref={input} id="terminal-command" autoCapitalize="none" autoComplete="off" spellCheck={false} maxLength={120} value={value}
        onChange={event=>setValue(event.target.value)} onKeyDown={event=>{
          if(event.key==="Tab"&&value&&suggestions.length===1&&suggestions[0]!==value){event.preventDefault();setValue(suggestions[0]);}
          if(event.key!=="ArrowUp"&&event.key!=="ArrowDown")return;
          if(!history.length)return;
          event.preventDefault();
          const next=event.key==="ArrowUp"?(position<0?history.length-1:Math.max(0,position-1)):position<0?-1:position>=history.length-1?-1:position+1;
          setPosition(next);setValue(next<0?"":history[next]);
        }}/>
      <Button type="submit" variant="primary">Run</Button>
    </form>
    <div className="terminal-suggestions" aria-label="Suggested commands">{suggestions.map(command=>
      <button type="button" key={command} onClick={()=>{execute(command);input.current?.focus();}}>{command}</button>)}</div>
    <p role="status" className="sr-only">{copy}</p>
  </section>;
}
