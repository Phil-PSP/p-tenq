"use client";

import { useMemo, useState } from "react";
import { ServiceCard } from "./service-card";
import type { ServiceCardData, ServiceSectionCopy } from "./service-types";
import type { Locale } from "@/i18n/paths";

export interface ServiceCategoryOption {
  key: string;
  label: string;
}

export function ServicesCatalogue({
  items,
  categories,
  copy,
  locale,
}: {
  items: ServiceCardData[];
  categories: ServiceCategoryOption[];
  copy: ServiceSectionCopy;
  locale: Locale;
}) {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === "all" || (item.categoryKey ?? item.category) === category;
      const matchesSearch = !term || [item.title, item.tagline, item.summary, item.category, ...(item.capabilities ?? [])]
        .filter(Boolean).join(" ").toLocaleLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [category, items, search]);

  return (
    <section id="services-catalogue" className="services-section" aria-labelledby="services-catalogue-heading">
      <div className="services-section-head">
        <h2 id="services-catalogue-heading">{copy.catalogueHeading}</h2>
        <p>{copy.catalogueIntro}</p>
      </div>
      <div className="services-filter">
        <label>
          <span>{copy.searchLabel}</span>
          <input type="search" value={search} maxLength={120} placeholder={copy.searchPlaceholder}
            onChange={(event) => setSearch(event.target.value)} />
        </label>
        {categories.length > 0 && <label>
          <span>{copy.filterLabel}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">{copy.allCategories}</option>
            {categories.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
          </select>
        </label>}
      </div>
      <p className="services-result-count" role="status" aria-live="polite">{filtered.length} / {items.length}</p>
      {filtered.length > 0 ? <div className="services-catalogue">
        {filtered.map((item, index) => <ServiceCard key={item.slug} entry={item} locale={locale} index={index} />)}
      </div> : <div className="services-empty"><h3>{copy.emptyHeading}</h3><p>{copy.noMatches}</p></div>}
    </section>
  );
}
