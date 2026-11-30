"use client";

import SmoothScroll from "../components/smooth-scroll";
import TeaFooter from "./tea-footer";
import TeaFlavorProfile from "./tea-flavor-profile";
import ProductImage from "./product-image";
import Link from "next/link";
import CartTrigger from "./cart-trigger";
import { useState } from "react";
import type { Tea } from "./teas";
import InnerHeader from "../components/inner-header";
import { addToCart } from "./cart-store";
import s from "./tea-product.module.css";

export default function TeaProduct({ tea }: { tea: Tea }) {
  const [weight, setWeight] = useState<number | null>(tea.retail_weights[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [tab, setTab] = useState(0);
  const accessory = tea.kind === "Аксессуары";
  const tabs = ["О товаре", accessory ? "Характеристики" : "Как заваривать", "Доставка"];
  const details = [tea.original_name, tea.region && `Регион: ${tea.region}`, tea.harvest && `Урожай: ${tea.harvest}`].filter(Boolean).join(" · ");
  const panel = [tea.description + (details ? ` ${details}` : ""), accessory ? tea.description : (tea.brewing ? `${tea.brewing_basis === "type_reference" ? "Базовая рекомендация для этого вида чая. " : ""}${tea.brewing}` : "Рекомендации для этой партии уточняются. Напишите нам — поможем с приготовлением."), "Напишите нам, чтобы уточнить наличие, стоимость и варианты доставки в ваш город."];
  const facts = [
    { label: "Оригинальное название", value: tea.original_name },
    { label: "Происхождение", value: tea.region },
    { label: "Урожай", value: tea.harvest },
  ].filter(fact => fact.value);
  const intro = tea.description.split(/(?<=[.!?])\s+/)[0];

  return <SmoothScroll><div id="design-two-top" className={s.page} lang="ru">
    <InnerHeader current="catalog" />
    <main>
      <div className={s.overview}>
      <nav className={s.breadcrumb} aria-label="Хлебные крошки"><Link href="/">Главная</Link><span>/</span><Link href="/catalog">Каталог</Link><span>/</span><span aria-current="page">{tea.name}</span></nav>
      <div className={s.titleRow}><h1 className={tea.name.length > 12 ? s.longTitle : undefined}>{tea.name}</h1><p>{tea.kind}</p></div>
      <div className={s.composition}>
        <section className={s.story} aria-label={accessory ? "О предмете" : "Вкус чая"}>
          <h2>{tea.note || (accessory ? "Для чайного ритуала" : tea.name)}</h2>
          {intro && <p>{intro}</p>}
          {facts.length > 0 && <dl className={s.facts}>{facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>}
        </section>
        <div className={s.photo}><ProductImage src={tea.image} name={tea.name} sizes="(max-width: 700px) 90vw, 42vw" preload /></div>
        <section className={s.purchase} aria-label="Выбрать чай"><h2>{accessory ? "Для чайного ритуала." : "Ваш чай на каждый день."}</h2><p className={s.price}>{tea.price !== null && tea.currency ? new Intl.NumberFormat("ru", { style: "currency", currency: tea.currency }).format(tea.price) : "Стоимость по запросу"}</p>
          {tea.retail_weights.length > 0 && <fieldset className={s.weights}><legend>Желаемая фасовка</legend>{tea.retail_weights.map((value) => <label key={value}><input type="radio" name="weight" value={value} checked={weight === value} onChange={() => setWeight(value)}/><span>{value} г</span></label>)}</fieldset>}
          <div className={s.actions}><div className={s.quantity}><button aria-label="Уменьшить количество" disabled={quantity === 1} onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><output aria-label="Количество">{quantity}</output><button aria-label="Увеличить количество" disabled={quantity === 99} onClick={() => setQuantity(Math.min(99, quantity + 1))}>+</button></div><button className={s.order} onClick={() => { addToCart({ id: tea.id, weight, quantity }); setAdded(true); }}>В корзину ↗</button></div>
          {added && <p role="status">Добавлено. <CartTrigger>Перейти в корзину ↗</CartTrigger></p>}
          <button className={s.delivery} onClick={() => { setTab(2); document.getElementById("tea-information")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "nearest" }); }}>Доставка и оплата ↗</button>
        </section>
      </div>
      <section id="tea-information" className={s.information} aria-label="Информация о чае"><div className={s.tabs} role="tablist" aria-label="Подробнее о чае">{tabs.map((label, index) => <button key={label} id={`tea-tab-${index}`} role="tab" aria-selected={index === tab} aria-controls="tea-panel" tabIndex={index === tab ? 0 : -1} onClick={() => setTab(index)} onKeyDown={(event) => { let next = index; if(event.key === "ArrowRight") next = (index + 1) % tabs.length; else if(event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length; else if(event.key === "Home") next = 0; else if(event.key === "End") next = tabs.length - 1; else return; event.preventDefault(); setTab(next); document.getElementById(`tea-tab-${next}`)?.focus(); }}>{label}</button>)}</div><p id="tea-panel" role="tabpanel" aria-labelledby={`tea-tab-${tab}`} tabIndex={0}>{panel[tab]}</p></section>
      </div>
      <TeaFlavorProfile tea={tea} />
    </main>
  </div><TeaFooter /></SmoothScroll>;
}
