import { describe, expect, it } from "vitest";
import { rateLimitIdentity } from "@/lib/rate-limit-identity";

describe("hosting-aware rate-limit identity", () => {
  const netlify = { SITE_ID: "site-id", SITE_NAME: "p-tenq" };
  it("separates visitors on deployed Netlify functions", () => {
    expect(rateLimitIdentity(new Headers({"x-nf-client-connection-ip":"192.0.2.1"}),netlify)).toBe("192.0.2.1");
    expect(rateLimitIdentity(new Headers({"x-nf-client-connection-ip":"192.0.2.2"}),netlify)).toBe("192.0.2.2");
    expect(rateLimitIdentity(new Headers({"x-nf-client-connection-ip":"2001:db8::1"}),{NETLIFY:"true"})).toBe("2001:db8::1");
  });
  it("does not trust generic forwarding headers when the platform signal is missing or invalid", () => {
    expect(rateLimitIdentity(new Headers({"x-forwarded-for":"192.0.2.9","x-real-ip":"192.0.2.9"}),netlify)).toBe("unknown");
    for(const value of ["invalid","192.0.2.1, 192.0.2.2","192.0.2.1:443"]){
      expect(rateLimitIdentity(new Headers({"x-nf-client-connection-ip":value}),netlify)).toBe("unknown");
    }
  });
  it("retains provider-specific Vercel handling and ignores forwarded headers locally", () => {
    const headers=new Headers({"x-vercel-forwarded-for":"192.0.2.3, 192.0.2.4","x-nf-client-connection-ip":"192.0.2.5"});
    expect(rateLimitIdentity(headers,{VERCEL:"1"})).toBe("192.0.2.3");
    expect(rateLimitIdentity(headers,netlify)).toBe("192.0.2.5");
    expect(rateLimitIdentity(headers,{})).toBe("local");
  });
});
