import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import {BrandLockup,brandIcons,publicBrandIcons} from "@/components/brand-lockup";
import {localDrafts} from "@/lib/config";
import "@fontsource-variable/geist";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "../globals.css";
import "../immersive.css";
import "../immersive-features.css";
export const metadata:Metadata={title:"P-Tenq Command Centre",robots:{index:false,follow:false},icons:localDrafts?brandIcons:publicBrandIcons};
export default function AdminLayout({children}:{children:ReactNode}){
  return <html lang="en" suppressHydrationWarning><body><Providers>
    <header className="site-header"><div className="site-width nav-row"><Link href="/" aria-label="P-Tenq home"><BrandLockup draftArtwork={localDrafts}/></Link><span>Command Centre</span></div></header>
    <main className="site-width admin-main">{children}</main>
  </Providers></body></html>;
}
