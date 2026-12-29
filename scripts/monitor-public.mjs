import { chromium, devices } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdir,writeFile } from "node:fs/promises";

const base=process.env.P_TENQ_MONITOR_URL??"https://p-tenq.netlify.app";
const routes=["/","/services","/solutions","/company","/products","/industries","/project-estimator","/courses","/resources","/support"];
const browser=await chromium.launch({executablePath:process.env.P_TENQ_BROWSER_PATH});
const results=[];
try{
  for(const [device,settings] of [["desktop",devices["Desktop Chrome"]],["mobile",devices["Pixel 7"]]]){
    for(const path of routes){
      const context=await browser.newContext(settings);
      const page=await context.newPage();
      try{
        await page.addInitScript(()=>{
          globalThis.monitor={lcp:null,shifts:[]};
          new PerformanceObserver(list=>{for(const entry of list.getEntries())globalThis.monitor.lcp=entry.startTime;}).observe({type:"largest-contentful-paint",buffered:true});
          new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)globalThis.monitor.shifts.push([entry.startTime,entry.value]);}).observe({type:"layout-shift",buffered:true});
        });
        const response=await page.goto(new URL(path,base).href,{waitUntil:"load",timeout:30000});
        await page.waitForFunction(()=>globalThis.monitor.lcp!==null,undefined,{timeout:5000}).catch(()=>{});
        const metrics=await page.evaluate(()=>{
          let cls=0,session=0,first=-Infinity,last=-Infinity;
          for(const [time,value] of globalThis.monitor.shifts){
            if(time-last>1000||time-first>5000){session=0;first=time;}
            session+=value;last=time;cls=Math.max(cls,session);
          }
          return {lcpMs:globalThis.monitor.lcp,cls,ttfbMs:performance.getEntriesByType("navigation")[0]?.responseStart,
            overflow:document.documentElement.scrollWidth>window.innerWidth};
        });
        const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
        results.push({device,path,status:response?.status(),...metrics,violations:axe.violations.map(({id,impact,nodes})=>({id,impact,count:nodes.length}))});
      }catch(error){results.push({device,path,error:error instanceof Error?error.message:"Check failed"});}
      finally{await context.close();}
    }
  }
}finally{await browser.close();}
await mkdir("test-results/monitor",{recursive:true});
await writeFile("test-results/monitor/results.json",JSON.stringify({time:new Date().toISOString(),base,measurement:"Synthetic browser checks; not real-user field data.",results},null,2));
console.log(JSON.stringify(results.map(({device,path,status,lcpMs,cls,overflow,violations,error})=>({device,path,status,lcpMs,cls,overflow,violations:violations?.map(item=>item.id),error})),null,2));
if(results.some(item=>item.error||item.status!==200||item.overflow||item.violations?.length))process.exitCode=1;
