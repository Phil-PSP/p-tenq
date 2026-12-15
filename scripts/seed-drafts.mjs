import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const [mode,source="private/editorial/p-tenq-recovery.json"]=process.argv.slice(2);
if(!["--dry-run","--development-database"].includes(mode)){
  console.error("Select --dry-run or --development-database. Optionally supply a path to a draft JSON file.");
  process.exit(1);
}

let rows;
try{
  rows=JSON.parse(await readFile(source,"utf8"));
}catch{
  console.error("The draft seed file could not be read.");
  process.exit(1);
}
const fields=["kind","slug","locale","title","summary","body","category","tags","stage","featured","sort_order","href"];
const keys=new Set();
if(!Array.isArray(rows)||!rows.length||rows.some(row=>{
  if(!row||typeof row.kind!=="string"||typeof row.slug!=="string"||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug)||
    !["en","fr","de"].includes(row.locale)||typeof row.title!=="string"||typeof row.body!=="string") return true;
  const key=[row.kind,row.slug,row.locale].join("/");
  if(keys.has(key)) return true;
  keys.add(key);
  return false;
})){
  console.error("Review the seed records and resolve invalid or duplicate keys.");
  process.exit(1);
}
const drafts=rows.map(row=>({
  ...Object.fromEntries(fields.map(field=>[field,row[field]])),
  status:"draft",verified:false,published_at:null,scheduled_at:null,media_id:null,file_id:null
}));

if(mode==="--dry-run"){
  console.log(`Validated ${drafts.length} unique draft keys. No database connection was opened.`);
  process.exit(0);
}

const {NEXT_PUBLIC_SUPABASE_URL:appUrl,SUPABASE_SERVICE_ROLE_KEY:appKey,PTENQ_SEED_SUPABASE_URL:developmentUrl,
  PTENQ_SEED_SUPABASE_SERVICE_ROLE_KEY:developmentKey,NETLIFY,VERCEL,CI}=process.env;
const useAppDatabase=Boolean(appUrl&&URL.canParse(appUrl)&&["localhost","127.0.0.1","[::1]"].includes(new URL(appUrl).hostname));
const url=developmentUrl??(useAppDatabase?appUrl:undefined);
const key=developmentUrl?developmentKey:useAppDatabase?appKey:undefined;
if(!url||!key||NETLIFY||VERCEL||CI||!URL.canParse(url)){
  console.error("Supply an isolated local Supabase database or explicitly configure the dedicated development seed database.");
  process.exit(1);
}
const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const {error}=await client.from("content_entries").upsert(drafts,{onConflict:"kind,slug,locale",ignoreDuplicates:true});
if(error){console.error("Draft seed failed. Check the development database schema and access.");process.exitCode=1;}
else console.log(`Processed ${drafts.length} drafts. Existing entries were preserved.`);
