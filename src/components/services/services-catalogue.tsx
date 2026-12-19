"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MotionReveal, useMotionPreference } from "@/components/immersive/motion";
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
  const {level} = useMotionPreference();
  const motionEnabled = level === "full";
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
      <MotionReveal className="services-section-head" distance={20} startOpacity={.35} duration={.6}>
        <h2 id="services-catalogue-heading">{copy.catalogueHeading}</h2>
        <p>{copy.catalogueIntro}</p>
      </MotionReveal>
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
      <div className="services-catalogue">
        <AnimatePresence initial={false} mode={motionEnabled ? "popLayout" : "sync"}>
          {filtered.map((item, index) => <motion.div className="services-catalogue-item" key={item.slug}
            layout={motionEnabled ? "position" : false}
            initial={false}
            animate={{opacity: 1, scale: 1}}
            exit={motionEnabled ? {opacity: 0, scale: .97} : undefined}
            transition={motionEnabled ? {duration: .32, ease: [.22, 1, .36, 1]} : {duration: 0}}>
            <ServiceCard entry={item} locale={locale} index={index} />
          </motion.div>)}
        </AnimatePresence>
      </div>
      {filtered.length === 0 && <div className="services-empty"><h3>{copy.emptyHeading}</h3><p>{copy.noMatches}</p></div>}
    </section>
  );
}
