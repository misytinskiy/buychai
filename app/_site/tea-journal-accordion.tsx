"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { articles } from "../blog/articles";
import s from "./tea-journal-accordion.module.css";

const stories = [
  { label: "Origins", title: "JAPAN", slug: "origins-japan", image: "/design4/journal/leaves.webp" },
  { label: "Rituals", title: "RITUAL", slug: "tea-and-mindfulness", image: "/matcha/7fb378f847c3d9ff99112b996fe3b11e.jpg" },
  { label: "Brewing", title: "BREW", slug: "cold-brew-teas", image: "/design4/teaStoriesModule/3.jpg" },
  { label: "Culture", title: "MATCHA", slug: "the-art-of-matcha", image: null },
];

export default function TeaJournalAccordion() {
  const [active, setActive] = useState(3);
  return <section className={s.section} lang="en" aria-label="Tea stories: featured selection">
    {stories.map((story, index) => {
      const article = articles.find(item => item.slug === story.slug)!;
      const words = [article.intro, ...article.sections.map(item => item.text), article.closing].join(" ").split(/\s+/).length;
      const expanded = active === index;
      return <Fragment key={story.slug}>
        <button type="button" className={s.tab} id={`journal-trigger-${index}`}
          aria-expanded={expanded} aria-controls={`journal-story-${index}`} onClick={() => setActive(index)}>
          <span className={s.number}>{String(index + 1).padStart(2, "0")}</span>
          <span className={s.label}>{story.label}</span>
        </button>
        <div className={s.reveal} data-active={expanded} inert={!expanded}
          id={`journal-story-${index}`} role="region" aria-labelledby={`journal-trigger-${index}`} aria-hidden={!expanded}>
          <div className={s.clip}>
          <div className={s.story}>
      <div className={s.copy}>
        <p className={s.eyebrow}>Featured story</p>
        <p className={s.description}>{index === 3 ? "A closer look at matcha — its origins, craftsmanship, and the ritual that turns a simple cup into a mindful practice." : article.intro}</p>
        <div className={s.bottom}>
          <div className={s.meta}><span>{story.label}</span><span>{Math.max(1, Math.ceil(words / 160))} min read</span><span className={s.dot} aria-hidden="true" /></div>
          <h2 className={s.title}><Link href={`/blog/${story.slug}`} aria-label={`Read ${article.title}`}>{story.title}</Link></h2>
        </div>
      </div>
      <Link className={s.photo} href={`/blog/${story.slug}`} aria-label={`Read ${article.title}`} tabIndex={-1}>
        {story.image ? <svg key={story.slug} viewBox="0 0 600 727" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <image href={story.image} width="600" height="727" preserveAspectRatio="xMidYMid slice" />
        </svg> : <svg viewBox="921 1 602 725" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* Photo window from the supplied reference, kept separate from the live typography. */}
          <image href="/matcha/907782C4-8521-40FE-A9A6-F47C2EDE8AA8.jpg" width="1524" height="727" />
        </svg>}
      </Link>
          </div>
          </div>
        </div>
      </Fragment>;
    })}
  </section>;
}
