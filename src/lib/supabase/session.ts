import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { databaseConfig } from "@/lib/config";

export async function refreshAdminSession(request: NextRequest) {
  let response = NextResponse.next({request});
  if (databaseConfig) {
    const client = createServerClient(databaseConfig.url,databaseConfig.key,{
      cookies:{
        getAll: () => request.cookies.getAll(),
        setAll(cookies) {
          for (const {name,value} of cookies) request.cookies.set(name,value);
          response = NextResponse.next({request});
          for (const {name,value,options} of cookies) response.cookies.set(name,value,options);
        }
      }
    });
    await client.auth.getUser();
  }
  response.headers.set("Cache-Control","private, no-store");
  response.headers.set("X-Robots-Tag","noindex, nofollow");
  return response;
}
