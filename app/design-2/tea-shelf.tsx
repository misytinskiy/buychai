import Image from "next/image";
import Link from "next/link";
import { teas } from "./teas";
import s from "./tea-shelf.module.css";

export default function TeaShelf() {
  return (
    <section className={s.section} lang="ru" aria-labelledby="tea-shelf-heading">
      <header className={s.heading}>
        <h2 id="tea-shelf-heading">Начните с этих.</h2>
        <Link href="/design-2/catalog">Весь чай <span aria-hidden="true">↗</span></Link>
      </header>
      <div className={s.grid}>
        {teas.slice(0, 4).map((tea, index) => (
          <article className={s.card} key={tea.slug}>
            <Link href={`/design-2/catalog#${tea.slug}`} className={s.photo} aria-label={tea.name}>
              <span className={s.category}>{tea.kind}</span>
              <Image src={tea.image} alt={tea.name} fill sizes="(max-width: 600px) 90vw, (max-width: 900px) 60vw, 35vw" />
              <span className={s.number}>0{index + 1}</span>
            </Link>
            <div className={s.caption}><h3>{tea.name}</h3><span>{tea.note}</span></div>
            <Link className={s.button} href={`/design-2/catalog#${tea.slug}`}>Выбрать чай <span aria-hidden="true">↗</span></Link>
          </article>
        ))}
      </div>
    </section>
  );
}
