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

const capabilities=(entry:Entry)=>entry.tags.filter(tag=>tag.startsWith("capability:")).map(tag=>tag.slice(11));

export const catalogEntries=cache(async (kind:CatalogKind,locale:Locale):Promise<CatalogEntry[]>=>{
  const published=(await entries(kind,locale)).filter(item=>item.status==="published"&&item.verified);
  const result=published.map(entry=>({...entry,entry,capabilities:capabilities(entry)}));
  if (!localDrafts) return result;
  const publishedSlugs=new Set(published.map(item=>item.slug));
  const proposed=(await recoveryDrafts()).filter(item=>item.kind===kind&&item.locale===locale);
  if(proposed.length) return [...result,...proposed.filter(item=>!publishedSlugs.has(item.slug))
    .map(item=>({slug:item.slug,title:item.title,summary:item.summary,locale:item.locale,draftBody:item.body,capabilities:capabilities(item)}))];
  if(kind==="products"){
    const preview=await enterprisePreview();
    return [...result,...(preview?.products??[]).filter(item=>!publishedSlugs.has(item.slug)).map(({body,...item})=>({
      ...item,locale:"en" as const,draftBody:body,
    }))];
  }
  return [...result,...draftTopics(kind,locale).filter(item=>!publishedSlugs.has(item.slug)).map(item=>({...item,locale}))];
});
