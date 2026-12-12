import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { adminSession } from "@/lib/admin/auth";
import { changePassword,sendReset } from "@/lib/admin/auth-actions";
export default async function Reset({searchParams}:{searchParams:Promise<{change?:string;message?:string}>}){
  const [session,{change,message}]=await Promise.all([adminSession(),searchParams]);
  if(change==="1"&&session.state==="mfa") redirect("/admin/mfa?recovery=1");
  const password=change==="1"&&session.state==="ready";
  return <><h1>{password?"Set a new password":"Reset your password"}</h1>
    {message&&<p className="notice" role="status">{message.slice(0,200)}</p>}
    {session.state==="setup"?<p className="notice">Configure Supabase Auth to enable password recovery.</p>:
      <form className="admin-form" action={password?changePassword:sendReset}>
        {password?<label>New password<input type="password" name="password" minLength={12} maxLength={120} autoComplete="new-password" required/></label>:
          <label>Administrator email<input type="email" name="email" autoComplete="email" required/></label>}
        <div><Button type="submit" variant="primary">{password?"Set password":"Send recovery link"}</Button></div>
      </form>}
    <Link className="button button-quiet" href="/admin/login">Return to sign-in</Link>
  </>;
}
