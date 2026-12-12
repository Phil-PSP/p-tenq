import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { learning, learningTitle } from "@/i18n/learning";
import { localized, type Locale } from "@/i18n/paths";
import "./learning-promo.css";

export function LearningPromo({ locale }: { locale: Locale }) {
  const t = learning[locale];
  return <section className="learning-promo site-width" id="courses" aria-labelledby="learning-promo-title">
    <div className="learning-promo-copy">
      <p className="eyebrow">{learningTitle[locale]}</p>
      <h2 id="learning-promo-title">{t.headline}</h2>
      <p>{t.intro}</p>
      <Link className="button button-primary" href={localized(locale, "/courses")} prefetch={false}>
        {t.browse}<ArrowUpRight aria-hidden="true" size={17} />
      </Link>
    </div>
    <div className="learning-promo-art" aria-hidden="true">
      <Image alt="" src="/editorial/learning-foreground.webp" fill sizes="(max-width: 680px) 66vw, (max-width: 1100px) 36vw, 400px" />
    </div>
  </section>;
}
