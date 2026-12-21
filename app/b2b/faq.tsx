import { getLocale } from "@/lib/i18n/server";
import s from "./faq.module.css";

const copy = {
  ru: {
    title: "Частые вопросы.",
    items: [
      ["Как начать сотрудничество?", "Нажмите «Стать партнёром» ниже и напишите нам в WhatsApp. Расскажите, в каком вы городе, какое у вас заведение и какой чай хотите предложить гостям."],
      ["Можно попробовать чай до заказа?", "Да, мы проведём дегустацию и поможем выбрать сорта с учётом вашего меню и вкусов гостей."],
      ["Что нужно для запуска чайного бара?", "Для начала определимся с сортами и способами заваривания. Затем подберём посуду и инвентарь, составим чайную карту и обучим команду."],
      ["Как записать бариста на обучение?", "Нажмите «Записаться на обучение» в разделе «Под ваш формат» и уточните ближайшие даты в WhatsApp. Для партнёров обучение бесплатное."],
      ["Можно заказать чай для продажи в заведении?", "Да, поможем собрать ассортимент для полки, чтобы гости могли купить понравившийся чай домой."],
      ["Вы доставляете за пределы Алматы?", "Да, отправляем заказы в другие города Казахстана. Напишите нам в WhatsApp, в какой город нужна доставка, чтобы уточнить сроки и стоимость."],
    ],
  },
  kk: {
    title: "Жиі қойылатын сұрақтар.",
    items: [
      ["Серіктестікті қалай бастауға болады?", "Төмендегі «Серіктес болу» сілтемесін басып, бізге WhatsApp арқылы жазыңыз. Қай қалада екеніңізді, мекемеңіздің түрін және қонақтарға қандай шай ұсынғыңыз келетінін айтыңыз."],
      ["Тапсырыс бермес бұрын шайдың дәмін татуға бола ма?", "Иә, шайдың дәмін татып көруге мүмкіндік береміз. Мәзіріңіз бен қонақтардың талғамына сай шай түрлерін таңдауға көмектесеміз."],
      ["Шай барын ашу үшін не қажет?", "Алдымен шай түрлері мен демдеу тәсілдерін анықтаймыз. Содан кейін ыдыс-аяқ пен құралдарды таңдап, шай мәзірін жасап, команданы оқытамыз."],
      ["Баристаны оқуға қалай жазуға болады?", "«Сіздің форматыңызға сай» бөліміндегі «Оқуға жазылу» сілтемесін басып, жақын күндерді WhatsApp арқылы нақтылаңыз. Серіктестер үшін оқу тегін."],
      ["Мекемеде сатуға арналған шайға тапсырыс бере аламын ба?", "Иә, қонақтар ұнаған шайын үйге сатып ала алуы үшін сөреге қоятын шай түрлерін таңдауға көмектесеміз."],
      ["Алматыдан басқа қалаларға жеткізесіздер ме?", "Иә, Қазақстанның басқа қалаларына да жібереміз. Жеткізу мерзімі мен құнын білу үшін WhatsApp арқылы қалаңызды жазыңыз."],
    ],
  },
  en: {
    title: "Frequently asked questions.",
    items: [
      ["How do we become a partner?", "Click “Become a partner” below to message us on WhatsApp. Tell us your city, what kind of venue you run and which teas you’d like to serve."],
      ["Can we taste the tea before ordering?", "Yes. We’ll arrange a tasting and help you choose teas that suit your menu and your guests’ tastes."],
      ["What do we need to set up a tea bar?", "We’ll start by choosing teas and brewing methods. Then we’ll help you select teaware and equipment, write the menu and train your team."],
      ["How do we book barista training?", "Use the training link in the section above to ask about upcoming dates on WhatsApp. Training is free for partners."],
      ["Can we also sell tea at our venue?", "Yes. We’ll help you select a retail range so guests can take home the teas they enjoy."],
      ["Do you deliver outside Almaty?", "Yes. We ship to other cities in Kazakhstan. Send us your city on WhatsApp for delivery times and costs."],
    ],
  },
};

export default async function Faq() {
  const { title, items } = copy[await getLocale()];
  return (
    <section id="faq" className={s.section} aria-labelledby="faq-title">
      <h2 id="faq-title">{title}</h2>
      {items.map(([question, answer]) => (
        <details key={question} name="partner-faq">
          <summary>{question}<span aria-hidden="true" className={s.icon} /></summary>
          <div className={s.answer}><p>{answer}</p></div>
        </details>
      ))}
    </section>
  );
}
