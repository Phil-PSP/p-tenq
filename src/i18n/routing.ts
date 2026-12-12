import { defineRouting } from "next-intl/routing";
import { locales } from "./paths";
export { localized } from "./paths";
export const routing = defineRouting({locales,defaultLocale:"en",localePrefix:"as-needed",localeDetection:false});
