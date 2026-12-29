import "server-only";
import { cache } from "react";
import { approvedFounder } from "@/lib/business/founder-profile";
import { businessIntakeEnabled, businessEmail, businessPhone, contactEnabled, localDrafts, whatsappHref } from "@/lib/config";
import type { Locale } from "@/i18n/paths";
import { entries, findEntry } from "./repository";
import { groups, locales, type Entry } from "./model";

const collectionKinds:Partial<Record<string,Entry["kind"]>>={
  ...Object.fromEntries(Object.values(groups).map(kind=>["/"+kind,kind])),
  "/work":"projects",
  "/insights":"journal",
  "/company/founder":"about",
  "/recruiter":"about",
  "/resume":"about",
};

const directContact=Boolean(businessEmail||businessPhone||whatsappHref);
const inherentlyPrivate=new Set(["/search","/privacy","/terms","/project-estimator","/open-source","/journey","/newsletter"]);

export const indexableCollection=cache(async (path:string,locale:Locale)=>{
  if(localDrafts) return false;
  if(["/products","/industries","/resources","/support","/project-estimator"].includes(path)) return locale==="en";
  if(inherentlyPrivate.has(path)) return false;
  if(path==="/contact") return contactEnabled||directContact;
  if(path==="/consultation"||path==="/request-quote") return businessIntakeEnabled||directContact;
  if(path==="/faq"||path==="/labs"||(path==="/company/founder"&&approvedFounder(locale))) return true;
  const kind=collectionKinds[path];
  if(!kind) return true;
  const collection=await entries(kind,locale);
  return collection.length>0&&collection.every(item=>item.locale===locale&&item.status==="published"&&item.verified);
});

export async function indexedLocales(path:string,detail?:Pick<Entry,"kind"|"slug">){
  if(localDrafts) return [];
  const results=await Promise.all(locales.map(async locale=>{
    if(!detail) return indexableCollection(path,locale);
    const item=await findEntry(detail.kind,detail.slug,locale);
    return item?.locale===locale&&item.status==="published"&&item.verified;
  }));
  return locales.filter((_,index)=>results[index]);
}

const optionalNavigation=[
  ["work","projects"],["founder","about"],["insights","journal"],
] as const;

export const emptyBusinessLinks=cache(async (locale:Locale)=>{
  if(localDrafts) return [];
  const collections=await Promise.all(optionalNavigation.map(([,kind])=>entries(kind,locale).catch(()=>[])));
  return optionalNavigation.flatMap(([page],index)=>collections[index].length||(page==="founder"&&approvedFounder(locale))?[]:[page]);
});
