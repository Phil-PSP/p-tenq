import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
const {NEXT_PUBLIC_SUPABASE_URL:url,SUPABASE_SERVICE_ROLE_KEY:key,VERCEL_ENV:environment}=process.env;
if (!url||!key||environment==="production"||process.argv[2]!=="--development-database"){
  console.error("Configure an isolated Supabase database and explicitly select --development-database.");
  process.exit(1);
}
const entries=JSON.parse(await readFile("src/lib/content/drafts.json","utf8"));
const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const {error}=await client.from("content_entries").upsert(entries,{onConflict:"kind,slug,locale",ignoreDuplicates:true});
if(error){console.error("Draft seed failed.");process.exitCode=1;}
else console.log("Draft fixtures added. Existing entries were preserved.");
