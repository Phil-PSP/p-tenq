import "server-only";
import { z } from "zod";

export const localDrafts = process.env.NODE_ENV === "development" ||
  (process.env.P_TENQ_LOCAL_PREVIEW === "1" && !process.env.VERCEL && !process.env.NETLIFY);
export const siteUrl = validUrl(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000";

function validUrl(value: string | undefined) {
  const parsed = z.url({protocol:/^https?$/}).safeParse(value);
  if (parsed.success) return new URL(parsed.data).origin;
}

const databaseUrl = validUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const databaseConfig = databaseUrl && publishableKey ? {url: databaseUrl, key: publishableKey} : null;
export const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const redisConfig = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? {url:process.env.UPSTASH_REDIS_REST_URL,token:process.env.UPSTASH_REDIS_REST_TOKEN} : null;
export const contactEnabled = Boolean(databaseConfig && serviceKey && redisConfig);
export const businessIntakeEnabled = contactEnabled && process.env.PTENQ_BUSINESS_INTAKE==="true";
export const clientPortalEnabled = Boolean(databaseConfig && serviceKey && redisConfig && process.env.PTENQ_CLIENT_PORTAL==="true");
export const analyticsEnabled = contactEnabled && process.env.ANALYTICS_ENABLED === "true";
const whatsappNumber = process.env.P_TENQ_WHATSAPP_NUMBER?.trim();
export const whatsappHref = process.env.PTENQ_PUBLIC_CONTACT_APPROVED==="true"&&whatsappNumber&&/^\+[1-9]\d{1,14}$/.test(whatsappNumber)
  ? `https://wa.me/${whatsappNumber.slice(1)}` : null;
export const businessEmail = process.env.PTENQ_PUBLIC_CONTACT_APPROVED==="true"?
  z.email().safeParse(process.env.PTENQ_PUBLIC_CONTACT_EMAIL?.trim()).data:null;
export const businessPhone=process.env.PTENQ_PUBLIC_CONTACT_APPROVED==="true"?
  z.string().regex(/^\+[1-9]\d{1,14}$/).safeParse(process.env.PTENQ_PUBLIC_CONTACT_PHONE?.trim()).data:null;

function positiveNumber(raw: string | undefined, fallback: number, ceiling: number, integer = true) {
  if (!raw) return fallback;
  const value = Number(raw);
  return value > 0 && value <= ceiling && (!integer || Number.isInteger(value)) ? value : null;
}

export function aiConfig() {
  const provider = process.env.AI_PROVIDER ?? "openai";
  const key = provider === "gateway" ? process.env.AI_GATEWAY_API_KEY : process.env.OPENAI_API_KEY;
  const model = process.env.AI_MODEL;
  const dailyRequests = positiveNumber(process.env.AI_DAILY_REQUEST_LIMIT,50,10000);
  const outputTokens = positiveNumber(process.env.AI_MAX_OUTPUT_TOKENS,400,2000);
  const dailyCost = positiveNumber(process.env.AI_DAILY_COST_LIMIT,1,100,false);
  const reservedCost = positiveNumber(process.env.AI_RESERVED_COST_PER_REQUEST,0,100,false);
  if (process.env.AI_ENABLED !== "true" || !contactEnabled || !["openai","gateway"].includes(provider) ||
      !key || !model || !dailyRequests || !outputTokens || !dailyCost || !reservedCost || reservedCost > dailyCost) return null;
  return { provider, key, model, dailyRequests, outputTokens, dailyCost, reservedCost };
}
