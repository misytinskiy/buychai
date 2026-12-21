import { Street } from "./audience-street";
import { getLocale } from "@/lib/i18n/server";
import ActionLink from "./action-link";
import s from "./audience.module.css";

const copy = {
  ru: {
    heading: "Для кого мы работаем",
    venues: ["Кофейни", "Бары", "Рестораны", "Лаунджи", "Отели", "Кейтеринг", "Кондитерские"],
    action: "Стать партнёром",
    message: "Здравствуйте! Хочу стать партнёром BUYCHAI.",
  },
  kk: {
    heading: "Біз кіммен жұмыс істейміз",
    venues: ["Кофеханалар", "Барлар", "Мейрамханалар", "Лаунждар", "Қонақүйлер", "Кейтеринг", "Кондитерлік үйлер"],
    action: "Серіктес болу",
    message: "Сәлеметсіз бе! BUYCHAI серіктесі болғым келеді.",
  },
  en: {
    heading: "Who we work with",
    venues: ["Cafés", "Bars", "Restaurants", "Lounges", "Hotels", "Caterers", "Patisseries"],
    action: "Become a partner",
    message: "Hi! I’d like to become a BUYCHAI partner.",
  },
};

// Each half keeps its own coordinate system so the street can wrap on phones.
const blocks = [
  { start: 0, width: 762, stops: [[201,478,322], [418,728,790], [621,452,322]] },
  { start: 762, width: 910, stops: [[887,672,790], [1062,320,243], [1298,654,778], [1503,366,245]] },
] as const;

export default async function Audience() {
  const content = copy[await getLocale()];
  return (
    <section className={s.section} aria-labelledby="audience-title">
      <h2 id="audience-title">{content.heading}</h2>
      <div className={s.panorama}>
        {blocks.map(({ start, width, stops }, side) => (
          <div key={start} className={s.block}>
            <Street east={side === 1} />
            <ul>
              {stops.map(([x, dot, end], index) => (
                <li key={x} className={dot > end ? s.above : s.below}
                  style={{ left: `${(x-start)/width*100}%`, top: `${Math.min(dot,end)/941*100}%`, height: `${Math.abs(dot-end)/941*100}%` }}>
                  <span>{content.venues[index + (side ? 3 : 0)]}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <ActionLink href={`https://wa.me/77758677096?text=${encodeURIComponent(content.message)}`}
         target="_blank" rel="noopener noreferrer">{content.action}</ActionLink>
    </section>
  );
}
