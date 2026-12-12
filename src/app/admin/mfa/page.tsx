import { redirect } from "next/navigation";
import { adminSession } from "@/lib/admin/auth";
import { signOut } from "@/lib/admin/auth-actions";
import { Mfa } from "@/components/admin/mfa";
import { Button } from "@/components/ui/button";
export default async function MfaPage({searchParams}:{searchParams:Promise<{recovery?:string}>}){
  const [session,{recovery}]=await Promise.all([adminSession(),searchParams]);
  if(session.state==="ready") redirect(recovery==="1"?"/admin/reset-password?change=1":"/admin");
  if(session.state!=="mfa") redirect("/admin/login");
  const {data}=await session.client.auth.mfa.listFactors();
  return <><h1>Verify administrator access</h1><Mfa recovery={recovery==="1"} factors={(data?.totp??[]).map(factor=>({id:factor.id,name:factor.friendly_name??"Authenticator"}))}/>
    <form action={signOut}><Button type="submit" variant="quiet">Sign out</Button></form></>;
}
