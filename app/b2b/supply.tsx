"use client";

import SupplyArt from "./supply-art";
import FoldingSteps from "../components/folding-steps";
import { useState } from "react";
import { useTranslation } from "@/lib/i18n/client";
import ActionLink from "./action-link";
import s from "./supply.module.css";

const artwork = ["selection", "import", "stock", "delivery"];

const copy = {
  ru: {
    title: "От хорошего листа — к хорошей чашке.",
    action: "Выбрать чай",
    steps: [
      ["Отбор", "Тщательно отбираем чай", "Пробуем разные образцы и выбираем те, что лучше всего раскрывают вкус каждого сорта."],
      ["Импорт", "Сами импортируем чай", "Работаем напрямую с производителями, чтобы предлагать вам чай по выгодным ценам."],
      ["Поставки", "Обеспечиваем стабильные поставки", "Регулярно привозим свежий чай, следим за условиями хранения и обновляем ассортимент."],
      ["Доставка", "Быстро доставляем", "Доставляем чай по Алматы и отправляем заказы в другие города Казахстана."],
    ],
  },
  kk: {
    title: "Жақсы шай сапалы жапырақтан басталады.",
    action: "Шай таңдау",
    steps: [
      ["Іріктеу", "Шайды мұқият таңдаймыз", "Түрлі үлгілердің дәмін татып, әр сұрыптың дәмін барынша ашатындарын таңдаймыз."],
      ["Импорт", "Шайды өзіміз импорттаймыз", "Сізге шайды тиімді бағамен ұсыну үшін өндірушілермен тікелей жұмыс істейміз."],
      ["Жабдықтау", "Шайды тұрақты жеткіземіз", "Жаңа шайды үнемі әкеліп, сақтау жағдайын қадағалаймыз және ассортиментті жаңартамыз."],
      ["Жеткізу", "Тез жеткіземіз", "Алматы ішінде шайды жеткізіп береміз, Қазақстанның басқа қалаларына тапсырыстарды жөнелтеміз."],
    ],
  },
  en: {
    title: "A good cup starts with a good leaf.",
    action: "Choose tea",
    steps: [
      ["Selection", "We taste every tea", "We compare samples and choose the ones that best express the character of each variety."],
      ["Import", "We import directly", "We work directly with producers to offer you competitive prices."],
      ["Supply", "We keep you stocked", "We bring in fresh tea regularly, monitor storage conditions and refresh our range."],
      ["Delivery", "We deliver quickly", "We deliver across Almaty and ship orders to other cities in Kazakhstan."],
    ],
  },
} as const;

export function SupplyScroll() {
  const { locale } = useTranslation();
  const { title, steps, action } = copy[locale];

  return (
    <FoldingSteps id="supply-scroll">
      <h2 id="supply-scroll-title" className={s.scrollTitle}>[ {title} ]</h2>
      <ol className={`tea-steps-list ${s.scrollList}`}>
        {steps.map(([label, heading, description], index) => (
          <li className="tea-step" key={artwork[index]} style={{ zIndex: index + 1 }}>
            <span className="tea-step-number" aria-hidden="true">0{index + 1}</span>
            <h3>{label}</h3>
            <p className="tea-step-description">{description}</p>
            <div className="tea-step-details">
              <p>[&nbsp;{heading}&nbsp;]</p>
              {index === steps.length - 1 && (
                <ActionLink href="/catalog">{action}</ActionLink>
              )}
            </div>
          </li>
        ))}
      </ol>
    </FoldingSteps>
  );
}

export default function Supply() {
  const { locale } = useTranslation();
  const { title, steps, action } = copy[locale];
  const [active, setActive] = useState(0);

  return (
    <section id="supply" className={`tea-steps ${s.track}`} aria-labelledby="supply-title">
      <div className={s.section}>
        <h2 id="supply-title">[ {title} ]</h2>
        <ol>
          {steps.map(([label, heading, description], index) => {
            const open = active === index;
            return (
              <li key={artwork[index]} data-open={open}>
                <h3>
                  <button type="button" onClick={() => setActive(index)}
                    aria-expanded={open} aria-disabled={open} aria-controls={`supply-detail-${index}`}>
                    <span aria-hidden="true">0{index + 1}</span>
                    {label}
                  </button>
                </h3>
                <div id={`supply-detail-${index}`} className={s.detail} aria-hidden={!open}>
                  <div className={s.content}>
                    <strong>{heading}</strong>
                    <p>{description}</p>
                    {index === steps.length - 1 && (
                      <ActionLink href="/catalog" tabIndex={open ? 0 : -1}>{action}</ActionLink>
                    )}
                    <div className={s.art}>
                      <SupplyArt index={index} />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
