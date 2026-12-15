import { filterEntries,type Entry,type Locale } from "@/lib/content/model";
import { messages } from "@/i18n/messages";
import { EntryCard } from "./entry-card";
import Link from "next/link";
import { localized } from "@/i18n/routing";
import { Button } from "./ui/button";
import {ProjectComparison} from "./immersive/project-comparison";

const workTopicLabels={
  enterprise:["Enterprise","Entreprise","Unternehmenssoftware"],
  ai:["Artificial Intelligence","Intelligence artificielle","Künstliche Intelligenz"],
  web:["Web Development","Développement web","Webentwicklung"],
  education:["Education","Éducation","Bildung"],
  hospitality:["Hospitality","Hôtellerie et restauration","Gastgewerbe"],
  logistics:["Logistics","Logistique","Logistik"],
  automation:["Automation","Automatisation","Automatisierung"],
} as const;
const projectListCopy={
  en:{category:"Category",status:"Status",allStatuses:"All statuses",technology:"Technology",allTechnologies:"All technologies",sort:"Sort by",
    defaultOrder:"Portfolio order",recent:"Newest publication",alphabetical:"Title",filter:"Apply filters",none:"No projects match these filters.",
    singular:"project",plural:"projects",pagination:"Project pagination",previous:"Previous page",next:"Next page",page:(current:number,total:number)=>`Page ${current} of ${total}`},
  fr:{category:"Catégorie",status:"État",allStatuses:"Tous les états",technology:"Technologie",allTechnologies:"Toutes les technologies",sort:"Trier par",
    defaultOrder:"Ordre du portfolio",recent:"Publication récente",alphabetical:"Titre",filter:"Appliquer les filtres",none:"Aucun projet ne correspond à ces filtres.",
    singular:"projet",plural:"projets",pagination:"Pagination des projets",previous:"Page précédente",next:"Page suivante",page:(current:number,total:number)=>`Page ${current} sur ${total}`},
  de:{category:"Kategorie",status:"Status",allStatuses:"Alle Status",technology:"Technologie",allTechnologies:"Alle Technologien",sort:"Sortieren nach",
    defaultOrder:"Portfolio-Reihenfolge",recent:"Neueste Veröffentlichung",alphabetical:"Titel",filter:"Filter anwenden",none:"Keine Projekte entsprechen diesen Filtern.",
    singular:"Projekt",plural:"Projekte",pagination:"Projektseiten",previous:"Vorherige Seite",next:"Nächste Seite",page:(current:number,total:number)=>`Seite ${current} von ${total}`},
};

export function ProjectList({items,locale,query,category,stage,path,technology,order,page}:{items:Entry[];locale:Locale;query:string;category:string;stage:string;path:string;technology:string;order:string;page:number}) {
  const t=messages[locale];
  const copy=projectListCopy[locale];
  const language={en:0,fr:1,de:2}[locale];
  const categories=[...new Set(items.map(item=>item.category).filter(Boolean))].sort();
  const topics=Object.entries(workTopicLabels).filter(([key])=>items.some(item=>item.tags.includes("work:"+key)));
  const stages=[...new Set(items.map(item=>item.stage).filter(Boolean))].sort();
  const technologies=[...new Set(items.flatMap(item=>item.tags.filter(tag=>!tag.startsWith("work:"))))].sort();
  const topic=category.startsWith("work:")?category:"";
  const filtered=filterEntries(items,query,topic?"":category,stage)
    .filter(item=>(!topic||item.tags.includes(topic))&&(!technology||item.tags.includes(technology)));
  if(order==="title") filtered.sort((first,second)=>first.title.localeCompare(second.title,locale));
  if(order==="recent") filtered.sort((first,second)=>(second.published_at??"").localeCompare(first.published_at??""));
  const pages=Math.max(1,Math.ceil(filtered.length/6));
  const current=Math.min(Math.max(1,page),pages);
  const shown=filtered.slice((current-1)*6,current*6);
  function pageHref(target:number){
    const params=new URLSearchParams({q:query,category,stage,technology,order,page:String(target)});
    return localized(locale,path)+"?"+params.toString();
  }
  if (!items.length) return <p className="empty">{t.empty}</p>;
  return <>
    <form className="toolbar" method="get">
      <label>{t.filter}<input name="q" type="search" defaultValue={query} maxLength={120}/></label>
      <label>{copy.category}<select name="category" defaultValue={category}><option value="">{t.categories}</option>
        {topics.map(([key,label])=><option key={key} value={"work:"+key}>{label[language]}</option>)}
        {categories.map(value=><option key={value}>{value}</option>)}</select></label>
      <label>{copy.status}<select name="stage" defaultValue={stage}><option value="">{copy.allStatuses}</option>{stages.map(value=><option key={value}>{value}</option>)}</select></label>
      <label>{copy.technology}<select name="technology" defaultValue={technology}><option value="">{copy.allTechnologies}</option>{technologies.map(value=><option key={value}>{value}</option>)}</select></label>
      <label>{copy.sort}<select name="order" defaultValue={order}><option value="">{copy.defaultOrder}</option><option value="recent">{copy.recent}</option><option value="title">{copy.alphabetical}</option></select></label>
      <div className="actions" style={{marginTop:0}}><Button type="submit">{copy.filter}</Button>
        {(query||category||stage||technology||order)&&<Link href={localized(locale,path)}>{t.reset}</Link>}</div>
    </form>
    <p className="notice" role="status">{filtered.length} {filtered.length===1?copy.singular:copy.plural}</p>
    {filtered.length?<div className="entry-grid">{shown.map(entry=><EntryCard key={entry.id} entry={entry} locale={locale}/>)}</div>:
      <p className="empty">{copy.none}</p>}
    {pages>1&&<nav className="actions" aria-label={copy.pagination}>
      {current>1&&<Button asChild><Link href={pageHref(current-1)}>{copy.previous}</Link></Button>}
      <span>{copy.page(current,pages)}</span>
      {current<pages&&<Button asChild><Link href={pageHref(current+1)}>{copy.next}</Link></Button>}
    </nav>}
    <ProjectComparison locale={locale} items={items.map(({slug,title,category,stage,summary,tags})=>({slug,title,category,stage,summary,tags}))}/>
  </>;
}
