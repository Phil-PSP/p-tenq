"use client";
import { ThemeProvider } from "next-themes";
import {AdaptiveAppearanceProvider} from "./adaptive-appearance";
import type { ReactNode } from "react";
import {MotionPreferenceProvider} from "@/components/immersive/motion";
import type {MotionLevel} from "@/lib/immersive/model";
export function Providers({children,motion="full",adaptive=false}:{children:ReactNode;motion?:MotionLevel;adaptive?:boolean}){
  return <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
    <MotionPreferenceProvider initial={motion}>{adaptive?<AdaptiveAppearanceProvider>{children}</AdaptiveAppearanceProvider>:children}</MotionPreferenceProvider>
  </ThemeProvider>;
}
