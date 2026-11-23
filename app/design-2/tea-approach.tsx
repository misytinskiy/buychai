import Image from "next/image";
import Link from "next/link";
import { teas } from "./teas";
import cup from "../../public/design-2/section2/3.png";
import s from "./tea-approach.module.css";

const principles = [
  { title: "Вкус", image: teas[0].image, alt: "Листовой чёрный чай", text: "От терпкого чёрного до нежного цветочного. Чай, который хочется рассматривать, вдыхать и пробовать.", link: "Найти свой вкус", href: "/design-2/catalog", style: s.leaves },
  { title: "Выбор", image: teas[2].image, alt: "Бутоны и лепестки роз", text: "Чистые вкусы, травы и смеси. Можно остаться с любимым — или каждый день открывать что-то новое.", link: "Посмотреть коллекцию", href: "/design-2/catalog", style: s.flowers },
  { title: "Ритуал", image: cup, alt: "Керамическая пиала", text: "Без особого повода и сложных правил. Немного листьев, горячая вода и несколько минут для себя.", link: "Начать с чашки", href: "/design-2/catalog", style: s.cup },
];

export default function TeaApproach() {
  return (
    <section className={s.section} lang="ru" aria-labelledby="tea-approach-heading">
      <span className={s.label}>О НАС<br />И О ЧАЕ</span>
      <header className={s.heading}>
        <h2 id="tea-approach-heading">Чай ближе,<br />чем кажется.</h2>
        <p>Мы за чай, который становится частью жизни. За любопытство к новым вкусам и удовольствие от простых вещей. Вот что для нас важно.</p>
      </header>
      <div className={s.rows}>
        {principles.map((item, index) => (
          <details className={s.row} name="tea-approach" key={item.title} open={index === 0}>
            <summary className={s.summary}>
              <span className={`${s.photo} ${item.style}`}><Image src={item.image} alt={item.alt} fill sizes="(max-width: 600px) 24vw, 14vw" /></span>
              <span className={s.number}>0{index + 1}</span>
              <span className={s.title}>{item.title}</span>
              <span className={s.toggle} aria-hidden="true" />
            </summary>
            <div className={s.description}>
              <p>{item.text}</p>
              <Link href={item.href}><span aria-hidden="true">↳</span> {item.link}</Link>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
