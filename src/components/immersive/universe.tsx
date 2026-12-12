"use client";

import {useState} from "react";
import Link from "next/link";
import {Box,Cloud,Cpu,Database,Layers3,Monitor,Network,Smartphone} from "lucide-react";
import {Button} from "@/components/ui/button";
import {BrandMark} from "@/components/brand-lockup";
import {useMotionPreference} from "./motion";
import {technologyCategories,type PublicLink} from "@/lib/immersive/model";
type Category=(typeof technologyCategories)[number];
export type Technology={name:string;category:Category;projects:PublicLink[]};
const categoryIcons=[Monitor,Layers3,Database,Cpu,Smartphone,Cloud,Network,Box];

export function Universe({technologies}:{technologies:Technology[]}){
  const {level}=useMotionPreference();
  const [category,setCategory]=useState<Category>(technologyCategories[0]);
  const [technology,setTechnology]=useState("");
  const [paused,setPaused]=useState(false);
  const [list,setList]=useState(false);
  const filtered=technologies.filter(tech=>tech.category===category);
  const selected=filtered.find(item=>item.name===technology);
  return <div className="universe">
    <div className="actions"><Button onClick={()=>setList(value=>!value)}>{list?"Orbital view":"List view"}</Button>
      {!list&&level==="full"&&<Button aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{paused?"Resume orbital motion":"Pause orbital motion"}</Button>}
    </div>
    <div className="universe-grid">
      <div className={list?"universe-list":"universe-orbit"} data-moving={!paused&&level==="full"} aria-label="Technology categories">
        {!list&&<div className="orbit-center" aria-hidden="true"><BrandMark variant="monogram" size={73}/></div>}
        {technologyCategories.map((name,index)=>{
          const Icon=categoryIcons[index];
          const angle=(index/technologyCategories.length)*Math.PI*2-Math.PI/2;
          return <button aria-pressed={category===name} type="button" key={name}
            style={list?undefined:{left:(50+39*Math.cos(angle))+"%",top:(50+39*Math.sin(angle))+"%"}}
            onClick={()=>{setCategory(name);setTechnology("");}}><Icon size={19}/><span>{name}</span></button>;
        })}
      </div>
      <section className="feature universe-info" aria-labelledby="technology-detail">
        <h2 id="technology-detail" className="subhead">{category}</h2>
        {filtered.length?<div className="actions">{filtered.map(item=><Button key={item.name} aria-pressed={technology===item.name}
          onClick={()=>setTechnology(item.name)}>{item.name}</Button>)}</div>:
          <p>Approved technologies in this category will appear after publication.</p>}
        {selected&&<div className="universe-projects"><h3>{selected.name}</h3>{selected.projects.length?
          <ul>{selected.projects.map(project=><li key={project.href}><Link className="text-link" href={project.href}>{project.title}</Link></li>)}</ul>:
          <p>No published projects are tagged with this technology.</p>}</div>}
      </section>
    </div>
  </div>;
}
