import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { localDrafts } from "@/lib/config";
import { publicClient } from "@/lib/supabase/server";
import {flagDefaults,previewFlagDefaults,type Flags} from "./model";
import {publicOptionsDefaults,publicOptionsSchema} from "./options";

const loadPreferences=unstable_cache(async (preview:boolean)=>{
  const flags:Flags={...(preview?previewFlagDefaults:flagDefaults)};
  const client=publicClient();
  if(!client) return {flags,appearance:publicOptionsDefaults};
  const [settings,known]=await Promise.all([
    client.from("experience_settings").select("configuration").eq("key","appearance").maybeSingle(),
    client.from("feature_flags").select("feature_key,enabled")
  ]);
  for(const row of known.data??[]) {
    if(Object.hasOwn(flags,row.feature_key)) flags[row.feature_key as keyof Flags]=row.enabled;
  }
  const options=publicOptionsSchema.safeParse(settings.data?.configuration);
  return {flags,appearance:options.success?options.data:publicOptionsDefaults};
},["ptenq-experience-settings"],{revalidate:120,tags:["experience-settings"]});

export const experienceSettings=cache(async ()=>{
  const config=await loadPreferences(localDrafts);
  return {...config,flags:{...config.flags,meeting_scheduler:config.flags.meeting_scheduler&&Boolean(bookingOptions().length)}};
});

export function bookingOptions(){
  return ([["Introductory call",process.env.P_TENQ_BOOKING_URL],["Technical consultation",process.env.P_TENQ_CONSULTATION_URL]] as const)
    .flatMap(([title,raw])=>{
      try{
        const url=new URL(raw??"");
        const allowed=["cal.com","calendly.com","calendar.google.com"];
        return url.protocol==="https:"&&!url.username&&!url.password&&allowed.includes(url.hostname)?[{title,url:url.toString()}]:[];
      }catch{return [];}
    });
}
