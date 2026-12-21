"use client";

import Image from "next/image";
import { useTranslation } from "@/lib/i18n/client";
import ActionLink from "./action-link";
import s from "./services.module.css";

// Anchor coordinates use the same drawing units as service-bar.svg.
const services = [
  { key: "retail", number: "05", y: 221, dot: [743, 263] },
  { key: "training", number: "04", y: 369, dot: [781, 414] },
  { key: "station", number: "03", y: 529, dot: [749, 597] },
  { key: "menu", number: "02", y: 679, dot: [835, 737] },
  { key: "tasting", number: "01", y: 818, dot: [765, 865] },
] as const;
const copy = {
  ru: {
    title: "Под ваш формат.",
    tasting: ["Чай и дегустация", "Подберём чай под вкусы гостей."],
    menu: ["Чайная карта", "Составим меню и опишем вкусы."],
    station: ["Посуда и рабочее место", "Подберём посуду и инвентарь."],
    training: ["Обучение команды", "Бесплатно для партнёров."],
    retail: ["Чай на полку", "Соберём ассортимент для продажи."],
    action: "Записаться на обучение",
    message: "Здравствуйте! Хочу записать команду нашего заведения на обучение по приготовлению чая. Подскажите, пожалуйста, ближайшие даты.",
  },
  kk: {
    title: "Сіздің форматыңызға сай.",
    tasting: ["Шай және дәм тату", "Қонақтардың талғамына сай шай таңдаймыз."],
    menu: ["Шай мәзірі", "Мәзір жасап, шайдың дәмін сипаттаймыз."],
    station: ["Ыдыс пен жұмыс орны", "Ыдыс пен құралдарды таңдаймыз."],
    training: ["Команданы оқыту", "Серіктестер үшін тегін."],
    retail: ["Сатуға арналған шай", "Сатуға арналған шай түрлерін таңдаймыз."],
    action: "Оқуға жазылу",
    message: "Сәлеметсіз бе! Командамызды шай дайындау бойынша оқуға жазғым келеді. Жақын күндерді айта аласыз ба?",
  },
  en: {
    title: "Tailored to you.",
    tasting: ["Tea tasting", "We’ll match teas to your guests’ tastes."],
    menu: ["Tea menu", "We’ll write the menu and tasting notes."],
    station: ["Teaware and bar setup", "We’ll select your teaware and tools."],
    training: ["Team training", "Free for partners."],
    retail: ["Tea for retail", "We’ll curate a selection for your shelves."],
    action: "Book a training session",
    message: "Hi! I’d like to book tea training for our team. What dates are available?",
  },
};

export default function Services() {
  const { locale } = useTranslation();
  const content = copy[locale];
  return (
    <section id="services" className={s.section} aria-labelledby="services-title">
      <div className={s.layout}>
        <h2 id="services-title">{content.title}</h2>
        <div className={s.drawing} aria-hidden="true">
          <Image src="/b2b/service-bar.svg" alt="" width={880} height={941} unoptimized />
          {services.map(({ key, number, dot }) => (
            <span key={key} style={{ top: `${dot[1] / 941 * 100}%` }}>{number}</span>
          ))}
        </div>
        <svg className={s.lines} viewBox="0 0 1672 941" aria-hidden="true">
          {services.map(({ key, y, dot: [x, end] }) => (
            <g key={key}>
              <path d={`M600 ${y} L${x} ${end}`} stroke="currentColor" strokeWidth="1.5" />
              <circle cx={x} cy={end} r="4.5" fill="currentColor" />
            </g>
          ))}
        </svg>
        <ol reversed className={s.list}>
          {services.map(({ key, number, y }) => (
            <li key={key} style={{ top: `${y / 941 * 100}%` }}>
              <span aria-hidden="true">{number}</span>
              <div>
                <h3>{content[key][0]}</h3>
                <p>{content[key][1]}</p>
                {key === "training" && (
                  <ActionLink href={`https://wa.me/77758677096?text=${encodeURIComponent(content.message)}`}
                     target="_blank" rel="noopener noreferrer">{content.action}</ActionLink>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
