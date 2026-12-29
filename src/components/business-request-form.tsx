"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { intakeCopy, type IntakeField } from "@/i18n/intake";
import { localized, type Locale } from "@/i18n/paths";
import { estimateEffort } from "@/lib/business/market";
import { inquirySchema, maxSupportingBytes, type InquiryMode } from "@/lib/business/intake";

const contact=["full_name","organization","email","phone","country"] as const;
const project=["project","service","industry","problem","objectives","features"] as const;
const budget=["budget","currency","timeline","existing","requirements"] as const;
const appointment=["service","date","time","timezone","meeting","problem"] as const;
const bounds:Partial<Record<IntakeField,number>>={full_name:100,organization:150,email:254,phone:35,country:80,
  project:160,service:100,industry:100,problem:4500,objectives:1400,features:1400,budget:72,timeline:100,existing:1000,requirements:1600,timezone:80};
const required=new Set<IntakeField>(["full_name","email","project","service","problem","date","time","timezone","meeting"]);
const paragraphs=new Set<IntakeField>(["problem","objectives","features","existing","requirements"]);
const inputTypes:Partial<Record<IntakeField,string>>={email:"email",phone:"tel",date:"date",time:"time"};
const autoComplete:Partial<Record<IntakeField,string>>={full_name:"name",organization:"organization",email:"email",phone:"tel",country:"country-name"};
type Options=readonly string[];

function bytesAsBase64(bytes:Uint8Array){
  let value="";
  for(let start=0;start<bytes.length;start+=16384) value+=String.fromCharCode(...bytes.subarray(start,start+16384));
  return btoa(value);
}

