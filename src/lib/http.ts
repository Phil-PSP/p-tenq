import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { redisConfig,siteUrl } from "@/lib/config";
import type { z } from "zod";

export const apiError=(message:string,status:number)=>Response.json({error:message},{status,headers:{"Cache-Control":"no-store"}});
export function sameOrigin(request:Request) {
  const origin=request.headers.get("origin");
  if(!origin) return request.headers.get("sec-fetch-site")==="same-origin";
  const origins=[siteUrl,new URL(request.url).origin];
  if(process.env.VERCEL_URL) origins.push("https://"+process.env.VERCEL_URL);
  return origins.includes(origin);
}
export function secretEqual(value:string|null,expected:string|undefined) {
  if (!value||!expected||value.length!==expected.length) return false;
  return timingSafeEqual(Buffer.from(value),Buffer.from(expected));
}
const redis=redisConfig?new Redis(redisConfig):null;
export async function takeLimit(request:Request,group:string,count:number) {
  if (!redis) return false;
  const ip=process.env.VERCEL?request.headers.get("x-vercel-forwarded-for")?.split(",")[0]:"local";
  const id=createHash("sha256").update((redisConfig?.token??"")+":"+(ip??"unknown")).digest("hex").slice(0,32);
  try {
    const limiter=new Ratelimit({redis,limiter:Ratelimit.slidingWindow(count,"1 m"),prefix:"ptenq:"+group,analytics:false});
    const result=await limiter.limit(id);
    return result.success;
  } catch {return false;}
}
export async function jsonBody<T>(request:Request,schema:z.ZodType<T>,maxBytes=4096):Promise<T|null> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")||!request.body) return null;
  const reader=request.body.getReader();
  const decoder=new TextDecoder();
  let text="",size=0;
  try {
    while(true){
      const {value,done}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>maxBytes){await reader.cancel();return null;}
      text+=decoder.decode(value,{stream:true});
    }
    const parsed=schema.safeParse(JSON.parse(text+decoder.decode()));
    return parsed.success?parsed.data:null;
  } catch {return null;}
}
