import type { MetadataRoute } from "next";
import { entries } from "@/lib/content/repository";
import { detailSections,entryHref,locales,sections } from "@/lib/content/model";
import { localized } from "@/i18n/routing";
import { localDrafts,siteUrl } from "@/lib/config";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  if(localDrafts) return [];
  const output:MetadataRoute.Sitemap=[];
  for(const locale of locales){
    for(const path of ["/",...Object.keys(sections).filter(section=>section!=="search").map(section=>"/"+section)]) output.push({url:siteUrl+localized(locale,path)});
    for(const kind of detailSections){
      const collection=await entries(kind,locale);
      for(const item of collection) output.push({url:siteUrl+localized(locale,entryHref(item)),lastModified:item.updated_at??item.published_at??undefined});
    }
  }
  return output;
}