export function BusinessRequestForm({locale,mode,enabled,services,industries,initialScope,initialFields}:{
  locale:Locale;mode:InquiryMode;enabled:boolean;services:Options;industries:Options;initialScope?:string;
  initialFields?:Partial<Record<IntakeField,string>>;
}){
  const c=intakeCopy(locale);
  const groups=mode==="quote"?[contact,project,budget,[]]:[contact,appointment,[]];
  const titles=mode==="quote"?["contact","project","budget","review"] as const:["contact","appointment","review"] as const;
  const [step,setStep]=useState(0);
  const [fields,setFields]=useState<Partial<Record<IntakeField,string>>>({
    ...initialFields,
    ...(mode==="consultation"?{timezone:Intl.DateTimeFormat().resolvedOptions().timeZone}:{}),
    ...(initialScope?{features:initialScope}:{}),
  });
  const [attachment,setAttachment]=useState<File>();
  const [consent,setConsent]=useState(false);
  const [message,setMessage]=useState("");
  const [invalid,setInvalid]=useState("");
  const [busy,setBusy]=useState(false);
  const [reference,setReference]=useState("");
  const heading=useRef<HTMLLegendElement>(null);
  const confirmation=useRef<HTMLDivElement>(null);
  const requestKey=useRef("");
  const fieldId=useId();
  const review=step===groups.length-1;
  const choices:Partial<Record<IntakeField,readonly (readonly [string,string])[]>>={
    currency:["GHS","USD","EUR","GBP","Other"].map(value=>[value,value] as const),
    meeting:[["video",c.text("video")],["phone",c.text("telephone")]],
    service:[...services,c.text("other")].map(value=>[value,value] as const),
    industry:industries.length?industries.map(value=>[value,value] as const):undefined,
  };
  const set=(key:IntakeField,value:string)=>setFields(previous=>({...previous,[key]:value}));
  function changeStep(target:number) {
    setStep(target);
    setMessage("");
    requestAnimationFrame(()=>heading.current?.focus());
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!review){changeStep(step+1);return;}
    if(!enabled||busy) return;
    const website=String(new FormData(event.currentTarget).get("website")??"");
    setMessage("");setBusy(true);
    try{
      if(attachment&&(!attachment.name.toLowerCase().endsWith(".pdf")||attachment.size>maxSupportingBytes)){
        setInvalid("attachment");setMessage(c.text("pdf"));return;
      }
      const file=attachment?{name:attachment.name,data:bytesAsBase64(new Uint8Array(await attachment.arrayBuffer()))}:undefined;
      const payload=inquirySchema.safeParse({...fields,kind:mode,locale,website,consent,attachment:file});
      if(!payload.success){
        const key=String(payload.error.issues[0]?.path[0]??"");
        setInvalid(key);
        const group=groups.findIndex(values=>(values as readonly string[]).includes(key));
        if(group>=0) changeStep(group);
        setMessage(c.text(key==="attachment"?"pdf":"invalid"));return;
      }
      requestKey.current ||= crypto.randomUUID();
      const response=await fetch("/api/business/enquiry",{method:"POST",headers:{"Content-Type":"application/json","Idempotency-Key":requestKey.current},body:JSON.stringify(payload.data)});
      if(!response.ok){setMessage(c.text(response.status===429?"rate":response.status===400?"formMissing":"failed"));return;}
      const data=await response.json() as {reference?:string};
      if(!data.reference){setMessage(c.text("failed"));return;}
      setReference(data.reference);
      requestAnimationFrame(()=>confirmation.current?.focus());
    }catch{setMessage(c.text("failed"));}
    finally{setBusy(false);}
  }
  if(reference) return <div className="notice" ref={confirmation} tabIndex={-1} role="status">
    <h2>{c.text("received")}</h2><p>{c.text("reference")} <strong>{reference}</strong></p><p>{c.text("pending")}</p>
  </div>;
  return <form className="business-form" onSubmit={submit}>
    {!enabled&&<p className="notice">{c.text("unavailable")}</p>}
    <ol className="business-progress">{titles.map((name,index)=><li key={name} aria-current={index===step?"step":undefined}>{index+1}. {c.text(name)}</li>)}</ol>
    <fieldset>
      <legend tabIndex={-1} ref={heading}>{c.text(titles[step])}</legend>
      {groups[step].map(key=>{
        const name=fieldId+"-"+key;
        const props={id:name,name:key,value:fields[key]??"",required:required.has(key),"aria-invalid":invalid===key,
          onChange:(event:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>set(key,event.target.value)};
        return <label key={key} htmlFor={name}>{c.field(key)}{required.has(key)&&" *"}
          {choices[key]?<select {...props}><option value="">{c.text("choose")}</option>{choices[key].map(([value,label])=>
            <option key={value} value={value}>{label}</option>)}</select>:paragraphs.has(key)?<textarea {...props} rows={key==="problem"?4:3} maxLength={bounds[key]} minLength={key==="problem"?10:undefined}/>:
            <input {...props} type={inputTypes[key]??"text"} maxLength={bounds[key]} autoComplete={autoComplete[key]}
              minLength={key==="full_name"?2:key==="project"?3:undefined} suppressHydrationWarning={key==="timezone"}/>}
        </label>;
      })}
      {review&&<>
        <dl>{Object.entries(fields).filter(([,value])=>value).map(([key,value])=><div key={key} style={{display:"contents"}}>
          <dt>{c.field(key as IntakeField)}</dt><dd>{choices[key as IntakeField]?.find(([option])=>option===value)?.[1]??value}</dd>
        </div>)}</dl>
        {mode==="quote"&&<label>{c.field("attachment")}<input name="attachment" type="file" accept="application/pdf,.pdf"
          aria-invalid={invalid==="attachment"} onChange={event=>setAttachment(event.target.files?.[0])}/>{attachment&&<span>{attachment.name}</span>}</label>}
        <label className="check"><input type="checkbox" required checked={consent} onChange={event=>setConsent(event.target.checked)}/>{c.text("consent")}</label>
        <Link className="text-link" href={localized(locale,"/privacy")}>{c.text("privacy")}</Link>
      </>}
    </fieldset>
    <label className="honey" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
    {message&&<p role="alert" className="error-text">{message}</p>}
    <div className="business-actions">
      {step>0&&<button type="button" className="business-button business-secondary" disabled={busy} onClick={()=>changeStep(step-1)}>{c.text("back")}</button>}
      <button className="business-button business-primary" disabled={busy||(review&&!enabled)} type="submit">
        {busy?c.text("waiting"):review?c.text("submit"):c.text("next")}
      </button>
    </div>
  </form>;
}

