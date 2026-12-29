import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("course paths and search share a filtered catalog without requiring JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const catalogStatus = page.locator("#course-catalog").getByRole("status");
    await page.goto("/courses");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Build skills");
    await expect(catalogStatus).toHaveText("16 courses");
    await page.getByRole("link", { name: /Data and AI.*SQL/ }).click();
    await expect(page).toHaveURL(/topic=data-ai#course-catalog$/);
    await expect(catalogStatus).toHaveText("3 courses");
    await page.getByRole("searchbox", { name: "Search courses" }).fill("SQLBolt");
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(catalogStatus).toHaveText("1 course");
    await expect(page.getByRole("link", { name: "Open course · Learn SQL" })).toHaveAttribute("href", "https://sqlbolt.com/");
    await page.getByRole("searchbox", { name: "Search courses" }).fill("course-that-does-not-exist");
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page.getByText("No courses match these filters.")).toBeVisible();
    await page.getByRole("link", { name: "Clear filters" }).click();
    await expect(catalogStatus).toHaveText("16 courses");
  } finally {
    await context.close();
  }
});

test("the photographic laptop and server wallpapers persist and the course app opens", async ({ page }) => {
  await page.goto("/os");
  const dock = page.getByRole("navigation", { name: "Desktop dock" });
  await dock.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByLabel("Wallpaper").selectOption("workbench");
  await expect(page.locator(".portfolio-os")).toHaveClass(/wallpaper-workbench/);
  await expect(page.getByRole("link", { name: "Daniil Komov" })).toBeVisible();
  await page.getByLabel("Wallpaper").selectOption("server-rack");
  await page.reload();
  await expect(page.locator(".portfolio-os")).toHaveClass(/wallpaper-server-rack/);
  await dock.getByRole("button", { name: "Free courses", exact: true }).click();
  await page.getByRole("region", { name: "Free courses window" }).getByRole("link", { name: "Open full page" }).click();
  await expect(page).toHaveURL(/\/courses$/);
});

test("course catalog fits and passes automated accessibility checks", async ({ page }) => {
  await page.goto("/courses");
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.map(issue => [issue.id, issue.nodes.map(node => node.target)])).toEqual([]);
  await page.goto("/fr/courses");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Développez vos compétences");
});

test("learning paths track progress locally and include new networking and cloud resources", async ({page})=>{
  await page.goto("/courses");
  const planner=page.getByRole("region",{name:"Your learning plan"});
  await planner.getByLabel("Choose a learning path").selectOption("network-security");
  await expect(planner.getByRole("heading",{name:"Fundamentals of Computer Networking"})).toBeVisible();
  await planner.getByRole("checkbox",{name:"Mark complete: Fundamentals of Computer Networking"}).check();
  await expect(planner.getByText("1 / 3")).toBeVisible();
  await page.reload();
  await planner.getByLabel("Choose a learning path").selectOption("network-security");
  await expect(planner.getByRole("checkbox",{name:"Mark complete: Fundamentals of Computer Networking"})).toBeChecked();
  await planner.getByRole("button",{name:"Reset this path"}).click();
  await expect(planner.getByText("0 / 3")).toBeVisible();
  await planner.getByLabel("Choose a learning path").selectOption("cloud-devops");
  await expect(planner.getByRole("heading",{name:"Learn Kubernetes Basics"})).toBeVisible();
});
