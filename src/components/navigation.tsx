"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowUpRight, ChevronDown, Globe2, Menu, Moon, Search, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { messages } from "@/i18n/messages";
import { learningTitle } from "@/i18n/learning";
import { localized, locales, type Locale } from "@/i18n/paths";
import { sectionCopy } from "@/i18n/sections";
import {MotionControl} from "@/components/immersive/motion";
import {ScrollProgress} from "@/components/immersive/scroll-progress";
import {BrandLockup} from "@/components/brand-lockup";
const CommandResults=dynamic(()=>import("@/components/immersive/command-results").then(module=>module.CommandResults),{ssr:false});

const navigation = [
  ["home","/",[]],
  ["about","/about",["about","journey","experience","education","leadership","skills","certifications"]],
  ["work","/projects",["projects","case-studies","open-source","now"]],
  ["explore","/labs",["labs","journal","workspace","resources","gallery","philosophy","beyond-the-screen"]],
  ["services","/services",[]],
  ["resume","/resume",["recruiter"]]
] as const;
type CustomLink = {title:string; href:string};

export function Navigation({locale,custom,immersive}:{locale:Locale;custom:CustomLink[];immersive:CustomLink[]}) {
  const t=messages[locale];
  const pathname=usePathname();
  const current=pathname.replace(/^\/(en|fr|de)(?=\/|$)/,"")||"/";
  const [drawer,setDrawer]=useState(false);
  const [palette,setPalette]=useState(false);
  const [query,setQuery]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const searchDialog=useRef<HTMLDialogElement>(null);
  const searchTrigger=useRef<HTMLButtonElement>(null);
  const toggle=useRef<HTMLButtonElement>(null);
  const {setTheme}=useTheme();
  const active = (path:string) => path==="/" ? current==="/" : current===path || current.startsWith(path+"/");
  const dismiss = () => {dialog.current?.close();setDrawer(false);};
  const openSearch=()=>{searchDialog.current?.showModal();setPalette(true);};
  useEffect(()=>{
    function keyboard(event:KeyboardEvent){
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"&&!document.querySelector("dialog[open]")){
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown",keyboard);
    return ()=>window.removeEventListener("keydown",keyboard);
  },[]);
  useEffect(()=>{
    if (!drawer) return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{document.body.style.overflow=previous;};
  },[drawer]);

  function links(mobile=false) {
    return navigation.map(([key,path,children])=><div className="nav-item" key={path}>
      <Link prefetch={false} onClick={mobile?dismiss:undefined} className={active(path)||children.some(child=>active("/"+child))||key==="explore"&&active("/courses")?"nav-active":""}
        aria-current={active(path)?"page":undefined} href={localized(locale,path)}>{t[key]}</Link>
      {children.length>0&&<details className="nav-dropdown">
        <summary aria-label={t[key]}><ChevronDown size={13}/></summary>
        <div className="dropdown">
          {children.map(child=><Link onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");if(mobile)dismiss();}}
            key={child} href={localized(locale,"/"+child)}>{sectionCopy(locale,child)[0]}</Link>)}
          {key==="explore"&&<Link prefetch={false} href={localized(locale,"/courses")} aria-current={active("/courses")?"page":undefined}
            onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");if(mobile)dismiss();}}>{learningTitle[locale]}</Link>}
          {key==="explore"&&immersive.map(item=><Link key={item.href} prefetch={false} href={localized(locale,item.href)}
            onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");if(mobile)dismiss();}}>{item.title}</Link>)}
        </div>
      </details>}
    </div>);
  }
  return <header className="site-header" id="top">
    <div className="site-width nav-row">
      <Link prefetch={false} href={localized(locale,"/")} aria-label="P-Tenq"><BrandLockup/></Link>
      <nav aria-label={t.menu} className="desktop-nav">{links()}{custom.map(item=><Link prefetch={false} key={item.href} href={localized(locale,item.href)}>{item.title}</Link>)}</nav>
      <div className="utility">
        <button ref={searchTrigger} type="button" className="icon-button" aria-label={t.search} aria-keyshortcuts="Control+K Meta+K"
          onClick={openSearch}><Search size={18}/></button>
        <details className="nav-dropdown utility-menu"><summary className="icon-button" aria-label={t.theme}><Moon size={17}/></summary>
          <div className="dropdown">{[["dark","Dark"],["light","Light"],["system","System"]].map(([value,label])=>
            <button key={value} type="button" onClick={event=>{setTheme(value); event.currentTarget.closest("details")?.removeAttribute("open");}}>{label}</button>)}<MotionControl/></div>
        </details>
        <details className="nav-dropdown utility-menu"><summary className="icon-button" aria-label="Language"><Globe2 size={17}/></summary>
          <div className="dropdown">{locales.map((value,index)=><Link key={value} href={localized(value,current)} hrefLang={value}
            aria-current={value===locale?"true":undefined} onClick={event=>event.currentTarget.closest("details")?.removeAttribute("open")}>{["English","Français","Deutsch"][index]}</Link>)}</div>
        </details>
        <Link prefetch={false} className="button button-secondary header-contact" href={localized(locale,"/contact")}>{t.contact}<ArrowUpRight size={15}/></Link>
        <button ref={toggle} type="button" className="icon-button menu-toggle" aria-label={t.menu} aria-expanded={drawer}
          onClick={()=>{dialog.current?.showModal();setDrawer(true);}}><Menu size={22}/></button>
      </div>
    </div>
    <dialog ref={dialog} className="mobile-dialog" aria-label={t.menu} onClick={event=>{if(event.target===event.currentTarget)dismiss();}}
      onClose={()=>{setDrawer(false);toggle.current?.focus();}}>
      <div className="drawer-content">
        <button type="button" className="icon-button drawer-close" onClick={dismiss} aria-label={t.close}><X size={22}/></button>
        <nav aria-label={t.menu}>{links(true)}{custom.map(item=><Link key={item.href} onClick={dismiss} href={localized(locale,item.href)}>{item.title}</Link>)}
          <Link onClick={dismiss} href={localized(locale,"/contact")}>{t.contact}</Link></nav>
      </div>
    </dialog>
    <dialog ref={searchDialog} className="search-dialog" aria-label={t.search} onClose={()=>{setPalette(false);setQuery("");searchTrigger.current?.focus();}}>
      <div className="chat-top"><h2>{t.search}</h2><button className="icon-button" type="button" aria-label={t.close}
        onClick={()=>searchDialog.current?.close()}><X size={18}/></button></div>
      <form className="chat-input" action={localized(locale,"/search")} method="get">
        <input type="search" name="q" maxLength={120} placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder} required value={query}
          onChange={event=>setQuery(event.target.value)}
          onKeyDown={event=>{if(event.key==="ArrowDown"){event.preventDefault();searchDialog.current?.querySelector<HTMLElement>(".command-results a,.command-results button")?.focus();}}}/>
        <button className="button button-primary" type="submit">{t.search}</button>
      </form>
      {palette&&<CommandResults locale={locale} query={query} links={immersive} ready={palette} close={()=>searchDialog.current?.close()}/>}
    </dialog>
    <ScrollProgress/>
  </header>;
}
