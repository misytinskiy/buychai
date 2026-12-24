"use client";
import {useTranslation} from "@/lib/i18n/client";


import { Fragment, useState } from "react";
import Link from "next/link";
import { type Article, readingTime } from "../blog/articles";
import s from "./tea-journal-accordion.module.css";

const titles: Record<string, Record<string, string>> = {
  "how-to-read-matcha": { ru: "Матча", kk: "Матча", en: "Matcha" },
  "one-tea-five-flavours": { ru: "Вкус", kk: "Дәм", en: "Taste" },
  "choosing-a-teapot": { ru: "Чайник", kk: "Шәйнек", en: "Teapot" },
  "mango-matcha": { ru: "Манго", kk: "Манго", en: "Mango" },
};

export default function TeaJournalAccordion({articles}:{articles:Article[]}) {
 const {t:translate,locale}=useTranslation();

  const stories = articles.slice(0, 4);
  const [active, setActive] = useState(3);
  if (!stories.length) return null;
  return <section className={s.section} lang={locale} aria-label={translate("Tea stories: featured selection")}>
    {stories.map((article, index) => {
      const expanded = Math.min(active, stories.length - 1) === index;
      const title = titles[article.slug]?.[locale] ?? translate(article.title);
      return <Fragment key={article.slug}>
        <button type="button" className={s.tab} id={`journal-trigger-${index}`}
          aria-expanded={expanded} aria-controls={`journal-story-${index}`} onClick={() => setActive(index)}>
          <span className={s.number}>{translate(String(index + 1).padStart(2, "0"))}</span>
          <span className={s.label}>{translate(article.category)}</span>
        </button>
        <div className={s.reveal} data-active={expanded} inert={!expanded}
          id={`journal-story-${index}`} role="region" aria-labelledby={`journal-trigger-${index}`} aria-hidden={!expanded}>
          <div className={s.clip}>
          <div className={s.story}>
      <div className={s.copy}>
        <p className={s.eyebrow}>{translate("Featured story")}</p>
        <p className={s.description}>{translate(article.intro)}</p>
        <div className={s.bottom}>
          <div className={s.meta}><span>{translate(article.category)}</span><span>{translate(readingTime(article))} {translate("чтения")}</span><span className={s.dot} aria-hidden="true" /></div>
          <h2 className={s.title}><Link href={`/blog/${article.slug}`} aria-label={translate(article.title)}>{title.toUpperCase()}</Link></h2>
        </div>
      </div>
      <Link className={s.photo} href={`/blog/${article.slug}`} aria-label={translate(article.title)} tabIndex={-1}>
        <svg viewBox="0 0 600 727" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href={article.cover?.src ?? article.image.src} width="600" height="727" preserveAspectRatio="xMidYMid slice" /></svg>
      </Link>
          </div>
          </div>
        </div>
      </Fragment>;
    })}
  </section>;
}
