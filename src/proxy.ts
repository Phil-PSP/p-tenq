import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { refreshAdminSession } from "@/lib/supabase/session";
const i18n = createMiddleware(routing);
export async function proxy(request: NextRequest) {
  return /^\/(admin|client)(\/|$)/.test(request.nextUrl.pathname) ? refreshAdminSession(request) : i18n(request);
}
export const config = {matcher:["/((?!api|_next|_vercel|.*\\..*).*)","/admin/:path*","/client/:path*"]};
