"use client";
import { formatPrice } from './pricing';
import {useTranslation} from "@/lib/i18n/client";


import SmoothScroll from "../components/smooth-scroll";
import TeaRelated from "./tea-related";
import TeaBrewing from "./tea-brewing";
import TeaFooter from "./tea-footer";
import { teaCharacters } from "./tea-character";
import { brewedPreview } from "./brewed-preview";
import ProductImage from "./product-image";
import Link from "next/link";
import { animateCartIcon, openCart } from "./cart-trigger";
import { useId, useState, type ReactNode } from "react";
import type { Tea } from "./teas";
import InnerHeader from "../components/inner-header";
import { addToCart } from "./cart-store";
import s from "./tea-product.module.css";

// Editorial preparation shots supplement the catalog's single product image.
const matchaPhotos = [
  "/blog/matcha.jpg",
  "/matcha/3383150a76ea9e63a246d61896cdb00d.jpg",
  "/matcha/7fb378f847c3d9ff99112b996fe3b11e.jpg",
  "/matcha/7514e8f2da0dd482a3243c079201703d.jpg",
];

function isCutout(src: string | null) {
  return src?.startsWith("/design4/products/") && src.endsWith(".webp");
}

function ProductDetail({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <div className={s.detail}>
    <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      {title}<span aria-hidden="true" />
    </button>
    <div className={s.panel} id={id} inert={!open}>
      <div>{children}</div>
    </div>
  </div>;
}

export default function TeaProduct({ tea: sourceTea, related = [] }: { tea: Tea; related?: Tea[] }) {
 const {t:translate,locale}=useTranslation();

  const tea = { ...sourceTea, name: translate(sourceTea.name), description: translate(sourceTea.description), region: translate(sourceTea.region), harvest: translate(sourceTea.harvest), note: translate(sourceTea.note) };
  const [weight, setWeight] = useState<number | null>(tea.retail_weights[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [photoIndex, setPhotoIndex] = useState(0);
  const accessory = tea.kind === "Аксессуары";
  const isMatcha = tea.kind === "Матча";
  const brew = !accessory && tea.image ? brewedPreview(tea.kind, sourceTea.name) : null;
  const photos = [...new Set([
    tea.image,
    ...(isMatcha ? matchaPhotos.slice(0, tea.image ? 3 : 4) : [brew]),
  ].filter((src): src is string => !!src))];
  const photo = photos[photoIndex] ?? null;
  const intro = tea.description.split(/(?<=[.!?])\s+/)[0] || tea.note;
  const flavors = sourceTea.flavors.filter(value => value.trim());
  const notes = flavors.length ? flavors : teaCharacters(sourceTea);
  const facts = [
    { label: "Оригинальное название", value: tea.original_name },
    { label: accessory ? "Происхождение" : "Регион", value: tea.region },
    { label: "Урожай", value: tea.harvest },
  ].filter(fact => fact.value);
  const origin = facts.length > 0 && <dl>{facts.map(fact => <div key={fact.label}>
    <dt>{translate(fact.label)}</dt><dd>{fact.value}</dd>
  </div>)}</dl>;
  const price = formatPrice(tea, locale) ?? translate("Стоимость по запросу");

  return <SmoothScroll><div id="design-two-top" className={s.page} lang={locale}>
    <InnerHeader current="catalog" />
    <main>
      <div className={s.composition}>
        <div className={s.mediaColumn}>
          <nav className={s.breadcrumb} aria-label={translate("Хлебные крошки")}><Link href="/">{translate("Главная")}</Link><span>/</span><Link href="/catalog">{translate("Каталог")}</Link><span>/</span><span aria-current="page">{translate(tea.name)}</span></nav>
          <div className={s.gallery}>
            <div className={s.photo} data-cutout={isCutout(photo)}>
              <ProductImage src={photo} name={tea.name} sizes="(max-width: 760px) 90vw, 45vw" preload={photoIndex === 0} />
            </div>
            {photos.length > 1 && <div className={s.thumbs}>
              {photos.map((src, index) => (
                <button data-cutout={isCutout(src)} key={src} type="button" aria-pressed={index === photoIndex}
                  aria-label={`${tea.name} · ${index + 1} / ${photos.length}`} onClick={() => setPhotoIndex(index)}>
                  <ProductImage src={src} name="" sizes="(max-width: 760px) 21vw, 11vw" />
                </button>
              ))}
            </div>}
          </div>
        </div>
        <section className={s.purchase} aria-labelledby="product-title">
          <div>
            <p className={s.category}>{translate(tea.kind)}{tea.region && <>　/　{tea.region}</>}</p>
            <h1 id="product-title" className={tea.name.length > 16 ? s.longTitle : undefined}>{tea.name}</h1>
            {intro && <p className={s.intro}>{intro}</p>}
          </div>
          <div className={s.offer}>
            <p className={s.price}>{price}</p>
            {tea.retail_weights.length > 0 && <div className={s.weights} role="group" aria-label={translate("Вес")}>
              {tea.retail_weights.map(value => <label key={value}>
                <input type="radio" name="weight" value={value} checked={weight === value} onChange={() => setWeight(value)} />
                <span>{value} {translate("г")}</span>
              </label>)}
            </div>}
          </div>
          <div className={s.actions}><div className={s.quantity}><button aria-label={translate("Уменьшить количество")} disabled={quantity === 1} onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><output aria-label={translate("Количество")}>{quantity}</output><button aria-label={translate("Увеличить количество")} disabled={quantity === 99} onClick={() => setQuantity(Math.min(99, quantity + 1))}>+</button></div><button className={s.order} onClick={() => { addToCart({ id: tea.id, weight, quantity }); animateCartIcon(); openCart(); }}>{translate("В корзину ↗")}</button></div>
          <div id="tea-information" className={s.information}>
            <ProductDetail title={translate(accessory ? "О товаре" : "О чае")}>
              <p>{tea.description}</p>
              {accessory && origin}
            </ProductDetail>
            {accessory ? (
              <ProductDetail title={translate("Доставка и оплата")}>
                <p>{translate("Напишите нам, чтобы уточнить наличие, стоимость и варианты доставки в ваш город.")}</p>
                <Link href="/contacts">{translate("Контакты")} ↗</Link>
              </ProductDetail>
            ) : <>
              <ProductDetail title={translate("Вкус и аромат")}>
                <p>{notes.map(note => translate(note)).join(" · ")}</p>
                {flavors.length > 0 && tea.note && !notes.includes(sourceTea.note) && <p>{tea.note}</p>}
              </ProductDetail>
              <ProductDetail title={translate("Происхождение")}>
                {origin}
                {!tea.region && <Link href="/contacts">{translate("Уточнить происхождение партии")} ↗</Link>}
              </ProductDetail>
            </>}
          </div>
        </section>
      </div>
      {!accessory && <TeaBrewing tea={sourceTea} />}
      <TeaRelated teas={related.slice(0, 3)} />
    </main>
  </div><TeaFooter /></SmoothScroll>;
}
