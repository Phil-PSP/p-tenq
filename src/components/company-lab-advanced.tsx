"use client";

import {useState} from "react";

const range = (n:number) => Array.from({length:n},(_,i)=>i);

export function QueueLab(){
  const [arrivals,setArrivals]=useState(12);
  const [workers,setWorkers]=useState(2);
  const [capacity,setCapacity]=useState(5);
  const rows=range(8).reduce<{minute:number;queued:number;completed:number}[]>((history,i)=>{
    const available=(history.at(-1)?.queued??0)+arrivals;
    const completed=Math.min(available,workers*capacity);
    return [...history,{minute:i+1,queued:available-completed,completed}];
  },[]);
  const backlog=rows.at(-1)?.queued??0;
  const max=Math.max(1,...rows.map(row=>row.queued));
  return <div className="company-lab-body">
    <div><h3>Can the system keep up with incoming work?</h3><p>Model eight minutes of requests arriving at a constant rate. Each worker processes a fixed number of jobs per minute. Unfinished jobs carry over to the next minute.</p>
      <label>Requests per minute <output>{arrivals}</output><input type="range" aria-label="Requests per minute" min={2} max={30} value={arrivals} onChange={e=>setArrivals(Number(e.target.value))}/></label>
      <label>Workers <output>{workers}</output><input type="range" aria-label="Workers" min={1} max={6} value={workers} onChange={e=>setWorkers(Number(e.target.value))}/></label>
      <label>Jobs per worker per minute<select value={capacity} onChange={e=>setCapacity(Number(e.target.value))}>{[3,5,8,10].map(value=><option key={value}>{value}</option>)}</select></label>
      <p>Try adding a worker and see whether the unfinished jobs disappear. Real systems have variable arrivals, overhead and other bottlenecks.</p>
    </div>
    <div className="company-lab-output" aria-live="polite"><h4>Simulated queue · 8 minutes</h4>
      <dl><dt>Processing capacity/min</dt><dd>{workers*capacity}</dd><dt>Completed jobs</dt><dd>{rows.reduce((sum,row)=>sum+row.completed,0)}</dd><dt>Remaining jobs</dt><dd data-testid="queue-backlog">{backlog}</dd></dl>
      <p>{backlog?"Backlog grows under these assumptions.":"Capacity covers the incoming workload."}</p>
      <div className="lab-bar-chart" role="img" aria-label={rows.map(row=>"Minute "+row.minute+": "+row.queued+" queued").join("; ")}>
        {rows.map(row=><div key={row.minute}><span>M{row.minute}</span><div className="lab-bar-track"><div className="lab-bar-fill" style={{width:(row.queued/max*100)+"%"}}/></div><strong>{row.queued}</strong></div>)}
      </div>
    </div>
  </div>;
}

const sampleOrders=[{id:"A101",units:3},{id:"A102",units:5},{id:"A103",units:2},{id:"A102",units:5},{id:"A104",units:4},{id:"A103",units:2}];
export function DataQualityLab(){
  const [dedupe,setDedupe]=useState(false);
  const unique=sampleOrders.filter((row,index)=>sampleOrders.findIndex(item=>item.id===row.id)===index);
  const chosen=dedupe?unique:sampleOrders;
  const total=chosen.reduce((sum,row)=>sum+row.units,0);
  return <div className="company-lab-body">
    <div><h3>What happens when data is imported twice?</h3><p>Two duplicated order IDs appear in this fictional dataset. Compare an unchecked import with one that keeps a single record per order ID.</p>
      <label className="lab-checkbox"><input type="checkbox" checked={dedupe} onChange={e=>setDedupe(e.target.checked)}/> Remove duplicate order IDs</label>
      <p>Deduplication is safe here because repeated IDs have identical quantities. Real records with conflicting values require review, not automatic deletion.</p>
      <table className="lab-data-table"><caption>Sample imported orders</caption><thead><tr><th scope="col">Order</th><th scope="col">Units</th><th scope="col">Status</th></tr></thead><tbody>{sampleOrders.map((row,i)=><tr key={i}><td>{row.id}</td><td>{row.units}</td><td>{sampleOrders.findIndex(item=>item.id===row.id)!==i?"Repeated":"First record"}</td></tr>)}</tbody></table>
    </div>
    <div className="company-lab-output" aria-live="polite"><h4>Calculated import summary</h4><dl><dt>Included records</dt><dd>{chosen.length}</dd><dt>Units counted</dt><dd data-testid="data-total">{total}</dd><dt>Duplicate records excluded</dt><dd>{sampleOrders.length-chosen.length}</dd></dl>
      <p>{dedupe?"The report now counts each unique order once.":"The repeated orders inflate the report by "+(total-unique.reduce((sum,row)=>sum+row.units,0))+" units."}</p></div>
  </div>;
}

export function InventoryLab(){
  const [stock,setStock]=useState(40);
  const [daily,setDaily]=useState(8);
  const [lead,setLead]=useState(4);
  const [buffer,setBuffer]=useState(10);
  const reorder=daily*lead+buffer;
  const remaining=stock-daily*lead;
  return <div className="company-lab-body">
    <div><h3>When should a business replenish inventory?</h3><p>Use an illustrative planning model to estimate a reorder point from daily demand, delivery lead time and safety stock. This assumes constant demand and no outstanding orders.</p>
      <label>Units in stock <output>{stock}</output><input type="range" aria-label="Units in stock" min={0} max={100} value={stock} onChange={e=>setStock(Number(e.target.value))}/></label>
      <label>Daily demand <output>{daily}</output><input type="range" aria-label="Daily demand" min={1} max={20} value={daily} onChange={e=>setDaily(Number(e.target.value))}/></label>
      <label>Delivery lead time (days)<select value={lead} onChange={e=>setLead(Number(e.target.value))}>{[1,2,3,4,5,6,7].map(n=><option key={n}>{n}</option>)}</select></label>
      <label>Safety stock (units)<select value={buffer} onChange={e=>setBuffer(Number(e.target.value))}>{[0,5,10,15,20].map(n=><option key={n}>{n}</option>)}</select></label>
    </div>
    <div className="company-lab-output" aria-live="polite"><h4>Illustrative replenishment calculation</h4><dl><dt>Reorder point</dt><dd data-testid="reorder-point">{reorder}</dd><dt>Projected stock at delivery</dt><dd>{Math.max(0,remaining)}</dd><dt>Projected unmet demand</dt><dd>{Math.max(0,-remaining)}</dd></dl>
      <p className="company-lab-result">{stock<=reorder?"Review replenishment":"Above reorder point"}</p><p>Reorder point = daily demand × lead time + safety stock. Actual replenishment decisions depend on forecasts, suppliers, outstanding orders and operating constraints.</p></div>
  </div>;
}
