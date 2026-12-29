import { describe,expect,it } from "vitest";
import { estimateEffort,industries,marketPage,marketPages,products } from "@/lib/business/market";
import { solutionBySlug } from "@/lib/business/solutions-content";

describe("public market centre",()=>{
  it("contains only unique public paths and links to real solutions",()=>{
    expect(new Set(marketPages.map(item=>item.path)).size).toBe(marketPages.length);
    for(const industry of industries){
      expect(industry.solutions.every(slug=>solutionBySlug(slug))).toBe(true);
    }
    for(const item of products) expect(solutionBySlug(item.solution)).toBeTruthy();
    expect(marketPage("/products/ampcor-360")).toBeUndefined();
    expect(marketPage("/client")).toBeUndefined();
  });
  it("calculates deterministic effort ranges with explicit scope increases",()=>{
    expect(estimateEffort("simple",false,false,false)).toEqual({low:5,high:12});
    expect(estimateEffort("medium",true,true,true)).toEqual({low:25,high:55});
    expect(estimateEffort("hard",true,true,true)).toEqual({low:45,high:95});
  });
});
