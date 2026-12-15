import {describe,expect,it} from "vitest";
import {contrastRatio,convertNumber,findPath,pathMethods,sortNames,sortTrace,traceNetwork} from "@/lib/immersive/playground";
import {terminalCommands,runTerminal} from "@/lib/immersive/terminal";
import {coreLinks,experienceLinks,flagDefaults,homepageDefaultOrder,previewFlagDefaults} from "@/lib/immersive/model";
import {publicOptionsSchema} from "@/lib/immersive/options";
import {readDiagram} from "@/lib/immersive/architecture";
import {collaborationSchema,estimationSchema} from "@/lib/immersive/collaboration";
import {journalSeries} from "@/lib/content/model";

describe("working educational algorithms",()=>{
  for(const algorithm of sortNames)it(`sorts duplicates and negatives using ${algorithm}`,()=>{
    const input=[9,2,8,2,-3,7,0];
    const steps=sortTrace(input,algorithm);
    expect(steps.at(-1)?.values).toEqual([-3,0,2,2,7,8,9]);
    expect(steps.some(step=>step.operation==="compare")).toBe(true);
    expect(input).toEqual([9,2,8,2,-3,7,0]);
  });
  it("distinguishes fewest moves from least weighted cost",()=>{
    const grid={columns:4,rows:3,start:0,goal:3,walls:new Set<number>(),weights:new Set([1,2])};
    expect(findPath({...grid,method:"bfs"}).path).toEqual([0,1,2,3]);
    for(const method of pathMethods.filter(method=>method!=="bfs")){
      const route=findPath({...grid,method});
      expect(route.cost).toBe(5);
      expect(route.path).not.toContain(1);
    }
    expect(findPath({...grid,method:"astar",walls:new Set([1,4])}).path).toEqual([]);
  });
  it("converts arbitrary-precision integers and runs network reachability",()=>{
    expect(convertNumber("FF",16)?.values.find(value=>value.base===10)?.value).toBe("255");
    expect(convertNumber("-101",2)?.values.find(value=>value.base===10)?.value).toBe("-5");
    expect(convertNumber("2",2)).toBeNull();
    expect(traceNetwork(5,[[0,1],[1,3],[3,4]],0,4)).toEqual([0,1,3,4]);
    expect(traceNetwork(5,[[0,1]],0,4)).toEqual([]);
    expect(contrastRatio("#ffffff","#000000")).toBe(21);
  });
});
describe("immersive inputs",()=>{
  it("permits known terminal routes and treats other input as text",()=>{
    expect(terminalCommands).toContain("history");
    const run=(command:string)=>runTerminal(command,{},coreLinks,[],new Date("2026-12-12"));
    expect(run("open projects").action).toEqual({type:"open",path:"/projects"});
    expect(run("open https://example.invalid").action).toBeUndefined();
    expect(run("theme dark").action).toEqual({type:"theme",value:"dark"});
    expect(run("launch-other-app").lines[0]).toContain("Unknown command");
    expect(run("whoami").lines).toEqual(["P-Tenq portfolio workspace"]);
  });
  it("keeps rich features off publicly, preserves local preview, and validates appearance settings",()=>{
    expect(flagDefaults.desktop_os).toBe(false);
    expect(flagDefaults.digital_business_card).toBe(false);
    expect(flagDefaults.presentation_mode).toBe(false);
    expect(previewFlagDefaults.desktop_os).toBe(true);
    expect(previewFlagDefaults.playground).toBe(true);
    expect(homepageDefaultOrder).toEqual(["projects","journey","journal","contact"]);
    expect(experienceLinks({...flagDefaults,desktop_os:false}).some(item=>item.href==="/os")).toBe(false);
    expect(publicOptionsSchema.safeParse({order:["anything"]}).success).toBe(false);
    expect(publicOptionsSchema.parse({motion:"minimal"}).motion).toBe("minimal");
    expect(publicOptionsSchema.parse({}).particles).toBe(false);
    expect(journalSeries(["writing","series: Engineering Notes"])).toBe("Engineering Notes");
    expect(journalSeries(["series:   "])).toBe("");
  });
  it("validates diagrams and explicit consent for a collaboration",()=>{
    const nodes=[{id:"ui",label:"UI",layer:"Frontend",description:"Published frontend"}];
    expect(readDiagram(JSON.stringify({nodes,edges:[]}))).not.toBeNull();
    expect(readDiagram(JSON.stringify({nodes,edges:[{from:"ui",to:"missing",label:"Requests"}]}))).toBeNull();
    expect(collaborationSchema.safeParse({category:"Corporate Website",objectives:"A public business website",requirements:"Accessible pages",
      audience:"",technology:"",budget:"",timeline:"",name:"Example User",email:"example@example.test",organization:"",consent:false,website:""}).success).toBe(false);
    expect(estimationSchema.safeParse([{category:"Other",complexity:"Large",scope:"Published scope",phases:["Discovery"],timing:"Owner range"}]).success).toBe(true);
  });
});
