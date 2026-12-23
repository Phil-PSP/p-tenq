import {expect,test} from "@playwright/test";

test("company resources lead to the expanded philosophy and interactive labs",async({page})=>{
  await page.goto("/company");
  await expect(page.locator("a.marketing-resource[href='/labs']")).toBeVisible();
  await page.locator("a.marketing-resource[href='/company/philosophy']").click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Engineering Philosophy");
  await expect(page.locator(".engineering-principles article")).toHaveCount(6);
  await expect(page.locator(".company-evidence li")).toHaveCount(4);
  await page.getByRole("link",{name:"Explore P-TENQ Labs",exact:true}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("P-TENQ Labs");
  await page.getByRole("button",{name:"Run comparison"}).click();
  await expect(page.getByTestId("linear-comparisons")).toHaveText("12");
  await expect(page.getByTestId("binary-comparisons")).toHaveText("4");
  await page.getByLabel("Target value").selectOption("100");
  await page.getByRole("button",{name:"Run comparison"}).click();
  await expect(page.getByText("Target not found", {exact:true})).toBeVisible();
  await page.getByRole("button",{name:"API reliability"}).click();
  await page.getByLabel("Request scenario").selectOption("offline");
  await page.getByRole("button",{name:"Run request"}).click();
  await expect(page.getByText("503 Service Unavailable",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Access permissions"}).click();
  await page.getByRole("button",{name:"Evaluate permission"}).click();
  await expect(page.getByText("Access denied",{exact:true})).toBeVisible();
  await page.getByLabel("Example role").selectOption("Administrator");
  await page.getByRole("button",{name:"Evaluate permission"}).click();
  await expect(page.getByText("Access allowed",{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
