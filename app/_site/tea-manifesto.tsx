"use client";
import {useTranslation} from "@/lib/i18n/client";


import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import TeaObject from "./tea-object";
import teapot from "../../public/design-2/section2/1.png";
import leaves from "../../public/design-2/section2/2.png";
import cup from "../../public/design-2/section2/3.png";
import petals from "../../public/design-2/section2/4.png";
import blend from "../../public/design-2/section2/5.png";
import styles from "./tea-manifesto.module.css";

gsap.registerPlugin(useGSAP);

// Editorial adaptations: each language has five complete, similarly sized lines.
// The split marks the position of the interactive tea object, not a translation key.
const manifesto = {
  ru: [
    ['Сегодня', '— нежный улун'],
    ['Завтра — любимый', 'пуэр'],
    ['Потом', '— чай с жасмином'],
    ['Каждый день —', 'свой чай'],
    ['Найдите время для', 'себя'],
  ],
  kk: [
    ['Бүгін', '— хош иісті шай'],
    ['Ертең — бір кесе', 'пуэр'],
    ['Жасминнің', 'жұпар иісі'],
    ['Әр күннің өз', 'дәмі бар'],
    ['Өзіңізге уақыт', 'бөліңіз'],
  ],
  en: [
    ['Today', 'is made for oolong'],
    ['Tomorrow, a little', 'pu-erh'],
    ['Then,', 'a touch of jasmine'],
    ['A different tea', 'each day'],
    ['A little more time for', 'you'],
  ],
} as const;

const objects = [
  { src: leaves, label: 'Move the oolong tea leaves', rotation: -5, className: styles.leaves },
  { src: cup, label: 'Rock the tea bowl', rotation: 8, className: styles.cup },
  { src: petals, label: 'Turn the flower petals', rotation: 16, className: styles.petals },
  { src: teapot, label: 'Tilt the teapot', rotation: -14, className: styles.teapot, steam: true },
  { src: blend, label: 'Turn the tea blend', rotation: -18, className: styles.blend },
];

export default function TeaManifesto() {
  const { locale } = useTranslation();
  const section = useRef<HTMLElement>(null);

  useGSAP(() => {
    const heading = section.current?.querySelector<HTMLElement>(`.${styles.text}`);
    if (!heading) return;
    // Measure actual rendered glyphs, including Kazakh fallback glyphs. Keep
    // tracking fixed and fit each balanced line by its font size instead.
    const fitLines = () => {
      heading.querySelectorAll<HTMLElement>(`.${styles.line}`).forEach(line => {
        line.style.fontSize = '100px';
        const children = Array.from(line.children) as HTMLElement[];
        const occupied = children.reduce((sum, child) => {
          const style = getComputedStyle(child);
          return sum + parseFloat(style.width) + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
        }, 0);
        const gap = parseFloat(getComputedStyle(line).columnGap);
        const naturalWidth = occupied + gap * (children.length - 1);
        if (naturalWidth > 0) line.style.fontSize = `${100 * line.clientWidth / naturalWidth}px`;
      });
    };
    let previousWidth = 0;
    fitLines();
    const observer = new ResizeObserver(entries => {
      const width = entries[0]?.contentRect.width ?? 0;
      if (Math.abs(width - previousWidth) < .5) return;
      previousWidth = width;
      fitLines();
    });
    observer.observe(heading);
    let disposed = false;
    void document.fonts.ready.then(() => { if (!disposed) fitLines(); });
    return () => { disposed = true; observer.disconnect(); };
  }, { scope: section, dependencies: [locale], revertOnUpdate: true });

  return <section ref={section} className={styles.section} lang={locale} aria-labelledby="tea-manifesto-title">
    <h2 id="tea-manifesto-title" className={styles.text}>
      {manifesto[locale].map(([before, after], index) => <span className={styles.line} key={`${locale}-${index}`}>
        <span className={styles.words}>{before}</span>{' '}
        <TeaObject {...objects[index]} sizes="18vw" />{' '}
        <span className={styles.words}>{after}</span>
      </span>)}
    </h2>
  </section>;
}
