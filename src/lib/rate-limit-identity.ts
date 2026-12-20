import { isIP } from "node:net";

type HostingEnvironment = {
  NETLIFY?: string; SITE_ID?: string; SITE_NAME?: string; VERCEL?: string;
};

/**
 * Only trust the client IP signal from the active hosting provider.
 * Netlify Functions expose SITE_ID and SITE_NAME at runtime even where
 * the build-time NETLIFY flag is absent. An absent or invalid header
 * shares a conservative bucket, rather than trusting client input.
 */
export function rateLimitIdentity(headers: Headers, env: HostingEnvironment = {
  NETLIFY: process.env.NETLIFY,
  SITE_ID: process.env.SITE_ID,
  SITE_NAME: process.env.SITE_NAME,
  VERCEL: process.env.VERCEL,
}): string {
  const netlify = env.NETLIFY === "true" || Boolean(env.SITE_ID && env.SITE_NAME);
  const vercel = Boolean(env.VERCEL);
  if (!netlify && !vercel) return "local";
  const candidate = (netlify
    ? headers.get("x-nf-client-connection-ip")
    : headers.get("x-vercel-forwarded-for")?.split(",")[0])?.trim();
  return candidate && isIP(candidate) ? candidate : "unknown";
}
