"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import type { Locale } from "@/i18n/paths";
import { solutionCategories, solutionUrl, solutions, solutionCategoryTitle, ui } from "@/lib/business/solutions-content";
import { VisualImage } from "@/components/visual-media";
import { solutionPhoto } from "@/lib/content/visual-assets";
import { DecorativeSolutionIcon } from "./solutions-widgets";

const artClasses=["sol-art-blue","sol-art-green","sol-art-violet","sol-art-cyan","sol-art-amber","sol-art-rose"];
export function SolutionIllustration({slug,index=0,title}:{slug:string;index?:number;title:string}) {
  const variant=Array.from(slug).reduce((value,char)=>value+char.charCodeAt(0),0)%6;
  return <div className={`sol-illustration sol-art-variant-${variant} ${artClasses[index%artClasses.length]}`} aria-hidden="true" data-art={slug}>
    <svg viewBox="0 0 520 220" role="presentation" focusable="false">
      {variant===0&&<><path className="sol-art-path" d="M32 157 130 100l58 32 91-77 116 60 92-41v108H32z"/><path className="sol-art-line" d="m32 148 97-54 60 31 90-75 117 59 92-41"/><circle cx="129" cy="94" r="7"/><circle cx="189" cy="125" r="7"/><circle cx="279" cy="50" r="7"/><circle cx="396" cy="109" r="7"/><rect x="82" y="39" width="126" height="40" rx="9"/><rect x="286" y="141" width="152" height="28" rx="8"/><rect x="342" y="30" width="91" height="51" rx="10"/><path d="M103 53h78M103 64h49M304 153h112M359 45h57M359 57h31"/></>}
      {variant===1&&<><circle cx="260" cy="110" r="73"/><circle cx="260" cy="110" r="45"/><circle cx="260" cy="110" r="16"/><path className="sol-art-line" d="M61 54h102l31 56h66m1 0h83l35-63h82M112 168h90l58-58m0 0 64 59h100"/><circle cx="61" cy="54" r="7"/><circle cx="163" cy="54" r="7"/><circle cx="442" cy="47" r="7"/><circle cx="112" cy="168" r="7"/><circle cx="414" cy="169" r="7"/><rect x="45" y="183" width="126" height="15" rx="7"/><rect x="340" y="183" width="126" height="15" rx="7"/></>}
      {variant===2&&<><rect x="46" y="44" width="188" height="133" rx="12"/><rect x="254" y="44" width="220" height="58" rx="12"/><rect x="254" y="117" width="102" height="60" rx="10"/><rect x="372" y="117" width="102" height="60" rx="10"/><path d="M65 63h84M65 78h49M273 63h136M273 79h91M272 143h62M389 143h62"/><path className="sol-art-line" d="m70 148 34-29 33 14 50-44"/><circle cx="104" cy="119" r="5"/><circle cx="137" cy="133" r="5"/><circle cx="187" cy="89" r="5"/></>}
      {variant===3&&<><path className="sol-art-line" d="M80 111h93m0 0 83-56m-83 56 83 55m0-111h93m-93 111h93m0-111 84 56m-84 55 84-55"/><rect x="34" y="83" width="92" height="56" rx="12"/><rect x="214" y="27" width="92" height="56" rx="12"/><rect x="214" y="138" width="92" height="56" rx="12"/><rect x="394" y="83" width="92" height="56" rx="12"/><circle cx="80" cy="111" r="7"/><circle cx="260" cy="55" r="7"/><circle cx="260" cy="166" r="7"/><circle cx="440" cy="111" r="7"/><path d="M54 106h51m-51 12h36M234 50h53m-53 12h31m-31 94h53m-53 12h31m160-68h51m-51 12h36"/></>}
      {variant===4&&<><path className="sol-art-path" d="M41 180h438v12H41z"/><rect x="75" y="122" width="54" height="58" rx="7"/><rect x="151" y="91" width="54" height="89" rx="7"/><rect x="227" y="49" width="54" height="131" rx="7"/><rect x="303" y="75" width="54" height="105" rx="7"/><rect x="379" y="37" width="54" height="143" rx="7"/><path className="sol-art-line" d="M55 109q89-72 165-20t145-19q48-22 102-8"/><circle cx="220" cy="89" r="6"/><circle cx="365" cy="70" r="6"/><circle cx="467" cy="62" r="6"/><path d="M87 145h30m46-30h30m46-32h30m46 14h30m46-47h30"/></>}
      {variant===5&&<><ellipse cx="260" cy="63" rx="130" ry="31"/><path d="M130 63v79c0 18 58 33 130 33s130-15 130-33V63"/><ellipse cx="260" cy="142" rx="130" ry="33"/><path d="M130 101c0 18 58 33 130 33s130-15 130-33M174 55c23-12 56-18 86-18m86 18c-23-12-56-18-86-18"/><circle cx="260" cy="63" r="9"/><rect x="56" y="35" width="42" height="42" rx="10"/><rect x="422" y="143" width="42" height="42" rx="10"/><path className="sol-art-line" d="M98 56h49m226 95h49"/><path d="M68 50h18m-18 12h13m353 94h18m-18 12h13"/></>}
    </svg>
    <span className="sol-art-label">{title}</span><span className="sol-art-glow"/>
  </div>;
}

