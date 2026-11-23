"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { teas } from "./teas";
import s from "./tea-type-catalog.module.css";

const selection = teas.slice(0, 4);

export default function TeaTypeCatalog() {
  const [active, setActive] = useState(2);

  return (
    <section className={s.section} lang="ru" aria-labelledby="tea-type-title">
      <header className={s.header}>
        <h2 id="tea-type-title">Коллекция BUYCHAI</h2>
        <Link href="/design-2/catalog">Весь чай <span aria-hidden="true">↗</span></Link>
      </header>
      <div className={s.body}>
        <ol className={s.list}>
          {selection.map((tea, index) => (
            <li key={tea.slug}>
              <Link href={`/design-2/catalog#${tea.slug}`} className={`${s.row} ${active === index ? s.active : ""}`}
                onPointerEnter={() => setActive(index)} onFocus={() => setActive(index)}>
                <span className={s.number} aria-hidden="true">0{index + 1}</span>
                <span className={s.name}>{tea.name}</span>
                <span className={s.arrow} aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className={s.preview} aria-hidden="true">
          <div className={s.photos}>
            {selection.map((tea, index) => (
              <div key={tea.slug} className={`${s.photo} ${active === index ? s.visible : ""}`}>
                <Image src={tea.image} alt="" fill sizes="(max-width: 700px) 65vw, 38vw" />
              </div>
            ))}
          </div>
          <p className={s.description}>{selection[active].kind}<br />{selection[active].note}</p>
        </div>
      </div>
    </section>
  );
}
