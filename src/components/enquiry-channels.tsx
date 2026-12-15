import { businessEmail, businessPhone, whatsappHref } from "@/lib/config";
import type { Locale } from "@/i18n/paths";

const channels={
  en:{title:"Contact P-Tenq directly",email:"Send an email",phone:"Call P-Tenq",whatsapp:"Message on WhatsApp"},
  fr:{title:"Contacter P-Tenq directement",email:"Envoyer un e-mail",phone:"Appeler P-Tenq",whatsapp:"Écrire sur WhatsApp"},
  de:{title:"P-Tenq direkt kontaktieren",email:"E-Mail senden",phone:"P-Tenq anrufen",whatsapp:"Auf WhatsApp schreiben"},
};

export const hasEnquiryChannel=Boolean(businessEmail||businessPhone||whatsappHref);

export function EnquiryChannels({locale}:{locale:Locale}){
  if(!hasEnquiryChannel) return null;
  const text=channels[locale];
  return <section className="section-block enquiry-channels">
    <h2>{text.title}</h2>
    <address className="business-actions">
      {whatsappHref&&<a className="business-button business-primary" href={whatsappHref}>{text.whatsapp}</a>}
      {businessEmail&&<a className="business-button business-secondary" href={"mailto:"+businessEmail}>{text.email}</a>}
      {businessPhone&&<a className="business-button business-secondary" href={"tel:"+businessPhone}>{text.phone}</a>}
    </address>
  </section>;
}
