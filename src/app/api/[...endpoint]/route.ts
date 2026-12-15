import { apiError,secretEqual } from "@/lib/http";
import { adminApi } from "@/lib/admin/api";
import { chat } from "@/lib/assistant-api";
import { analytics,contact,publicMedia,resource,resume,search } from "@/lib/public-api";
import { serviceClient,sessionClient } from "@/lib/supabase/server";
import { invalidatePublic } from "@/lib/admin/content";
import { siteUrl } from "@/lib/config";
import { immersiveApi } from "@/lib/immersive/api";
import { businessIntake } from "@/lib/business/api";

export const runtime="nodejs";
export const maxDuration=30;
type Context={params:Promise<{endpoint:string[]}>};

export async function GET(request:Request,context:Context){
  const {endpoint}=await context.params;
  const path=endpoint.join("/");
  try{
    if(path==="health")return Response.json({status:"ok"},{headers:{"Cache-Control":"no-store"}});
    if(path==="search")return await search(request);
    if(path==="resume/download")return await resume(request);
    if(endpoint[0]==="resources"&&endpoint.length===2)return await resource(request,endpoint[1]);
    if(endpoint[0]==="media"&&endpoint.length===2)return await publicMedia(endpoint[1]);
    if(endpoint[0]==="admin")return await adminApi(request,endpoint.slice(1));
    if(path==="auth/callback"){
      const code=new URL(request.url).searchParams.get("code");
      const session=await sessionClient();
      if(!session||!code)return Response.redirect(siteUrl+"/admin/reset-password?message=Recovery+link+unavailable",303);
      const {error}=await session.auth.exchangeCodeForSession(code);
      return Response.redirect(siteUrl+(error?"/admin/reset-password?message=Recovery+link+expired":"/admin/reset-password?change=1"),303);
    }
    if(path==="cron/publish"){
      if(!secretEqual(request.headers.get("authorization"),process.env.CRON_SECRET?"Bearer "+process.env.CRON_SECRET:undefined))return apiError("Unauthorized.",401);
      const client=serviceClient();
      if(!client)return apiError("Database unavailable.",503);
      const requestedDays=Number(process.env.ANALYTICS_RETENTION_DAYS??90);
      const days=Number.isInteger(requestedDays)?requestedDays:90;
      const {data,error}=await client.rpc("run_maintenance",{retention_days:days});
      if(error)return apiError("Publication maintenance failed.",503);
      const {error:pruning}=await client.rpc("prune_experience");
      if(pruning)return apiError("Community retention maintenance could not run.",503);
      const retention=Number(process.env.PTENQ_ARCHIVED_LEAD_RETENTION_DAYS??0);
      if(retention){
        const {error:leadRetention}=await client.rpc("prune_archived_enterprise_leads",{retention_days:retention});
        if(leadRetention) return apiError("Enterprise retention maintenance could not run.",503);
      }
      if(data)invalidatePublic();
      return Response.json({published:data});
    }
    const response=await immersiveApi(request,endpoint);
    if(response)return response;
  }catch{return apiError("The request could not be completed.",503);}
  return apiError("Route not found.",404);
}

export async function POST(request:Request,context:Context){
  const {endpoint}=await context.params;
  const path=endpoint.join("/");
  try{
    if(path==="contact")return await contact(request);
    if(path==="business/enquiry")return await businessIntake(request);
    if(path==="chat")return await chat(request);
    if(path==="analytics/event")return await analytics(request);
    if(endpoint[0]==="admin")return await adminApi(request,endpoint.slice(1));
    const response=await immersiveApi(request,endpoint);
    if(response)return response;
  }catch{return apiError("The request could not be completed.",503);}
  return apiError("Route not found.",404);
}
