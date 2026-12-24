'use client';
import { cartTotal, formatPrice } from '../_site/pricing';
import Spinner from '../components/spinner';
import LanguageSwitcher, {useTranslation} from "@/lib/i18n/client";

import Link from 'next/link';
import type { Tea } from '../_site/teas';
import ProductImage from '../_site/product-image';
import CartLink from '../_site/cart-link';
import {useCart,setCartQuantity,setCartWeight} from '../_site/cart-store';
import s from './shop.module.css';
export default function CartView({products}:{products:Tea[]}){
 const {t:translate,locale}=useTranslation();

 const {items,ready}=useCart();
 const total=cartTotal(items,products,locale);
 const unavailable=items.some(item=>!products.some(p=>p.id===item.id && (p.retail_weights.length ? item.weight!==null && p.retail_weights.includes(item.weight) : item.weight===null)));
 return <div className={s.page}><header className={s.header}><Link className={s.logo} href="/">{translate("buychai")}</Link><Link href="/catalog">{translate("Каталог")}</Link><CartLink/><Link href="/account">{translate("Кабинет")}</Link><LanguageSwitcher/></header><main>
 <p className={s.eyebrow}>{translate("ВАШ ВЫБОР / 01")}</p><h1>{translate("Корзина.")}</h1>
 {!ready ? <Spinner label={translate("Загружаем ваш выбор…")}/> : !items.length ? <div className={s.empty}><h2>{translate("Самое время выбрать чай.")}</h2><Link className={s.primary} href="/catalog">{translate("В каталог ↗")}</Link></div> : <div className={s.layout}>
 <div>{items.map(item=>{const tea=products.find(p=>p.id===item.id);return <article className={s.item} key={`${item.id}-${item.weight}`}><div className={s.photo}><ProductImage src={tea?.image??null} name={tea?.name??'Товар'} sizes="140px"/></div><div><p className={s.muted}>{translate(tea?.kind??'Снято с продажи')}</p><h2>{translate(tea?<Link href={tea.retail===false?'/account/wholesale':`/catalog/${tea.slug}`}>{translate(tea.name)}</Link>:'Товар больше недоступен')}</h2><p>{translate(item.weight?`${item.weight} г`:'Фасовка / комплектация по запросу')}</p>{tea&&tea.retail_weights.length>0&&<label>{translate("Фасовка")}<select aria-label={translate(`Фасовка ${tea.name}`)} value={item.weight??''} onChange={e=>setCartWeight(item,Number(e.target.value))}>{(item.weight===null||!tea.retail_weights.includes(item.weight))&&<option value={item.weight??''} disabled>{translate("Выберите фасовку")}</option>}{tea.retail_weights.map(w=><option key={w} value={w}>{w} {translate("г")}</option>)}</select></label>}<p>{formatPrice(tea,locale) ?? translate("Стоимость уточним")}</p><button className={s.remove} onClick={()=>setCartQuantity(item,0)}>{translate("Убрать ×")}</button></div><div className={s.quantity}><button aria-label={translate(`Уменьшить количество: ${tea?.name??'товар'}`)} disabled={item.quantity===1} onClick={()=>setCartQuantity(item,item.quantity-1)}>−</button><output>{item.quantity}</output><button aria-label={translate(`Увеличить количество: ${tea?.name??'товар'}`)} disabled={item.quantity===99} onClick={()=>setCartQuantity(item,item.quantity+1)}>+</button></div></article>;})}</div>
 <aside className={s.summary}><h2>{translate("Чай почти ваш.")}</h2><p>{translate("Оставьте контакты — мы подтвердим наличие, фасовку, стоимость и доставку.")}</p><p className={s.total}>{total ? `${translate("Итого")} — ${total}` : translate("Итого — по запросу")}</p>{unavailable?<p role="alert">{translate("Некоторые товары или фасовки больше недоступны. Удалите их и выберите заново в каталоге.")}</p>:<Link className={s.primary} href="/checkout">{translate("Оформить заявку ↗")}</Link>}<Link className={s.secondary} href="/catalog">{translate("Продолжить выбор")}</Link></aside></div>}
 </main></div>;
}
