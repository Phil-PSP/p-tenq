import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { serviceExamples, solutionExamples } from "@/lib/business/business-examples";
import { solutions } from "@/lib/business/solutions-content";
import { routeById } from "@/lib/business/service-routes";
import serviceCatalogue from "@/lib/business/services-catalogue.json";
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

it("covers every public service and every canonical photo route", () => {
  const services = serviceCatalogue.service_catalogue.services;
  expect(Object.keys(serviceExamples).sort()).toEqual(services.map(s => s.id).sort());
  const photos = services.map(service => {
    const example = serviceExamples[service.id];
    const route = routeById[service.id];
    expect(example.steps).toHaveLength(3);
    const photo = servicePhoto(route.slug);
    expect(photo).toBeDefined();
    expect(existsSync(join(process.cwd(), "public", photo!.src))).toBe(true);
    for (const alias of route.aliases) expect(servicePhoto(alias)?.src).toBe(photo!.src);
    return photo!.src;
  });
  expect(new Set(photos).size).toBe(12);
});
