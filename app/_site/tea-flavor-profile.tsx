"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/lib/i18n/client";
import { axes, exampleScores, tastingScores, teaCharacters } from "./tea-character";
import type { Tea } from "./teas";
import s from "./tea-flavor-profile.module.css";

const copy = {
  ru: {
    profile: "Вкусовой профиль", demo: "Пример", heading: ["Характер", "чая."],
    notes: "Ноты вкуса", chamomile: { Цветочный: "Цветочный аромат", Травяной: "Свежая трава", Мягкий: "Мягкое послевкусие" },
    labels: ["Сладость", "Горечь", "Терпкость", "Плотность", "Послевкусие", "Аромат"],
    hints: ["Насколько сладким кажется настой", "Насколько заметен горький вкус", "Как сильно вяжет во рту", "Насколько густым ощущается настой", "Как долго сохраняется вкус после глотка", "Насколько выражен аромат настоя"],
  },
  kk: {
    profile: "Дәм бейіні", demo: "Үлгі", heading: ["Шайдың", "сипаты."],
    notes: "Дәм реңктері", chamomile: { Цветочный: "Гүл хош иісі", Травяной: "Балғын шөп", Мягкий: "Жұмсақ соңғы дәм" },
    labels: ["Тәттілік", "Ащылық", "Кермектік", "Қоюлық", "Кейінгі дәм", "Хош иіс"],
    hints: ["Шайдың тәттілігі қаншалықты сезіледі", "Ащы дәм қаншалықты сезіледі", "Ауызды қаншалықты қуырады", "Шай қаншалықты қою сезіледі", "Дәм ауызда қанша уақыт сақталады", "Шайдың хош иісі қаншалықты айқын"],
  },
  en: {
    profile: "Taste profile", demo: "Example", heading: ["Tea", "character."],
    notes: "Tasting notes", chamomile: { Цветочный: "Floral aroma", Травяной: "Fresh grass", Мягкий: "Smooth finish" },
    labels: ["Sweetness", "Bitterness", "Astringency", "Body", "Finish", "Aroma"],
    hints: ["How sweet the tea tastes", "How noticeable the bitter taste is", "How dry your mouth feels after a sip", "How full the tea feels in your mouth", "How long the taste lingers after a sip", "How pronounced the aroma is"],
  },
};

function NoteIcon({ note }: { note: string }) {
  let shape;
  if (/цветоч|аромат/i.test(note)) {
    shape = Array.from({ length: 6 }, (_, i) => (
      <path key={i} transform={`rotate(${i * 60} 24 24)`}
        d="M24 21C21 21 17 11 19 7a5.6 5.6 0 0 1 10 0c2 4-2 14-5 14Z" />
    ));
  } else if (/трав|лист|чай|улун|почеч|пуэр/i.test(note)) {
    shape = <path d="M5 44C5 8 30 11 44 4 40 35 28 34 10 41Q22 23 33 16 17 24 7 44Z" />;
  } else if (/мягк|слив|лёгк|тёпл|умами|освеж/i.test(note)) {
    shape = [0, 12].map(y => <path key={y} transform={`translate(0 ${y})`}
      d="M1 21C17 1 31 29 47 14 31 36 17 9 1 21Z" />);
  } else if (/медов|слад|настой/i.test(note)) {
    shape = <path d="M24 3C22 12 9 22 9 30a15 15 0 0 0 30 0C39 22 26 12 24 3Z" />;
  } else if (/фрукт|кислин/i.test(note)) {
    shape = <path d="M24 15Q24 2 40 3Q38 15 24 15M24 17C-2 6 5 46 21 44Q24 43 27 44C43 46 50 6 24 17" />;
  } else if (/порош|зерн|купаж/i.test(note)) {
    shape = [12, 24, 36].flatMap(x => [12, 24, 36].map(y =>
      <circle key={x * 100 + y} cx={x} cy={y} r="4.7" />));
  } else {
    shape = <path d="M24 2Q27 21 46 24Q27 27 24 46Q21 27 2 24Q21 21 24 2" />;
  }
  return <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">{shape}</svg>;
}

function point(index: number, value: number) {
  const angle = index * Math.PI / 3;
  return [Math.round(100 * value * Math.sin(angle)) / 5, -Math.round(100 * value * Math.cos(angle)) / 5];
}

export default function TeaFlavorProfile({ tea }: { tea: Tea }) {
  const { t, locale } = useTranslation();
  const text = copy[locale];
  const notes = teaCharacters(tea);
  const phrases: Record<string, string> = tea.slug === "romashka" ? text.chamomile : {};
  const scores = tastingScores[tea.id];
  const values = scores ?? exampleScores;
  const chart = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const node = chart.current;
    if (!node || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.classList.add(s.visible);
        observer.disconnect();
      }
    }, { threshold: .2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [tea.id]);

  if (!notes.length) return null;
  const points = axes.map((axis, i) => point(i, values[axis]));
  return (
    <section className={s.section} aria-labelledby="tea-flavor-title">
      <header><span>buychai / {text.profile}</span>{!scores && <span>{text.demo}</span>}</header>
      <div className={s.layout}>
        <div>
          <h2 id="tea-flavor-title">{text.heading[0]}<br />{text.heading[1]}</h2>
          <h3>{text.notes}</h3>
          <ul>{notes.map(note => (
            <li key={note}>
              <NoteIcon note={note} />
              <span>{phrases[note] ?? t(note)}</span>
            </li>
          ))}</ul>
        </div>
        <figure aria-label={scores ? text.profile : text.demo}>
          <div className={s.chart} ref={chart} key={tea.id} onMouseLeave={() => setActive(null)}>
            <svg viewBox="-105 -105 210 210" aria-hidden="true">
              {[1, 2, 3, 4, 5].map(level => (
                <polygon key={level} points={axes.map((_, i) => point(i, level)).join(" ")} />
              ))}
              {axes.map((axis, i) => {
                const [x, y] = point(i, 5);
                return <line key={axis} x2={x} y2={y} />;
              })}
              <g className={s.shape}>
                <polygon points={points.join(" ")} />
                {points.map(([x, y], i) => (
                  <circle key={axes[i]} cx={x} cy={y} r={active === i ? 4.7 : 3.2}
                    onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} />
                ))}
              </g>
            </svg>
            {axes.map((axis, i) => (
              <button type="button" key={axis} aria-label={`${text.labels[i]} ${values[axis]}/5. ${text.hints[i]}`}
                data-active={active === i} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
                onClick={() => setActive(i)} onBlur={() => setActive(null)}
                onKeyDown={event => { if (event.key === "Escape") setActive(null); }}>
                <span>{text.labels[i]}</span>
                <small>{values[axis]}/5</small>
              </button>
            ))}
          </div>
          <figcaption>{active !== null && text.hints[active]}</figcaption>
        </figure>
      </div>
    </section>
  );
}
