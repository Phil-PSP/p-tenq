import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { z } from "zod";
import { localDrafts } from "@/lib/config";

const previewFile=z.object({
  products:z.array(z.object({
    slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(90),
    title:z.string().min(2).max(160),
    summary:z.string().max(450),
    body:z.string().max(30000),
  })).max(50),
  founder:z.object({name:z.string().max(160),summary:z.string().max(450),body:z.string().max(30000)}).optional(),
});

export const enterprisePreview=cache(async ()=>{
  if(!localDrafts) return null;
  const directory=process.env.P_TENQ_EDITORIAL_DIR??join(process.cwd(),"private","editorial");
  const file=join(directory,"p-tenq-enterprise-preview.json");
  try{
    const content=await readFile(/* turbopackIgnore: true */ file,"utf8");
    return previewFile.parse(JSON.parse(content));
  }catch(error){
    if((error as NodeJS.ErrnoException).code==="ENOENT") return null;
    throw new Error("The private enterprise preview file is invalid.");
  }
});