export function SolutionPhotoCard({slug,index,title,locale}:{slug:string;index:number;title:string;locale:Locale}) {
  const photo=solutionPhoto(slug);
  return photo?<VisualImage asset={{...photo,alt:undefined}} locale={locale} sizes="(max-width:680px) 94vw, (max-width:1100px) 46vw, 31vw" className="sol-catalogue-photo"/>:<SolutionIllustration slug={slug} index={index} title={title}/>;
}

export function SolutionsCatalogue({locale}:{locale:Locale}) {
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("all");
  const t=ui[locale];
  const visible=useMemo(()=>solutions.filter(solution=>(category==="all"||solution.category===category)&&(!query||[solution.title,solution.summary,solution.tagline,...solution.capabilities].join(" ").toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)))),[category,locale,query]);
  return <div className="sol-catalogue" lang="en">
    <div className="sol-catalogue-tools"><label className="sol-search-field"><Search size={19}/><span className="sr-only">{t.search}</span><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={sourceSearch(locale)}/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery("")}><X size={16}/></button>}</label><div className="sol-filter-select"><label htmlFor="sol-category-filter">{t.category}</label><select id="sol-category-filter" value={category} onChange={event=>setCategory(event.target.value)}><option value="all">{t.all}</option>{solutionCategories.map(item=><option key={item.id} value={item.id}>{solutionCategoryTitle(item,locale)}</option>)}</select></div><p className="sol-result-count"><strong>{visible.length}</strong> {t.results}</p></div>
    {category==="all"&&!query&&<div className="sol-category-jumps">{solutionCategories.map(item=><button type="button" key={item.id} onClick={()=>setCategory(item.id)}>{solutionCategoryTitle(item,locale)}<ArrowRight size={14}/></button>)}</div>}
    {visible.length?<div className="sol-catalogue-groups">{solutionCategories.filter(item=>visible.some(solution=>solution.category===item.id)).map(category=>{const grouped=visible.filter(solution=>solution.category===category.id);return <section className="sol-category-group" id={`category-${category.id}`} key={category.id}><div className="sol-category-group-title"><span>{solutionCategoryTitle(category,locale)}</span><i>{String(grouped.length).padStart(2,"0")}</i></div><div className="sol-solution-grid">{grouped.map((solution,index)=><article className="sol-solution-card" key={solution.id}>
      <Link href={solutionUrl(locale,solution.slug)} className="sol-solution-card-link"><SolutionPhotoCard slug={solution.slug} index={index} title={solution.short_title??solution.title} locale={locale}/><div className="sol-solution-card-body"><div className="sol-card-meta"><span className="sol-category-pill">{solutionCategoryTitle(category,locale)}</span><span className="sol-solution-id">{solution.id}</span><DecorativeSolutionIcon name={solution.icon}/></div><h3>{solution.title}</h3><p className="sol-card-tagline">{solution.tagline}</p><p>{solution.summary}</p><ul>{solution.capabilities.slice(0,3).map(capability=><li key={capability}>{capability}</li>)}</ul><span className="sol-card-action">{t.explore}<ArrowRight size={16}/></span></div></Link>
    </article>)}</div></section>;})}</div>:<p className="sol-no-results">No solutions match this search. Try another term or select all solutions.</p>}
  </div>;
}
function sourceSearch(locale:Locale) { return ({en:"Search by solution, capability or business challenge",fr:"Rechercher par solution, capacité ou défi métier",de:"Nach Lösung, Fähigkeit oder geschäftlicher Herausforderung suchen"})[locale]; }

