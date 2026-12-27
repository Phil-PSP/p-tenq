"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { ArrowUpRight, BookOpen, Boxes, Building2, FlaskConical, Layers, MonitorCog, Terminal } from "lucide-react";
import { localized, type Locale } from "@/i18n/paths";
import { businessCopy } from "@/i18n/business";
import { learningTitle } from "@/i18n/learning";
import { appearanceCopy, useAdaptiveAppearance } from "./adaptive-appearance";
import { interfaceStyles, resolveStyle, type InterfaceStyle } from "@/lib/adaptive-appearance";

const labels={
 en:{picker:"Interface",quick:"Explore P-TENQ",command:"Quick navigation command",hint:"Enter a destination: services, solutions, labs, courses or company.",run:"Open",notFound:"Unknown destination. Try services, solutions, labs, courses or company."},
 fr:{picker:"Interface",quick:"Explorer P-TENQ",command:"Commande de navigation",hint:"Saisissez : services, solutions, labs, courses ou company.",run:"Ouvrir",notFound:"Destination inconnue. Essayez services, solutions, labs, courses ou company."},
 de:{picker:"Oberfläche",quick:"P-TENQ entdecken",command:"Navigationsbefehl",hint:"Ziel eingeben: services, solutions, labs, courses oder company.",run:"Öffnen",notFound:"Unbekanntes Ziel. Versuchen Sie services, solutions, labs, courses oder company."}
} as const;

const destinations=[
 {id:"services",path:"/services",icon:Layers},
 {id:"solutions",path:"/solutions",icon:Boxes},
 {id:"labs",path:"/labs",icon:FlaskConical},
 {id:"courses",path:"/courses",icon:BookOpen},
 {id:"company",path:"/company",icon:Building2}
] as const;

export function InterfacePicker({locale}:{locale:Locale}){
 const {preferences,ready,update}=useAdaptiveAppearance();
 const copy=appearanceCopy[locale],id=useId();
 const resolved=ready?resolveStyle({...preferences,style:"auto"},navigator.userAgent,navigator.platform,navigator.maxTouchPoints):"classic";
 const active=copy.styles[interfaceStyles.indexOf(resolved)];
 return <div className="profile-picker"><div className="profile-picker-inner">
   <MonitorCog size={17} aria-hidden="true"/><label htmlFor={id}>{labels[locale].picker}</label>
   <select id={id} disabled={!ready} value={preferences.style} onChange={event=>update({style:event.target.value as InterfaceStyle})}>
     {interfaceStyles.map((style,i)=><option key={style} value={style}>{style==="auto"&&ready?copy.styles[i]+" · "+active:copy.styles[i]}</option>)}
   </select>
 </div></div>;
}

export function ExperienceLaunchpad({locale}:{locale:Locale}){
 const c=businessCopy(locale),t=labels[locale],router=useRouter(),id=useId();
 const [command,setCommand]=useState("");
 const [error,setError]=useState(false);
 const title=(menu:(typeof destinations)[number]["id"])=>menu==="courses"?learningTitle[locale]:c.labels[menu];
 function run(event:FormEvent<HTMLFormElement>){
   event.preventDefault();
   const destination=destinations.find(item=>item.id===command.trim().toLowerCase().replace(/^open\s+/,""));
   if(destination){setError(false);router.push(localized(locale,destination.path));}
   else setError(true);
 }
 return <section className="profile-launchpad" aria-labelledby={id+"-title"}>
   <div className="profile-launchpad-header"><h2 id={id+"-title"}>{t.quick}</h2><Terminal className="profile-terminal-icon" aria-hidden="true" size={20}/></div>
   <div className="profile-launch-links">
     {destinations.map(({id,path,icon:Icon})=><Link key={id} href={localized(locale,path)} prefetch={false}><Icon aria-hidden="true" size={22}/><span>{title(id)}</span><ArrowUpRight className="profile-link-arrow" aria-hidden="true" size={16}/></Link>)}
   </div>
   <form className="profile-command" onSubmit={run}>
     <label htmlFor={id+"-command"}>{t.command}</label><div className="profile-command-line"><span aria-hidden="true">$</span>
       <input id={id+"-command"} type="text" value={command} autoComplete="off" spellCheck={false} maxLength={40} onChange={event=>{setCommand(event.target.value);setError(false);}} aria-describedby={id+"-hint"}/><button type="submit">{t.run}</button>
     </div><p id={id+"-hint"}>{t.hint}</p>{error&&<p role="status">{t.notFound}</p>}
   </form>
 </section>;
}
