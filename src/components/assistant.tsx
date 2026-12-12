"use client";
import { useRef,useState } from "react";
import Link from "next/link";
import { Sparkles,X } from "lucide-react";
import { Button } from "./ui/button";
import type { Locale } from "@/lib/content/model";
import { messages } from "@/i18n/messages";
type Message={question:string;answer:string;sources:{title:string;href:string}[];error?:boolean};

export function Assistant({locale,enabled}:{locale:Locale;enabled:boolean}){
  const dialog=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const controller=useRef<AbortController|null>(null);
  const [history,setHistory]=useState<Message[]>([]);
  const [working,setWorking]=useState(false);
  const [announce,setAnnounce]=useState("");
  const t=messages[locale];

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
      const response=await fetch("/api/chat",{method:"POST",signal:active.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({locale,question})});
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
    <Button className="chat-launch" onClick={()=>{dialog.current?.showModal();input.current?.focus();}}><Sparkles size={17}/> P-Tenq AI</Button>
    <dialog className="chat-dialog" ref={dialog} aria-label={t.assistant}>
      <header className="chat-top"><h2>P-Tenq AI</h2><button type="button" className="icon-button" aria-label={t.close} onClick={()=>dialog.current?.close()}><X size={19}/></button></header>
      {!enabled?<p className="empty">{t.unavailable}</p>:<>
        <p>Ask about published projects, technical skills or experience.</p>
        <div className="chat-controls">{["Which projects has Qhophi worked on?","What are his technical skills?"].map(question=>
          <Button key={question} disabled={working} onClick={()=>void send(question)}>{question}</Button>)}</div>
        <div className="chat-log">{history.map((message,index)=><div key={index}>
          <p><strong>You</strong> · {message.question}</p>
          <p className={message.error?"error-text":""}><strong>P-Tenq AI</strong> · {message.answer||"Working…"}</p>
          {!!message.sources.length&&<ul className="tags">{message.sources.map(source=><li key={source.href+source.title}><Link onClick={()=>dialog.current?.close()} href={source.href}>{source.title}</Link></li>)}</ul>}
          {message.answer&&!message.error&&<Button variant="quiet" onClick={async()=>{try{await navigator.clipboard.writeText(message.answer);setAnnounce("Response copied");}catch{setAnnounce("Could not copy response");}}}>Copy</Button>}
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
