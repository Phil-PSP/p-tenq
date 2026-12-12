"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/server";
import { adminSession } from "./auth";
import { siteUrl } from "@/lib/config";

const message=(path:string,error:string)=>redirect(path+"?message="+encodeURIComponent(error));

export async function signIn(form:FormData){
  const parsed=z.object({email:z.email(),password:z.string().min(1).max(120)}).safeParse(Object.fromEntries(form));
  if(!parsed.success) message("/admin/login","Enter a valid email and password.");
  const client=await sessionClient();
  if(!client||!parsed.success) return;
  const {error}=await client.auth.signInWithPassword(parsed.data);
  if(error) message("/admin/login","Unable to sign in.");
  redirect("/admin");
}

export async function signOut(){
  const client=await sessionClient();
  await client?.auth.signOut({scope:"local"});
  redirect("/admin/login");
}

export async function sendReset(form:FormData){
  const address=z.email().safeParse(form.get("email"));
  const client=await sessionClient();
  if(address.success&&client) await client.auth.resetPasswordForEmail(address.data,{redirectTo:siteUrl+"/api/auth/callback"});
  message("/admin/reset-password","If the account exists, a recovery message will be sent.");
}

export async function changePassword(form:FormData){
  const session=await adminSession();
  if(session.state!=="ready") redirect("/admin/mfa");
  const password=z.string().min(12).max(120).safeParse(form.get("password"));
  if(!password.success) message("/admin/reset-password","Use a password between 12 and 120 characters.");
  if(!password.success) return;
  const {error}=await session.client.auth.updateUser({password:password.data});
  if(error) message("/admin/reset-password","Unable to update the password.");
  redirect("/admin");
}

export async function beginEnrollment(){
  const session=await adminSession();
  if(session.state!=="mfa") return {error:"Sign in with your administrator account."};
  const {data:factors,error:listError}=await session.client.auth.mfa.listFactors();
  if(listError||factors.totp.length) return {error:"Use your existing authenticator."};
  for(const factor of factors.all){
    if(factor.factor_type==="totp"&&factor.status==="unverified") await session.client.auth.mfa.unenroll({factorId:factor.id});
  }
  const {data,error}=await session.client.auth.mfa.enroll({factorType:"totp",friendlyName:"P-Tenq Command Centre",issuer:"P-Tenq"});
  if(error||data.type!=="totp") return {error:"Unable to start authenticator enrollment."};
  return {id:data.id,secret:data.totp.secret};
}

export async function verifyFactor(id:string,code:string){
  const session=await adminSession();
  if(session.state!=="mfa"||!z.uuid().safeParse(id).success||!/^\d{6}$/.test(code)) return {error:"Enter a valid authenticator code."};
  const {error}=await session.client.auth.mfa.challengeAndVerify({factorId:id,code});
  if(error) return {error:"The code could not be verified. Try a current code."};
  return {ok:true};
}
