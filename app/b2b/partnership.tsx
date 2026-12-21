import { getLocale } from "@/lib/i18n/server";
import ActionLink from "./action-link";
import s from "./partnership.module.css";

const copy = {
  ru: {
    title: "Условия сотрудничества.",
    terms: [
      ["Оптовые цены", "Для партнёров — специальный прайс и скидки."],
      ["Обучение команды", "Бесплатно для партнёров."],
      ["Доставка", "По Алматы и в другие города Казахстана."],
    ],
    join: "Стать партнёром",
    message: "Здравствуйте! Хочу стать партнёром BUYCHAI.",
    account: "Войти в кабинет",
  },
  kk: {
    title: "Серіктестік шарттары.",
    terms: [
      ["Көтерме бағалар", "Серіктестерге арнайы бағалар мен жеңілдіктер ұсынамыз."],
      ["Команданы оқыту", "Серіктестер үшін тегін."],
      ["Жеткізу", "Алматыға және Қазақстанның басқа қалаларына жеткіземіз."],
    ],
    join: "Серіктес болу",
    message: "Сәлеметсіз бе! BUYCHAI серіктесі болғым келеді.",
    account: "Кабинетке кіру",
  },
  en: {
    title: "Partnership terms.",
    terms: [
      ["Wholesale prices", "Special pricing and discounts for partners."],
      ["Team training", "Free for partners."],
      ["Delivery", "Across Almaty and to other cities in Kazakhstan."],
    ],
    join: "Become a partner",
    message: "Hi! I’d like to become a BUYCHAI partner.",
    account: "Sign in",
  },
};

export default async function Partnership() {
  const content = copy[await getLocale()];
  return (
    <section id="partnership" className={s.section} aria-labelledby="partnership-title">
      <h2 id="partnership-title">{content.title}</h2>
      <ul className={s.terms}>
        {content.terms.map(([title, details]) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{details}</p>
          </li>
        ))}
      </ul>
      <div className={s.actions}>
        <ActionLink href={`https://wa.me/77758677096?text=${encodeURIComponent(content.message)}`}
           target="_blank" rel="noopener noreferrer">{content.join}</ActionLink>
        <ActionLink href="/account">{content.account}</ActionLink>
      </div>
    </section>
  );
}
