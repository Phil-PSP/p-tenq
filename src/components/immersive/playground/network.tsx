"use client";

import {useEffect,useState} from "react";
import {Button} from "@/components/ui/button";
import {traceNetwork} from "@/lib/immersive/playground";
import {useMotionPreference} from "../motion";

const devices=["Workstation","Switch","Router","Data service","Remote client"];
const initialLinks:[number,number][]=[[0,1],[1,2],[1,3],[2,4]];
export default function Network(){
  const [links,setLinks]=useState(initialLinks);
  const [from,setFrom]=useState(0),[to,setTo]=useState(4);
  const [path,setPath]=useState<number[]>([]);
  const [attempt,setAttempt]=useState(false);
  const [hop,setHop]=useState(0);
  const [paused,setPaused]=useState(false);
  const {level}=useMotionPreference();
  useEffect(()=>{
    if(paused||hop>=path.length-1||level!=="full")return;
    const timer=window.setTimeout(()=>setHop(value=>value+1),440);
    return ()=>window.clearTimeout(timer);
  },[hop,path.length,level,paused]);
  const options=devices.map((name,index)=><option key={name} value={index}>{name}</option>);
  function toggle(){
    if(from===to)return;
    setAttempt(false);setPath([]);
    setLinks(items=>items.some(link=>link.includes(from)&&link.includes(to))?
      items.filter(link=>!(link.includes(from)&&link.includes(to))):[...items,[from,to]]);
  }
  return <div className="demo-panel">
    <div className="form-row"><label>From<select value={from} onChange={event=>setFrom(Number(event.target.value))}>{options}</select></label>
      <label>To<select value={to} onChange={event=>setTo(Number(event.target.value))}>{options}</select></label></div>
    <p>The simulated packet uses the fewest connections. A disconnected device cannot receive it.</p>
    <div className="network-devices">{devices.map((value,index)=><span key={value} data-active={path[level==="full"?hop:path.length-1]===index}>{value}</span>)}</div>
    <ul className="tags">{links.map(([a,b])=><li key={a+"-"+b}>{devices[a]} ↔ {devices[b]}</li>)}</ul>
    <p role="status">{attempt?(path.length?path.map(index=>devices[index]).join(" → "):"No connection between those devices."):"Choose devices to edit a connection or send a packet."}</p>
    <div className="actions">
      <Button type="button" onClick={toggle} disabled={from===to}>Toggle connection</Button>
      <Button variant="primary" onClick={()=>{setHop(0);setPaused(false);setAttempt(true);setPath(traceNetwork(devices.length,links,from,to));}}>Send packet</Button>
      <Button onClick={()=>setPaused(value=>!value)} disabled={level!=="full"||hop>=path.length-1}>{paused?"Resume":"Pause"}</Button>
      <Button onClick={()=>{setLinks(initialLinks);setAttempt(false);setPath([]);}}>Reset topology</Button>
    </div>
  </div>;
}
