import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();
const config: NextConfig = {
  poweredByHeader: false,
  experimental:{serverActions:{bodySizeLimit:"4mb"}},
  images:{minimumCacheTTL:120,formats:["image/avif","image/webp"],qualities:[65,75]},
  async headers(){
    const secure = process.env.NODE_ENV === "production";
    return [{source:"/:path*",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=(), payment=()"},
      {key:"Content-Security-Policy",value:[
        "default-src 'self'","base-uri 'self'","frame-ancestors 'none'","object-src 'none'","form-action 'self'",
        "img-src 'self' data: blob:","font-src 'self'","style-src 'self' 'unsafe-inline'",
        "script-src 'self' 'unsafe-inline'"+(secure?"":" 'unsafe-eval'"),
        "connect-src 'self'"+(secure?"":" ws:")
      ].join("; ")},
      ...(secure?[{key:"Strict-Transport-Security",value:"max-age=31536000"}]:[])
    ]},{source:"/api/admin/:path*",headers:[{key:"Cache-Control",value:"private, no-store"}]}];
  }
};
export default withNextIntl(config);
