import { filterEntries,type Entry,type Locale } from "@/lib/content/model";
import { messages } from "@/i18n/messages";
import { EntryCard } from "./entry-card";
import Link from "next/link";
import { localized } from "@/i18n/routing";
import { Button } from "./ui/button";
import {ProjectComparison} from "./immersive/project-comparison";

export function ProjectList({items,locale,query,category,stage,path,technology,order,page}:{items:Entry[];locale:Locale;query:string;category:string;stage:string;path:string;technology:string;order:string;page:number}) {
  const t=messages[locale];
  const categories=[...new Set(items.map(item=>item.category).filter(Boolean))].sort();
  const stages=[...new Set(items.map(item=>item.stage).filter(Boolean))].sort();
  const technologies=[...new Set(items.flatMap(item=>item.tags))].sort();
  const filtered=filterEntries(items,query,category,stage).filter(item=>!technology||item.tags.includes(technology));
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
      <label>Category<select name="category" defaultValue={category}><option value="">{t.categories}</option>{categories.map(value=><option key={value}>{value}</option>)}</select></label>
      <label>Status<select name="stage" defaultValue={stage}><option value="">All statuses</option>{stages.map(value=><option key={value}>{value}</option>)}</select></label>
      <label>Technology<select name="technology" defaultValue={technology}><option value="">All technologies</option>{technologies.map(value=><option key={value}>{value}</option>)}</select></label>
      <label>Sort by<select name="order" defaultValue={order}><option value="">Portfolio order</option><option value="recent">Newest publication</option><option value="title">Title</option></select></label>
      <div className="actions" style={{marginTop:0}}><Button type="submit">Apply filters</Button>
        {(query||category||stage||technology||order)&&<Link href={localized(locale,path)}>{t.reset}</Link>}</div>
    </form>
    <p className="notice" role="status">{filtered.length} {filtered.length===1?"project":"projects"}</p>
    {filtered.length?<div className="entry-grid">{shown.map(entry=><EntryCard key={entry.id} entry={entry} locale={locale}/>)}</div>:
      <p className="empty">No projects match these filters.</p>}
    {pages>1&&<nav className="actions" aria-label="Project pagination">
      {current>1&&<Button asChild><Link href={pageHref(current-1)}>Previous page</Link></Button>}
      <span>Page {current} of {pages}</span>
      {current<pages&&<Button asChild><Link href={pageHref(current+1)}>Next page</Link></Button>}
    </nav>}
    <ProjectComparison locale={locale} items={items.map(({slug,title,category,stage,summary,tags})=>({slug,title,category,stage,summary,tags}))}/>
  </>;
}
