"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowRight, Boxes, BrainCircuit, Building2, CalendarDays, ChartNoAxesCombined, Check, ChevronDown,
  CircleAlert, Cloud, Cpu, FileText, Gauge, HardHat, Headphones, Layers3, Network, Package, Pause, Play,
  RotateCcw, ShieldCheck, ShoppingCart, Truck, Users, Workflow, X,
} from "lucide-react";
import { localized, type Locale } from "@/i18n/paths";
import source from "@/lib/business/solutions-spec-data.json";
import { recommendSolutions, solutionCategories, solutionUrl, solutions, solutionCategoryTitle, ui, type FinderAnswers } from "@/lib/business/solutions-content";

const ChartPanel = dynamic(() => import("./solutions-chart"), { ssr: false, loading: () => <div className="sol-chart-placeholder" aria-label="Loading sample chart"/> });
const iconByName: Record<string, typeof Workflow> = { Workflow, ChartNoAxesCombined, Users, ShoppingCart, Package, HardHat, Headphones, ShieldCheck, Building2, BrainCircuit, Truck, Boxes, Network, Cloud, Activity, Gauge, CalendarDays, FileText, Cpu, Layers3 };
const Icon = ({name,size=22}:{name:string;size?:number}) => { const Component=iconByName[name]??Layers3; return <Component size={size} aria-hidden="true"/>; };
const scenarios=source.hero.operations_command_centre.scenarios;
const challengeOptions=source.finder.steps.find(step=>step.field==="challenges")!.options as Array<{label:string;solutions:string[]}>;
const industryOptions=source.finder.steps.find(step=>step.field==="industry")!.options as string[];
const sizeOptions=source.finder.steps.find(step=>step.field==="organization_size")!.options as string[];
const toolOptions=source.finder.steps.find(step=>step.field==="current_tools")!.options as string[];
const objectiveOptions=source.finder.steps.find(step=>step.field==="objective")!.options as string[];

