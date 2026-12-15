"use client";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import type { Locale } from "@/lib/content/model";
import Link from "next/link";
import { contactSchema, enquiryTypes } from "@/lib/forms";
import { contactCopy } from "@/i18n/contact";
import { Button } from "./ui/button";
type FormData = z.infer<typeof contactSchema>;

export function ContactForm({ privacyUrl, locale, initialType, initialSubject }: { privacyUrl: string; locale: Locale;
  initialType?: (typeof enquiryTypes)[number]; initialSubject?:string }) {
  const copy = contactCopy(locale);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { phone:"", organization: "", budget_range: "", preferred_timeline: "", website: "", privacy_acknowledgement: false,
      enquiry_type:initialType,subject:initialSubject },
  });
  const key = useRef("");
  const [notice, setNotice] = useState("");
  const fields = [
    ["full_name", "fullName", "text", 100, true], ["email", "email", "email", 254, true],
    ["organization", "organization", "text", 150, false], ["budget_range", "budget", "text", 80, false],
    ["preferred_timeline", "timeline", "text", 120, false], ["subject", "subject", "text", 200, true],
  ] as const;

  function field([name, label, type, max, required]: typeof fields[number]) {
    return <label key={name}>{copy[label]}{required ? ` (${copy.required})` : ""}<input type={type} maxLength={max} required={required}
      aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + "-error" : undefined}
      autoComplete={name === "email" ? "email" : name === "full_name" ? "name" : name === "organization" ? "organization" : undefined} {...register(name)} />
      {errors[name] && <span id={name + "-error"} className="field-error">{copy.checkField}</span>}</label>;
  }

  const send = async (data: FormData) => {
    setNotice("");
    if (!key.current) key.current = crypto.randomUUID();
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": key.current },
        body: JSON.stringify({...data,locale}),
      });
      const result = await response.json();
      if (!response.ok||typeof result.reference!=="string"||!result.reference) { setNotice(copy.failed); return; }
      setNotice(copy.received + result.reference);
      key.current = "";
      reset();
    } catch {
      setNotice(copy.failed);
    }
  };

  return <form className="contact-form" onSubmit={event => void handleSubmit(send)(event)}>
    <div className="form-row">{fields.slice(0, 2).map(field)}</div>
    <label>{copy.phone}<input type="tel" autoComplete="tel" maxLength={35} aria-invalid={Boolean(errors.phone)}
      aria-describedby={errors.phone?"phone-error":undefined} {...register("phone")}/>
      {errors.phone&&<span id="phone-error" className="field-error">{copy.checkField}</span>}</label>
    <div className="form-row">{field(fields[2])}<label>{copy.enquiryType} ({copy.required})<select required aria-invalid={Boolean(errors.enquiry_type)} {...register("enquiry_type")}>
      <option value="">{copy.chooseType}</option>{enquiryTypes.map((value, index) => <option key={value} value={value}>{copy.types[index]}</option>)}
    </select>{errors.enquiry_type && <span className="field-error">{copy.chooseEnquiry}</span>}</label></div>
    <div className="form-row">{fields.slice(3, 5).map(field)}</div>
    {field(fields[5])}
    <label>{copy.message} ({copy.required})<textarea required maxLength={5000} aria-invalid={Boolean(errors.message)}
      aria-describedby={errors.message ? "message-error" : undefined} {...register("message")} />
      {errors.message && <span id="message-error" className="field-error">{copy.checkField}</span>}</label>
    <label className="honey" aria-hidden="true">{copy.leaveEmpty}<input type="text" tabIndex={-1} autoComplete="off" {...register("website")} /></label>
    <label className="check"><input type="checkbox" required {...register("privacy_acknowledgement")} />
      <span>{copy.acknowledge} <Link href={privacyUrl} className="underline">{copy.privacyPolicy}</Link>.</span>
      {errors.privacy_acknowledgement && <span className="field-error">{copy.checkField}</span>}
    </label>
    <div><Button type="submit" variant="primary" disabled={isSubmitting}>{isSubmitting ? copy.sending : copy.send}</Button></div>
    <p role="status">{notice}</p>
  </form>;
}
