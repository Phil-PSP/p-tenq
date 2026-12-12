"use client";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import {MotionPreferenceProvider} from "@/components/immersive/motion";
import type {MotionLevel} from "@/lib/immersive/model";
export function Providers({children,motion="full"}:{children:ReactNode;motion?:MotionLevel}){
  return <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
    <MotionPreferenceProvider initial={motion}>{children}</MotionPreferenceProvider>
  </ThemeProvider>;
}
