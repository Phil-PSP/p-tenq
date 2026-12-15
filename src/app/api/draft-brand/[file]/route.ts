import { readFile } from "node:fs/promises";
import { draftBrandAsset } from "@/lib/content/draft-brand";

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const asset = draftBrandAsset(file);
  if (!asset) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });

  try {
    const image = await readFile(/* turbopackIgnore: true */ asset.path);
    return new Response(image, {
      headers: {
        "Content-Type": asset.contentType,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
}
