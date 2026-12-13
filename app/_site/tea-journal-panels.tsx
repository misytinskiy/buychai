"use client";
import {useTranslation} from "@/lib/i18n/client";


import { useState } from "react";
import Link from "next/link";
import s from "./tea-journal-panels.module.css";

const stories = [
  { slug: "the-art-of-matcha", title: "The art of matcha", description: "From origin and craftsmanship to the ritual of preparation — a closer look at the tea that bridges tradition and modern life.", crop: "44 122 635 382", tone: "lime" },
  { slug: "origins-japan", title: "Origins: Japan", description: "A journey through Japan’s tea regions, from historic estates to hidden hills.", crop: "735 122 277 350", tone: "charcoal" },
  { slug: "tea-and-mindfulness", title: "Tea & mindfulness", description: "How a simple cup of tea can support focus, presence, and a calmer mind.", crop: "1059 122 277 350", tone: "pink" },
  { slug: "cold-brew-teas", title: "Cold brew teas", description: "Refreshing recipes and unexpected flavor pairings for warm days.", crop: "1379 122 269 350", tone: "cream" },
];

export default function TeaJournalPanels() {
 const {t:translate,locale}=useTranslation();

  const [active, setActive] = useState(0);
  return <section className={s.section} aria-label={translate("Истории к чаю")} lang={locale}>
    <div className={s.panels} onMouseLeave={() => setActive(0)}>
      {stories.map((story, index) => <Link key={story.slug} href={`/blog/${story.slug}`} className={s.panel}
        data-tone={story.tone} data-active={active === index}
        onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)}>
        <div className={s.photo}>
          {/* Temporary photo windows from the supplied reference; replace with standalone originals when available. */}
          <svg viewBox={story.crop} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
            <image href="/matcha/10499442-5820-4875-9077-F0793A829406.PNG" width="1672" height="941" />
          </svg>
        </div>
        <h2>{translate(story.title)}</h2>
        <p>{translate(story.description)}</p>
        <span className={s.arrow} aria-hidden="true"><svg viewBox="0 0 32 48" fill="none"><path d="M16 3v39M4 30l12 13 12-13" /></svg></span>
      </Link>)}
    </div>
  </section>;
}
