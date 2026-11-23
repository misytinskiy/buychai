"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import catalog from "./tea-catalog.module.css";
import styles from "./tea-journal.module.css";

const stories = [
  {
    title: "When leaves open",
    category: "Leaves",
    image: "leaves",
    text: "Lift the lid after the first steep. A rolled leaf may still be folded at its centre, while the edges have already softened. Set one leaf on a pale saucer and compare it with a dry one. Brew the rest again and look at how much room the leaves take up now.",
  },
  {
    title: "One tea, three steepings",
    category: "Brewing",
    image: "cups",
    text: "Set out three small cups and steep the same leaves three times, keeping a little of each infusion. Taste them side by side once they are cool enough. Which cup has the clearest aroma? Which leaves a flavour that lingers? Next time, adjust the steeping time of just one cup and taste again.",
  },
  {
    title: "Tools for a daily cup",
    category: "Objects",
    image: "infuser",
    text: "Choose an infuser with enough room for your leaves to open. Rest it in your favourite cup, add the leaves and pour water through them. When the tea tastes right to you, lift the infuser onto a saucer. Empty and rinse it after your last steep, before the leaves dry against the mesh.",
  },
];

export default function TeaJournal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [article, setArticle] = useState<(typeof stories)[number] | null>(null);

  function open(story: typeof article) {
    setArticle(story);
    dialog.current?.showModal();
  }

  return (
    <section id="design-four-journal" className={styles.section} aria-labelledby="journal-heading">
      <h2 id="journal-heading" className={styles.heading}>Tea Journal</h2>
      <div className={styles.grid}>
        {stories.map(story => (
          <button key={story.image} className={catalog.card} onClick={() => open(story)}>
            <Image className={styles.photo} src={`/design4/journal/${story.image}.webp`}
              width={352} height={440} sizes="(max-width: 700px) 50vw, 25vw" alt="" />
            <span className={styles.title}>{story.title}</span>
            <span className={styles.tag}>{story.category}</span>
          </button>
        ))}
        <div className={catalog.lastCard}>
          <button className={catalog.circle} onClick={() => open(null)}>
            All<br />stories <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
      <dialog ref={dialog} className={catalog.dialog} aria-labelledby="journal-dialog-title">
        <button className={catalog.close} onClick={() => dialog.current?.close()} aria-label="Close journal">×</button>
        <h2 id="journal-dialog-title">{article?.title ?? "All stories"}</h2>
        {article ? <p>{article.text}</p> : (
          <div className={catalog.links}>
            {stories.map(story => (
              <button key={story.image} onClick={() => setArticle(story)}>
                {story.title}<span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        )}
      </dialog>
    </section>
  );
}
