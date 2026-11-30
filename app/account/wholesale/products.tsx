'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {Tea} from '../../_site/teas';
import {addToCart} from '../../_site/cart-store';
import s from '../style.module.css';
function Product({tea}:{tea:Tea}){const [weight,setWeight]=useState<number|null>(tea.retail_weights[0]??null);const [added,setAdded]=useState(false);return <article className={s.product}><p className={s.eyebrow}>{tea.kind}</p><h2>{tea.name}</h2><p>{tea.note}</p>{tea.retail_weights.length>0&&<select aria-label={`Фасовка ${tea.name}`} value={weight??''} onChange={e=>{setWeight(Number(e.target.value));setAdded(false);}}>{tea.retail_weights.map(w=><option key={w} value={w}>{w} г</option>)}</select>}<button className={s.button} onClick={()=>{addToCart({id:tea.id,weight,quantity:1});setAdded(true);}}>{added?'Ещё одну ↗':'В заявку ↗'}</button>{added&&<p role="status">Добавлено в корзину</p>}</article>;}
export default function Products({products}:{products:Tea[]}){const [query,setQuery]=useState('');return <main><Link href="/account">← Кабинет B2B</Link><h1>Для ваших гостей.</h1><p className={s.notice}>Оптовый ассортимент. Цены, наличие и условия поставки согласуем по заявке.</p><label className={s.form}>Поиск<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Название чая"/></label><div className={s.catalog}>{products.filter(p=>p.name.toLowerCase().includes(query.toLowerCase())).map(p=><Product key={p.id} tea={p}/>)}</div></main>;}
