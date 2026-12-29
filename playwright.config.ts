import { defineConfig,devices } from "@playwright/test";
import { draftBrandDirectory, draftEditorialDirectory } from "./tests/fixtures/draft-brand";

const production=process.env.P_TENQ_TEST_PRODUCTION==="1";
const optimizedPreview=!production&&process.env.P_TENQ_LOCAL_PREVIEW==="1";
const port=Number(process.env.P_TENQ_TEST_PORT??(production?3211:3210));
const crossBrowser=process.env.P_TENQ_CROSS_BROWSER==="1";
export default defineConfig({
  testDir:"./tests/e2e",fullyParallel:true,retries:process.env.CI?1:0,workers:2,
  testMatch:production?["**/release.spec.ts","**/market.spec.ts"]:"**/*.spec.ts",
  testIgnore:production?[]:["**/release.spec.ts"],
  globalSetup:"./tests/fixtures/draft-brand.ts",
  timeout:crossBrowser?90000:30000,expect:{timeout:crossBrowser?12000:5000},
  use:{baseURL:`http://localhost:${port}`,trace:"retain-on-failure",launchOptions:{
    executablePath:process.env.P_TENQ_BROWSER_PATH
  }},
  projects:[
    {name:"chromium",use:{...devices["Desktop Chrome"]}},
    {name:"mobile",use:{...devices["Pixel 7"]}},
    ...(crossBrowser?[
      {name:"firefox",use:{...devices["Desktop Firefox"],launchOptions:{}}},
      {name:"webkit",use:{...devices["Desktop Safari"],launchOptions:{}}}
    ]:[])
  ],
  webServer:{
    command:production||optimizedPreview?`npm run start -- --port ${port} --hostname localhost`:`npm run dev -- --port ${port}`,
    url:`http://localhost:${port}/api/health`,
    env:{
      P_TENQ_DRAFT_BRAND_DIR:draftBrandDirectory,
      P_TENQ_EDITORIAL_DIR:draftEditorialDirectory,
      P_TENQ_LOCAL_PREVIEW:optimizedPreview?"1":"0",
      NEXT_PUBLIC_SUPABASE_URL:"",
      PTENQ_PUBLIC_CONTACT_APPROVED:"false"
    },
    reuseExistingServer:!process.env.CI,
    timeout:120000
  }
});
