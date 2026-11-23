import Image from "next/image";
import Link from "next/link";
import { teas } from "./teas";
import s from "./tea-selection.module.css";

export default function TeaSelection({ full = false }: { full?: boolean }) {
  const selection = full ? teas : teas.slice(0, 4);
  return (
    <section className={`${s.section} ${full ? "" : s.preview}`} lang="ru" aria-labelledby="tea-selection-heading">
      <div className={s.eyebrow}>
        <span>{full ? "BUYCHAI / КАТАЛОГ" : "ЕЩЁ ОДИН ПОВОД ЗАВАРИТЬ"}</span>
        <span>ЧАЙ / {full ? "08" : "01—04"}</span>
      </div>
      <header className={s.heading}>
        <h2 id="tea-selection-heading">{full ? "Весь чай." : <>А что<br />сегодня?</>}</h2>
        <div className={s.aside}>
          <p>Знакомый вкус.<br />Или новое любопытство.<br />Начните с того, что нравится.</p>
          <Link className={s.link} href={full ? "/design-2" : "/design-2/catalog"}>
            {full ? "На главную" : "Весь чай"}<span aria-hidden="true">{full ? "↖" : "↗"}</span>
          </Link>
        </div>
      </header>
      <div className={s.grid}>
        {selection.map((tea, index) => {
          const contents = <>
            <div className={s.meta}><span>({String(index + 1).padStart(2, "0")})</span><span>{tea.kind}</span></div>
            <div className={s.photo}><Image src={tea.image} alt={tea.name + " — вид чайной смеси сверху"} sizes="(max-width: 600px) 100vw, (max-width: 900px) 85vw, 48vw" /></div>
            <div className={s.name}><h3>{tea.name}</h3>{!full && <span aria-hidden="true">↗</span>}</div>
            <p className={s.note}>{tea.note}</p>
          </>;
          return full
            ? <article id={tea.slug} className={s.card} key={tea.slug}>{contents}</article>
            : <Link className={s.card} href={`/design-2/catalog#${tea.slug}`} key={tea.slug}>{contents}</Link>;
        })}
      </div>
      {!full && <Link href="/design-2/catalog" className={s.footer}><span>Найдётся чай на каждый день.</span><span>Выбрать свой <span aria-hidden="true">↗</span></span></Link>}
    </section>
  );
}
