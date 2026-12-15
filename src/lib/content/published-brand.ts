import "server-only";
import { cache } from "react";
import type { Locale } from "./model";
import { entries } from "./repository";

const brandSlots={mark:"brand-logo",monogram:"brand-monogram",icon:"brand-icon",social:"brand-social"} as const;

export type ApprovedBrand=Partial<Record<keyof typeof brandSlots,string>>;

export const approvedBrand=cache(async (locale:Locale):Promise<ApprovedBrand>=>{
  const settings=await entries("settings",locale);
  const verified=settings.filter(item=>item.verified&&item.status==="published"&&item.media_url);
  return Object.fromEntries(Object.entries(brandSlots).flatMap(([slot,slug])=>{
    const item=verified.find(entry=>entry.slug===slug);
    return item?.media_url?[[slot,item.media_url]]:[];
  }));
});
