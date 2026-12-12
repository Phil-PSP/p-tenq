"use client";
import {useRef,useState} from "react";
import Link from "next/link";
import {Button} from "@/components/ui/button";
import {collaborationSchema,complexities,projectCategories,type Estimate} from "@/lib/immersive/collaboration";

type Fields={category:string;objectives:string;requirements:string;audience:string;technology:string;budget:string;timeline:string;
  name:string;email:string;organization:string;consent:boolean;website:string};
const initial:Fields={category:"Corporate Website",objectives:"",requirements:"",audience:"",technology:"",budget:"",timeline:"",
  name:"",email:"",organization:"",consent:false,website:""};
const stepNames=["Project scope","Constraints","Contact details","Review"];
export function CollaborationForm({enabled,rules,privacy}:{enabled:boolean;rules:Estimate[];privacy:string}){
  const [values,setValues]=useState(initial);
  const [step,setStep]=useState(0);
  const [complexity,setComplexity]=useState<string>("Small");
  const [status,setStatus]=useState("");
  const [reference,setReference]=useState("");
  const [busy,setBusy]=useState(false);
  const requestKey=useRef<string>("");
  const heading=useRef<HTMLHeadingElement>(null);
  const estimate=rules.find(rule=>rule.category===values.category&&rule.complexity===complexity);
  function change<K extends keyof Fields>(name:K,value:Fields[K]){setValues(previous=>({...previous,[name]:value}));}
  function next(value:number){setStep(value);window.requestAnimationFrame(()=>heading.current?.focus());}
  function input(key:Exclude<keyof Fields,"consent">,label:string,max:number,required=false,type="text"){
    return <label>{label}<input type={type} required={required} maxLength={max} value={values[key]} onChange={event=>change(key,event.target.value)}/></label>;
  }
  async function send(){
    const parsed=collaborationSchema.safeParse(values);
    if(!parsed.success){setStatus("Check each step for missing or invalid information.");return;}
    setBusy(true);
    setStatus("");
    try{
      if(!requestKey.current)requestKey.current=crypto.randomUUID();
      const response=await fetch("/api/collaborate",{method:"POST",headers:{"Content-Type":"application/json","Idempotency-Key":requestKey.current},body:JSON.stringify(parsed.data)});
      const result=await response.json();
      if(!response.ok){setStatus(result.error??"The enquiry could not be submitted.");return;}
      setReference(result.reference);
    }catch{setStatus("Could not reach the server. Try the same submission again.");}
    finally{setBusy(false);}
  }
  if(reference)return <p className="notice" role="status">Your enquiry was received. Reference {reference}.</p>;
  return <form className="collaboration-form demo-panel" onSubmit={event=>{
    event.preventDefault();setStatus("");
    if(step===3)void send();else next(step+1);
  }}>
    <nav aria-label="Enquiry progress" className="step-list">{stepNames.map((name,index)=><button key={name} type="button"
      className="button button-secondary" aria-current={step===index?"step":undefined} disabled={index>step} onClick={()=>next(index)}>{name}</button>)}</nav>
    <h2 className="subhead" ref={heading} tabIndex={-1}>{stepNames[step]}</h2>
    {step===0&&<>
      <label>Project category<select value={values.category} onChange={event=>change("category",event.target.value)}>
        {projectCategories.map(category=><option key={category}>{category}</option>)}</select></label>
      <label>Business objectives<textarea required minLength={10} maxLength={1200} value={values.objectives} onChange={event=>change("objectives",event.target.value)}/></label>
      <label>Required features<textarea required minLength={3} maxLength={900} value={values.requirements} onChange={event=>change("requirements",event.target.value)}/></label>
      {input("audience","Target audience",240)}{input("technology","Preferred technology",160)}
    </>}
    {step===1&&<>
      {input("budget","Budget range",80)}{input("timeline","Expected timeline",120)}
      {!!rules.length&&<section className="feature"><h3>Indicative estimate</h3><label>Scope complexity<select value={complexity} onChange={event=>setComplexity(event.target.value)}>
        {complexities.map(value=><option key={value}>{value}</option>)}</select></label>
        {estimate?<><p>{estimate.scope}</p><p>{estimate.phases.join(" → ")}</p><p>{estimate.timing}{estimate.budget?" · "+estimate.budget:""} · Non-binding</p></>:
          <p>No owner-configured estimate is available for this combination.</p>}
      </section>}
    </>}
    {step===2&&<>{input("name","Full name",100,true)}{input("email","Email address",254,true,"email")}{input("organization","Organization",150)}
      <label className="check"><input type="checkbox" required checked={values.consent} onChange={event=>change("consent",event.target.checked)}/>
        <span>I acknowledge the <Link className="text-link" href={privacy}>privacy policy</Link>.</span></label>
    </>}
    {step===3&&<dl className="collaboration-review">
      {[["Category",values.category],["Objectives",values.objectives],["Features",values.requirements],["Audience",values.audience],
        ["Technology",values.technology],["Budget",values.budget],["Timeline",values.timeline],["Name",values.name],["Email",values.email],["Organization",values.organization]]
        .filter(([,value])=>value).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>}
    <label className="honey" aria-hidden="true">Leave empty<input tabIndex={-1} name="website" value={values.website}
      autoComplete="off" onChange={event=>change("website",event.target.value)}/></label>
    {!enabled&&<p className="notice">Enquiry delivery will be available once the database and rate limiter are configured.</p>}
    <div className="actions">
      {step>0&&<Button onClick={()=>next(step-1)}>Back</Button>}
      <Button type="submit" variant="primary" disabled={busy||(!enabled&&step===3)}>{busy?"Sending…":step===3?"Send project enquiry":"Continue"}</Button>
    </div>
    <p role="status" className="error-text">{status}</p>
  </form>;
}
