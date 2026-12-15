import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Providers } from "@/components/providers";
import { BrandLockup } from "@/components/brand-lockup";
import "@fontsource-variable/geist";
import "@fontsource-variable/space-grotesk";
import "../globals.css";
import "../business.css";

export const metadata:Metadata={title:"P-Tenq Client Portal",robots:{index:false,follow:false},referrer:"no-referrer"};

export default function ClientLayout({children}:{children:ReactNode}){
  return <html lang="en" suppressHydrationWarning><body><Providers>
    <a href="#client-content" className="skip">Skip to content</a>
    <header className="site-header"><div className="site-width nav-row"><Link href="/" aria-label="P-Tenq"><BrandLockup/></Link><span>Client portal</span></div></header>
    <main id="client-content" className="site-width page" tabIndex={-1}>{children}</main>
  </Providers></body></html>;
}
