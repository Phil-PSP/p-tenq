"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, ArrowUpRight, Building2, BrainCircuit, ChevronDown, Globe2, Moon, Search, ShieldCheck, ShoppingCart, Truck, Users, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { messages } from "@/i18n/messages";
import { learningTitle } from "@/i18n/learning";
import { localized, locales, type Locale } from "@/i18n/paths";
import { businessCopy, businessPaths, type BusinessKey } from "@/i18n/business";
import {MotionControl} from "@/components/immersive/motion";
import {ScrollProgress} from "@/components/immersive/scroll-progress";
import {BrandLockup} from "@/components/brand-lockup";
const CommandResults=dynamic(()=>import("@/components/immersive/command-results").then(module=>module.CommandResults),{ssr:false});

const navigation = [
  ["services",[]],["solutions",["industries","consultation","faq"]],["products",[]],["work",[]],
  ["company",["founder","philosophy","labs","insights"]],
] as const satisfies ReadonlyArray<readonly [BusinessKey,readonly BusinessKey[]]>;
type CustomLink = {title:string; href:string;description?:string};
type SolutionCategoryLink = {title:string;id:string;icon:string;items:CustomLink[]};
const marketLinks={en:[["Project estimator","/project-estimator"],["Resource centre","/resources"],["Support centre","/support"]],fr:[["Estimateur de projet","/project-estimator"],["Ressources","/resources"],["Assistance","/support"]],de:[["Projektschätzung","/project-estimator"],["Ressourcen","/resources"],["Support","/support"]]} as const;
const solutionIcons:Record<string,typeof Building2>={Building2,BrainCircuit,ShoppingCart,Users,Truck,ShieldCheck};
const solutionsMenuCopy={en:{heading:"Explore Business Solutions",description:"Technology engineered around the challenges modern organizations face.",all:"View All Solutions",footer:"Not sure where to start?",finder:"Find My Solution"},fr:{heading:"Découvrir les solutions métier",description:"Des technologies conçues pour les défis des organisations modernes.",all:"Voir toutes les solutions",footer:"Vous ne savez pas par où commencer ?",finder:"Trouver ma solution"},de:{heading:"Businesslösungen entdecken",description:"Technologie für die Herausforderungen moderner Organisationen.",all:"Alle Lösungen ansehen",footer:"Sie wissen nicht, wo Sie anfangen sollen?",finder:"Lösung finden"}} as const;

