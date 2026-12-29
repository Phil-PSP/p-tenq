import type { MetadataRoute } from "next";
import { entries } from "@/lib/content/repository";
import { detailSections,entryHref,locales,sections } from "@/lib/content/model";
import { localized } from "@/i18n/routing";
import { localDrafts,siteUrl } from "@/lib/config";
import {experienceLinks} from "@/lib/immersive/model";
import {experienceSettings} from "@/lib/immersive/settings";
import {experiments} from "@/lib/immersive/playground";
import { businessPaths } from "@/i18n/business";
import { catalogKinds } from "@/lib/business/catalog";
import { catalogEntries } from "@/lib/business/public";
import { indexableCollection } from "@/lib/content/discovery";
import { builtInServices } from "@/lib/business/services-content";
import { marketPages } from "@/lib/business/market";
import { solutions } from "@/lib/business/solutions-content";

export const revalidate=120;
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  if(localDrafts) return [];
  const output:MetadataRoute.Sitemap=[];
  const {flags}=await experienceSettings();
  const featurePaths=experienceLinks(flags).map(item=>item.href)
    .concat(flags.playground?Object.keys(experiments).map(slug=>"/labs/playground/"+slug):[]);
  const redirected=new Set(["about","projects","case-studies","journal","philosophy","search","privacy","terms"]);
  const marketing=Object.values(businessPaths).filter(path=>path!=="/project-estimator");
  for(const locale of locales){
    const paths=[...new Set(["/","/courses",...marketing,...Object.keys(sections).filter(section=>!redirected.has(section)).map(section=>"/"+section),...featurePaths])];
    const available=await Promise.all(paths.map(path=>indexableCollection(path,locale)));
    for(const [index,path] of paths.entries()){
      if(available[index]) output.push({url:siteUrl+localized(locale,path)});
    }
    for(const kind of detailSections){
      const collection=await entries(kind,locale);
      for(const item of collection.filter(item=>item.verified&&item.status==="published"&&item.locale===locale)) output.push({url:siteUrl+localized(locale,entryHref(item)),lastModified:item.updated_at??item.published_at??undefined});
    }
    for(const service of builtInServices(locale)) output.push({url:siteUrl+localized(locale,"/services/"+service.slug)});
    for(const solution of solutions) output.push({url:siteUrl+localized(locale,"/solutions/"+solution.slug)});
    for(const kind of catalogKinds){
      if(kind==="services") continue;
      const result=await catalogEntries(kind,locale);
      for(const item of result.entries) if(item.entry&&item.locale===locale) output.push({url:siteUrl+localized(locale,entryHref(item.entry)),
        lastModified:item.entry.updated_at??item.entry.published_at??undefined});
    }
  }
  for(const item of marketPages) output.push({url:siteUrl+localized("en",item.path)});
  const builtIn=new Set(marketPages.map(item=>item.path));
  return [...new Map(output.filter(item=>!builtIn.has(new URL(item.url).pathname.replace(/^\/(fr|de)(?=\/|$)/,""))||!/^\/(fr|de)(?=\/|$)/.test(new URL(item.url).pathname)).map(item=>[item.url,item])).values()];
}
