import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { adminSession } from "@/lib/admin/auth";
import { signIn,signOut } from "@/lib/admin/auth-actions";
export default async function Login({searchParams}:{searchParams:Promise<{message?:string}>}){
  const [session,{message}]=await Promise.all([adminSession(),searchParams]);
  if(session.state==="ready") redirect("/admin");
  if(session.state==="mfa") redirect("/admin/mfa");
  return <><h1>Administrator sign-in</h1>
    {message&&<p className="notice" role="status">{message.slice(0,200)}</p>}
    {session.state==="setup"?<p className="notice">Configure Supabase Auth and provision an administrator to sign in.</p>:
    session.state==="forbidden"?<form action={signOut}><p className="notice">This account has no active administrator membership.</p><Button type="submit">Sign out</Button></form>:
    <form action={signIn} className="admin-form">
      <label>Email<input name="email" type="email" autoComplete="username" required/></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required/></label>
      <div className="actions"><Button variant="primary" type="submit">Sign in</Button><Link href="/admin/reset-password">Reset password</Link></div>
    </form>}
  </>;
}
