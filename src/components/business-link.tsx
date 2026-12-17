"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { localized, type Locale } from "@/i18n/paths";
import { businessPaths, businessCopy, type BusinessKey } from "@/i18n/business";

export function BusinessLink({locale, to, children, primary=false}: {locale:Locale; to:BusinessKey; children?:ReactNode; primary?:boolean}) {
  return <Link prefetch={false} className={primary?"business-button business-primary":"business-button business-secondary"}
    href={localized(locale,businessPaths[to])}>{children??businessCopy(locale).labels[to]}<ArrowUpRight size={17} aria-hidden="true"/></Link>;
}
