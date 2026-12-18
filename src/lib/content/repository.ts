import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { localDrafts } from "@/lib/config";
import { publicClient } from "@/lib/supabase/server";
import { activeResume } from "@/lib/documents";
import { contentSchema, filterEntries, type Entry, type Locale, type Section, sections, entryHref } from "./model";
import type { ContentRow } from "@/lib/supabase/types";

const repositoryAssets = async (rows: ContentRow[]): Promise<Entry[]> => {
  const ids = Array.from(new Set(rows.flatMap(row => row.media_id ? [row.media_id] : [])));
  const client = publicClient();
  if (!client || !ids.length) return rows;
  const {data} = await client.from("media_assets").select("*").in("id",ids).eq("approved",true).eq("bucket","published-media");
  return rows.map(row => {
    const media = data?.find(item=>item.id===row.media_id);
    if (!media) return row;
    const credit=media.credit||media.license_label||media.license_url||media.source_url?{name:media.credit??undefined,license:media.license_label??undefined,
      source:media.source_url??undefined,licenseUrl:media.license_url??undefined}:undefined;
    return {...row,media_url:"/api/media/"+media.id,media_alt:media.alt_text,media_presentation:{
      width:media.width??null,height:media.height??null,focal:[media.focal_x??50,media.focal_y??50] as const,credit
    }};
  });
};

async function localRecords(name:string):Promise<unknown[]|null>{
  const directory=process.env.P_TENQ_EDITORIAL_DIR??join(process.cwd(),"private","editorial");
  if(name.includes("..")||name.includes("/")||name.includes("\\")) throw new Error("Invalid editorial record name.");
  const path=join(/* turbopackIgnore: true */ directory,name);
  try{
    const rows:unknown=JSON.parse(await readFile(/* turbopackIgnore: true */ path,"utf8"));
    if(!Array.isArray(rows)) throw new Error("Expected an array of editorial records.");
    return rows;
  }catch(error){
    if((error as NodeJS.ErrnoException).code==="ENOENT") return null;
    throw new Error("Local editorial records could not be loaded.");
  }
}

function draftEntry(raw:unknown,id:string):Entry{
  return {...contentSchema.parse(raw),id,status:"draft",published_at:null,verified:false};
}

export const recoveryDrafts=cache(async ():Promise<Entry[]>=>{
  if(!localDrafts) return [];
  return (await localRecords("p-tenq-recovery.json")??[]).map((raw,index)=>draftEntry(raw,`recovery-draft-${index}`));
});

const drafts=cache(async ():Promise<Entry[]>=>{
  if(!localDrafts) return [];
  const [legacy,recovery]=await Promise.all([localRecords("portfolio-drafts.json"),recoveryDrafts()]);
  const portfolio=legacy??(await import("./drafts.json")).default;
  return [...portfolio.map((raw,index)=>draftEntry(raw,`draft-${index}`)),...recovery];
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
  const published=publicClient()?await publishedEntries(kind,locale):[];
  if(!localDrafts) return published;
  const liveSlugs=new Set(published.map(item=>item.slug));
  const previews=(await drafts()).filter(item=>item.kind===kind&&!liveSlugs.has(item.slug)&&(item.locale===locale||item.locale==="en"));
  return combine([...published,...previews],locale);
});

export const loadRecruiterContent=cache(async (locale:Locale)=>{
  const groups=["experience","education","leadership","skills","projects","certifications"] as const;
  const [resume,about,...lists]=await Promise.all([activeResume(locale),entries("about",locale),...(groups).map(kind=>entries(kind,locale))]);
  return {resume,about,lists};
});

const publishedEntry=unstable_cache(async (kind:Entry["kind"],slug:string,locale:Locale) => {
  const client = publicClient()!;
  const {data,error} = await client.from("content_entries").select("*")
    .eq("status","published").eq("verified",true).eq("kind",kind).eq("slug",slug).in("locale",["en",locale]);
  if (error) throw new Error("Published content could not be loaded.");
  return combine(await repositoryAssets(data),locale)[0]??null;
},["published-portfolio-entry"],{revalidate:120,tags:["portfolio"]});

export const findEntry=cache(async (kind:Entry["kind"],slug:string,locale:Locale) => {
  if(localDrafts) return (await entries(kind,locale)).find(item=>item.slug===slug);
  return publicClient()?publishedEntry(kind,slug,locale):null;
});

export async function searchPublished(query:string,locale:Locale) {
  const client = publicClient();
  if (!client) return [];
  const {data,error} = await client.rpc("search_content",{query_text:query,item_locale:locale,max_rows:20});
  if (error) throw new Error("Published content could not be searched.");
  return (data??[]).map(item=>({...item,link:entryHref(item)}));
}

export async function searchPreview(query:string,locale:Locale){
  if(!localDrafts) return searchPublished(query,locale);
  const visibleSections=Object.keys(sections) as Section[];
  const matches=filterEntries(await drafts(),query,"").filter(item=>visibleSections.includes(item.kind as Section)&&
    (item.locale===locale||item.locale==="en"));
  const published=await searchPublished(query,locale);
  return combine([...matches,...published],locale).slice(0,20).map(item=>({...item,link:entryHref(item)}));
}
