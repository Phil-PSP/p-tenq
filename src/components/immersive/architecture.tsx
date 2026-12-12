"use client";
import {useRef,useState,type PointerEvent} from "react";
import {Button} from "@/components/ui/button";
import type {Diagram} from "@/lib/immersive/architecture";

export function ArchitectureExplorer({diagram,status}:{diagram:Diagram;status:"Proposed"|"Implemented"}){
  const [active,setActive]=useState(diagram.nodes[0].id);
  const [zoom,setZoom]=useState(100);
  const view=useRef<HTMLDivElement>(null);
  const drag=useRef<{x:number;y:number;left:number;top:number}|null>(null);
  const selected=diagram.nodes.find(node=>node.id===active)!;
  const rows=Math.ceil(diagram.nodes.length/3);
  const positions=new Map(diagram.nodes.map((node,index)=>[node.id,{x:100+(index%3)*200,y:48+Math.floor(index/3)*96}]));
  function move(event:PointerEvent<HTMLDivElement>){
    if(!drag.current)return;
    event.currentTarget.scrollLeft=drag.current.left+drag.current.x-event.clientX;
    event.currentTarget.scrollTop=drag.current.top+drag.current.y-event.clientY;
  }
  return <section className="architecture-demo" aria-labelledby="architecture-title">
    <h2 className="subhead" id="architecture-title">Architecture explorer</h2><p className="stage">{status} architecture</p>
    <div className="actions">
      <Button onClick={()=>setZoom(value=>Math.max(70,value-15))} disabled={zoom<=70}>Zoom out</Button>
      <Button onClick={()=>setZoom(value=>Math.min(175,value+15))} disabled={zoom>=175}>Zoom in</Button>
      <Button onClick={()=>{setZoom(100);view.current?.scrollTo({top:0,left:0});}}>Reset view</Button><output>{zoom}%</output>
    </div>
    <div className="diagram-scroll" tabIndex={0} role="region" aria-label="Architecture nodes. Scroll or drag blank space to pan."
      ref={view} onPointerDown={event=>{if(event.pointerType!=="mouse"||event.target instanceof HTMLElement&&event.target.closest("button"))return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current={x:event.clientX,y:event.clientY,left:event.currentTarget.scrollLeft,top:event.currentTarget.scrollTop};
      }} onPointerMove={move} onLostPointerCapture={()=>{drag.current=null;}}>
      <div className="diagram-nodes" style={{zoom:zoom/100,gridAutoRows:"96px"}}>
        <svg aria-hidden="true" className="diagram-connections" viewBox={"0 0 600 "+rows*96} preserveAspectRatio="none">
          {diagram.edges.map((edge,index)=>{
            const from=positions.get(edge.from)!,to=positions.get(edge.to)!;
            return <line key={index} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
              data-active={edge.from===active||edge.to===active}/>;
          })}
        </svg>
        {diagram.nodes.map(node=><button type="button" key={node.id} aria-pressed={active===node.id} onClick={()=>setActive(node.id)}>
          <span>{node.layer}</span><strong>{node.label}</strong></button>)}
      </div>
    </div>
    <article className="feature"><h3>{selected.label}</h3><p>{selected.description}</p><h4>Data flow</h4>
      <ul>{diagram.edges.filter(edge=>edge.from===active||edge.to===active).map((edge,index)=><li key={index}>
        {diagram.nodes.find(node=>node.id===edge.from)?.label} → {diagram.nodes.find(node=>node.id===edge.to)?.label} · {edge.label}
      </li>)}</ul></article>
  </section>;
}
