"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/lib/i18n/client";
import { createGlobe } from "./tea-globe";
import ActionLink from "./action-link";
import s from "./geography.module.css";

// Country markers are representative, except for the documented Shizuoka origin.
const origins = [
  {
    slug: "osmantus", lat: 33, lon: 105,
    ru: ["Китай", "Османтус", "Нежный цветочный аромат для чайных купажей.", "Китай"],
    kk: ["Қытай", "Османтус", "Шай қоспаларына арналған нәзік гүл хош иісі.", "Қытай"],
    en: ["China", "Osmanthus", "A delicate floral aroma for tea blends.", "China"],
  },
  {
    slug: "sencha-asamushi", lat: 34.98, lon: 138.38,
    ru: ["Япония", "Сенча Асамуши", "Свежая зелень и мягкий вкус умами.", "Сидзуока"],
    kk: ["Жапония", "Сенча Асамуши", "Балғын көк шөп, сәл тәттілік пен жұмсақ умами дәмі.", "Сидзуока"],
    en: ["Japan", "Sencha Asamushi", "Fresh greens, a hint of sweetness and mellow umami.", "Shizuoka"],
  },
  {
    slug: "karkade", lat: 26.8, lon: 30.8,
    ru: ["Египет", "Каркаде", "Рубиновый настой гибискуса с яркой кислинкой.", "Египет"],
    kk: ["Мысыр", "Каркаде", "Айқын қышқыл дәмі бар лағыл түсті гибискус тұнбасы.", "Мысыр"],
    en: ["Egypt", "Hibiscus", "A ruby-red infusion with a bright, tangy finish.", "Egypt"],
  },
  {
    slug: "romashka", lat: 58, lon: 90,
    ru: ["Россия", "Ромашка", "Мягкий цветочный настой без кофеина.", "Россия"],
    kk: ["Ресей", "Түймедақ", "Кофеинсіз жұмсақ гүл тұнбасы.", "Ресей"],
    en: ["Russia", "Chamomile", "A gentle, caffeine-free floral infusion.", "Russia"],
  },
];

const copy = {
  ru: ["География чая", "Выбрать чай"],
  kk: ["Шай географиясы", "Шай таңдау"],
  en: ["Tea origins", "Choose tea"],
};

export default function Geography() {
  const { locale } = useTranslation();
  const [selected, setSelected] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const globe = useRef<ReturnType<typeof createGlobe> | null>(null);
  const title = copy[locale][0].split(" ");

  useEffect(() => {
    const scene = createGlobe(stage.current!, origins, 1);
    globe.current = scene;
    return () => scene.destroy();
  }, []);

  function select(index: number) {
    setSelected(index);
    globe.current?.focus(index);
  }

  return (
    <section id="geography" className={s.section} aria-labelledby="geography-title">
      <h2 id="geography-title">{title[0]} <span>{title[1]}.</span></h2>
      <div ref={stage} className={s.stage}>
        <canvas aria-hidden="true" />
        {origins.map((origin, i) => (
          <button key={origin.slug} type="button" aria-label={origin[locale][3]}
            aria-pressed={selected === i} tabIndex={-1} hidden onClick={() => select(i)}>
            <span>{origin[locale][3]}</span>
          </button>
        ))}
      </div>
      <div className={s.tabs} role="group" aria-labelledby="geography-title">
        {origins.map((origin, i) => {
          const [country, tea, description] = origin[locale];
          const active = selected === i;
          return (
            <div key={origin.slug} className={s.row}>
              <h3>
                <button type="button" aria-expanded={active} aria-controls={`tea-${origin.slug}`}
                  onClick={() => select(i)}>
                  <span aria-hidden="true">0{i + 1}</span> {country}
                </button>
              </h3>
              <div id={`tea-${origin.slug}`} hidden={!active} className={s.info}>
                <strong>{tea}</strong>
                <p>{description}</p>
                <ActionLink prefetch={false} href={`/catalog/${origin.slug}`}>{copy[locale][1]}</ActionLink>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
