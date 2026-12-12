"use client";
import { useState,useTransition } from "react";
import { useRouter } from "next/navigation";
import { beginEnrollment,verifyFactor } from "@/lib/admin/auth-actions";
import { Button } from "@/components/ui/button";
export function Mfa({factors,recovery}:{factors:{id:string;name:string}[];recovery:boolean}){
  const router=useRouter();
  const [enrolled,setEnrolled]=useState<{id:string;secret:string}>();
  const [error,setError]=useState("");
  const [pending,start]=useTransition();
  const options=enrolled?[{id:enrolled.id,name:"New authenticator"}]:factors;
  return <div className="admin-form">
    {!options.length&&<Button onClick={()=>start(async()=>{
      const result=await beginEnrollment();
      if(result.id&&result.secret)setEnrolled({id:result.id,secret:result.secret});
      else setError(result.error??"Enrollment unavailable.");
    })} disabled={pending}>Set up an authenticator</Button>}
    {enrolled&&<p className="notice">Add a time-based one-time password to your authenticator using this setup key <code className="break-all">{enrolled.secret}</code>.</p>}
    {!!options.length&&<form className="admin-form" onSubmit={event=>{
      event.preventDefault();
      const form=new FormData(event.currentTarget);
      start(async()=>{
        const result=await verifyFactor(String(form.get("factor")),String(form.get("code")));
        if(result.ok){router.replace(recovery?"/admin/reset-password?change=1":"/admin");router.refresh();}
        else setError(result.error??"Verification failed.");
      });
    }}>
      <label>Authenticator<select name="factor">{options.map(option=><option key={option.id} value={option.id}>{option.name}</option>)}</select></label>
      <label>Six-digit code<input name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" required/></label>
      <div><Button variant="primary" type="submit" disabled={pending}>Verify</Button></div>
    </form>}
    <p role="status" className="error-text">{error}</p>
  </div>;
}