export function OperationsCommandCentre({locale}:{locale:Locale}) {
  const [scenarioId,setScenarioId]=useState(scenarios[0].id);
  const [paused,setPaused]=useState(false);
  const [eventIndex,setEventIndex]=useState(0);
  const [filter,setFilter]=useState("");
  const t=ui[locale];
  const scenario=scenarios.find(item=>item.id===scenarioId)!;
  const scenarioIndex=scenarios.findIndex(item=>item.id===scenarioId);
  useEffect(()=>{ if(paused)return; const timer=window.setInterval(()=>setEventIndex(index=>(index+1)%scenario.events.length),2600); return ()=>window.clearInterval(timer); },[paused,scenario]);
  const events=useMemo(()=>scenario.events.map((event,index)=>({event,index})).filter(({event})=>event.toLocaleLowerCase().includes(filter.toLocaleLowerCase())),[scenario,filter]);
  return <section className="sol-command" aria-labelledby="sol-command-heading" lang="en">
    <div className="sol-command-top"><div><span className="sol-live-dot"/><span>{source.hero.operations_command_centre.label}</span></div><span className="sol-command-clock"><Activity size={14}/> {scenario.label} operations</span></div>
    <div className="sol-command-title"><div><p className="sol-kicker">{source.hero.operations_command_centre.title}</p><h2 id="sol-command-heading">Operational overview</h2></div><label className="sol-scenario-select"><span className="sr-only">Choose an operations scenario</span><select value={scenarioId} onChange={event=>{setScenarioId(event.target.value);setEventIndex(0);}}>{scenarios.map(item=><option value={item.id} key={item.id}>{item.label}</option>)}</select><ChevronDown size={15}/></label></div>
    <div className="sol-kpis">{scenario.metrics.map((metric,index)=><div key={metric.label}><span>{metric.label}</span><strong>{String(metric.value+((eventIndex+index)%4))}</strong><small><Activity size={13}/> sample activity</small></div>)}</div>
    <div className="sol-command-lower"><div className="sol-mini-graph" aria-label={`Illustrative ${scenario.label.toLocaleLowerCase()} activity trend`}><div className="sol-mini-graph-head"><strong>Activity trend</strong><span>Sample, last 7 periods</span></div><div className="sol-bars" aria-hidden="true">{[34,53,42,78,58,92,69,100,76,88,61,96].map((height,index)=><i key={index} style={{height:`${Math.max(20,Math.min(100,height+((scenarioIndex*11+index*scenarioIndex*3)%19)-9))}%`}}/>)}</div><div className="sol-axis"><span>Earlier</span><span>Now</span></div></div>
      <div className="sol-event-box"><div className="sol-event-heading"><strong>Activity feed</strong><div><label className="sr-only" htmlFor="sol-event-filter">Filter sample events</label><input id="sol-event-filter" value={filter} onChange={event=>setFilter(event.target.value)} placeholder="Filter events"/><button type="button" className="sol-icon-btn" aria-label={paused?t.resume:t.pause} onClick={()=>setPaused(value=>!value)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button><button type="button" className="sol-icon-btn" aria-label={t.resetDemo} onClick={()=>{setEventIndex(0);setPaused(false);setFilter("");}}><RotateCcw size={16}/></button></div></div><ul>{events.slice(0,3).map(({event,index})=><li key={event} className={index===eventIndex?"is-active":""}><span/><span>{event}</span><time>{index===eventIndex?"Just now":`${(index+1)*4}m ago`}</time></li>)}{!events.length&&<li>No sample events match.</li>}</ul></div></div>
    <p className="sol-demo-note"><CircleAlert size={14}/>{source.hero.operations_command_centre.disclaimer}</p>
  </section>;
}

export function SolutionFinder({locale}:{locale:Locale}) {
  const t=ui[locale];
  const [step,setStep]=useState(0);
  const [answers,setAnswers]=useState<FinderAnswers>({challenges:[],current_tools:[]});
  const [results,setResults]=useState<ReturnType<typeof recommendSolutions>|null>(null);
  const steps=source.finder.steps;
  const current=steps[step];
  const choose=(field:string,value:string,multiple=false)=>setAnswers(old=>{
    const existing=(old[field as keyof FinderAnswers] as string[]|undefined)??[];
    return {...old,[field]:multiple?(existing.includes(value)?existing.filter(item=>item!==value):[...existing,value]):value};
  });
  const selected=(field:string,value:string)=>{
    const answer=answers[field as keyof FinderAnswers];
    return Array.isArray(answer)?answer.includes(value):answer===value;
  };
  const options=current.field==="industry"?industryOptions:current.field==="organization_size"?sizeOptions:current.field==="challenges"?challengeOptions.map(option=>option.label):current.field==="current_tools"?toolOptions:objectiveOptions;
  const complete=()=>setResults(recommendSolutions(answers));
  const reset=()=>{setStep(0);setAnswers({challenges:[],current_tools:[]});setResults(null);};
  return <div className="sol-finder" lang="en">
    {!results?<>
      <div className="sol-finder-progress"><span>STEP {step+1} OF {steps.length}</span><div><i style={{width:`${(step+1)/steps.length*100}%`}}/></div><span>{current.title}</span></div>
      <h3>{current.title}</h3><p>{current.multiple?t.select:"Select the option that fits best."}</p>
      <div className={current.multiple?"sol-choice-grid is-multiple":"sol-choice-grid"} role={current.multiple?"group":undefined} aria-label={current.title}>
        {options.map(option=>{const active=selected(current.field,option);return <button type="button" key={option} aria-pressed={active} className={active?"is-selected":""} onClick={()=>choose(current.field,option,Boolean(current.multiple))}>{active&&<Check size={17}/>}<span>{option}</span></button>;})}
      </div>
      <div className="sol-finder-actions">{step>0&&<button type="button" className="sol-secondary-btn" onClick={()=>setStep(index=>index-1)}>{t.back}</button>}
        {step<steps.length-1?<button type="button" className="sol-primary-btn" disabled={current.multiple?!((answers[current.field as "challenges"|"current_tools"]??[]).length):!answers[current.field as "industry"|"organization_size"|"objective"]} onClick={()=>setStep(index=>index+1)}>{t.next}<ArrowRight size={17}/></button>:<button type="button" className="sol-primary-btn" disabled={!answers.objective} onClick={complete}>{t.finish}<ArrowRight size={17}/></button>}</div>
    </>:<>
      <div className="sol-results-head"><div><span className="sol-kicker">YOUR STARTING POINT</span><h3>{source.finder.results.heading}</h3><p>{answers.industry} · {answers.organization_size}</p></div><button className="sol-secondary-btn" type="button" onClick={reset}><RotateCcw size={16}/>{t.reset}</button></div>
      <div className="sol-match-grid">{results.map(({solution,reasons},index)=><article className="sol-match-card" key={solution.slug}><span className="sol-match-number">0{index+1}</span><span className="sol-match-icon"><Icon name={solution.icon}/></span><h4>{solution.title}</h4><p>{solution.summary}</p><div className="sol-match-why"><strong>{t.match}</strong><ul>{reasons.map(reason=><li key={reason}>{reason}</li>)}</ul></div><Link href={solutionUrl(locale,solution.slug)} className="sol-text-link">{t.readMore}<ArrowRight size={16}/></Link></article>)}</div>
      <p className="sol-size-note">{t.size}</p><Link className="sol-primary-btn sol-inline-btn" href={localized(locale,"/consultation")}>{source.finder.results.primary_cta}<ArrowRight size={17}/></Link>
    </>}
  </div>;
}

export function BusinessEcosystem({locale}:{locale:Locale}) {
  const [active,setActive]=useState(0);
  const scenario=source.ecosystem.interactive_scenarios[active];
  const nodes=source.ecosystem.nodes;
  const scenarioLinks=[["digital-commerce-payments","smart-inventory-management","fleet-dispatch-management"],["procurement-supply-chain","enterprise-resource-planning","asset-equipment-tracking"],["smart-attendance-workforce","human-resource-management","business-intelligence-analytics"]][active];
  return <div className="sol-ecosystem" lang="en">
    <div className="sol-ecosystem-map"><svg className="sol-spoke-lines" viewBox="0 0 600 420" role="img" aria-label="Connected business systems"><circle cx="300" cy="210" r="132"/><circle cx="300" cy="210" r="194"/></svg>
      <div className="sol-ecosystem-core"><Network size={28}/><strong>{source.ecosystem.central_node}</strong><small>Shared, permissioned information</small></div>
      {nodes.map((node,index)=>{const angles=[-90,-30,30,90,150,210],angle=angles[index]*Math.PI/180,x=50+Math.cos(angle)*39,y=50+Math.sin(angle)*38;return <button type="button" key={node.name} className={`sol-ecosystem-node sol-node-${index}`} style={{left:`${x}%`,top:`${y}%`}} onClick={()=>setActive(index%source.ecosystem.interactive_scenarios.length)}><span><Icon name={["Building2","Users","Headphones","Package","BrainCircuit","ShieldCheck"][index]}/></span><strong>{node.name}</strong><small>{node.modules.join(" · ")}</small></button>;})}
    </div>
    <div className="sol-ecosystem-flow"><p className="sol-kicker">INTERACTIVE WORKFLOW</p><div className="sol-scenario-tabs" role="tablist" aria-label={ui[locale].choose}>{source.ecosystem.interactive_scenarios.map((item,index)=><button type="button" key={item.name} role="tab" aria-selected={active===index} onClick={()=>setActive(index)}>{item.name}</button>)}</div><ol>{scenario.sequence.map((event,index)=><li key={event} className="is-active"><i>{String(index+1).padStart(2,"0")}</i>{event}</li>)}</ol><div className="sol-scenario-solution-links"><strong>Related solution modules</strong>{scenarioLinks.map(slug=>{const solution=solutions.find(item=>item.slug===slug);return solution&&<Link href={solutionUrl(locale,slug)} key={slug}>{solution.title}<ArrowRight size={13}/></Link>;})}</div><p className="sol-demo-note"><CircleAlert size={14}/>Workflow sequence is illustrative and uses no live business data.</p></div>
  </div>;
}

type Product={name:string;quantity:number;reorder_threshold:number};
type DemoProps={locale:Locale};
export function BusinessLab({locale,initialDemo=0}:DemoProps&{initialDemo?:number}) {
  const [active,setActive]=useState(initialDemo);
  const [request,setRequest]=useState("Not created");
  const [approval,setApproval]=useState("Pending");
  const [order,setOrder]=useState("Not issued");
  const [received,setReceived]=useState(false);
  const initialProducts=source.businessLab.demos[1].initial_products as Product[];
  const [products,setProducts]=useState<Product[]>(initialProducts);
  const [productIndex,setProductIndex]=useState(0);
  const [history,setHistory]=useState<string[]>([]);
  const [vehicles,setVehicles]=useState(["Available","Available","Maintenance"]);
  const [vehicleIndex,setVehicleIndex]=useState(0);
  const [fleetStep,setFleetStep]=useState("Ready for dispatch");
  const [question,setQuestion]=useState("");
  const [answer,setAnswer]=useState("");
  const [projectIndex,setProjectIndex]=useState(0);
  const initialProjects=source.businessLab.demos[4].initial_projects as Array<{name:string;progress:number}>;
  const [projects,setProjects]=useState(initialProjects);
  const [projectLog,setProjectLog]=useState<string[]>([]);
  const [period,setPeriod]=useState("Quarter");
  const [department,setDepartment]=useState("All departments");
  const [temperature,setTemperature]=useState(22);
  const [connected,setConnected]=useState(true);
  const [bookings,setBookings]=useState<string[]>([]);
  const [bookingSlot,setBookingSlot]=useState("09:00");
  const [notice,setNotice]=useState("");
  const t=ui[locale];
  const demo=source.businessLab.demos[active];
  const reset=()=>{setNotice("");if(active===0){setRequest("Not created");setApproval("Pending");setOrder("Not issued");setReceived(false);}if(active===1){setProducts(initialProducts);setProductIndex(0);setHistory([]);}if(active===2){setVehicles(["Available","Available","Maintenance"]);setVehicleIndex(0);setFleetStep("Ready for dispatch");}if(active===3){setQuestion("");setAnswer("");}if(active===4){setProjects(initialProjects);setProjectIndex(0);setProjectLog([]);}if(active===5){setPeriod("Quarter");setDepartment("All departments");}if(active===6){setTemperature(22);setConnected(true);}if(active===7){setBookings([]);setBookingSlot("09:00");}};
  const ask=()=>{const q=question.toLocaleLowerCase();const response=q.includes("approv")?`There is ${approval==="Approved"?"one approved":"one pending"} sample purchase request.`:q.includes("stock")?`Safety equipment has ${products[2].quantity} sample units. ${products.some(p=>p.quantity<=p.reorder_threshold)?"A low-stock item needs attention.":"No sample item is below its reorder threshold."}`:q.includes("vehicle")?`${vehicles.filter(status=>status==="Available").length} sample vehicles are available.`:q.includes("project")?`${projects.filter(project=>project.progress<70).length} sample projects are below 70% progress.`:"This sample assistant can answer questions about approvals, stock, vehicles and projects.";setAnswer(response);};
  const issueStock=(receive:boolean)=>{const product=products[productIndex];const quantity=receive?5:-1;if(!receive&&product.quantity<=0){setNotice("Stock cannot go below zero.");return;}setProducts(current=>current.map((item,index)=>index===productIndex?{...item,quantity:item.quantity+quantity}:item));setHistory(current=>[`${receive?"Received 5":"Issued 1"} · ${product.name}`,...current].slice(0,5));setNotice(receive?"Stock received.":"Sample stock issued.");};
  const reserve=()=>{if(bookings.includes(bookingSlot)){setNotice("That sample time is already booked.");return;}setBookings(current=>[...current,bookingSlot]);setNotice(`${bookingSlot} sample booking created.`);};
  return <div className="sol-lab" lang="en">
    <div className="sol-lab-tabs" role="tablist" aria-label="Business demonstrations">{source.businessLab.demos.map((item,index)=><button key={item.id} role="tab" aria-selected={active===index} type="button" onClick={()=>{setActive(index);setNotice("");}}><Icon name={["Package","Boxes","Truck","BrainCircuit","HardHat","ChartNoAxesCombined","Cpu","CalendarDays"][index]} size={17}/><span>{item.title}</span></button>)}</div>
    <div className="sol-demo-panel" role="tabpanel"><div className="sol-demo-panel-head"><div><span className="sol-kicker">LOCAL INTERACTIVE DEMO · SYNTHETIC DATA</span><h3>{demo.title}</h3></div><button className="sol-secondary-btn" type="button" onClick={reset}><RotateCcw size={15}/>{t.resetDemo}</button></div>
      {active===0&&<div className="sol-procurement-demo"><div className="sol-status-rail">{[["Request",request],["Approval",approval],["Purchase order",order],["Goods received",received?"Received":"Waiting"]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div><div className="sol-action-row"><button type="button" className="sol-secondary-btn" disabled={request!=="Not created"} onClick={()=>{setRequest("Created");setNotice("Sample request created and added to the audit trail.");}}>Create request</button><button type="button" className="sol-secondary-btn" disabled={request!=="Created"||approval!=="Pending"} onClick={()=>{setApproval("Approved");setNotice("Sample request approved.");}}>Approve request</button><button type="button" className="sol-secondary-btn" disabled={approval!=="Approved"||order!=="Not issued"} onClick={()=>{setOrder("Issued");setNotice("Sample purchase order issued.");}}>Issue order</button><button type="button" className="sol-secondary-btn" disabled={order!=="Issued"||received} onClick={()=>{setReceived(true);setNotice("Sample goods marked as received.");}}>Receive goods</button><button type="button" className="sol-secondary-btn" disabled={request!=="Created"||approval!=="Pending"} onClick={()=>{setApproval("Rejected");setNotice("Sample request rejected; no purchase order can be issued.");}}>Reject request</button></div></div>}
      {active===1&&<div className="sol-inventory-demo"><div className="sol-inventory-controls"><label>Product<select value={productIndex} onChange={event=>setProductIndex(Number(event.target.value))}>{products.map((item,index)=><option key={item.name} value={index}>{item.name}</option>)}</select></label><div className="sol-stock-count"><span>Available sample units</span><strong>{products[productIndex].quantity}</strong><small>Reorder point {products[productIndex].reorder_threshold} · {products[productIndex].quantity<=products[productIndex].reorder_threshold?"Reorder attention":"In range"}</small></div><div className="sol-action-row"><button className="sol-secondary-btn" type="button" onClick={()=>issueStock(true)}>Receive 5 units</button><button className="sol-secondary-btn" type="button" onClick={()=>issueStock(false)} disabled={products[productIndex].quantity===0}>Issue 1 unit</button></div></div><div><h4>Recent transactions</h4><ul className="sol-history-list">{history.length?history.map((item,index)=><li key={item+index}>{item}</li>):<li>No sample transactions yet.</li>}</ul></div></div>}
      {active===2&&<div className="sol-fleet-demo"><div className="sol-fleet-map" aria-label="Illustrative dispatch map"><div className="sol-map-road road-a"/><div className="sol-map-road road-b"/><div className="sol-map-road road-c"/><span className="sol-map-pin pin-a"><Truck/></span><span className="sol-map-pin pin-b"><Package/></span><span className="sol-map-label">Illustrative route</span></div><div className="sol-fleet-controls"><label>Sample vehicle<select value={vehicleIndex} onChange={event=>setVehicleIndex(Number(event.target.value))}>{vehicles.map((status,index)=><option value={index} key={index}>DEMO-00{index+1} · {status}</option>)}</select></label><p>Status: <strong>{fleetStep}</strong></p><div className="sol-action-row"><button className="sol-secondary-btn" type="button" disabled={vehicles[vehicleIndex]!=="Available"} onClick={()=>{setVehicles(current=>current.map((status,index)=>index===vehicleIndex?"Assigned":status));setFleetStep("Delivery assigned");setNotice("Sample delivery assigned.");}}>Assign delivery</button><button className="sol-secondary-btn" type="button" disabled={vehicles[vehicleIndex]!=="Assigned"} onClick={()=>{setVehicles(current=>current.map((status,index)=>index===vehicleIndex?"Dispatched":status));setFleetStep("In transit");setNotice("Sample vehicle dispatched.");}}>Dispatch</button><button className="sol-secondary-btn" type="button" disabled={vehicles[vehicleIndex]!=="Dispatched"} onClick={()=>{setVehicles(current=>current.map((status,index)=>index===vehicleIndex?"Available":status));setFleetStep("Delivery completed");setNotice("Sample delivery completed; vehicle is available again.");}}>Complete</button></div><p>{vehicles.filter(status=>status==="Available").length} of 3 sample vehicles available.</p></div></div>}
      {active===3&&<div className="sol-assistant-demo"><div className="sol-assistant-mark"><BrainCircuit size={35}/><span>Rule-based sample knowledge</span></div><form onSubmit={event=>{event.preventDefault();ask();}}><label htmlFor="sol-demo-question">Ask about sample operations</label><div><input id="sol-demo-question" value={question} onChange={event=>setQuestion(event.target.value)} placeholder="Which products are low in stock?"/><button type="submit" className="sol-primary-btn">Ask<ArrowRight size={15}/></button></div></form><div className="sol-sample-questions">{(source.businessLab.demos[3].sample_questions as string[]).map(item=><button type="button" key={item} onClick={()=>{setQuestion(item);const q=item.toLocaleLowerCase();setAnswer(q.includes("purchase")?`There is ${approval==="Pending"?"one pending":"no pending"} sample purchase request.`:q.includes("products")?`${products.filter(p=>p.quantity<=p.reorder_threshold).length} sample products are below their reorder point.`:q.includes("vehicles")?`${vehicles.filter(s=>s==="Available").length} sample vehicles are available.`:`${projects.filter(p=>p.progress<70).length} sample projects need attention.`);}}>{item}</button>)}</div>{answer&&<p className="sol-assistant-answer"><strong>Sample answer</strong>{answer}</p>}</div>}
      {active===4&&<div className="sol-project-demo"><label>Sample project<select value={projectIndex} onChange={event=>setProjectIndex(Number(event.target.value))}>{projects.map((project,index)=><option key={project.name} value={index}>{project.name}</option>)}</select></label><div className="sol-project-progress"><div><span>Project progress</span><strong>{projects[projectIndex].progress}%</strong></div><div className="sol-progress-track"><i style={{width:`${projects[projectIndex].progress}%`}}/></div></div><div className="sol-action-row"><button className="sol-secondary-btn" type="button" onClick={()=>{const title=projects[projectIndex].name;setProjects(current=>current.map((item,index)=>index===projectIndex?{...item,progress:Math.min(100,item.progress+10)}:item));setProjectLog(current=>[`Milestone updated · ${title}`,...current]);setNotice("Sample milestone updated by 10%.");}}>Update milestone</button><button className="sol-secondary-btn" type="button" onClick={()=>{setProjectLog(current=>[`Equipment assigned · ${projects[projectIndex].name}`,...current]);setNotice("Sample equipment allocation recorded.");}}>Assign equipment</button><button className="sol-secondary-btn" type="button" onClick={()=>{setProjectLog(current=>[`Site report added · ${projects[projectIndex].name}`,...current]);setNotice("Simulated site report added to this sample project.");}}>Add site report</button></div><div className="sol-project-history"><strong>Sample project activity</strong>{projectLog.length?<ul>{projectLog.slice(0,4).map((item,index)=><li key={item+index}>{item}</li>)}</ul>:<p>No sample project activity yet.</p>}</div></div>}
      {active===5&&<div className="sol-analytics-demo"><div className="sol-analytics-filters"><label>Reporting period<select value={period} onChange={event=>setPeriod(event.target.value)}><option>Month</option><option>Quarter</option><option>Year</option></select></label><label>Department<select value={department} onChange={event=>setDepartment(event.target.value)}><option>All departments</option><option>Operations</option><option>Commerce</option><option>People</option></select></label></div><ChartPanel period={period} department={department}/></div>}
      {active===6&&<div className="sol-iot-demo"><div className="sol-sensor-gauge"><Gauge size={32}/><strong>{temperature}°C</strong><span>Sample storage sensor</span><em className={temperature>28?"is-alert":""}>{temperature>28?"Threshold alert":"Within sample range"}</em></div><div className="sol-sensor-controls"><label>Simulated temperature <input type="range" min="15" max="40" value={temperature} onChange={event=>setTemperature(Number(event.target.value))}/><span>{temperature} °C</span></label><label>Sample connectivity<select value={connected?"Connected":"Disconnected"} onChange={event=>setConnected(event.target.value==="Connected")}><option>Connected</option><option>Disconnected</option></select></label><p><i className={connected?"is-connected":""}/>{connected?"Sample sensor connected":"Sample sensor disconnected"}</p></div></div>}
      {active===7&&<div className="sol-booking-demo"><label>Sample time slot<select value={bookingSlot} onChange={event=>setBookingSlot(event.target.value)}>{["09:00","10:00","11:00","13:00","14:00"].map(slot=><option value={slot} key={slot} disabled={bookings.includes(slot)}>{slot}{bookings.includes(slot)?" · Booked":" · Available"}</option>)}</select></label><div className="sol-slot-grid">{["09:00","10:00","11:00","13:00","14:00"].map(slot=><button type="button" key={slot} aria-pressed={bookingSlot===slot} disabled={bookings.includes(slot)} onClick={()=>setBookingSlot(slot)}>{slot}<small>{bookings.includes(slot)?"Booked":"Available"}</small></button>)}</div><div className="sol-action-row"><button className="sol-primary-btn" type="button" disabled={bookings.includes(bookingSlot)} onClick={reserve}>Create sample booking<CalendarDays size={16}/></button>{bookings.length>0&&<button className="sol-secondary-btn" type="button" onClick={()=>{setBookings(current=>current.slice(0,-1));setNotice("Most recent sample booking cancelled.");}}>Cancel last booking<X size={15}/></button>}</div></div>}
      {notice&&<p className="sol-demo-feedback" role="status">{notice}</p>}
      <p className="sol-demo-note"><CircleAlert size={14}/>{t.synthetic}</p>
    </div>
  </div>;
}

export function DigitalMaturityAssessment({locale}:{locale:Locale}) {
  const [answers,setAnswers]=useState<number[]>(Array(6).fill(-1));
  const [complete,setComplete]=useState(false);
  const questions=source.assessment.questions;
  const options=source.assessment.answer_options;
  const score=answers.reduce((sum,value)=>sum+Math.max(0,value),0);
  const level=source.assessment.levels.find(item=>score>=item.minimum&&score<=item.maximum)!;
  const priority=answers.map((value,index)=>({value,index,dimension:questions[index].dimension})).filter(item=>item.value>=0).sort((a,b)=>a.value-b.value).slice(0,2);
  const suggested=priority.flatMap(item=>({"Process digitization":["business-process-automation","document-intelligence"],"Information management":["enterprise-resource-planning","document-intelligence"],"Systems integration":["connected-it-infrastructure","cloud-digital-modernization"],"Workforce productivity":["human-resource-management","digital-workplace-collaboration"],"Customer experience":["customer-relationship-management","omnichannel-customer-support"],"Security and resilience":["cybersecurity-access-control","business-continuity-recovery"]}[item.dimension]??[])).filter((slug,index,array)=>array.indexOf(slug)===index).slice(0,3);
  return <div className="sol-assessment" lang="en">{!complete?<>
    <ol className="sol-assessment-questions">{questions.map((item,index)=><li key={item.dimension}><div><span>0{index+1}</span><div><small>{item.dimension}</small><strong>{item.question}</strong></div></div><div className="sol-assessment-options" role="radiogroup" aria-label={item.dimension}>{options.map(option=><button key={option.value} type="button" role="radio" aria-checked={answers[index]===option.value} className={answers[index]===option.value?"is-selected":""} onClick={()=>setAnswers(current=>current.map((value,i)=>i===index?option.value:value))}>{option.label}</button>)}</div></li>)}</ol>
    <button className="sol-primary-btn" type="button" disabled={answers.some(value=>value<0)} onClick={()=>setComplete(true)}>{source.assessment.cta}<ArrowRight size={17}/></button>
  </>:<div className="sol-assessment-result"><div className="sol-score-orb"><strong>{score}</strong><span>of 18</span></div><div className="sol-score-summary"><span className="sol-kicker">YOUR SELF-ASSESSMENT</span><h3>{level.label}</h3><p>{source.assessment.disclaimer}</p><div className="sol-score-breakdown">{questions.map((item,index)=><div key={item.dimension}><span>{item.dimension}</span><i><b style={{width:`${answers[index]/3*100}%`}}/></i><strong>{answers[index]}/3</strong></div>)}</div><h4>Dimensions to explore</h4><ul>{priority.map(item=><li key={item.dimension}>{item.dimension} · {options[item.value].label}</li>)}</ul><h4>Related solutions</h4><div className="sol-suggested-links">{suggested.map(slug=>{const solution=solutions.find(item=>item.slug===slug);return solution&&<Link href={solutionUrl(locale,slug)} key={slug}>{solution.title}<ArrowRight size={15}/></Link>;})}</div><button className="sol-secondary-btn" type="button" onClick={()=>{setComplete(false);setAnswers(Array(6).fill(-1));}}><RotateCcw size={15}/>{ui[locale].reset}</button></div></div>}</div>;
}

export function SolutionCategoryNav({locale}:{locale:Locale}) {
  return <nav className="sol-category-nav" aria-label="Solution categories">{solutionCategories.map(category=><a key={category.id} href={`#category-${category.id}`}><Icon name={category.icon} size={17}/>{solutionCategoryTitle(category,locale)}</a>)}</nav>;
}

export function DecorativeSolutionIcon({name}:{name:string}) { return <span className="sol-card-icon"><Icon name={name} size={22}/></span>; }

