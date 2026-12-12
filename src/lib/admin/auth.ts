import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { sessionClient } from "@/lib/supabase/server";

export const adminSession=cache(async ()=>{
  const client=await sessionClient();
  if(!client) return {state:"setup"} as const;
  const {data:{user}}=await client.auth.getUser();
  if(!user) return {state:"anonymous"} as const;
  const {data:member}=await client.from("admin_users").select("*").eq("user_id",user.id).eq("is_active",true).maybeSingle();
  if(!member) return {state:"forbidden"} as const;
  const {data:assurance}=await client.auth.mfa.getAuthenticatorAssuranceLevel();
  return {state:assurance?.currentLevel==="aal2"?"ready":"mfa",client,user,member} as const;
});
export async function requireAdmin(){
  const session=await adminSession();
  if(session.state==="mfa") redirect("/admin/mfa");
  if(session.state!=="ready") redirect("/admin/login");
  return session;
}
