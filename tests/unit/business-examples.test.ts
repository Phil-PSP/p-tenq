import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { serviceExamples, solutionExamples } from "@/lib/business/business-examples";
import { solutions } from "@/lib/business/solutions-content";
import { builtInServices } from "@/lib/business/services-content";
import { servicePhoto, solutionPhoto } from "@/lib/content/visual-assets";

it("provides a practical scenario and distinct existing photograph for every public solution", () => {
  expect(Object.keys(solutionExamples).sort()).toEqual(solutions.map(s => s.slug).sort());
  const photos = solutions.map(solution => {
    const example = solutionExamples[solution.slug];
    expect(example.scenario.length).toBeGreaterThan(20);
    expect(example.steps).toHaveLength(3);
    expect(new Set(example.steps.map(step => step.title)).size).toBe(3);
    expect(example.outcome.length).toBeGreaterThan(20);
    const photo = solutionPhoto(solution.slug);
    expect(photo).toBeDefined();
    expect(existsSync(join(process.cwd(), "public", photo!.src))).toBe(true);
    return photo!.src;
  });
  expect(new Set(photos).size).toBe(solutions.length);
});

it("provides a practical scenario and an existing photograph for every service in all locales", () => {
  for (const locale of ["en", "fr", "de"] as const) {
    expect(Object.keys(serviceExamples).sort()).toEqual(builtInServices(locale).map(s => s.id).sort());
    const photos = builtInServices(locale).map(service => {
      expect(serviceExamples[service.id].steps).toHaveLength(3);
      const photo = servicePhoto(service.slug);
      expect(photo).toBeDefined();
      expect(existsSync(join(process.cwd(), "public", photo!.src))).toBe(true);
      return photo!.src;
    });
    expect(new Set(photos).size).toBe(12);
  }
});
