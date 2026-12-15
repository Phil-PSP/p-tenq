import { businessIntakeEnabled, localDrafts } from "@/lib/config";
import { catalogEntries } from "@/lib/business/public";
import type { Locale } from "@/i18n/paths";
import { intakeCopy } from "@/i18n/intake";
import { BusinessEstimator, BusinessRequestForm } from "./business-request-form";
import { BusinessLink } from "./business-home";
import { EnquiryChannels, hasEnquiryChannel } from "./enquiry-channels";

export async function BusinessIntake({locale,mode}:{locale:Locale;mode:"quote"|"consultation"|"estimator"}){
  if(!businessIntakeEnabled&&!localDrafts&&mode!=="estimator") return hasEnquiryChannel?
    <EnquiryChannels locale={locale}/>:<p>{intakeCopy(locale).text("unavailable")}</p>;
  const [services,industries]=await Promise.all([catalogEntries("services",locale),catalogEntries("industries",locale)]);
  const props={locale,enabled:businessIntakeEnabled,services:services.map(item=>item.title),industries:industries.map(item=>item.title)};
  return <>{mode==="estimator"?<BusinessEstimator {...props}/>:<BusinessRequestForm {...props} mode={mode}/>}
    <EnquiryChannels locale={locale}/></>;
}
