"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import type { Locale } from "@/i18n/paths";
import { solutionCategories, solutionUrl, solutions, solutionCategoryTitle, ui } from "@/lib/business/solutions-content";
import { VisualImage } from "@/components/visual-media";
import { solutionPhoto } from "@/lib/content/visual-assets";
import { solutionExamples } from "@/lib/business/business-examples";
import { DecorativeSolutionIcon } from "./solutions-widgets";

export function SolutionPhotoCard({slug,locale}:{slug:string;locale:Locale}) {
  const photo=solutionPhoto(slug);
  return photo?<VisualImage asset={{...photo,alt:undefined}} locale={locale} sizes="(max-width:680px) 94vw, (max-width:1100px) 46vw, 31vw" className="sol-catalogue-photo"/>:null;
}

export function SolutionsCatalogue({locale}:{locale:Locale}) {
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("all");
  const t=ui[locale];
  const visible=useMemo(()=>solutions.filter(solution=>(category==="all"||solution.category===category)&&(!query||[solution.title,solution.summary,solutionExamples[solution.slug]?.outcome ?? "",solution.tagline,...solution.capabilities].join(" ").toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)))),[category,locale,query]);
  return <div className="sol-catalogue" lang="en">
    <div className="sol-catalogue-tools"><label className="sol-search-field"><Search size={19}/><span className="sr-only">{t.search}</span><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={sourceSearch(locale)}/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery("")}><X size={16}/></button>}</label><div className="sol-filter-select"><label htmlFor="sol-category-filter">{t.category}</label><select id="sol-category-filter" value={category} onChange={event=>setCategory(event.target.value)}><option value="all">{t.all}</option>{solutionCategories.map(item=><option key={item.id} value={item.id}>{solutionCategoryTitle(item,locale)}</option>)}</select></div><p className="sol-result-count"><strong>{visible.length}</strong> {t.results}</p></div>
    {category==="all"&&!query&&<div className="sol-category-jumps">{solutionCategories.map(item=><button type="button" key={item.id} onClick={()=>setCategory(item.id)}>{solutionCategoryTitle(item,locale)}<ArrowRight size={14}/></button>)}</div>}
    {visible.length?<div className="sol-catalogue-groups">{solutionCategories.filter(item=>visible.some(solution=>solution.category===item.id)).map(category=>{const grouped=visible.filter(solution=>solution.category===category.id);return <section className="sol-category-group" id={`category-${category.id}`} key={category.id}><div className="sol-category-group-title"><span>{solutionCategoryTitle(category,locale)}</span><i>{String(grouped.length).padStart(2,"0")}</i></div><div className="sol-solution-grid">{grouped.map(solution=><article className="sol-solution-card" key={solution.id}>
      <Link href={solutionUrl(locale,solution.slug)} className="sol-solution-card-link"><SolutionPhotoCard slug={solution.slug} locale={locale}/><div className="sol-solution-card-body"><div className="sol-card-meta"><span className="sol-category-pill">{solutionCategoryTitle(category,locale)}</span><span className="sol-solution-id">{solution.id}</span><DecorativeSolutionIcon name={solution.icon}/></div><h3>{solution.title}</h3><p className="sol-card-tagline">{solution.tagline}</p><p>{solutionExamples[solution.slug]?.outcome ?? solution.summary}</p><ul>{solution.capabilities.slice(0,3).map(capability=><li key={capability}>{capability}</li>)}</ul><span className="sol-card-action">{t.explore}<ArrowRight size={16}/></span></div></Link>
    </article>)}</div></section>;})}</div>:<p className="sol-no-results">No solutions match this search. Try another term or select all solutions.</p>}
  </div>;
}
function sourceSearch(locale:Locale) { return ({en:"Search by solution, capability or business challenge",fr:"Rechercher par solution, capacité ou défi métier",de:"Nach Lösung, Fähigkeit oder geschäftlicher Herausforderung suchen"})[locale]; }

