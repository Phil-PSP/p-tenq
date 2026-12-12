"use client";

import {useState} from "react";
import {Button} from "@/components/ui/button";

export default function ApiDemo(){
  const [method,setMethod]=useState<"GET"|"POST">("GET");
  const [message,setMessage]=useState("Hello P-Tenq");
  const [result,setResult]=useState("");
  const [busy,setBusy]=useState(false);
  async function send(){
    setBusy(true);
    try{
      const response=await fetch("/api/playground/demo",method==="GET"?undefined:{method,headers:{"Content-Type":"application/json"},body:JSON.stringify({message})});
      setResult(response.status+" "+response.statusText+"\n"+JSON.stringify(await response.json(),null,2));
    }catch{setResult("The local demo endpoint could not be reached.");}
    finally{setBusy(false);}
  }
  return <div className="demo-panel">
    <div className="form-row"><label>HTTP method<select value={method} onChange={event=>setMethod(event.target.value as "GET"|"POST")}>
      <option>GET</option><option>POST</option></select></label><label>Endpoint<input value="/api/playground/demo" readOnly/></label></div>
    {method==="POST"&&<label>JSON message<input value={message} maxLength={100} onChange={event=>setMessage(event.target.value)}/></label>}
    <p>GET retrieves a fixed example record. POST validates a message and returns it for this demonstration. A 400 response indicates invalid input.</p>
    <Button variant="primary" onClick={()=>void send()} disabled={busy}>{busy?"Sending…":"Send request"}</Button>
    {result&&<pre role="status" className="demo-output">{result}</pre>}
  </div>;
}