export function BusinessEstimator({locale,enabled,services,industries}: {locale:Locale;enabled:boolean;services:Options;industries:Options}){
  const c=intakeCopy(locale);
  const [summary,setSummary]=useState("");
  const [send,setSend]=useState(false);
  const [effort,setEffort]=useState<ReturnType<typeof estimateEffort>|null>(null);
  const [rate,setRate]=useState("");
  const [currency,setCurrency]=useState("GHS");
  const [selectedService,setSelectedService]=useState("");
  const copy={en:{range:"Illustrative effort (person-days)",disclaimer:"Planning assumptions only, not a quote or delivery schedule. Actual effort depends on discovery, testing and team availability. No hosting, third-party or tax costs are included.",rate:"Optional assumed daily rate (your own input)",cost:"Illustrative labour cost",currency:"Currency"},fr:{range:"Effort indicatif (jours-personne)",disclaimer:"Hypothèses uniquement, sans devis ni calendrier garanti. Hors hébergement, services tiers et taxes.",rate:"Tarif journalier hypothétique (facultatif)",cost:"Coût indicatif du travail",currency:"Devise"},de:{range:"Unverbindlicher Aufwand (Personentage)",disclaimer:"Nur Planungsannahmen, kein Angebot oder Liefertermin. Ohne Hosting, Drittanbieter und Steuern.",rate:"Optionaler eigener Tagessatz",cost:"Beispielhafte Arbeitskosten",currency:"Währung"}}[locale];
  function generate(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const fields=new FormData(event.currentTarget);
    setSummary((["service","complexity","scope","integrations","hosting","maintenance"] as const).map(key=>
      [c.field(key),fields.getAll(key).filter(Boolean).map(item=>typeof item==="string"&&["simple","medium","hard","yes","undecided"].includes(item)?c.text(item as "simple"|"medium"|"hard"|"yes"|"undecided"):item).join(", ")].filter(Boolean).join(" – ")).join("\n").slice(0,1400));
    const complexity=fields.get("complexity");
    const level=complexity==="hard"||complexity==="medium"?complexity:"simple";
    setEffort(estimateEffort(level,fields.get("integrations")==="yes",fields.get("hosting")==="yes",fields.get("maintenance")==="yes"));
    setSelectedService(String(fields.get("service")??""));
    setSend(false);
  }
  return <>
    <form className="business-form" onSubmit={generate}>
      <fieldset><legend>{c.field("scope")}</legend>
        <label>{c.field("service")}<select name="service" required><option value="">{c.text("choose")}</option>
          {[...services,c.text("other")].map(value=><option key={value}>{value}</option>)}</select></label>
        <label>{c.field("complexity")}<select name="complexity">{(["simple","medium","hard"] as const).map(key=><option key={key} value={key}>{c.text(key)}</option>)}</select></label>
        <label>{c.field("scope")}<textarea name="scope" maxLength={700} rows={3}/></label>
        {(["integrations","hosting","maintenance"] as const).map(key=><label key={key}>{c.field(key)}
          <select name={key}><option value="undecided">{c.text("undecided")}</option><option value="yes">{c.text("yes")}</option></select></label>)}
      </fieldset>
      <button className="business-button business-primary" type="submit">{c.text("prepare")}</button>
    </form>
    {effort&&<section className="section-block" aria-live="polite"><h3>{copy.range}: {effort.low}–{effort.high}</h3><p>{copy.disclaimer}</p><div className="form-row"><label>{copy.rate}<input type="number" min="0" max="1000000" step="0.01" value={rate} onChange={event=>setRate(event.target.value)}/></label><label>{copy.currency}<select value={currency} onChange={event=>setCurrency(event.target.value)}>{["GHS","USD","EUR","GBP"].map(item=><option key={item}>{item}</option>)}</select></label></div>{rate!==""&&Number(rate)>=0&&Number(rate)<=1000000&&<p><strong>{copy.cost}: {new Intl.NumberFormat(locale,{style:"currency",currency}).format(effort.low*Number(rate))} – {new Intl.NumberFormat(locale,{style:"currency",currency}).format(effort.high*Number(rate))}</strong></p>}</section>}
    {summary&&<div className="notice section-block" role="status"><p style={{whiteSpace:"pre-wrap"}}>{summary}</p>
      {!send&&<button className="business-button business-secondary" type="button" onClick={()=>setSend(true)}>{c.text("manual")}</button>}
    </div>}
    {send&&<BusinessRequestForm locale={locale} enabled={enabled} mode="quote" services={services} industries={industries} initialScope={summary} initialFields={{service:selectedService}}/>}
  </>;
}
