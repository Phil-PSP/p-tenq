import "server-only";
import { cache } from "react";
import { localDrafts } from "@/lib/config";
import { entries, recoveryDrafts } from "@/lib/content/repository";
import type { Entry, Locale } from "@/lib/content/model";
import { draftTopics, type CatalogKind } from "./catalog";
import { enterprisePreview } from "./editorial-preview";

export type CatalogEntry = Pick<Entry,"slug"|"title"|"summary"> & {
  locale:Locale; stage?:string; entry?:Entry; capabilities?:readonly string[]; draftBody?:string;
};

export type CatalogueSource = "published" | "empty" | "unavailable";

const capabilities=(entry:Entry)=>entry.tags.filter(tag=>tag.startsWith("capability:")).map(tag=>tag.slice(11));

function catalogueDiagnostic(kind:CatalogKind,locale:Locale,count:number,source:CatalogueSource){
  if(process.env.NODE_ENV!=="development") return;
  const hasSupabase=Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  let reason="";
  if(!hasSupabase) reason="Supabase not configured locally.";
  else if(count===0&&localDrafts) reason="No published+verified records in Supabase and no local drafts.";
  else if(count===0) reason="No published+verified records available.";
  if(reason){
    console.error(`[P-TENQ catalogue] kind="${kind}" locale="${locale}" count=${count} source=${source} — ${reason}`);
  }
}

export const catalogEntries=cache(async (kind:CatalogKind,locale:Locale):Promise<{entries:CatalogEntry[];source:CatalogueSource}>=>{
  const published=(await entries(kind,locale)).filter(item=>item.status==="published"&&item.verified);
  const result=published.map(entry=>({...entry,entry,capabilities:capabilities(entry)}));
  if (!localDrafts){
    catalogueDiagnostic(kind,locale,result.length,result.length>0?"published":"empty");
    return {entries:result,source:result.length>0?"published":"empty"};
  }
  const publishedSlugs=new Set(published.map(item=>item.slug));
  const proposed=(await recoveryDrafts()).filter(item=>item.kind===kind&&item.locale===locale);
  if(proposed.length){
    const combined=[...result,...proposed.filter(item=>!publishedSlugs.has(item.slug))
      .map(item=>({slug:item.slug,title:item.title,summary:item.summary,locale:item.locale,draftBody:item.body,capabilities:capabilities(item)}))];
    catalogueDiagnostic(kind,locale,combined.length,"published");
    return {entries:combined,source:"published"};
  }
  if(kind==="products"){
    const preview=await enterprisePreview();
    const combined=[...result,...(preview?.products??[]).filter(item=>!publishedSlugs.has(item.slug)).map(({body,...item})=>({
      ...item,locale:"en" as const,draftBody:body,
    }))];
    catalogueDiagnostic(kind,locale,combined.length,"published");
    return {entries:combined,source:"published"};
  }
  const draftTopicsResult=draftTopics(kind,locale).filter(item=>!publishedSlugs.has(item.slug)).map(item=>({...item,locale}));
  const combined=[...result,...draftTopicsResult];
  catalogueDiagnostic(kind,locale,combined.length,combined.length>0?"published":"empty");
  return {entries:combined,source:combined.length>0?"published":"empty"};
});
