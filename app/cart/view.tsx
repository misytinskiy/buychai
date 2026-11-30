'use client';
import Link from 'next/link';
import type { Tea } from '../_site/teas';
import ProductImage from '../_site/product-image';
import CartLink from '../_site/cart-link';
import {useCart,setCartQuantity,setCartWeight} from '../_site/cart-store';
import s from './shop.module.css';
export default function CartView({products}:{products:Tea[]}){
 const {items,ready}=useCart();
 const unavailable=items.some(item=>!products.some(p=>p.id===item.id && (p.retail_weights.length ? item.weight!==null && p.retail_weights.includes(item.weight) : item.weight===null)));
 return <div className={s.page}><header className={s.header}><Link className={s.logo} href="/">buychai</Link><Link href="/catalog">Каталог</Link><CartLink/><Link href="/account">Кабинет</Link></header><main>
 <p className={s.eyebrow}>ВАШ ВЫБОР / 01</p><h1>Корзина.</h1>
 {!ready ? <p>Загружаем ваш выбор…</p> : !items.length ? <div className={s.empty}><h2>Самое время выбрать чай.</h2><Link className={s.primary} href="/catalog">В каталог ↗</Link></div> : <div className={s.layout}>
 <div>{items.map(item=>{const tea=products.find(p=>p.id===item.id);return <article className={s.item} key={`${item.id}-${item.weight}`}><div className={s.photo}><ProductImage src={tea?.image??null} name={tea?.name??'Товар'} sizes="140px"/></div><div><p className={s.muted}>{tea?.kind??'Снято с продажи'}</p><h2>{tea?<Link href={tea.retail===false?'/account/wholesale':`/catalog/${tea.slug}`}>{tea.name}</Link>:'Товар больше недоступен'}</h2><p>{item.weight?`${item.weight} г`:'Фасовка / комплектация по запросу'}</p>{tea&&tea.retail_weights.length>0&&<label>Фасовка <select aria-label={`Фасовка ${tea.name}`} value={item.weight??''} onChange={e=>setCartWeight(item,Number(e.target.value))}>{(item.weight===null||!tea.retail_weights.includes(item.weight))&&<option value={item.weight??''} disabled>Выберите фасовку</option>}{tea.retail_weights.map(w=><option key={w} value={w}>{w} г</option>)}</select></label>}<p>Стоимость уточним</p><button className={s.remove} onClick={()=>setCartQuantity(item,0)}>Убрать ×</button></div><div className={s.quantity}><button aria-label={`Уменьшить количество: ${tea?.name??'товар'}`} disabled={item.quantity===1} onClick={()=>setCartQuantity(item,item.quantity-1)}>−</button><output>{item.quantity}</output><button aria-label={`Увеличить количество: ${tea?.name??'товар'}`} disabled={item.quantity===99} onClick={()=>setCartQuantity(item,item.quantity+1)}>+</button></div></article>;})}</div>
 <aside className={s.summary}><h2>Чай почти ваш.</h2><p>Оставьте контакты — мы подтвердим наличие, фасовку, стоимость и доставку.</p><p className={s.total}>Итого — по запросу</p>{unavailable?<p role="alert">Некоторые товары или фасовки больше недоступны. Удалите их и выберите заново в каталоге.</p>:<Link className={s.primary} href="/checkout">Оформить заявку ↗</Link>}<Link className={s.secondary} href="/catalog">Продолжить выбор</Link></aside></div>}
 </main></div>;
}
