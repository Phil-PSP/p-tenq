import type { MetadataRoute } from "next";
import { localDrafts,siteUrl } from "@/lib/config";
export default function robots():MetadataRoute.Robots{
  return localDrafts?{rules:[{userAgent:"*",disallow:"/"}]}:{rules:[{userAgent:"*",allow:"/",disallow:["/admin","/client","/api"]}],sitemap:siteUrl+"/sitemap.xml"};
}
