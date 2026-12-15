import "server-only";
import { cache } from "react";
import { clientPortalEnabled } from "@/lib/config";
import { sessionClient } from "@/lib/supabase/server";

export const projectStages=["Discovery","Planning","Design","Development","Testing","Client Review","Deployment","Maintenance","Completed"] as const;
export const itemKinds=["milestone","deliverable","announcement","support","feedback","invoice","notification"] as const;
export const itemStates={
  milestone:["Planned","In Progress","Complete"],deliverable:["Planned","In Review","Accepted"],announcement:[""],
  support:["Open","In Progress","Resolved","Closed"],feedback:[""],invoice:["Pending","Paid","Void"],notification:[""],
} as const;
export const clientBucket="client-documents";

export const portalSession=cache(async ()=>{
  if(!clientPortalEnabled) return null;
  const client=await sessionClient();
  if(!client) return null;
  const {data:flag}=await client.from("feature_flags").select("enabled").eq("feature_key","client_portal").maybeSingle();
  if(!flag?.enabled) return null;
  const {data:{user}}=await client.auth.getUser();
  return {client,user};
});
