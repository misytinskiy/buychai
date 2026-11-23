import Image from "next/image";
import Link from "next/link";
import { teas } from "./teas";
import s from "./tea-grid.module.css";

export default function TeaGrid() {
  return (
    <section className={s.section} lang="ru" aria-label="Коллекция чая">
      <div className={s.grid}>
        {teas.slice(0, 4).map(tea => (
          <Link key={tea.slug} href={`/design-2/catalog#${tea.slug}`} className={s.card}>
            <div className={s.photo}>
              <Image src={tea.image} alt={tea.name} fill sizes="(max-width: 600px) 65vw, 33vw" />
            </div>
            <div className={s.caption}>
              <div><h2>{tea.name}</h2><p>{tea.kind}</p></div>
              <span className={s.note}>{tea.note}</span>
              <span className={s.arrow} aria-hidden="true">↗</span>
            </div>
          </Link>
        ))}
      </div>
      <Link className={s.catalog} href="/design-2/catalog">Смотреть весь чай <span aria-hidden="true">↗</span></Link>
    </section>
  );
}
