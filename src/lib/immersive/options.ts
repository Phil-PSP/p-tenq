import {z} from "zod";
import {homepageOrder,motionLevels} from "./model";

export const publicOptionsSchema=z.object({
  motion:z.enum(motionLevels).default("full"),
  hidden:z.array(z.enum(homepageOrder)).max(homepageOrder.length).default([]),
  order:z.array(z.enum(homepageOrder)).max(homepageOrder.length).default([]),
  wallpaper:z.enum(["grid","midnight","cobalt"]).default("grid"),
  particles:z.boolean().default(true),
  availability:z.string().trim().max(120).default("")
});
export const publicOptionsDefaults=publicOptionsSchema.parse({});
export type PublicOptions=z.infer<typeof publicOptionsSchema>;
