import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("business pages, locale and legacy bookmarks work through normal navigation",async({page,request})=>{
  await page.goto("/fr/services");
  await page.getByRole("link",{name:/Ingénierie logicielle sur mesure/}).click();
  await expect(page).toHaveURL(/\/fr\/services\/software-engineering$/);
  await expect(page.getByRole("heading",{level:1})).toHaveText("Ingénierie logicielle sur mesure");
  await expect(page.getByRole("main").getByRole("link",{name:"Demander une consultation"})).toBeVisible();
  const redirect=await request.get("/de/projects?q=FLEET",{maxRedirects:0});
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toContain("/de/work?q=FLEET");
  await page.goto("/faq");
  await page.getByRole("searchbox").fill("priced");
  await page.getByRole("main").getByRole("button",{name:"Search"}).click();
  await page.getByText("How are projects priced?",{exact:true}).click();
  await expect(page.getByText(/A quote depends on scope/)).toBeVisible();
});

test("quote discovery preserves values and shows submission setup state",async({page})=>{
  await page.goto("/request-quote");
  await expect(page.getByText("Online submissions are currently unavailable.")).toBeVisible();
  await page.getByLabel("Full name").fill("Browser Test");
  await page.getByLabel("Email",{exact:false}).fill("browser@example.test");
  await page.getByRole("button",{name:"Continue"}).click();
  await page.getByLabel("Project name").fill("Synthetic project");
  await page.getByLabel("Service category").selectOption("Custom Software Engineering");
  await page.getByLabel("Business problem or project summary").fill("Our staff needs a shared workspace for test enquiries.");
  await page.getByRole("button",{name:"Continue"}).click();
  await page.getByLabel("Currency").selectOption("GHS");
  await page.getByRole("button",{name:"Continue"}).click();
  await expect(page.getByText("Synthetic project",{exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Send request"})).toBeDisabled();
  await page.getByRole("button",{name:"Back"}).click();
  await expect(page.getByLabel("Currency")).toHaveValue("GHS");
  const audit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  expect(audit.violations.map(issue=>issue.id)).toEqual([]);
});

test("consultation review preserves the requested time and explains provider setup",async({page})=>{
  await page.goto("/consultation");
  await page.getByLabel("Full name").fill("Browser Test");
  await page.getByLabel("Email").fill("browser@example.test");
  await page.getByRole("button",{name:"Continue"}).click();
  await page.getByLabel("Service category").selectOption("Custom Software Engineering");
  await page.getByLabel("Business problem or project summary").fill("Our staff needs a shared workspace for test enquiries.");
  await page.getByLabel("Preferred date").fill("2099-07-18");
  await page.getByLabel("Preferred time").fill("10:30");
  await page.getByLabel("Timezone").fill("Africa/Accra");
  await page.getByLabel("Meeting preference").selectOption("video");
  await page.getByRole("button",{name:"Continue"}).click();
  await expect(page.getByRole("main").getByText("10:30",{exact:true})).toBeVisible();
  await expect(page.getByRole("main").getByText("Africa/Accra",{exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Send request"})).toBeDisabled();
});
