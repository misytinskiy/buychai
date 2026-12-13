'use client';
import {useTranslation} from "@/lib/i18n/client";

import {useState} from 'react';
import Link from 'next/link';
import type {Tea} from '../../_site/teas';
import {addToCart} from '../../_site/cart-store';
import s from '../style.module.css';
function Product({tea}:{tea:Tea}){
 const {t:translate,locale}=useTranslation();
const [weight,setWeight]=useState<number|null>(tea.retail_weights[0]??null);const [added,setAdded]=useState(false);return <article className={s.product}><p className={s.eyebrow}>{translate(tea.kind)}</p><h2>{translate(tea.name)}</h2><p>{translate(tea.note)}</p>{tea.retail_weights.length>0&&<select aria-label={translate(`Фасовка ${tea.name}`)} value={weight??''} onChange={e=>{setWeight(Number(e.target.value));setAdded(false);}}>{tea.retail_weights.map(w=><option key={w} value={w}>{w} {translate("г")}</option>)}</select>}<button className={s.button} onClick={()=>{addToCart({id:tea.id,weight,quantity:1});setAdded(true);}}>{translate(added?'Ещё одну ↗':'В заявку ↗')}</button>{added&&<p role="status">{translate("Добавлено в корзину")}</p>}</article>;}
export default function Products({products}:{products:Tea[]}){
 const {t:translate,locale}=useTranslation();
const [query,setQuery]=useState('');return <main><Link href="/account">{translate("← Кабинет B2B")}</Link><h1>{translate("Для ваших гостей.")}</h1><p className={s.notice}>{translate("Оптовый ассортимент. Цены, наличие и условия поставки согласуем по заявке.")}</p><label className={s.form}>{translate("Поиск")}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder={translate("Название чая")}/></label><div className={s.catalog}>{products.filter(p=>translate(p.name).toLowerCase().includes(query.toLowerCase())).map(p=><Product key={p.id} tea={p}/>)}</div></main>;}
