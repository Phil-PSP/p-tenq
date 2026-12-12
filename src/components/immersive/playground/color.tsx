"use client";

import {useState} from "react";
import {Button} from "@/components/ui/button";
import {contrastRatio} from "@/lib/immersive/playground";

export default function Color(){
  const [first,setFirst]=useState("#155eef"),[second,setSecond]=useState("#050810"),[angle,setAngle]=useState(105);
  const [notice,setNotice]=useState("");
  const ratio=contrastRatio(first,second);
  const css=`linear-gradient(${angle}deg, ${first}, ${second})`;
  function randomColor(){return "#"+(crypto.getRandomValues(new Uint32Array(1))[0]&0xffffff).toString(16).padStart(6,"0");}
  return <div className="demo-panel">
    <div className="form-row"><label>First color<input type="color" value={first} onChange={event=>setFirst(event.target.value)}/></label>
      <label>Second color<input type="color" value={second} onChange={event=>setSecond(event.target.value)}/></label>
      <label>Angle ({angle}°)<input type="range" min={0} max={360} value={angle} onChange={event=>setAngle(Number(event.target.value))}/></label></div>
    <div className="gradient-preview" style={{background:css}} aria-label="Live gradient preview" role="img"/>
    <p>{ratio.toFixed(2)}:1 contrast. {ratio>=4.5?"Passes WCAG AA for normal text.":ratio>=3?"Passes WCAG AA for large text.":"Below WCAG AA for text."}</p>
    <pre className="demo-output">{css}</pre>
    <div className="actions"><Button onClick={()=>{setFirst(randomColor());setSecond(randomColor());}}>Generate pair</Button>
      <Button onClick={async()=>{try{await navigator.clipboard.writeText(css);setNotice("Gradient copied.");}catch{setNotice("Clipboard unavailable.");}}}>Copy CSS</Button></div>
    <p role="status">{notice}</p>
  </div>;
}
