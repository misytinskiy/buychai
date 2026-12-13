"use client";
import {useTranslation} from "@/lib/i18n/client";


import Image from "next/image";
import { useRef, useState } from "react";
import cup from "../../public/design-2/aboutUsSection/3.png";
import gathering from "../../public/design-2/aboutUsSection/1.png";
import ritual from "../../public/design-2/aboutUsSection/2.png";
import s from "./tea-diptych.module.css";

const slides = [
  {
    label: "Для себя",
    title: "Заварить своё",
    text: "Выбирайте вкус для себя или создавайте напитки для гостей. У каждого чая может быть своя история.",
    image: cup,
    alt: "Чашка чая на небольшом деревянном столике",
  },
  {
    label: "Для гостей",
    title: "Удивить гостей",
    text: "Чай, травы и ингредиенты для напитков с вашим характером. Собирайте сочетания, за которыми гости захотят вернуться.",
    image: gathering,
    alt: "Две чашки чая и чайник на деревянном столе",
  },
  {
    label: "Для нового вкуса",
    title: "Открыть новое",
    text: "Сегодня — улун. Завтра — пуэр. Потом что-нибудь с жасмином. Хорошо, что впереди много дней и новых вкусов.",
    image: ritual,
    alt: "Чай и керамическая посуда на подносе",
  },
] as const;

export default function TeaDiptych() {
 const {t:translate,locale}=useTranslation();

  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const moving = useRef(false);
  const slide = slides[active];

  const move = (direction: number) => {
    if (moving.current) return;
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    moving.current = animate;
    setPrevious(animate ? active : null);
    setActive(current => (current + direction + slides.length) % slides.length);
  };

  return (
    <section id="about" className={s.section} lang={locale} aria-labelledby="tea-diptych-title">
      <div className={s.photo}>
        {slides.map((item, index) => (
          <div key={item.label} className={`${s.photoLayer} ${index === active ? s.photoActive : ""} ${index === previous ? s.photoPrevious : ""} ${index === active && previous !== null ? s.photoReveal : ""}`} aria-hidden={index !== active}
            onAnimationEnd={event => {
              if (event.target !== event.currentTarget || index !== active) return;
              moving.current = false;
              setPrevious(null);
            }}>
            <Image src={item.image} alt={translate(index === active ? item.alt : "")} fill sizes="(max-width: 600px) 100vw, 50vw" />
          </div>
        ))}
      </div>

      <div className={s.content}>
        <p className={s.eyebrow}>{translate("О BUYCHAI")}<span aria-hidden="true">/</span> {translate(slide.label)}</p>

        <div className={s.stories} aria-live="polite" aria-atomic="true">
          {slides.map((item, index) => (
            <div key={item.label} className={`${s.story} ${index === active ? s.storyActive : ""} ${index === previous ? s.storyLeaving : ""} ${index === active && previous !== null ? s.storyEntering : ""}`} aria-hidden={index !== active}>
              <h2 id={index === active ? "tea-diptych-title" : undefined} className={s.title}>
                {item.title.split(" ").map((word, wordIndex, words) => (
                  <span className={s.lineMask} key={word}><span className={s.line}>{translate(word)}{wordIndex === words.length - 1 && <span className={s.period}>.</span>}</span></span>
                ))}
              </h2>
              <div className={s.captionMask}><p className={s.caption}>{translate(item.text)}</p></div>
            </div>
          ))}
        </div>

        <div className={s.controls}>
          <span className={s.count} aria-label={translate(`Раздел ${active + 1} из ${slides.length}`)}>
            0{active + 1}<span className={s.countDivider}> / </span>0{slides.length}
          </span>
          <div className={s.arrows}>
            <button type="button" className={s.arrow} onClick={() => move(-1)} aria-label={translate("Предыдущий раздел")}>
              <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M26 16H6m0 0 8-8m-8 8 8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" className={s.arrow} onClick={() => move(1)} aria-label={translate("Следующий раздел")}>
              <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 16h20m0 0-8-8m8 8-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
