"use client";
import { formatPrice } from './pricing';
import {useTranslation} from "@/lib/i18n/client";

import ShopSelectionCard from './shop-selection-card';
import SelectionCarousel from './selection-carousel';
import { matchaDemoProducts } from './matcha-demo-products';
import s from './shop-selection.module.css';

export default function MatchaSelection() {
 const {t:translate,locale}=useTranslation();

  return <section className={s.section} lang={locale} aria-labelledby="matcha-selection-title">
    <header className={s.header}><h2 id="matcha-selection-title">{translate("Matcha")}</h2><a href="#matcha-poster-title" className={s.explore}>{translate("Discover matcha")}<span aria-hidden="true">↗</span></a></header>
    <SelectionCarousel label="Matcha">{matchaDemoProducts.map(product => <ShopSelectionCard key={product.id} product={{ ...product, weight: 30, price: formatPrice(product, locale)!, demo: true }} />)}</SelectionCarousel>
    <p className={s.note}>{translate("Preview collection · Sample products and prices")}</p>
  </section>;
}
