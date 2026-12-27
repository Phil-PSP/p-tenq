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

test("advanced labs calculate queue capacity, duplicates and replenishment from editable assumptions",async({page})=>{
  await page.goto("/labs");
  await page.getByRole("button",{name:"Capacity planning"}).click();
  await expect(page.getByTestId("queue-backlog")).toHaveText("16");
  await page.getByRole("slider",{name:/Workers/}).fill("3");
  await expect(page.getByTestId("queue-backlog")).toHaveText("0");
  await page.getByRole("button",{name:"Data quality"}).click();
  await expect(page.getByTestId("data-total")).toHaveText("21");
  await page.getByRole("checkbox",{name:"Remove duplicate order IDs"}).check();
  await expect(page.getByTestId("data-total")).toHaveText("14");
  await page.getByRole("button",{name:"Inventory planning"}).click();
  await expect(page.getByTestId("reorder-point")).toHaveText("42");
  await page.getByLabel("Delivery lead time (days)").selectOption("2");
  await expect(page.getByTestId("reorder-point")).toHaveText("26");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
test("expanded company and philosophy content is available in all supported locales",async({page})=>{
  for(const prefix of ["","/fr","/de"]){
    await page.goto(prefix+"/company");
    await expect(page.locator(".company-perspective")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
    await page.goto(prefix+"/company/philosophy");
    await expect(page.locator(".philosophy-tradeoffs article")).toHaveCount(3);
    await expect(page.locator(".company-standard-banner dt")).toHaveCount(5);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  }
});
