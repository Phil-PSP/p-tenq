const required=["NEXT_PUBLIC_SITE_URL","NEXT_PUBLIC_SUPABASE_URL","NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY","UPSTASH_REDIS_REST_URL","UPSTASH_REDIS_REST_TOKEN","CRON_SECRET"];
const env=process.env;
const failed=new Set(required.filter(key=>!env[key]?.trim()));
for(const key of ["NEXT_PUBLIC_SITE_URL","NEXT_PUBLIC_SUPABASE_URL","UPSTASH_REDIS_REST_URL"]){
  try {if(new URL(env[key]).protocol!=="https:")failed.add(key);} catch {failed.add(key);}
}
if(env.P_TENQ_LOCAL_PREVIEW==="1") failed.add("P_TENQ_LOCAL_PREVIEW");
if(process.argv.includes("--commercial")){
  if(env.PTENQ_BUSINESS_INTAKE!=="true") failed.add("PTENQ_BUSINESS_INTAKE");
  if(env.PTENQ_PUBLIC_CONTACT_APPROVED!=="true") failed.add("PTENQ_PUBLIC_CONTACT_APPROVED");
  const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.PTENQ_PUBLIC_CONTACT_EMAIL?.trim()??"");
  const phonePattern=/^\+[1-9]\d{1,14}$/;
  const phone=phonePattern.test(env.PTENQ_PUBLIC_CONTACT_PHONE?.trim()??"");
  const whatsapp=phonePattern.test(env.P_TENQ_WHATSAPP_NUMBER?.trim()??"");
  if(!email&&!phone&&!whatsapp) failed.add("PTENQ_PUBLIC_CONTACT_EMAIL or PTENQ_PUBLIC_CONTACT_PHONE or P_TENQ_WHATSAPP_NUMBER");
}

if(env.AI_ENABLED==="true"){
  const provider=env.AI_PROVIDER??"openai";
  const keyName=provider==="gateway"?"AI_GATEWAY_API_KEY":"OPENAI_API_KEY";
  if(!["openai","gateway"].includes(provider))failed.add("AI_PROVIDER");
  for(const key of [keyName,"AI_MODEL","AI_RESERVED_COST_PER_REQUEST"]) if(!env[key]?.trim())failed.add(key);
  const reservation=Number(env.AI_RESERVED_COST_PER_REQUEST);
  const limit=Number(env.AI_DAILY_COST_LIMIT??1);
  if(!Number.isFinite(reservation)||reservation<=0||reservation>limit)failed.add("AI_RESERVED_COST_PER_REQUEST");
  if(!Number.isFinite(limit)||limit<=0||limit>100)failed.add("AI_DAILY_COST_LIMIT");
}
if(env.RESEND_API_KEY){
  if(!env.CONTACT_FROM_EMAIL)failed.add("CONTACT_FROM_EMAIL");
  if(!env.CONTACT_TO_EMAIL)failed.add("CONTACT_TO_EMAIL");
}
if(failed.size){
  console.error("Production readiness requires valid configuration for "+[...failed].join(", "));
  process.exitCode=1;
} else console.log("Production environment configuration passed.");
