"use client";

import { sectionCopy, serviceFaq } from "@/i18n/services";
import type { Locale } from "@/i18n/paths";
import { BusinessLink } from "@/components/business-link";

export function ServicesFaq({ locale }: { locale: Locale }) {
  const c = sectionCopy;
  const faqs = serviceFaq(locale);
  return (
    <section className="services-section services-faq" aria-labelledby="services-faq-heading">
      <div className="services-section-head">
        <h2 id="services-faq-heading">{c.faqHeading[locale]}</h2>
        <p>{c.faqIntro[locale]}</p>
      </div>
      <div className="business-faq">
        {faqs.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <div className="business-actions" style={{ marginTop: 24 }}>
        <BusinessLink locale={locale} to="contact" primary>{c.quoteCta[locale]}</BusinessLink>
      </div>
    </section>
  );
}