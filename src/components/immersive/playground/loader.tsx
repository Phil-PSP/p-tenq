"use client";

import dynamic from "next/dynamic";
import type {Experiment} from "@/lib/immersive/playground";
const loading=()=> <p className="notice" role="status">Loading experiment…</p>;
const demos={
  sorting:dynamic(()=>import("./sorting"),{loading,ssr:false}),
  pathfinding:dynamic(()=>import("./pathfinding"),{loading,ssr:false}),
  network:dynamic(()=>import("./network"),{loading,ssr:false}),
  database:dynamic(()=>import("./database"),{loading,ssr:false}),
  api:dynamic(()=>import("./api-demo"),{loading,ssr:false}),
  binary:dynamic(()=>import("./binary"),{loading,ssr:false}),
  color:dynamic(()=>import("./color"),{loading,ssr:false}),
  typing:dynamic(()=>import("./typing"),{loading,ssr:false}),
  snake:dynamic(()=>import("./snake"),{loading,ssr:false})
};
export function ExperimentLoader({slug}:{slug:Experiment}){
  const Demo=demos[slug];
  return <Demo/>;
}
