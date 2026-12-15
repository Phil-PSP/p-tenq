import {z} from "zod";
import {homepageSections,motionLevels,wallpapers} from "./model";

export const publicOptionsSchema=z.object({
  motion:z.enum(motionLevels).default("full"),
  hidden:z.array(z.enum(homepageSections)).max(homepageSections.length).default([]),
  order:z.array(z.enum(homepageSections)).max(homepageSections.length).default([]),
  wallpaper:z.enum(wallpapers).default("grid"),
  particles:z.boolean().default(false)
});
export const publicOptionsDefaults=publicOptionsSchema.parse({});
export type PublicOptions=z.infer<typeof publicOptionsSchema>;
