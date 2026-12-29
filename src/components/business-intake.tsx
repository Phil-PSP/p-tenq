import { businessIntakeEnabled, localDrafts } from "@/lib/config";
import { catalogEntries } from "@/lib/business/public";
import type { Locale } from "@/i18n/paths";
import { intakeCopy } from "@/i18n/intake";
import { BusinessEstimator, BusinessRequestForm } from "./business-request-form";
import { EnquiryChannels, hasEnquiryChannel } from "./enquiry-channels";
import { industries as marketIndustries } from "@/lib/business/market";
import { builtInServices } from "@/lib/business/services-content";

export async function BusinessIntake({locale,mode}:{locale:Locale;mode:"quote"|"consultation"|"estimator"}){
  if(!businessIntakeEnabled&&!localDrafts&&mode!=="estimator") return hasEnquiryChannel?
    <EnquiryChannels locale={locale}/>:<p>{intakeCopy(locale).text("unavailable")}</p>;
  const [services,industriesResult]=await Promise.all([Promise.resolve(builtInServices(locale)),catalogEntries("industries",locale)]);
  const industries=industriesResult.entries;
  const props={locale,enabled:businessIntakeEnabled,services:services.map(item=>item.title),industries:[...new Set([...marketIndustries.map(item=>item.title),...industries.map(item=>item.title)])]};
  return <>{mode==="estimator"?<BusinessEstimator {...props}/>:<BusinessRequestForm {...props} mode={mode}/>}
    <EnquiryChannels locale={locale}/></>;
}
