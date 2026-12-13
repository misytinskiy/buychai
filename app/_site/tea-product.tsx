"use client";
import {useTranslation} from "@/lib/i18n/client";


import SmoothScroll from "../components/smooth-scroll";
import TeaRelated from "./tea-related";
import TeaBrewing from "./tea-brewing";
import TeaFooter from "./tea-footer";
import TeaFlavorProfile from "./tea-flavor-profile";
import ProductImage from "./product-image";
import Link from "next/link";
import { animateCartIcon } from "./cart-trigger";
import { useState } from "react";
import type { Tea } from "./teas";
import InnerHeader from "../components/inner-header";
import { addToCart } from "./cart-store";
import s from "./tea-product.module.css";

export default function TeaProduct({ tea: sourceTea, related = [] }: { tea: Tea; related?: Tea[] }) {
 const {t:translate,locale}=useTranslation();

  const tea = { ...sourceTea, name: translate(sourceTea.name), description: translate(sourceTea.description), brewing: translate(sourceTea.brewing), region: translate(sourceTea.region), harvest: translate(sourceTea.harvest), note: translate(sourceTea.note) };
  const [weight, setWeight] = useState<number | null>(tea.retail_weights[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState(0);
  const accessory = tea.kind === "Аксессуары";
  const tabs = ["О товаре", accessory ? "Характеристики" : "Как заваривать", "Доставка"];
  const details = [tea.original_name, tea.region && `${translate("Регион")}: ${tea.region}`, tea.harvest && `${translate("Урожай")}: ${tea.harvest}`].filter(Boolean).join(" · ");
  const panel = [tea.description + (details ? ` ${details}` : ""), accessory ? tea.description : (tea.brewing ? `${tea.brewing_basis === "type_reference" ? translate("Базовая рекомендация для этого вида чая.") + " " : ""}${tea.brewing}` : "Рекомендации для этой партии уточняются. Напишите нам — поможем с приготовлением."), "Напишите нам, чтобы уточнить наличие, стоимость и варианты доставки в ваш город."];
  const facts = [
    { label: "Оригинальное название", value: tea.original_name },
    { label: "Происхождение", value: tea.region },
    { label: "Урожай", value: tea.harvest },
  ].filter(fact => fact.value);
  const intro = tea.description.split(/(?<=[.!?])\s+/)[0];

  return <SmoothScroll><div id="design-two-top" className={s.page} lang={locale}>
    <InnerHeader current="catalog" />
    <main>
      <div className={s.overview}>
      <nav className={s.breadcrumb} aria-label={translate("Хлебные крошки")}><Link href="/">{translate("Главная")}</Link><span>/</span><Link href="/catalog">{translate("Каталог")}</Link><span>/</span><span aria-current="page">{translate(tea.name)}</span><span className={s.breadcrumbCategory} aria-hidden="true">{translate(tea.kind)}</span></nav>
      <div className={s.titleRow}><h1 className={tea.name.length > 12 ? s.longTitle : undefined}>{translate(tea.name)}</h1><p>{translate(tea.kind)}</p></div>
      <div className={s.composition}>
        <section className={s.story} aria-label={translate(accessory ? "О предмете" : "Вкус чая")}>
          <h2>{translate(tea.note || (accessory ? "Для чайного ритуала" : tea.name))}</h2>
          {translate(intro && <p>{translate(intro)}</p>)}
          {facts.length > 0 && <dl className={s.facts}>{facts.map(fact => <div key={fact.label}><dt>{translate(fact.label)}</dt><dd>{translate(fact.value)}</dd></div>)}</dl>}
        </section>
        <div className={s.photo}><ProductImage src={tea.image} name={tea.name} sizes="(max-width: 700px) 90vw, 42vw" preload /></div>
        <section className={s.purchase} aria-label={translate("Выбрать чай")}><h2>{translate(accessory ? "Для чайного ритуала." : "Ваш чай на каждый день.")}</h2><p className={s.price}>{translate(tea.price !== null && tea.currency ? new Intl.NumberFormat(locale, { style: "currency", currency: tea.currency }).format(tea.price) : "Стоимость по запросу")}</p>
          {tea.retail_weights.length > 0 && <fieldset className={s.weights}><legend>{translate("Желаемая фасовка")}</legend>{tea.retail_weights.map((value) => <label key={value}><input type="radio" name="weight" value={value} checked={weight === value} onChange={() => setWeight(value)}/><span>{value} {translate("г")}</span></label>)}</fieldset>}
          <div className={s.actions}><div className={s.quantity}><button aria-label={translate("Уменьшить количество")} disabled={quantity === 1} onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><output aria-label={translate("Количество")}>{quantity}</output><button aria-label={translate("Увеличить количество")} disabled={quantity === 99} onClick={() => setQuantity(Math.min(99, quantity + 1))}>+</button></div><button className={s.order} onClick={() => { addToCart({ id: tea.id, weight, quantity }); animateCartIcon(); }}>{translate("В корзину ↗")}</button></div>
          <button className={s.delivery} onClick={() => { setTab(2); document.getElementById("tea-information")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "nearest" }); }}>{translate("Доставка и оплата ↗")}</button>
        </section>
      </div>
      <section id="tea-information" className={s.information} aria-label={translate("Информация о чае")}><div className={s.tabs} role="tablist" aria-label={translate("Подробнее о чае")}>{tabs.map((label, index) => <button key={label} id={`tea-tab-${index}`} role="tab" aria-selected={index === tab} aria-controls="tea-panel" tabIndex={index === tab ? 0 : -1} onClick={() => setTab(index)} onKeyDown={(event) => { let next = index; if(event.key === "ArrowRight") next = (index + 1) % tabs.length; else if(event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length; else if(event.key === "Home") next = 0; else if(event.key === "End") next = tabs.length - 1; else return; event.preventDefault(); setTab(next); document.getElementById(`tea-tab-${next}`)?.focus(); }}>{translate(label)}</button>)}</div><p id="tea-panel" role="tabpanel" aria-labelledby={`tea-tab-${tab}`} tabIndex={0}>{translate(panel[tab])}</p></section>
      </div>
      <TeaFlavorProfile tea={sourceTea} />
      {!accessory && <TeaBrewing tea={sourceTea} />}
      <TeaRelated teas={related} />
    </main>
  </div><TeaFooter /></SmoothScroll>;
}
