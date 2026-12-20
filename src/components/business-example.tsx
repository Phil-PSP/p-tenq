import { ArrowRight, Bell, CalendarDays, ChartNoAxesCombined, CheckCircle2, ClipboardList, Clock, Cloud, CreditCard, FileText, Globe, HardHat, Laptop, MapPin, MessageSquare, Network, Package, Radio, Search, Server, ShieldCheck, ShoppingCart, Smartphone, Truck, Users, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Locale } from "@/i18n/paths";
import type { BusinessExample, ExampleIcon } from "@/lib/business/business-examples";

const icons: Record<ExampleIcon, LucideIcon> = { Bell, CalendarDays, ChartNoAxesCombined, CheckCircle2, ClipboardList, Clock, Cloud, CreditCard, FileText, Globe, HardHat, Laptop, MapPin, MessageSquare, Network, Package, Radio, Search, Server, ShieldCheck, ShoppingCart, Smartphone, Truck, Users, Wrench };
export const exampleHeading = {
  en: "How it could work in your business",
  fr: "Comment cela pourrait fonctionner dans votre entreprise",
  de: "So könnte es in Ihrem Unternehmen funktionieren",
};
const copy = {
  en: { example: "Illustrative example, not a client case study", result: "What this could mean for your business", language: "" },
  fr: { example: "Exemple illustratif, non une étude de cas client", result: "Ce que cela pourrait apporter à votre entreprise", language: "Cet exemple est présenté en anglais." },
  de: { example: "Illustratives Beispiel, keine Kundenfallstudie", result: "Was dies für Ihr Unternehmen bedeuten könnte", language: "Dieses Beispiel ist auf Englisch verfügbar." },
};

export function BusinessExampleFlow({ example, locale }: { example: BusinessExample; locale: Locale }) {
  const text = copy[locale];
  return <div className="business-example-flow">
    <p className="example-disclaimer" lang={locale}>{text.example}{text.language && ` · ${text.language}`}</p>
    <p className="example-scenario" lang="en">{example.scenario}</p>
    <ol className="example-steps" lang="en">
      {example.steps.map(({ icon, title, detail }, index) => {
        const Icon = icons[icon];
        return <li key={title} className="example-step">
          <span className="example-icon"><Icon size={30} aria-hidden="true"/></span>
          <h3>{title}</h3>
          <p>{detail}</p>
          {index < example.steps.length - 1 && <ArrowRight className="example-connector" size={20} aria-hidden="true"/>}
        </li>;
      })}
    </ol>
    <div className="example-outcome"><CheckCircle2 size={24} aria-hidden="true"/><div>
      <h3 lang={locale}>{text.result}</h3><p lang="en">{example.outcome}</p>
    </div></div>
  </div>;
}
