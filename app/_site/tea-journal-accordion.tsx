"use client";
import {useTranslation} from "@/lib/i18n/client";


import { Fragment, useState } from "react";
import Link from "next/link";
import { type Article } from "../blog/articles";
import s from "./tea-journal-accordion.module.css";

const stories = [
  { label: "Origins", title: "JAPAN", slug: "origins-japan", image: "/design4/journal/leaves.webp" },
  { label: "Rituals", title: "RITUAL", slug: "tea-and-mindfulness", image: "/matcha/7fb378f847c3d9ff99112b996fe3b11e.jpg" },
  { label: "Brewing", title: "BREW", slug: "cold-brew-teas", image: "/design4/teaStoriesModule/3.jpg" },
  { label: "Culture", title: "MATCHA", slug: "the-art-of-matcha", image: null },
];

export default function TeaJournalAccordion({articles}:{articles:Article[]}) {
 const {t:translate,locale}=useTranslation();

  const [active, setActive] = useState(3);
  return <section className={s.section} lang={locale} aria-label={translate("Tea stories: featured selection")}>
    {stories.filter(story=>articles.some(a=>a.slug===story.slug)).map((story, index) => {
      const article = articles.find(item => item.slug === story.slug)!;
      const words = [article.intro, ...(article.blocks?.flatMap(b => 'text' in b ? [b.text] : []) ?? article.sections.map(item => item.text)), article.closing].join(" ").split(/\s+/).length;
      const expanded = active === index;
      return <Fragment key={story.slug}>
        <button type="button" className={s.tab} id={`journal-trigger-${index}`}
          aria-expanded={expanded} aria-controls={`journal-story-${index}`} onClick={() => setActive(index)}>
          <span className={s.number}>{translate(String(index + 1).padStart(2, "0"))}</span>
          <span className={s.label}>{translate(story.label)}</span>
        </button>
        <div className={s.reveal} data-active={expanded} inert={!expanded}
          id={`journal-story-${index}`} role="region" aria-labelledby={`journal-trigger-${index}`} aria-hidden={!expanded}>
          <div className={s.clip}>
          <div className={s.story}>
      <div className={s.copy}>
        <p className={s.eyebrow}>{translate("Featured story")}</p>
        <p className={s.description}>{translate(article.intro)}</p>
        <div className={s.bottom}>
          <div className={s.meta}><span>{translate(story.label)}</span><span>{Math.max(1, Math.ceil(words / 160))} {translate("min read")}</span><span className={s.dot} aria-hidden="true" /></div>
          <h2 className={s.title}><Link href={`/blog/${story.slug}`} aria-label={translate(`Read ${article.title}`)}>{translate(story.title)}</Link></h2>
        </div>
      </div>
      <Link className={s.photo} href={`/blog/${story.slug}`} aria-label={translate(`Read ${article.title}`)} tabIndex={-1}>
        <svg viewBox="0 0 600 727" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href={article.image.src} width="600" height="727" preserveAspectRatio="xMidYMid slice" /></svg>
      </Link>
          </div>
          </div>
        </div>
      </Fragment>;
    })}
  </section>;
}
