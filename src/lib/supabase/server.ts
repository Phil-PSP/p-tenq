import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { databaseConfig, serviceKey } from "@/lib/config";
import type { Database } from "./types";

export function publicClient() {
  return databaseConfig ? createClient<Database>(databaseConfig.url,databaseConfig.key,{
    auth:{persistSession:false,autoRefreshToken:false}
  }) : null;
}
export function serviceClient() {
  return databaseConfig && serviceKey ? createClient<Database>(databaseConfig.url,serviceKey,{
    auth:{persistSession:false,autoRefreshToken:false}
  }) : null;
}
export async function sessionClient() {
  if (!databaseConfig) return null;
  const store = await cookies();
  return createServerClient<Database>(databaseConfig.url,databaseConfig.key,{
    cookies:{
      getAll: () => store.getAll(),
      setAll(values) {
        try { for (const {name,value,options} of values) store.set(name,value,options); }
        catch { /* Server Components rely on the request proxy for cookie refresh. */ }
      }
    }
  });
}
