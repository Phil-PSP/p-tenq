"use client";

import {useState} from "react";
import {bases,convertNumber,type Base} from "@/lib/immersive/playground";

export default function Binary(){
  const [base,setBase]=useState<Base>(10);
  const [input,setInput]=useState("45");
  const result=convertNumber(input,base);
  return <div className="demo-panel">
    <div className="form-row"><label>Input base<select value={base} onChange={event=>setBase(Number(event.target.value) as Base)}>
      {bases.map(value=><option key={value} value={value}>Base {value}</option>)}</select></label>
      <label>Integer<input value={input} maxLength={49} onChange={event=>setInput(event.target.value)} spellCheck={false}/></label></div>
    {result?<><dl className="demo-values">{result.values.map(row=><div key={row.base}><dt>Base {row.base}</dt><dd>{row.value}</dd></div>)}</dl>
      <details open><summary>Conversion steps</summary><p>For each digit, multiply the running value by the source base and add the digit.</p>
        <ol>{result.steps.map((step,index)=><li key={index}>{step}</li>)}</ol></details></>:
      <p className="error-text" role="status">Enter a valid integer using digits allowed in base {base}.</p>}
  </div>;
}
