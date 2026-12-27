import {describe,expect,it} from "vitest";
import {appearanceDefaults,detectPlatform,readAppearance,resolveStyle} from "@/lib/adaptive-appearance";
describe("adaptive appearance",()=>{
 it.each([
  ["Windows NT 10.0","Win32",0,"fluent"],
  ["Macintosh","MacIntel",0,"glass"],
  ["Macintosh","MacIntel",5,"fluid"],
  ["iPhone","iPhone",5,"fluid"],
  ["Linux Android","Linux armv8l",5,"material"],
  ["X11 Linux","Linux x86_64",0,"engineering"],
  ["unknown","",0,"classic"]
 ] as const)("classifies %s from local browser hints",(agent,platform,touch,style)=>{expect(detectPlatform(agent,platform,touch)).toBe(style);});
 it("validates storage and preserves manual override",()=>{
  expect(readAppearance("{broken")).toEqual(appearanceDefaults);
  expect(readAppearance('{"style":"invalid","density":"invalid","transparency":"false"}')).toEqual(appearanceDefaults);
  const prefs=readAppearance('{"style":"glass","density":"compact","transparency":false}');
  expect(prefs).toEqual({style:"glass",density:"compact",transparency:false});
  expect(resolveStyle(prefs,"Windows NT","Win32",0)).toBe("glass");
 });
});
