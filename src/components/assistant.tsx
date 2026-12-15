"use client";
import { useEffect,useRef,useState } from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import dynamic from "next/dynamic";
import { Sparkles,X } from "lucide-react";
import { Button } from "./ui/button";
import type { Locale } from "@/lib/content/model";
import { messages } from "@/i18n/messages";
import {chatModes} from "@/lib/immersive/model";
type Message={question:string;answer:string;sources:{title:string;href:string}[];error?:boolean};
const Markdown=dynamic(()=>import("react-markdown"),{ssr:false});

export function Assistant({locale,enabled,speech=false}:{locale:Locale;enabled:boolean;speech?:boolean}){
  const dialog=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const controller=useRef<AbortController|null>(null);
  const [history,setHistory]=useState<Message[]>([]);
  const [working,setWorking]=useState(false);
  const [announce,setAnnounce]=useState("");
  const [choice,setChoice]=useState<(typeof chatModes)[number]>();
  const t=messages[locale];
  const pathname=usePathname();
  const project=pathname.match(/\/projects\/([a-z0-9-]+)$/)?.[1];
  const mode=choice??(project?"Software Projects":pathname.endsWith("/recruiter")?"Recruiter":
    pathname.includes("/journal")?"Engineering Journal":pathname.endsWith("/services")?"Professional Services":"General Portfolio");
  const suggestions=mode==="Recruiter"?["What professional experience is published?","Where can I find the CV?"]:
    mode==="Professional Services"?["What services are available?","How do I start a collaboration?"]:
    mode==="Engineering Journal"?["What articles are published?","What topics does the journal explore?"]:
    mode==="Software Projects"?["What problem does this project address?","Which features are planned?"]:
    ["Which projects have been published?","What skills are documented?"];
  useEffect(()=>{
    const open=()=>{if(!dialog.current?.open){dialog.current?.showModal();input.current?.focus();}};
    document.addEventListener("ptenq:assistant",open);
    return ()=>document.removeEventListener("ptenq:assistant",open);
  },[]);

  async function send(question:string){
    if(!enabled||controller.current||question.trim().length<2) return;
    const active=new AbortController();
    controller.current=active;
    setWorking(true);setAnnounce("Generating response");
    setHistory(entries=>[...entries,{question,answer:"",sources:[]}].slice(-8));
    function update(answer:string,sources:Message["sources"],error=false){
      if(controller.current!==active) return;
      setHistory(entries=>[...entries.slice(0,-1),{question,answer,sources,error}]);
    }
    try {
      const response=await fetch("/api/chat",{method:"POST",signal:active.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({locale,question,mode,project})});
      if(!response.ok||!response.body){const result=await response.json();throw new Error(result.error||t.unavailable);}
      const sources=JSON.parse(decodeURIComponent(response.headers.get("X-P-Tenq-Sources")??"[]")) as Message["sources"];
      const reader=response.body.getReader();
      const decoder=new TextDecoder();
      let answer="";
      while(true){
        const {value,done}=await reader.read();
        if(done) break;
        answer+=decoder.decode(value,{stream:true});
        update(answer,sources);
      }
      answer+=decoder.decode();
      update(answer||t.unavailable,sources,!answer);
      setAnnounce("Response complete");
    } catch(error) {
      if (!active.signal.aborted) {update(error instanceof Error?error.message:t.unavailable,[],true);setAnnounce("Response unavailable");}
    } finally {if(controller.current===active){controller.current=null;setWorking(false);}}
  }
  return <>
    <Button className="chat-launch" aria-label="P-Tenq AI" onClick={()=>{dialog.current?.showModal();input.current?.focus();}}><Sparkles size={17} aria-hidden="true"/><span className="chat-launch-label">P-Tenq AI</span></Button>
    <dialog className="chat-dialog" ref={dialog} aria-label={t.assistant} onClose={()=>{if(speech&&"speechSynthesis" in window)window.speechSynthesis.cancel();}}>
      <header className="chat-top"><h2>P-Tenq AI</h2><button type="button" className="icon-button" aria-label={t.close} onClick={()=>dialog.current?.close()}><X size={19}/></button></header>
      {!enabled?<p className="empty">{t.unavailable}</p>:<>
        <p>Ask about published projects, technical skills or experience.</p>
        <label>Conversation focus<select value={mode} onChange={event=>setChoice(event.target.value as (typeof chatModes)[number])}>
          {chatModes.map(value=><option key={value}>{value}</option>)}</select></label>
        <div className="chat-controls">{suggestions.map(question=>
          <Button key={question} disabled={working} onClick={()=>void send(question)}>{question}</Button>)}</div>
        <div className="chat-log">{history.map((message,index)=><div key={index}>
          <p><strong>You</strong> · {message.question}</p>
          <div className={message.error?"error-text chat-answer":"chat-answer"}><strong>P-Tenq AI</strong>
            <Markdown disallowedElements={["a","img"]} unwrapDisallowed>{message.answer||"Working…"}</Markdown></div>
          {!!message.sources.length&&<ul className="tags">{message.sources.map(source=><li key={source.href+source.title}><Link onClick={()=>dialog.current?.close()} href={source.href}>{source.title}</Link></li>)}</ul>}
          {message.answer&&!message.error&&<Button variant="quiet" onClick={async()=>{try{await navigator.clipboard.writeText(message.answer);setAnnounce("Response copied");}catch{setAnnounce("Could not copy response");}}}>Copy</Button>}
          {speech&&message.answer&&!message.error&&<Button variant="quiet" onClick={()=>{
            if(!("speechSynthesis" in window)){setAnnounce("Speech is unavailable.");return;}
            window.speechSynthesis.cancel();
            const utterance=new SpeechSynthesisUtterance(message.answer);utterance.lang=locale;
            window.speechSynthesis.speak(utterance);
          }}>Read aloud</Button>}
        </div>)}</div>
        <form className="chat-input" onSubmit={event=>{event.preventDefault();const question=input.current?.value??"";if(input.current)input.current.value="";void send(question);}}>
          <input ref={input} aria-label="Your question" minLength={2} maxLength={500} required/><Button type="submit" variant="primary" disabled={working}>Send</Button>
        </form>
        {history.length>0&&<Button variant="quiet" onClick={()=>{controller.current?.abort();controller.current=null;setWorking(false);setHistory([]);setAnnounce("Conversation cleared");}}>Reset conversation</Button>}
        <p role="status" className="sr-only">{announce}</p>
      </>}
    </dialog>
  </>;
}
