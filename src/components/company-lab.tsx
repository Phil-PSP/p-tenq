"use client";

import { useState } from "react";
import { QueueLab, DataQualityLab, InventoryLab } from "./company-lab-advanced";

const values=[3,7,11,18,24,31,42,56,67,83,95,106];
const experiments=["Search algorithms","API reliability","Access permissions","Capacity planning","Data quality","Inventory planning"] as const;
const scenarios={
  valid:["200 OK","The request is valid and the service is available."],
  invalid:["400 Bad Request","The application refuses invalid input before processing it."],
  anonymous:["401 Unauthorized","Authentication is required before the request can proceed."],
  offline:["503 Service Unavailable","The service is temporarily unavailable. Retry later with a bounded delay."],
} as const;
const roles=["Viewer","Editor","Administrator"] as const;
const actions=["Read","Edit","Publish"] as const;
const permissions={Viewer:["Read"],Editor:["Read","Edit"],Administrator:["Read","Edit","Publish"]} as const;

function compare(target:number){
  const linear:number[]=[];const binary:number[]=[];
  for(const item of values){linear.push(item);if(item===target)break;}
  let low=0,high=values.length-1;
  while(low<=high){const mid=Math.floor((low+high)/2);const item=values[mid];binary.push(item);
    if(item===target)break;if(item<target)low=mid+1;else high=mid-1;}
  return {linear,binary,found:values.includes(target)};
}

export function CompanyLab(){
  const [active,setActive]=useState<typeof experiments[number]>(experiments[0]);
  const [target,setTarget]=useState(106);
  const [comparison,setComparison]=useState<ReturnType<typeof compare>|null>(null);
  const [scenario,setScenario]=useState<keyof typeof scenarios>("valid");
  const [response,setResponse]=useState<keyof typeof scenarios|null>(null);
  const [role,setRole]=useState<typeof roles[number]>("Viewer");
  const [action,setAction]=useState<typeof actions[number]>("Publish");
  const [decision,setDecision]=useState<boolean|null>(null);
  return <div className="company-lab" lang="en">
    <div className="company-lab-nav" role="group" aria-label="Choose an experiment">
      {experiments.map(name=><button type="button" key={name} aria-pressed={active===name} onClick={()=>setActive(name)}>{name}</button>)}
    </div>
    {active==="Capacity planning"&&<QueueLab/>}
    {active==="Data quality"&&<DataQualityLab/>}
    {active==="Inventory planning"&&<InventoryLab/>}
    {active==="Search algorithms"&&<div className="company-lab-body">
      <div><h3>How many steps does a search need?</h3><p>Compare a sequential search with binary search on the same sorted list. Binary search narrows the remaining range instead of checking every value.</p>
        <label>Target value<select value={target} onChange={e=>{setTarget(Number(e.target.value));setComparison(null);}}>
          {[...values,100].map(item=><option key={item} value={item}>{item}{item===100?" (not in list)":""}</option>)}</select></label>
        <button type="button" className="button button-primary" onClick={()=>setComparison(compare(target))}>Run comparison</button>
      </div>
      <div className="company-lab-output" aria-live="polite"><h4>Sample dataset</h4><p className="company-lab-data">{values.join(" · ")}</p>
        {comparison?<><p><strong>{comparison.found?"Target found":"Target not found"}</strong></p>
          <dl><dt>Linear comparisons</dt><dd data-testid="linear-comparisons">{comparison.linear.length}</dd><dt>Binary comparisons</dt><dd data-testid="binary-comparisons">{comparison.binary.length}</dd></dl>
          <p>Linear visit order: {comparison.linear.join(" → ")}</p><p>Binary visit order: {comparison.binary.join(" → ")}</p></>:<p>Choose a target and run the comparison to see the actual visited values.</p>}
      </div>
    </div>}
    {active==="API reliability"&&<div className="company-lab-body">
      <div><h3>What should an application do when a request fails?</h3><p>Explore common HTTP outcomes and why a useful interface should explain failures rather than silently discard a request.</p>
        <label>Request scenario<select value={scenario} onChange={e=>{setScenario(e.target.value as keyof typeof scenarios);setResponse(null);}}>
          <option value="valid">Valid request</option><option value="invalid">Invalid input</option><option value="anonymous">Not authenticated</option><option value="offline">Service unavailable</option>
        </select></label><button type="button" className="button button-primary" onClick={()=>setResponse(scenario)}>Run request</button>
      </div><div className="company-lab-output" aria-live="polite"><h4>Simulated HTTP response</h4>
        {response?<><p className="company-lab-result">{scenarios[response][0]}</p><p>{scenarios[response][1]}</p></>:<p>Choose a scenario and run the request. No network call is made.</p>}</div>
    </div>}
    {active==="Access permissions"&&<div className="company-lab-body">
      <div><h3>Who should be able to change a record?</h3><p>Try a simple role-based access policy. A real application must enforce permissions on the server, not only hide a button.</p>
        <label>Example role<select value={role} onChange={e=>{setRole(e.target.value as typeof role);setDecision(null);}}>{roles.map(item=><option key={item}>{item}</option>)}</select></label>
        <label>Requested action<select value={action} onChange={e=>{setAction(e.target.value as typeof action);setDecision(null);}}>{actions.map(item=><option key={item}>{item}</option>)}</select></label>
        <button type="button" className="button button-primary" onClick={()=>setDecision((permissions[role] as readonly string[]).includes(action))}>Evaluate permission</button>
      </div><div className="company-lab-output" aria-live="polite"><h4>Example policy decision</h4><p>Allowed actions for {role}: {permissions[role].join(", ")}</p>
        {decision!==null?<p className="company-lab-result">{decision?"Access allowed":"Access denied"}</p>:<p>Evaluate the selected role and action.</p>}</div>
    </div>}
  </div>;
}
