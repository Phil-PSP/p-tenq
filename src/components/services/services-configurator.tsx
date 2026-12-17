"use client";

import { useMemo, useState } from "react";
import { type Locale } from "@/i18n/paths";
import { BusinessRequestForm } from "@/components/business-request-form";

interface Option { value: string; label: Record<Locale, string> }
export function ServicesConfigurator({ locale, services, industries, options, copy, enabled }: {
  locale: Locale;
  services: string[];
  industries: string[];
  options: Record<string, Option[]>;
  copy: Record<"configuratorHeading" | "configuratorIntro", Record<Locale, string>>;
  enabled: boolean;
}) {
  const [service, setService] = useState("");
  const [projectType, setProjectType] = useState("");
  const [scope, setScope] = useState("");
  const [timeline, setTimeline] = useState("");
  const [budget, setBudget] = useState("");
  const [showEnquiry, setShowEnquiry] = useState(false);
  const steps = useMemo(() => [
    { key: "service", title: ({ en: "Choose a service", fr: "Choisir un service", de: "Leistung auswählen" })[locale] },
    { key: "projectType", title: ({ en: "Project type", fr: "Type de projet", de: "Projekttyp" })[locale] },
    { key: "scope", title: ({ en: "Project scope", fr: "Périmètre du projet", de: "Projektumfang" })[locale] },
    { key: "timeline", title: ({ en: "Timeline", fr: "Calendrier", de: "Zeitrahmen" })[locale] },
    { key: "budget", title: ({ en: "Budget indication", fr: "Indication budgétaire", de: "Budgetrahmen" })[locale] },
  ], [locale]);
  const [step, setStep] = useState(0);
  const values = [service, projectType, scope, timeline, budget];
  const choiceLists = useMemo(() => [services.map((value) => ({ value, label: value })),
    options.projectType ?? [], options.scope ?? [], options.timeline ?? [], options.budget ?? []], [options, services]);
  const labels = {
    select: ({ en: "Choose an option", fr: "Choisir une option", de: "Option auswählen" })[locale],
    back: ({ en: "Back", fr: "Retour", de: "Zurück" })[locale],
    next: ({ en: "Continue", fr: "Continuer", de: "Weiter" })[locale],
    continue: ({ en: "Continue to project enquiry", fr: "Continuer vers la demande de projet", de: "Weiter zur Projektanfrage" })[locale],
    setup: ({ en: "Enquiry submission is not configured yet. You can still review this proposal locally.", fr: "L’envoi des demandes n’est pas encore configuré. Vous pouvez consulter cette proposition localement.", de: "Das Anfrageformular ist noch nicht eingerichtet. Sie können diesen Vorschlag lokal prüfen." })[locale],
  };
  const initialFields = useMemo(() => {
    const lookup = (key: string, value: string) => options[key]?.find((item) => item.value === value)?.label[locale] ?? "";
    const context = [
      scope && `${steps[2].title}: ${lookup("scope", scope)}`,
      timeline && `${steps[3].title}: ${lookup("timeline", timeline)}`,
      budget && `${steps[4].title}: ${lookup("budget", budget)}`,
    ].filter(Boolean).join("\n");
    return {
      service,
      project: lookup("projectType", projectType) || service,
      features: context,
    };
  }, [budget, locale, options, projectType, scope, service, steps, timeline]);

  return <section className="services-section" aria-labelledby="services-configurator-heading">
    <div className="services-section-head"><h2 id="services-configurator-heading">{copy.configuratorHeading[locale]}</h2><p>{copy.configuratorIntro[locale]}</p></div>
    {!showEnquiry ? <div className="services-configurator">
      <p className="configurator-progress" role="status">{({ en: "Step", fr: "Étape", de: "Schritt" })[locale]} {step + 1} / 5 · {steps[step].title}</p>
      <div className="configurator-field"><label htmlFor="service-configurator-select">{steps[step].title}</label>
        <select id="service-configurator-select" value={values[step]} onChange={(event) => {
          const value = event.target.value;
          if (step === 0) setService(value);
          if (step === 1) setProjectType(value);
          if (step === 2) setScope(value);
          if (step === 3) setTimeline(value);
          if (step === 4) setBudget(value);
        }}><option value="">{labels.select}</option>{choiceLists[step].map((option) => <option key={option.value} value={option.value}>
          {typeof option.label === "string" ? option.label : option.label[locale]}
        </option>)}</select>
      </div>
      <div className="configurator-actions">
        {step > 0 && <button type="button" className="business-button business-secondary" onClick={() => setStep((value) => value - 1)}>{labels.back}</button>}
        {step < 4 ? <button type="button" className="business-button business-primary" disabled={!values[step]} onClick={() => setStep((value) => value + 1)}>{labels.next}</button> :
          <button type="button" className="business-button business-primary" disabled={!values.every(Boolean)} onClick={() => setShowEnquiry(true)}>{labels.continue}</button>}
      </div>
      {!enabled && <p className="notice" role="status">{labels.setup}</p>}
    </div> : <BusinessRequestForm locale={locale} mode="quote" enabled={enabled} services={services} industries={industries} initialFields={initialFields} />}
  </section>;
}
