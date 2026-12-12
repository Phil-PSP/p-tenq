import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { localDrafts } from "@/lib/config";
import { publicClient } from "@/lib/supabase/server";
import { contentSchema, filterEntries, type Entry, type Locale, type Section, sections, entryHref } from "./model";
import type { ContentRow } from "@/lib/supabase/types";

const repositoryAssets = async (rows: ContentRow[]): Promise<Entry[]> => {
  const ids = Array.from(new Set(rows.flatMap(row => row.media_id ? [row.media_id] : [])));
  const client = publicClient();
  if (!client || !ids.length) return rows;
  const {data} = await client.from("media_assets").select("*").in("id",ids).eq("approved",true).eq("bucket","published-media");
  return rows.map(row => {
    const media = data?.find(item=>item.id===row.media_id);
    return media ? {...row,media_url:"/api/media/"+media.id,media_alt:media.alt_text} : row;
  });
};

const drafts = cache(async ():Promise<Entry[]> => {
  if (!localDrafts) return [];
  const source = await import("./drafts.json");
  return source.default.map((raw,index) => ({
    ...contentSchema.parse(raw),id:`draft-${index}`,status:"draft",published_at:null
  }));
});

const combine = (rows:Entry[], locale:Locale) => {
  const result = new Map<string, Entry>();
  for (const row of rows) {
    const key = row.kind+"/"+row.slug;
    if (!result.has(key) || row.locale === locale) result.set(key,row);
  }
  return [...result.values()].sort((first,second)=>first.sort_order-second.sort_order);
};

const publishedEntries = unstable_cache(async (kind:Entry["kind"],locale:Locale):Promise<Entry[]> => {
  const client = publicClient()!;
  const {data,error} = await client.from("content_entries").select("*")
    .eq("status","published").eq("verified",true).eq("kind",kind).in("locale",["en",locale]).order("sort_order").limit(250);
  if (error) throw new Error("Published content could not be loaded.");
  return combine(await repositoryAssets(data),locale);
},["published-portfolio-collection"],{revalidate:120,tags:["portfolio"]});

export const entries = cache(async (kind:Entry["kind"],locale:Locale):Promise<Entry[]> => {
  return publicClient()?publishedEntries(kind,locale):(await drafts()).filter(item=>item.kind===kind);
});

const publishedEntry=unstable_cache(async (kind:Entry["kind"],slug:string,locale:Locale) => {
  const client = publicClient()!;
  const {data,error} = await client.from("content_entries").select("*")
    .eq("status","published").eq("verified",true).eq("kind",kind).eq("slug",slug).in("locale",["en",locale]);
  if (error) throw new Error("Published content could not be loaded.");
  return combine(await repositoryAssets(data),locale)[0]??null;
},["published-portfolio-entry"],{revalidate:120,tags:["portfolio"]});

export const findEntry=cache(async (kind:Entry["kind"],slug:string,locale:Locale) => {
  return publicClient()?publishedEntry(kind,slug,locale):(await drafts()).find(item=>item.kind===kind && item.slug===slug);
});

export async function searchPublished(query:string,locale:Locale) {
  const client = publicClient();
  const visibleSections = Object.keys(sections) as Section[];
  if (!client) return filterEntries(await drafts(),query,"").filter(item=>visibleSections.includes(item.kind as Section))
    .slice(0,20).map(item=>({...item,link:entryHref(item)}));
  const {data,error} = await client.rpc("search_content",{query_text:query,item_locale:locale,max_rows:20});
  if (error) throw new Error("Published content could not be searched.");
  return (data??[]).map(item=>({...item,link:entryHref(item)}));
}
