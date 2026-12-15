import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { localDrafts } from "@/lib/config";

const portraitFile = "portrait.webp";
const contentTypes = new Map([
  ["favicon.png", "image/png"],
  ["p-tenq-bold.png", "image/png"],
  ["p-tenq-monogram.png", "image/png"],
  [portraitFile, "image/webp"]
]);

export function draftBrandAsset(file: string) {
  const contentType = contentTypes.get(file);
  if (!localDrafts || !contentType) return null;

  const draftMediaDirectory = join(process.cwd(), "private", "draft-media");
  const directory = file === portraitFile ? draftMediaDirectory :
    process.env.P_TENQ_DRAFT_BRAND_DIR ?? join(draftMediaDirectory, "brand");
  // Resolve local files at runtime so preview assets stay out of deployment traces.
  const path = join(/* turbopackIgnore: true */ directory, file);
  return { path, contentType };
}

export function draftPortraitSrc() {
  const portrait = draftBrandAsset(portraitFile);
  return portrait && existsSync(/* turbopackIgnore: true */ portrait.path) ? `/api/draft-brand/${portraitFile}` : null;
}
