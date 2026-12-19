import { describe,expect,it } from "vitest";
import { homePhotos,stockPhoto,servicePhoto,solutionPhoto,serviceIndustryPhotos,solutionIndustryPhotos,articleFallbacks } from "@/lib/content/visual-assets";
import services from "@/lib/business/services-catalogue.json";
import solutions from "@/lib/business/solutions-spec-data.json";

describe("editorial photography",()=>{
  it("gives each marketed service, solution and industry placement its own real photo",()=>{
    const placements=[
      ...homePhotos,stockPhoto("services-hero"),stockPhoto("home-workflow"),
      ...services.service_catalogue.services.map(service=>servicePhoto(service.slug)),
      ...solutions.catalogue.solutions.map(solution=>solutionPhoto(solution.slug)),
      ...Object.values(serviceIndustryPhotos),...Object.values(solutionIndustryPhotos),
    ];
    expect(placements.every(photo=>photo?.src.startsWith("/images/editorial/photography/")&&!photo.credit)).toBe(true);
    expect(new Set(placements.map(photo=>photo?.src)).size).toBe(placements.length);
  });
  it("does not duplicate article fallbacks or assign irrelevant imagery",()=>{
    const articles=[
      {kind:"journal",slug:"cloud-deployment",tags:[]},
      {kind:"journal",slug:"network-infrastructure",tags:[]},
      {kind:"journal",slug:"gardening",tags:[]},
      {kind:"journal",slug:"software-development",tags:[]},
    ];
    const selected=articleFallbacks(articles);
    expect([...selected.keys()]).toEqual(["cloud-deployment","software-development"]);
  });
});
