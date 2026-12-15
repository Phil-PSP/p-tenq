import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();
const config: NextConfig = {
  poweredByHeader: false,
  output:process.env.PTENQ_STANDALONE==="true"?"standalone":undefined,
  async redirects(){
    const aliases=[
      ["/projects","/work"],["/projects/:slug","/work/:slug"],["/case-studies","/work"],
      ["/journal","/insights"],["/journal/:slug","/insights/:slug"],
      ["/about","/company/founder"],["/philosophy","/company/philosophy"],
      ["/terminal","/labs/terminal"],["/os","/labs/workspace"],["/playground","/labs/playground"],["/playground/:slug","/labs/playground/:slug"]
    ];
    return aliases.flatMap(([source,destination])=>[
      {source,destination,permanent:true},
      {source:"/:language(en|fr|de)"+source,destination:"/:language"+destination,permanent:true},
    ]);
  },
  outputFileTracingExcludes:{
    "/**":["./private/**/*","./.tooling/playwright/**/*"]
  },
  async rewrites(){
    return {beforeFiles:[{source:"/images/ptenq/:path*",destination:"/api/unavailable-media"}],afterFiles:[],fallback:[]};
  },
  experimental:{serverActions:{bodySizeLimit:"4mb"}},
  images:{
    minimumCacheTTL:120,
    formats:["image/avif","image/webp"],
    qualities:[65,75],
    localPatterns:[{pathname:"/editorial/**",search:""},{pathname:"/images/brand/**",search:""},
      {pathname:"/images/services/**",search:""},{pathname:"/images/solutions/**",search:""},
      {pathname:"/images/industries/**",search:""},{pathname:"/images/editorial/**",search:""},
      {pathname:"/api/media/*",search:""}]
  },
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
