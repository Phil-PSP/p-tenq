import { test,expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("market pages, estimator, Academy and profile work",async({page,request})=>{
  test.setTimeout(90000);
  for(const [path,title] of [
    ["/products","P-TENQ Products"],["/products/it-service-desk","IT service desk"],
    ["/industries/engineering-construction","Engineering & construction"],["/resources","Resource & documentation centre"],
    ["/support","Support centre"],["/project-estimator","Intelligent project estimator"],
  ]){
    await page.goto(path);
    await expect(page.getByRole("heading",{name:title,level:1})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  }
  await page.locator('select[name="service"]').selectOption({index:1});
  await page.locator('select[name="complexity"]').selectOption("medium");
  await page.locator('select[name="integrations"]').selectOption("yes");
  await page.locator(".business-form button[type=submit]").click();
  await expect(page.getByText("Illustrative effort (person-days): 20–45")).toBeVisible();
  await page.getByLabel("Optional assumed daily rate (your own input)").fill("100");
  await expect(page.getByText(/Illustrative labour cost:/)).toBeVisible();
  const audit=await new AxeBuilder({page}).include(".market-centre").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  expect(audit.violations.map(item=>item.id)).toEqual([]);
  await page.goto("/courses");
  await page.getByRole("radio",{name:"Validate the request on the server and enforce authorization where required"}).check();
  await expect(page.getByText("1 of 4 answered · 1 correct")).toBeVisible();
  await expect(page.getByText("Correct.",{exact:true})).toBeVisible();
  await page.goto("/products/retail-checkout");
  await expect(page.getByRole("button",{name:"Retail checkout",exact:true})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("button",{name:"IT service desk",exact:true}).click();
  await expect(page.getByRole("button",{name:"IT service desk",exact:true})).toHaveAttribute("aria-pressed","true");
  await page.goto("/fr/industries/education");
  await expect(page.getByText("Cette ressource est disponible en anglais.")).toBeVisible();
  await expect(page.getByRole("heading",{name:"Education",level:1})).toBeVisible();
  if(process.env.P_TENQ_TEST_PRODUCTION==="1"){
    const sitemap=await request.get("/sitemap.xml");
    expect(await sitemap.text()).toContain("/products/retail-checkout</loc>");
    expect((await request.get("/client")).status()).toBe(404);
    expect((await request.get("/products/ampcor-360")).status()).toBe(404);
  }
  const profile=await request.get("/documents/p-tenq-company-profile.html");
  expect(profile.ok()).toBe(true);
  expect(await profile.text()).toContain("Company profile");
});
