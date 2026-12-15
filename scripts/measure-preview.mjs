import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";
const url=process.env.P_TENQ_MEASURE_URL??"http://localhost:3000";
const browser=await chromium.launch({executablePath:process.env.P_TENQ_BROWSER_PATH});
await mkdir("test-results/preview",{recursive:true});
try{
  for(const [label,options] of [["desktop",{viewport:{width:1440,height:900}}],["mobile",devices["Pixel 7"]]]){
    const samples=[];
    for(let index=0;index<3;index++){
      const context=await browser.newContext(options);
      const page=await context.newPage();
      await page.addInitScript(()=>{
        globalThis.previewMetrics={lcp:0,shifts:[]};
        new PerformanceObserver(list=>{
          for(const entry of list.getEntries()) globalThis.previewMetrics.lcp=entry.startTime;
        }).observe({type:"largest-contentful-paint",buffered:true});
        new PerformanceObserver(list=>{
          for(const entry of list.getEntries()) if(!entry.hadRecentInput) globalThis.previewMetrics.shifts.push([entry.startTime,entry.value]);
        }).observe({type:"layout-shift",buffered:true});
      });
      const response=await page.goto(url,{waitUntil:"networkidle"});
      if(!response?.ok())throw new Error("Preview did not return HTTP 200.");
      await page.locator(".business-hero-art img").evaluate(img=>img.decode());
      await page.waitForFunction(()=>globalThis.previewMetrics.lcp>0,undefined,{timeout:3000}).catch(()=>{});
      const measurements=await page.evaluate(()=>{
        const navigation=performance.getEntriesByType("navigation")[0];
        const source=document.querySelector(".business-hero-art img")?.currentSrc;
        const image=performance.getEntriesByName(source??"","resource")[0];
        const {lcp,shifts}=globalThis.previewMetrics;
        let cls=0,session=0,first=-Infinity,last=-Infinity;
        for(const [time,score] of shifts){
          if(time-last>1000||time-first>5000){session=0;first=time;}
          session+=score;last=time;cls=Math.max(cls,session);
        }
        const resources=performance.getEntriesByType("resource");
        return {ttfbMs:Math.round(navigation.responseStart),lcpMs:lcp?Math.round(lcp):null,cls,
          heroBytes:image?.encodedBodySize,transferBytes:resources.reduce((total,entry)=>total+entry.transferSize,0),
          jsBytes:resources.filter(entry=>new URL(entry.name).pathname.endsWith(".js")).reduce((total,entry)=>total+entry.encodedBodySize,0)};
      });
      samples.push(measurements);
      if(index===0){
        await page.screenshot({path:`test-results/preview/${label}.png`});
        if(process.env.P_TENQ_CAPTURE_IMMERSIVE==="1"){
          for(const route of ["os","playground","presentation"]){
            const visit=await page.goto(new URL(route,url.endsWith("/")?url:url+"/").href,{waitUntil:"networkidle"});
            if(!visit?.ok())throw new Error("Immersive screenshot route did not return HTTP 200: "+route);
            await page.screenshot({path:`test-results/preview/${label}-${route}.png`});
          }
        }
      }
      await context.close();
    }
    const median=Object.fromEntries(Object.keys(samples[0]).map(key=>{
      const values=samples.map(sample=>sample[key]).filter(Number.isFinite).sort((a,b)=>a-b);
      const midpoint=Math.floor(values.length/2);
      return [key,!values.length?null:values.length%2?values[midpoint]:(values[midpoint-1]+values[midpoint])/2];
    }));
    console.log(JSON.stringify({label,median,samples}));
  }
}finally{await browser.close();}
