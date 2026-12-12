"use client";
import {useState,type FormEvent} from "react";
import {Button} from "@/components/ui/button";

export function GuestbookForm({enabled}:{enabled:boolean}){
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [preview,setPreview]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=event.currentTarget;
    if(!preview){setPreview(true);return;}
    const data=Object.fromEntries(new FormData(form));
    setBusy(true);
    try{
      const response=await fetch("/api/guestbook",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
      const result=await response.json();
      if(response.ok){form.reset();setMessage("");setPreview(false);}
      setStatus(response.ok?"Thanks. Your message has been sent for review.":result.error);
    }catch{setStatus("Could not reach the guestbook.");}finally{setBusy(false);}
  }
  return <form className="demo-panel guestbook-form" onSubmit={submit}>
    <label>Display name (optional)<input name="display_name" maxLength={80} onChange={()=>setPreview(false)}/></label>
    <label>Message<textarea name="message" required minLength={3} maxLength={600} value={message} onChange={event=>{setMessage(event.target.value);setPreview(false);}}/></label>
    <label className="honey" aria-hidden="true">Leave empty<input name="website" tabIndex={-1} autoComplete="off"/></label>
    {preview&&<figure className="notice"><figcaption>Message preview</figcaption><p>{message}</p></figure>}
    <div><Button type="submit" variant="primary" disabled={busy||!enabled}>{preview?"Submit for review":"Preview message"}</Button></div>
    <p role="status">{status}</p>
  </form>;
}

export function ReportEntry({id}:{id:string}){
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  return <details className="report-entry"><summary>Report message</summary><form onSubmit={async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    setBusy(true);
    try{
      const response=await fetch("/api/guestbook/report",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({id,reason:new FormData(form).get("reason")})});
      const result=await response.json();
      if(response.ok)form.reset();
      setStatus(response.ok?"Report received.":result.error);
    }catch{setStatus("Could not reach the guestbook.");}finally{setBusy(false);}
  }}><label>Reason<input name="reason" required minLength={3} maxLength={200}/></label><Button type="submit" disabled={busy}>Send report</Button><p role="status">{status}</p></form></details>;
}

export function NewsletterForm({enabled,kind="subscribe",token}:{enabled:boolean;kind?:"subscribe"|"confirm"|"manage";token?:string}){
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [done,setDone]=useState(false);
  return <form className="demo-panel newsletter-form" onSubmit={async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const data=Object.fromEntries(new FormData(form));
    const action=(event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    setBusy(true);
    try{
      const response=await fetch("/api/newsletter/"+kind,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...data,action,token,consent:data.consent==="on"})});
      const result=await response.json();
      setNotice(response.ok?result.message:result.error);
      if(response.ok&&(kind!=="manage"||action==="unsubscribe")){form.reset();setDone(true);}
    }catch{setNotice("Could not reach the newsletter service.");}finally{setBusy(false);}
  }}>
    {kind==="subscribe"&&<>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
      <label className="check"><input type="checkbox" name="consent" required/><span>I want to receive P-Tenq Engineering Notes by email.</span></label>
      <label className="honey" aria-hidden="true">Leave empty<input name="website" tabIndex={-1} autoComplete="off"/></label>
    </>}
    {kind!=="confirm"&&<label>Email preferences<select name="preference">
      <option value="everything">All updates</option><option value="engineering">Engineering notes</option><option value="projects">Project updates</option>
    </select></label>}
    <div className="actions"><Button variant="primary" type="submit" value="save" disabled={!enabled||busy||done}>
      {kind==="subscribe"?"Subscribe":kind==="confirm"?"Confirm subscription":"Save preferences"}</Button>
      {kind==="manage"&&<Button type="submit" value="unsubscribe" disabled={!enabled||busy||done}>Unsubscribe</Button>}</div>
    <p role="status">{notice}</p>
  </form>;
}