export function Navigation({locale,custom,immersive,solutions,hidden=[],draftArtwork=false,approvedArtwork,assistantAvailable=false}:{locale:Locale;custom:CustomLink[];immersive:CustomLink[];solutions:SolutionCategoryLink[];hidden?:BusinessKey[];draftArtwork?:boolean;approvedArtwork?:string;assistantAvailable?:boolean}) {
  const t=messages[locale];
  const c=businessCopy(locale);
  const pathname=usePathname();
  const current=pathname.replace(/^\/(en|fr|de)(?=\/|$)/,"")||"/";
  const [drawer,setDrawer]=useState(false);
  const [palette,setPalette]=useState(false);
  const [query,setQuery]=useState("");
  const header=useRef<HTMLElement>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const searchDialog=useRef<HTMLDialogElement>(null);
  const searchTrigger=useRef<HTMLButtonElement>(null);
  const toggle=useRef<HTMLButtonElement>(null);
  const {setTheme}=useTheme();
  const publicPages=[{title:c.home,href:"/"},...Object.entries(businessPaths).filter(([key])=>!hidden.includes(key as BusinessKey)&&key!=="estimator").map(([key,href])=>({title:c.labels[key as BusinessKey],href})),{title:learningTitle[locale],href:"/courses"},...marketLinks[locale].map(([title,href])=>({title,href})),...solutions.flatMap(category=>category.items),...custom,...immersive];
  const active = (path:string) => path==="/" ? current==="/" : current===path || current.startsWith(path+"/");
  const dismiss = () => {dialog.current?.close();setDrawer(false);};
  const openSearch=()=>{searchDialog.current?.showModal();setPalette(true);searchDialog.current?.querySelector<HTMLInputElement>("input")?.focus();};
  useEffect(()=>{
    function keyboard(event:KeyboardEvent){
      if(event.key==="Escape"){
        const menu=header.current?.querySelector<HTMLDetailsElement>(".nav-dropdown[open]");
        if(menu){event.preventDefault();const focus=menu.contains(document.activeElement);header.current?.querySelectorAll<HTMLDetailsElement>(".nav-dropdown[open]").forEach(item=>item.open=false);if(focus)menu.querySelector("summary")?.focus();return;}
      }
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"&&!document.querySelector("dialog[open]")){
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown",keyboard);
    return ()=>window.removeEventListener("keydown",keyboard);
  },[]);
  useEffect(()=>{
    function closeOutside(event:PointerEvent){
      if(event.target instanceof Node&&!header.current?.contains(event.target))header.current?.querySelectorAll<HTMLDetailsElement>(".nav-dropdown[open]").forEach(item=>item.open=false);
    }
    document.addEventListener("pointerdown",closeOutside);
    return ()=>document.removeEventListener("pointerdown",closeOutside);
  },[]);
  useEffect(()=>{
    const element=header.current;
    if(!element) return;
    function reflectScroll(){
      const scrolled=window.scrollY>20;
      element?.toggleAttribute("data-scrolled",scrolled);
    }
    reflectScroll();
    window.addEventListener("scroll",reflectScroll,{passive:true});
    return ()=>window.removeEventListener("scroll",reflectScroll);
  },[]);
  useEffect(()=>{
    if (!drawer) return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{document.body.style.overflow=previous;};
  },[drawer]);

  function solutionsPanel(children:readonly BusinessKey[]) {
    return <div className="dropdown solutions-mega-panel">
      <div className="solutions-mega-head"><div><strong>{solutionsMenuCopy[locale].heading}</strong><p>{solutionsMenuCopy[locale].description}</p></div><Link href={localized(locale,"/solutions")} onClick={event=>event.currentTarget.closest(".nav-item-mega")?.querySelector("details")?.removeAttribute("open")}>{solutionsMenuCopy[locale].all}<ArrowRight size={15}/></Link></div>
      <div className="solutions-mega-grid">{solutions.map(category=>{const CategoryIcon=solutionIcons[category.icon]??Building2;return <section key={category.id} className="solutions-mega-category">
        <Link className="solutions-mega-title" href={localized(locale,"/solutions#category-"+category.id)} onClick={event=>event.currentTarget.closest(".nav-item-mega")?.querySelector("details")?.removeAttribute("open")}><CategoryIcon size={16}/>{category.title}<ChevronDown size={12}/></Link><div>{category.items.map(item=><Link key={item.href} href={localized(locale,item.href)} prefetch={false} aria-current={current===item.href?"page":undefined} onClick={event=>event.currentTarget.closest(".nav-item-mega")?.querySelector("details")?.removeAttribute("open")}><strong>{item.title}</strong>{item.description&&<small>{item.description}</small>}</Link>)}</div>
      </section>;})}</div>
      <div className="solutions-mega-footer"><div><strong>{solutionsMenuCopy[locale].footer}</strong><span>{solutionsMenuCopy[locale].description}</span></div><Link className="solutions-mega-find" href={localized(locale,"/solutions#solution-finder")}>{solutionsMenuCopy[locale].finder}<ArrowRight size={15}/></Link><Link href={localized(locale,"/solutions#all-solutions")}>{solutionsMenuCopy[locale].all}<ArrowUpRight size={15}/></Link>{children.map(child=><Link prefetch={false} key={child} href={localized(locale,businessPaths[child])}>{c.labels[child]}</Link>)}</div>
    </div>;
  }

  // The mobile catalogue is an in-flow disclosure, never a desktop mega-menu.
  function mobileSolutions(children:readonly BusinessKey[]) {
    const copy=solutionsMenuCopy[locale];
    return <div className="nav-item mobile-solutions" key="solutions">
      <details className="mobile-solutions-menu">
        <summary className={active("/solutions")||children.some(child=>active(businessPaths[child]))?"mobile-solutions-trigger nav-active":"mobile-solutions-trigger"}>
          <span>{c.labels.solutions}</span><ChevronDown aria-hidden="true" size={21}/>
        </summary>
        <div className="mobile-solutions-panel">
          <div className="mobile-solutions-actions">
            <Link href={localized(locale,"/solutions")} prefetch={false} aria-current={current==="/solutions"?"page":undefined} onClick={dismiss}>{copy.all}<ArrowUpRight size={17} aria-hidden="true"/></Link>
            <Link href={localized(locale,"/solutions#solution-finder")} prefetch={false} onClick={dismiss}>{copy.finder}<ArrowRight size={17} aria-hidden="true"/></Link>
          </div>
          {solutions.map(category=>{const CategoryIcon=solutionIcons[category.icon]??Building2;return <details key={category.id} name="mobile-solution-category" className="mobile-solution-category">
            <summary><CategoryIcon size={19} aria-hidden="true"/><span>{category.title}</span><ChevronDown size={17} aria-hidden="true" className="mobile-solutions-chevron"/></summary>
            <ul>{category.items.map(item=><li key={item.href}><Link href={localized(locale,item.href)} prefetch={false} aria-current={current===item.href?"page":undefined} onClick={dismiss}><span>{item.title}</span><ArrowUpRight size={16} aria-hidden="true"/></Link></li>)}</ul>
          </details>;})}
          {children.length>0&&<div className="mobile-solutions-related">{children.map(child=><Link prefetch={false} key={child} href={localized(locale,businessPaths[child])} aria-current={current===businessPaths[child]?"page":undefined} onClick={dismiss}>{c.labels[child]}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}</div>}
        </div>
      </details>
    </div>;
  }

  function links(mobile=false) {
    return <><Link prefetch={false} href={localized(locale,"/")} onClick={mobile?dismiss:undefined} aria-current={current==="/"?"page":undefined}>{c.home}</Link>
      {navigation.filter(([key])=>!hidden.includes(key)).map(([key,items])=>{
        const children=items.filter(child=>!hidden.includes(child));
        if(key==="solutions"&&mobile)return mobileSolutions(children);
        return <div className={key==="solutions"?"nav-item nav-item-mega":"nav-item"} key={key}>
      <Link prefetch={false} onClick={mobile?dismiss:undefined} className={active(businessPaths[key])||children.some(child=>active(businessPaths[child]))?"nav-active":""}
        aria-current={current===businessPaths[key]?"page":undefined} href={localized(locale,businessPaths[key])}>{c.labels[key]}{mobile&&children.length===0&&<ArrowUpRight aria-hidden="true" size={17}/>}</Link>
      {key==="solutions"&&!mobile&&<><details className="nav-dropdown solutions-menu"><summary aria-label={c.labels[key]}><ChevronDown aria-hidden="true" size={13}/></summary></details>{solutionsPanel(children)}</>}
      {children.length>0&&key!=="solutions"&&<details className="nav-dropdown">
        <summary aria-label={c.labels[key]}><ChevronDown aria-hidden="true" size={mobile?17:13}/></summary>
        <div className="dropdown">
          {children.map(child=><Link prefetch={false} onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");if(mobile)dismiss();}}
            key={child} href={localized(locale,businessPaths[child])} aria-current={current===businessPaths[child]?"page":undefined}>{c.labels[child]}</Link>)}
          {key==="company"&&marketLinks[locale].map(([title,path])=><Link key={path} prefetch={false} href={localized(locale,path)} onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");if(mobile)dismiss();}}>{title}</Link>)}
          {key==="company"&&<Link prefetch={false} href={localized(locale,"/courses")} aria-current={active("/courses")?"page":undefined}
            onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");if(mobile)dismiss();}}>{learningTitle[locale]}</Link>}
        </div>
      </details>}
    </div>;})}</>;
  }

  function preferences(inDrawer=false) {
    const summaryClass=inDrawer?"drawer-preference":"icon-button";
    return <>
      <details className="nav-dropdown utility-menu">
        <summary className={summaryClass} aria-label={t.theme}>
          <Moon aria-hidden="true" size={17}/>{inDrawer&&<>{t.theme}<ChevronDown aria-hidden="true" size={14}/></>}
        </summary>
        <div className="dropdown appearance-dropdown">{[["dark",t.dark],["light",t.light],["system",t.system]].map(([value,label])=>
          <button key={value} type="button" onClick={event=>{
            setTheme(value);
            const preference=event.currentTarget.closest("details");
            preference?.removeAttribute("open");
            if(inDrawer)preference?.querySelector("summary")?.focus();
          }}>{label}</button>)}<MotionControl locale={locale}/></div>
      </details>
      <details className="nav-dropdown utility-menu">
        <summary className={summaryClass} aria-label={t.language}>
          <Globe2 aria-hidden="true" size={17}/>{inDrawer&&<>{t.language}<ChevronDown aria-hidden="true" size={14}/></>}
        </summary>
        <div className="dropdown">{locales.map((value,index)=><Link key={value} href={localized(value,current)} hrefLang={value}
          aria-current={value===locale?"page":undefined} onClick={event=>{
            event.currentTarget.closest("details")?.removeAttribute("open");
            if(inDrawer)dismiss();
          }}>{["English","Français","Deutsch"][index]}</Link>)}</div>
      </details>
    </>;
  }

  return <><header className="site-header business-header" id="top" ref={header}>
    <div className="site-width nav-row">
      <Link prefetch={false} href={localized(locale,"/")} aria-label="P-Tenq"><BrandLockup draftArtwork={draftArtwork} approvedArtwork={approvedArtwork}/></Link>
      <nav aria-label={t.menu} className="desktop-nav">{links()}{custom.map(item=><Link prefetch={false} key={item.href} href={localized(locale,item.href)}>{item.title}</Link>)}</nav>
      <div className="utility">
        <button ref={searchTrigger} type="button" className="icon-button" aria-label={t.search} aria-keyshortcuts="Control+K Meta+K"
          onClick={openSearch}><Search size={18}/></button>
        <div className="desktop-preferences">{preferences()}</div>
        <Link prefetch={false} className="button button-quiet header-quote" href={localized(locale,"/request-quote")}>{c.labels.quote}</Link>
        <Link prefetch={false} className="button button-primary header-contact" href={localized(locale,"/contact")}>{c.labels.contact}<ArrowUpRight size={15}/></Link>
        <button ref={toggle} type="button" className="menu-toggle" aria-controls="mobile-navigation" aria-haspopup="dialog" aria-expanded={drawer}
          onClick={()=>{dialog.current?.showModal();setDrawer(true);}}><span className="menu-glyph" aria-hidden="true"/>{t.menuLabel}</button>
      </div>
    </div>
    <dialog ref={dialog} id="mobile-navigation" className="mobile-dialog" aria-labelledby="mobile-navigation-title" onClick={event=>{if(event.target===event.currentTarget)dismiss();}}
      onClose={()=>{dialog.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(item=>item.open=false);setDrawer(false);toggle.current?.focus();}}>
      <div className="drawer-content">
        <div className="drawer-heading">
          <h2 id="mobile-navigation-title">{t.menuLabel}</h2>
          <button type="button" className="drawer-close" onClick={dismiss} aria-label={t.close}><X aria-hidden="true" size={21}/></button>
        </div>
        <div className="drawer-scroll">
          <nav className="drawer-nav" aria-label={t.menuLabel}>{links(true)}
            {custom.map(item=><Link key={item.href} onClick={dismiss} href={localized(locale,item.href)}>{item.title}<ArrowUpRight aria-hidden="true" size={17}/></Link>)}
          </nav>
          <div className="drawer-preferences">{preferences(true)}</div>
        </div>
        <div className="drawer-footer">
          <Link className="button button-secondary" onClick={dismiss} href={localized(locale,"/request-quote")}>{c.labels.quote}</Link>
          <Link className="button button-primary" onClick={dismiss} aria-current={current==="/contact"?"page":undefined}
            href={localized(locale,"/contact")}>{c.labels.contact}<ArrowUpRight aria-hidden="true" size={17}/></Link>
        </div>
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
      {palette&&<CommandResults locale={locale} query={query} links={publicPages} assistantAvailable={assistantAvailable} ready={palette} close={()=>searchDialog.current?.close()}/>}
    </dialog>
    <ScrollProgress/>
  </header>
  </>;
}
