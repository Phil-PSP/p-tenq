import {describe,expect,it} from "vitest";
import {availableTransitions,moneyToMinor,proposalLinesSchema,proposalReference} from "@/lib/business/proposals";
describe("quotation rules",()=>{
  it("converts entered currency into exact integer minor units",()=>{
    expect(moneyToMinor("0.29")).toBe(29);
    expect(moneyToMinor("123456.78")).toBe(12345678);
    for(const invalid of ["-1","1e2","10.001","NaN","100000001",""]) expect(moneyToMinor(invalid)).toBeNull();
  });
  it("requires complete valid line items and a positive bounded total",()=>{
    expect(proposalLinesSchema.safeParse([{description:"Delivery",quantity:2,unit_minor:1255}]).success).toBe(true);
    expect(proposalLinesSchema.safeParse([{description:"Delivery",quantity:0,unit_minor:1255}]).success).toBe(false);
    expect(proposalLinesSchema.safeParse([{description:"Delivery",quantity:2,unit_minor:0}]).success).toBe(false);
    expect(proposalLinesSchema.safeParse([{description:"Delivery",quantity:1000,unit_minor:10000000000}]).success).toBe(false);
  });
  it("offers only valid state transitions",()=>{
    expect(availableTransitions("Draft")).toEqual(["Sent","Withdrawn"]);
    expect(availableTransitions("Sent")).toEqual(["Accepted","Declined","Withdrawn"]);
    expect(availableTransitions("Accepted")).toEqual([]);
    expect(proposalReference(9)).toBe("PTQ-Q-000009");
  });
});
