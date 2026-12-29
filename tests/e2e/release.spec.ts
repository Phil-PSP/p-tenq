import { expect, test } from "@playwright/test";

test("production uses the original P-Tenq logo and blocks draft artwork",async({page,request})=>{
  await page.goto("/");
  await expect(page.getByRole("heading",{level:1})).toBeVisible();
  await expect(page.getByText("Local draft preview.")).toHaveCount(0);
  await expect(page.locator("html[data-ptenq-ui],html[data-ptenq-density],html[data-ptenq-glass],#initial-appearance,.adaptive-controls,.adaptive-mobile-bar,.profile-picker,.profile-launchpad,.business-hero-bottom")).toHaveCount(0);
  await expect(page.locator("#business-founder")).toBeVisible();
  await expect(page.locator("#business-founder h3")).toHaveText("Philip Gakpetor");
  await expect(page.locator("#business-founder a[href='/company/founder']")).toBeVisible();
  await expect(page.locator("#business-engagement").getByRole("heading",{level:3})).toHaveCount(4);
  await expect(page.locator(".business-hero-content").getByRole("link",{name:"Services",exact:true})).toHaveAttribute("href","/services");
  await expect(page.locator("#business-engagement").getByRole("link",{name:"Request a Quote"})).toHaveCount(0);
  await expect(page.locator("#business-contact").getByRole("link",{name:"Book a Consultation"})).toHaveCount(0);
  const favicon="/images/brand/p-tenq-favicon.png";
  const monogram="/images/brand/p-tenq-monogram.png";
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href",favicon);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href",monogram);
  const logo=page.getByRole("link",{name:"P-Tenq",exact:true}).locator("img");
  await expect(logo).toHaveAttribute("src","/images/brand/p-tenq-mark.webp");
  await expect.poll(()=>logo.evaluate(image=>(image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(await request.get(favicon)).toBeOK();
  await expect(await request.get(monogram)).toBeOK();
  for(const path of ["/api/draft-brand/favicon.png","/api/draft-brand/p-tenq-bold.png",
    "/api/draft-brand/p-tenq-monogram.png","/api/draft-brand/portrait.webp","/brand/p-tenq-bold.png"]){
    expect((await request.get(path)).status(),path).toBe(404);
  }
  const optimization=await request.get("/_next/image",{
    params:{url:"/api/draft-brand/p-tenq-bold.png",w:64,q:75}
  });
  expect(optimization.status()).toBe(400);
});

test("production excludes draft entries from pages, search and the sitemap",async({page,request})=>{
  const draftTitle="Campus Helpdesk";
  const draftPath="/work/campus-helpdesk";
  await page.goto("/projects");
  await expect(page.getByRole("main").getByText(draftTitle)).toHaveCount(0);
  expect((await request.get(draftPath)).status()).toBe(404);

  await page.goto(`/search?q=${draftTitle}`);
  await expect(page.getByRole("status").getByText("0 results")).toBeVisible();
  const search=await request.get(`/api/search?q=${draftTitle}`);
  await expect(search).toBeOK();
  expect(await search.json()).toEqual({results:[]});

  const sitemap=await request.get("/sitemap.xml");
  await expect(sitemap).toBeOK();
  const xml=await sitemap.text();
  expect(xml).toContain("/courses</loc>");
  expect(xml).not.toContain("/work</loc>");
  expect(xml).not.toContain(draftPath);
  expect(xml).toContain("/services/software-engineering</loc>");
  const service=await request.get("/services/software-engineering");
  expect(service.status()).toBe(200);
  expect(await service.text()).toContain("SVC-001");
  expect((await request.get("/products/ampcor-360")).status()).toBe(404);
  expect((await request.get("/api/client/file/5924f402-22d7-41ae-a49b-a55e51653f73")).status()).toBe(404);
  expect((await request.get("/company/founder")).status()).toBe(200);
  expect(xml).toContain("/company/founder</loc>");
  expect((await request.get("/recruiter")).status()).toBe(404);
  expect((await request.get("/client")).status()).toBe(404);
  expect((await request.post("/api/business/enquiry",{data:{kind:"quote"}})).status()).toBe(503);
});


test("production displays editorial photographs without breadcrumb navigation",async({page,request})=>{
  await page.goto("/");
  const carousel=page.locator(".business-hero-photos");
  await expect(carousel.locator("img")).toHaveAttribute("src",/home-engineering\.webp/);
  await carousel.getByRole("button",{name:"Next photo"}).click();
  await expect(carousel.locator("img")).toHaveAttribute("src",/home-infrastructure\.webp/);
  await expect.poll(()=>carousel.locator("img").evaluate(image=>(image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  for(const path of ["/services","/services/software-engineering","/solutions","/solutions/project-site-management","/fr/solutions","/de/services","/company","/insights"]){
    await page.goto(path);
    await expect(page.getByRole("heading",{level:1})).toBeVisible();
    await expect(page.locator(".business-crumbs")).toHaveCount(0);
    if(path==="/de/services") await expect(page.locator(".services-catalogue .service-card-photo img")).toHaveCount(12);
  }
  await page.goto("/services");
  await expect(page.locator(".services-hero-photo img")).toHaveAttribute("src",/services-hero\.webp/);
  const servicePhotos=await page.locator(".service-card-photo img").evaluateAll(images=>images.map(image=>(image as HTMLImageElement).getAttribute("src")));
  await expect(page.locator(".services-catalogue .service-card")).toHaveCount(12);
  expect(servicePhotos).toHaveLength(12);
  expect(new Set(servicePhotos).size).toBe(servicePhotos.length);
  await expect(page.locator(".services-hero-photo .visual-credit")).toHaveCount(0);
  await expect(page.locator(".service-card-photo .visual-credit")).toHaveCount(0);
  await page.goto("/solutions");
  const solutionPhotos=await page.locator(".sol-solution-card .sol-catalogue-photo img").evaluateAll(images=>images.map(image=>(image as HTMLImageElement).getAttribute("src")));
  expect(solutionPhotos).toHaveLength(24);
  expect(new Set(solutionPhotos).size).toBe(24);
  await expect(page.locator(".sol-industry-body .visual-credit")).toHaveCount(0);
  for(const asset of ["/images/editorial/photography/home-engineering.webp","/images/editorial/photography/home-infrastructure.webp","/images/editorial/photography/home-construction.webp","/images/editorial/photography/home-logistics.webp"]){
    await expect(await request.get(asset)).toBeOK();
  }
});

test("all service cards load distinct photos and support accessible motion and filters",async({page,isMobile})=>{
  test.setTimeout(90000);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/services");
  const cards=page.locator(".services-catalogue .service-card");
  await expect(cards).toHaveCount(12);
  await expect(page.locator("html")).toHaveAttribute("data-motion","full");
  await expect(page.locator(".services-hero-photo")).toHaveCSS("animation-name","services-photo-enter");
  // Check every actual card, not merely the subset that happened to render <img>.
  for(const card of await cards.all()){
    const image=card.locator(".service-card-photo img");
    await expect(image).toHaveCount(1);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.evaluate(img=>(img as HTMLImageElement).naturalWidth),{timeout:15000}).toBeGreaterThan(0);
  }
  if(!isMobile){
    const first=cards.first();
    await first.hover();
    await expect.poll(()=>first.locator("img").evaluate(img=>getComputedStyle(img).transform)).not.toBe("none");
    await expect(first.locator("img")).toHaveCSS("transition-duration","0.65s, 0.4s");
  }
  const category=page.locator("#services-catalogue select");
  await category.selectOption("software-applications");
  await expect(cards).toHaveCount(3);
  await category.selectOption("all");
  await expect(cards).toHaveCount(12);
  await page.locator("#services-catalogue input[type=search]").fill("zz-no-such-service");
  await expect(cards).toHaveCount(0);
  await page.locator("#services-catalogue input[type=search]").clear();
  await expect(cards).toHaveCount(12);
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(page.locator("html")).toHaveAttribute("data-motion","reduced");
  await expect(page.locator(".services-hero-photo")).toHaveCSS("animation-name","none");
  await expect(page.locator(".service-card-photo img").first()).toHaveCSS("transition-property","none");
});


test("homepage presents public catalogue previews without CMS records and company explains its approach",async({page,request})=>{
  test.setTimeout(90000);
  await page.goto("/");
  await expect(page.locator("#business-services .business-topic")).toHaveCount(6);
  await expect(page.locator("#business-solutions .marketing-card")).toHaveCount(6);
  await expect(page.locator("#business-industries .marketing-card")).toHaveCount(6);
  const gallery=page.locator(".hero-photo-pagination");
  await expect(gallery.getByRole("button")).toHaveCount(4);
  await gallery.getByRole("button",{name:"Transportation and logistics"}).click();
  await expect(page.locator(".business-hero-photos img")).toHaveAttribute("src",/home-logistics\.webp/);
  await expect(gallery.getByRole("button",{name:"Transportation and logistics"})).toHaveAttribute("aria-pressed","true");

  const cardImages=page.locator("#business-services .business-tile-media img, #business-solutions .marketing-card-photo img, #business-industries .marketing-card-photo img");
  await expect(cardImages).toHaveCount(18);
  const sources=await cardImages.evaluateAll(images=>images.map(img=>img.getAttribute("src")));
  expect(new Set(sources).size).toBe(18);
  for (const image of await cardImages.all()){
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.evaluate(img=>(img as HTMLImageElement).naturalWidth),{timeout:15000}).toBeGreaterThan(0);
  }
  for (const selector of ["#business-services a.business-tile","#business-solutions a.marketing-card","#business-industries a.marketing-card"]){
    const links=await page.locator(selector).evaluateAll(nodes=>nodes.map(node=>node.getAttribute("href")));
    for (const href of links){
      expect(href).toMatch(/^\/(services|solutions)\/[^/]+$/);
    }
    const response=await request.get(links[0]!);
    expect(response.status()).toBe(200);
  }
  await expect(page.locator("#business-company a")).toHaveAttribute("href","/company");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await page.locator("#business-company a").click();
  await expect(page).toHaveURL(/\/company$/);
  await expect(page.getByRole("heading",{level:1})).toHaveText("We engineer solutions around real business needs.");
  await expect(page.locator("#company-purpose h2")).toHaveCount(2);
  await expect(page.locator("#company-focus h3")).toHaveCount(3);
  await expect(page.locator("#company-principles h3")).toHaveCount(6);
  await expect(page.locator("#company-delivery li")).toHaveCount(7);
  await expect(page.locator("#company-founder")).toBeVisible();
  await expect(page.locator("#company-founder h3")).toHaveText("Philip Gakpetor");
  await expect(page.locator("#company-founder a[href='/company/founder']")).toBeVisible();
  await expect(page.locator(".company-final a[href='/services']")).toBeVisible();
  await expect(page.locator("a.marketing-resource[href='/courses']")).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);

  for (const locale of ["fr","de"]){
    await page.goto("/"+locale+"/company");
    await expect(page.locator("html")).toHaveAttribute("lang",locale);
    await expect(page.locator("#company-principles h3")).toHaveCount(6);
    await expect(page.locator(".company-final a[href='/"+locale+"/services']")).toBeVisible();
  }
});


test("the owner-approved founder profile and portrait work across locales without exposing drafts",async({page,request})=>{
  test.setTimeout(90000);
  await page.emulateMedia({reducedMotion:"reduce"});
  for(const [prefix,role] of [["","Founder & CEO"],["/fr","Fondateur et directeur général"],["/de","Gründer & CEO"]]){
    const path=prefix+"/company/founder";
    expect((await request.get(path)).status(),path).toBe(200);
    await page.goto(path);
    await expect(page.getByRole("heading",{level:1})).toHaveText("Philip Gakpetor");
    await expect(page.locator(".founder-role")).toHaveText(role);
    const portrait=page.locator(".founder-hero .founder-portrait img");
    await expect(portrait).toHaveAttribute("src",/founder-portrait\.webp/);
    await expect.poll(()=>portrait.evaluate(img=>(img as HTMLImageElement).naturalWidth),{timeout:15000}).toBeGreaterThan(0);
    await expect(portrait).toHaveCSS("object-fit","contain");
    await expect(page.locator(".founder-hero .founder-portrait-link")).toHaveAttribute("href","/images/brand/founder-portrait.webp");
    await expect(page.locator(".founder-section-nav a")).toHaveCount(5);
    await expect(page.locator("#founder-story h2")).toBeVisible();
    const fullPortrait=page.locator("#founder-story .founder-full-portrait img");
    await expect(fullPortrait).toHaveAttribute("src",/founder-full-portrait\.webp/);
    await fullPortrait.scrollIntoViewIfNeeded();
    await expect.poll(()=>fullPortrait.evaluate(img=>(img as HTMLImageElement).naturalWidth),{timeout:15000}).toBeGreaterThan(0);
    await expect(fullPortrait).toHaveCSS("object-fit","contain");
    await expect(page.locator(".founder-full-portrait-link")).toHaveAttribute("href","/images/brand/founder-full-portrait.webp");
    await expect(page.locator("#founder-background h3")).toHaveCount(3);
    await expect(page.locator("#founder-leadership h3")).toHaveCount(3);
    await expect(page.locator("#founder-future h3")).toHaveCount(3);
    await expect(page.locator("#founder-collaboration h3")).toHaveCount(3);
    for(const link of await page.locator("#founder-future a").all()){
      const href=await link.getAttribute("href");
      expect(href).toMatch(new RegExp("^"+prefix+"/solutions/"));
      expect((await request.get(href!)).status()).toBe(200);
    }
    await expect(page.locator("#founder-focus h3")).toHaveCount(4);
    await expect(page.locator("#founder-vision li")).toHaveCount(3);
    await expect(page.locator(".founder-page .notice")).toHaveCount(0);
    await expect(page.locator(".founder-page a[href*='/api/resume']")).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  }
  await page.goto("/company/founder");
  await page.locator(".founder-section-nav a[href='#founder-leadership']").click();
  await expect(page).toHaveURL(/#founder-leadership$/);
  await expect(page.locator("#founder-leadership h2")).toBeVisible();
  const image=await request.get("/images/brand/founder-portrait.webp");
  await expect(image).toBeOK();
  expect(image.headers()["content-type"]).toContain("image/webp");
  const fullImage=await request.get("/images/brand/founder-full-portrait.webp");
  await expect(fullImage).toBeOK();
  expect(fullImage.headers()["content-type"]).toContain("image/webp");
  await page.goto("/search?q=Philip%20Gakpetor");
  await expect(page.getByRole("main").locator("a[href='/company/founder']")).toBeVisible();
});


test("service and solution detail pages explain a practical workflow instead of abstract artwork", async ({page})=>{
  for (const [path,expected] of [
    ["/solutions/connected-it-infrastructure","Employees connect and sign in"],
    ["/solutions/project-site-management","Site supervisor records progress"],
    ["/services/software-engineering","Map the daily work"],
    ["/fr/services/it-infrastructure","Employees connect and sign in"],
  ]) {
    await page.goto(path);
    const example=page.locator(".business-example-flow");
    await expect(example).toBeVisible();
    await expect(example.getByRole("heading",{name:expected,exact:true})).toBeVisible();
    await expect(example.locator(".example-step")).toHaveCount(3);
    await expect(example.locator(".example-outcome")).toBeVisible();
    await expect(page.locator(".sol-illustration,.service-detail-art")).toHaveCount(0);
    const photo=page.locator(".sol-detail-photo img,.business-page-art img").first();
    await expect(photo).toHaveAttribute("src",/photography/);
    await expect.poll(()=>photo.evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
    if(path.includes("connected-it-infrastructure")) await expect(page.locator("#solution-experience")).toHaveCount(0);
    if(path.includes("project-site-management")) await expect(page.locator("#solution-experience")).toHaveCount(1);
  }
});

test("homepage motion film and hands-on demonstrations are public and functional",async({page,request})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const film=page.locator(".experience-film");
  await expect(film.getByRole("heading",{name:"Technology in motion."})).toBeVisible();
  await expect(film.locator("video")).toHaveCount(0);
  const asset=await request.get("/media/ptenq-motion.mp4");
  await expect(asset).toBeOK();
  expect((await asset.body()).byteLength).toBeGreaterThan(10000);
  await film.getByRole("button",{name:"Play the film"}).click();
  await expect(film.locator("video")).toBeVisible();
  await expect(film.locator("video source")).toHaveAttribute("src","/media/ptenq-motion.mp4");
  await film.getByRole("button",{name:"Close film"}).click();
  await expect(film.locator("video")).toHaveCount(0);
  const lab=page.locator("#product-lab");
  const checkout=lab.getByTestId("checkout-demo");
  await checkout.getByRole("button",{name:"Add USB-C cable"}).click();
  await checkout.getByRole("button",{name:"Add USB-C cable"}).click();
  await expect(checkout.getByTestId("basket-total")).toContainText("90.00");
  await checkout.getByRole("button",{name:"Complete sample sale"}).click();
  await expect(checkout.getByTestId("stock-0")).toHaveText("10");
  await expect(checkout.getByTestId("sample-sales-total")).toContainText("90.00");
  await expect(checkout.getByRole("status")).toContainText("Inventory has been updated");
  await checkout.getByRole("button",{name:"Reset checkout"}).click();
  await expect(checkout.getByTestId("stock-0")).toHaveText("12");
  await lab.getByRole("button",{name:"IT service desk",exact:true}).click();
  const desk=lab.getByTestId("service-desk-demo");
  await desk.getByRole("button",{name:"Start work"}).click();
  await desk.getByRole("button",{name:"Resolve request"}).click();
  await expect(desk.getByTestId("resolved-count")).toHaveText("1 / 3");
  await desk.getByRole("button",{name:"Reset tickets"}).click();
  await expect(desk.getByTestId("resolved-count")).toHaveText("0 / 3");
  const evidence=page.locator("#project-evidence");
  await expect(evidence.getByRole("heading",{name:"UniSmartAssist",exact:true})).toBeVisible();
  await expect(evidence.getByRole("link",{name:"View UniSmartAssist source"})).toHaveAttribute("href","https://github.com/Phil-PSP/unismartassist");
  await expect(evidence.getByRole("link",{name:"View P-TENQ source"})).toHaveAttribute("href","https://github.com/Phil-PSP/p-tenq");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test("homepage carousel synchronizes text and imagery and respects motion preferences",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.clock.install();
  await page.goto("/");
  const hero=page.locator(".business-hero-grid");
  const photo=hero.locator(".business-hero-photos img");
  const headline=hero.locator("h1");
  const summary=hero.locator(".business-hero-intro");
  const firstHeadline=await headline.innerText();
  const firstSummary=await summary.innerText();
  await expect(page.locator("html")).toHaveAttribute("data-motion-ready","true");
  await expect(hero.getByRole("button",{name:"Pause carousel"})).toBeVisible();
  await page.clock.fastForward(8500);
  await expect(photo).toHaveAttribute("src",/home-infrastructure\.webp/);
  await expect(headline).toHaveText("Keep your business connected.");
  await expect(summary).toContainText("dependable networks");
  await hero.getByRole("button",{name:"Pause carousel"}).click();
  await expect(hero.getByRole("button",{name:"Play carousel"})).toBeVisible();
  await hero.getByRole("button",{name:"Play carousel"}).click();
  await expect(hero.getByRole("button",{name:"Pause carousel"})).toBeVisible();
  await hero.getByRole("button",{name:"Next photo"}).click();
  await expect(photo).toHaveAttribute("src",/home-construction\.webp/);
  await expect(headline).toHaveText("Connect the office to the worksite.");
  await expect(summary).toContainText("site activity");
  await expect(hero.getByRole("button",{name:"Play carousel"})).toBeVisible();
  await page.clock.fastForward(8500);
  await expect(headline).toHaveText("Connect the office to the worksite.");
  await hero.getByRole("button",{name:"Transportation and logistics"}).click();
  await expect(photo).toHaveAttribute("src",/home-logistics\.webp/);
  await expect(headline).toHaveText("Keep your operations moving.");
  await expect(summary).toContainText("fleet coordination");
  await hero.getByRole("button",{name:"Next photo"}).click();
  await expect(photo).toHaveAttribute("src",/home-engineering\.webp/);
  await expect(headline).toHaveText(firstHeadline);
  await expect(summary).toHaveText(firstSummary);
  await hero.getByRole("button",{name:"Previous photo"}).click();
  await expect(headline).toHaveText("Keep your operations moving.");
  await expect(photo).toHaveAttribute("src",/home-logistics\.webp/);
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(page.locator("html")).toHaveAttribute("data-motion","reduced");
  await expect(hero.getByRole("button",{name:"Play carousel"})).toHaveCount(0);
  await expect(hero.getByRole("button",{name:"Pause carousel"})).toHaveCount(0);
  await hero.getByRole("button",{name:"Next photo"}).click();
  await expect(headline).toHaveText(firstHeadline);
  await expect(photo).toHaveAttribute("src",/home-engineering\.webp/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test("localized hero slides keep topic imagery and localized headlines in sync",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  for(const [locale,next,heading] of [["fr","Photo suivante","Gardez votre entreprise connectée."],["de","Nächstes Foto","Halten Sie Ihr Unternehmen vernetzt."]]){
    await page.goto("/"+locale);
    await page.getByRole("button",{name:next,exact:true}).click();
    await expect(page.locator(".business-hero-content h1")).toHaveText(heading);
    await expect(page.locator(".business-hero-photos img")).toHaveAttribute("src",/home-infrastructure\.webp/);
  }
});

test("mobile Solutions accordion stays readable and navigable at phone and tablet widths",async({page})=>{
  test.setTimeout(120000);
  await page.emulateMedia({reducedMotion:"reduce"});
  for(const viewport of [{width:320,height:568},{width:390,height:844},{width:1024,height:768}]){
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("button",{name:"Menu",exact:true}).click();
    const drawer=page.getByRole("dialog",{name:"Menu",exact:true});
    const menu=drawer.locator(".mobile-solutions-menu");
    const trigger=menu.locator(":scope > summary");
    const panel=menu.locator(".mobile-solutions-panel");
    await expect(panel).not.toBeVisible();
    await trigger.click();
    await expect(menu).toHaveAttribute("open","");
    await expect(panel.getByRole("link",{name:"View All Solutions",exact:true})).toHaveAttribute("href","/solutions");
    await expect(panel.getByRole("link",{name:"Find My Solution",exact:true})).toHaveAttribute("href","/solutions#solution-finder");
    const categories=panel.locator(".mobile-solution-category");
    await expect(categories).toHaveCount(6);
    for(let i=0;i<6;i++){
      const category=categories.nth(i);
      const summary=category.locator(":scope > summary");
      await summary.click();
      await expect(category).toHaveAttribute("open","");
      await expect(panel.locator(".mobile-solution-category[open]")).toHaveCount(1);
      const dimensions=await summary.evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,parent:el.parentElement!.clientWidth,scroll:el.scrollWidth,client:el.clientWidth}));
      expect(dimensions.width).toBeGreaterThanOrEqual(dimensions.parent-2);
      expect(dimensions.height).toBeGreaterThanOrEqual(44);
      expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client+1);
      const first=category.getByRole("link").first();
      await expect(first).toBeVisible();
      const linkWidth=await first.evaluate(el=>({height:el.getBoundingClientRect().height,scroll:el.scrollWidth,client:el.clientWidth}));
      expect(linkWidth.height).toBeGreaterThanOrEqual(44);
      expect(linkWidth.scroll).toBeLessThanOrEqual(linkWidth.client+1);
      expect(await drawer.locator(".drawer-scroll").evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    }
    const last=categories.last().getByRole("link").last();
    const href=await last.getAttribute("href");
    expect(href).toMatch(/^\/solutions\//);
    await last.click();
    await expect(drawer).not.toBeVisible();
    await expect(page).toHaveURL(new RegExp(href!+"$"));
    await page.getByRole("button",{name:"Menu",exact:true}).click();
    await expect(drawer.locator(".mobile-solutions-menu")).not.toHaveAttribute("open","");
    await drawer.locator(".mobile-solutions-trigger").click();
    await expect(drawer.locator(".mobile-solution-category[open]")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(drawer).not.toBeVisible();
    await expect(page.getByRole("button",{name:"Menu",exact:true})).toBeFocused();
  }
});


test("commercial desk and quotation print routes require administrator access",async({page})=>{
  await page.goto("/admin/proposals");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin/proposals/5924f402-22d7-41ae-a49b-a55e51653f73/print");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.locator(".quotation-document")).toHaveCount(0);
});
