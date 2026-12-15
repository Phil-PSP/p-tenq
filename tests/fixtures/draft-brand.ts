import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import sharp from "sharp";

export const draftBrandDirectory = resolve(".tooling", "playwright", "draft-brand");
export const draftEditorialDirectory = resolve(".tooling", "playwright", "draft-editorial");

export default async function createDraftBrandFixture() {
  const image = await sharp({create:{width:64,height:64,channels:3,background:"#4169e1"}}).png().toBuffer();
  await mkdir(draftBrandDirectory,{recursive:true});
  await Promise.all(["favicon.png","p-tenq-bold.png","p-tenq-monogram.png"].map(name=>
    writeFile(join(draftBrandDirectory,name),image)));
  await mkdir(draftEditorialDirectory,{recursive:true});
  await writeFile(join(draftEditorialDirectory,"p-tenq-enterprise-preview.json"),JSON.stringify({
    products:[],
    founder:{name:"Example Founder",summary:"An editorial preview for browser verification.",body:"This profile contains synthetic information."}
  }));
}
