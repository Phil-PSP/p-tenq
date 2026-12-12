"use client";
import {useEffect,useState} from "react";
import {Button} from "@/components/ui/button";
import {findPath,type PathMethod} from "@/lib/immersive/playground";
import {useMotionPreference} from "../motion";
const columns=12,rows=7;
const tools=["wall","weighted","start","goal"] as const;
type Tool=(typeof tools)[number];
const labels={bfs:"Breadth-first search",dijkstra:"Dijkstra",astar:"A*"};
export default function Pathfinding(){
  const [start,setStart]=useState(13),[goal,setGoal]=useState(70);
  const [walls,setWalls]=useState(new Set<number>()),[weights,setWeights]=useState(new Set<number>());
  const [tool,setTool]=useState<Tool>("wall");
  const [method,setMethod]=useState<PathMethod>("bfs");
  const [result,setResult]=useState<ReturnType<typeof findPath>>();
  const [visible,setVisible]=useState(0);
  const [playing,setPlaying]=useState(false);
  const {level}=useMotionPreference();
  useEffect(()=>{
    if(!playing||!result||visible>=result.visited.length||level!=="full")return;
    const timer=window.setTimeout(()=>setVisible(value=>value+1),28);
    return ()=>window.clearTimeout(timer);
  },[result,visible,playing,level]);
  function reset(){setResult(undefined);setPlaying(false);setVisible(0);}
  function setCell(id:number){
    if(id===start||id===goal)return;
    reset();
    if(tool==="start"||tool==="goal"){
      if(walls.has(id))return;
      (tool==="start"?setStart:setGoal)(id);return;
    }
    const change=(set:Set<number>)=>{const next=new Set(set);if(next.has(id))next.delete(id);else next.add(id);return next;};
    if(tool==="wall"){setWalls(change);setWeights(previous=>new Set([...previous].filter(value=>value!==id)));}
    else {setWeights(change);setWalls(previous=>new Set([...previous].filter(value=>value!==id)));}
  }
  function run(){
    const found=findPath({columns,rows,start,goal,walls,weights,method});
    setResult(found);setVisible(level==="full"?0:found.visited.length);setPlaying(level==="full");
  }
  const shown=level==="full"?visible:result?.visited.length??0;
  const finished=!!result&&shown>=result.visited.length;
  const visited=new Set(result?.visited.slice(0,shown));
  return <div className="demo-panel">
    <div className="form-row"><label>Path algorithm<select value={method} onChange={event=>{reset();setMethod(event.target.value as PathMethod);}}>
      {Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <label>Edit cells<select value={tool} onChange={event=>setTool(event.target.value as Tool)}>{tools.map(item=><option key={item}>{item}</option>)}</select></label></div>
    <p>Use a weighted cell to add a cost of five. Breadth-first search counts steps.</p>
    <div className="path-grid" aria-label="Editable pathfinding grid">{Array.from({length:columns*rows},(_,id)=>{
      const state=id===start?"start":id===goal?"goal":walls.has(id)?"wall":finished&&result?.path.includes(id)?"path":visited.has(id)?"explored":weights.has(id)?"weighted":"empty";
      return <button type="button" key={id} data-cell={state} aria-label={`Row ${Math.floor(id/columns)+1}, column ${id%columns+1}, ${state}`}
        onClick={()=>setCell(id)}>{state==="start"?"S":state==="goal"?"G":state==="weighted"?"5":""}</button>;
    })}</div>
    <p role="status">{finished?(result?.path.length?`Path found · ${result.path.length-1} moves · cost ${result.cost}`:"No path reaches the destination."):"Select cells and run a search."}</p>
    <div className="actions"><Button variant="primary" onClick={run}>Find path</Button>
      <Button disabled={!result||finished} onClick={()=>setPlaying(value=>!value)}>{playing?"Pause":"Resume"}</Button>
      <Button onClick={()=>{reset();setWalls(new Set());setWeights(new Set());setStart(13);setGoal(70);}}>Reset grid</Button></div>
  </div>;
}
