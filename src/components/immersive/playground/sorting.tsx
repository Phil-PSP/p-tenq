"use client";
import {useEffect,useState} from "react";
import {Button} from "@/components/ui/button";
import {sortNames,sortTrace,type SortFrame,type SortName} from "@/lib/immersive/playground";
import {useMotionPreference} from "../motion";

const original=[39,74,16,55,28,86,44,61,20,68,50,33];
const labels={bubble:"Bubble sort",insertion:"Insertion sort",merge:"Merge sort",quick:"Quick sort"};
const explanation={
  bubble:"Compare neighbors and move the largest unsorted value to the end on each pass.",
  insertion:"Grow a sorted prefix by moving each new value left until it reaches its position.",
  merge:"Sort each half recursively. Merge the two sorted halves by taking the smaller next value.",
  quick:"Partition around a pivot, then repeat within the left and right partitions."
};
function randomArray(size:number){
  const entropy=crypto.getRandomValues(new Uint32Array(size));
  return Array.from(entropy,value=>12+value%85);
}
export default function SortDemo(){
  const {level}=useMotionPreference();
  const [method,setMethod]=useState<SortName>("bubble");
  const [values,setValues]=useState(original);
  const [frames,setFrames]=useState<SortFrame[]>([]);
  const [cursor,setCursor]=useState(0);
  const [speed,setSpeed]=useState(40);
  const [running,setRunning]=useState(false);
  const operation=level==="full"?cursor:frames.length;
  const frame=operation?frames[operation-1]:undefined;
  useEffect(()=>{
    if(!running||cursor>=frames.length||level!=="full")return;
    const timer=window.setTimeout(()=>setCursor(value=>value+1),Math.max(16,145-speed));
    return ()=>window.clearTimeout(timer);
  },[running,cursor,frames.length,speed,level]);
  function reset(next:number[]=values){setRunning(false);setFrames([]);setCursor(0);setValues(next);}
  function start(){
    const trace=sortTrace(values,method);
    setFrames(trace);setCursor(level==="full"?0:trace.length);setRunning(level==="full");
  }
  const shown=frame?.values??values;
  return <div className="demo-panel">
    <div className="form-row"><label>Algorithm<select value={method} onChange={event=>{setMethod(event.target.value as SortName);reset();}}>
      {sortNames.map(name=><option key={name} value={name}>{labels[name]}</option>)}</select></label>
      <label>Array size ({values.length})<input type="range" min={4} max={30} value={values.length} onChange={event=>reset(randomArray(Number(event.target.value)))}/></label>
      <label>Speed<input type="range" min={10} max={125} value={speed} onChange={event=>setSpeed(Number(event.target.value))}/></label></div>
    <p>{explanation[method]}</p>
    <div className="sort-bars" aria-hidden="true">{shown.map((value,index)=><div key={index} data-active={frame?.active.includes(index)}
      style={{height:value+"%"}}><span>{value}</span></div>)}</div>
    <p>Operations {operation}{frames.length>0&&operation>=frames.length?" · Sorted":""}. <span className="sr-only">Array: {shown.join(", ")}</span></p>
    <div className="actions"><Button onClick={start} variant="primary">Run sort</Button>
      <Button onClick={()=>setRunning(value=>!value)} disabled={!frames.length||operation>=frames.length}>{running?"Pause":"Resume"}</Button>
      <Button onClick={()=>{setRunning(false);setCursor(value=>Math.min(value+1,frames.length));}} disabled={!frames.length||operation>=frames.length}>Step</Button>
      <Button onClick={()=>reset(randomArray(values.length))}>Shuffle</Button></div>
  </div>;
}
