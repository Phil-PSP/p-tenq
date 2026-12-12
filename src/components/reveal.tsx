"use client";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
export function Reveal({children,className}:{children:ReactNode;className?:string}) {
  const reduced=useReducedMotion();
  return <motion.div className={className} initial={false}
    whileInView={reduced?undefined:{y:[9,0]}} viewport={{once:true,amount:.18}} transition={{duration:.42}}>{children}</motion.div>;
}
