"use client";

import {useState} from "react";
import Link from "next/link";
import {localized} from "@/i18n/routing";
import type {Entry,Locale} from "@/lib/content/model";

export function ProjectComparison({items,locale}:{items:Pick<Entry,"slug"|"title"|"category"|"stage"|"summary"|"tags">[];locale:Locale}){
  const [left,setLeft]=useState(items[0]?.slug??"");
  const [right,setRight]=useState(items[1]?.slug??"");
  if(items.length<2)return null;
  const projects=[items.find(item=>item.slug===left),items.find(item=>item.slug===right)];
  const options=items.map(item=><option key={item.slug} value={item.slug}>{item.title}</option>);
  return <details className="demo-panel project-comparison">
    <summary>Compare projects</summary>
    <div className="form-row">
      <label>First project<select value={left} onChange={event=>setLeft(event.target.value)}>{options}</select></label>
      <label>Second project<select value={right} onChange={event=>setRight(event.target.value)}>{options}</select></label>
    </div>
    <div className="comparison-table" tabIndex={0} role="region" aria-label="Side-by-side project details">
      <table><thead><tr><th scope="col">Field</th>{projects.map((item,index)=><th scope="col" key={index}>
        <Link className="text-link" href={localized(locale,"/projects/"+item?.slug)}>{item?.title}</Link>
      </th>)}</tr></thead><tbody>
        {(["category","stage","summary","tags"] as const).map(key=><tr key={key}><th scope="row">{key==="tags"?"Technologies":key}</th>
          {projects.map((item,index)=>{const value=item?.[key];return <td key={index}>{(Array.isArray(value)?value.join(", "):value)||"—"}</td>;})}</tr>)}
      </tbody></table>
    </div>
  </details>;
}
