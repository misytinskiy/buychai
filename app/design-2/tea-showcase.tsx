import Image from "next/image";
import Link from "next/link";
import { teas } from "./teas";
import s from "./tea-showcase.module.css";

export default function TeaShowcase() {
  return (
    <section className={s.section} lang="ru" aria-labelledby="tea-showcase-title">
      <div className={s.header}>
        <h2 id="tea-showcase-title">Выберите<br />свой чай.</h2>
        <Link className={s.catalog} href="/design-2/catalog">Весь каталог <span aria-hidden="true">↗</span></Link>
      </div>
      <div className={s.products}>
        {teas.slice(0, 3).map(tea => (
          <Link key={tea.slug} href={`/design-2/catalog#${tea.slug}`} className={s.product}>
            <div className={s.photo}>
              <Image src={tea.image} alt={tea.name} fill sizes="(max-width: 600px) 88vw, 30vw" />
            </div>
            <div className={s.caption}>
              <p>{tea.kind}</p>
              <h3>{tea.name} <span aria-hidden="true">↗</span></h3>
            </div>
          </Link>
        ))}
      </div>
      <p className={s.signature}>ЧАЙ НА КАЖДЫЙ ДЕНЬ</p>
    </section>
  );
}
