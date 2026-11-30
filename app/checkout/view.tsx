'use client';
import {useRef,useState,useTransition} from 'react';
import Link from 'next/link';
import CartTrigger from '../_site/cart-trigger';
import type {Tea} from '../_site/teas';
import {useCart,removePurchased} from '../_site/cart-store';
import CartLink from '../_site/cart-link';
import type {Profile} from '../account/form';
import {submitOrder} from './actions';
import s from '../cart/shop.module.css';
export default function Checkout({products,customer}:{products:Tea[];customer?:Profile & {email:string}}) {
 const {items,ready}=useCart();
 const [delivery,setDelivery]=useState('delivery');
 const [error,setError]=useState('');const [number,setNumber]=useState<number>();const [pending,startTransition]=useTransition();
 const attempt=useRef<{payload:string;id:string} | null>(null);
 function send(data:FormData){
  if(pending)return;
  const purchased=items.map(x=>({...x}));
  data.set('items',JSON.stringify(purchased));
  const payload=JSON.stringify([...data.entries()]);
  if(attempt.current?.payload!==payload)attempt.current={payload,id:crypto.randomUUID()};
  data.set('requestId',attempt.current.id);setError('');
  startTransition(async()=>{try{const result=await submitOrder(data);if(result.number){setNumber(result.number);removePurchased(purchased);}else setError(result.error??'Попробуйте ещё раз.');}catch{setError('Связь прервалась. Повторите отправку.');}});
 }
 const invalid=items.some(item=>!products.some(p=>p.id===item.id&&(p.retail_weights.length ? item.weight!==null&&p.retail_weights.includes(item.weight) : item.weight===null)));
 return <div className={s.page}><header className={s.header}><Link className={s.logo} href="/">buychai</Link><Link href="/catalog">Каталог</Link><CartLink/><Link href="/account">Кабинет</Link></header><main>
 {number?<div className={s.success} role="status"><p className={s.eyebrow}>ЗАЯВКА № {number}</p><h1>Скоро заварим.</h1><p>Ваш выбор сохранён. Мы свяжемся с вами, чтобы согласовать наличие, фасовку, стоимость и получение заказа.</p><Link className={s.secondary} href="/catalog">Вернуться в каталог ↗</Link></div>:<><p className={s.eyebrow}>КОНТАКТЫ И ПОЛУЧЕНИЕ / 02</p><h1>Осталось немного.</h1>
 {!ready?<p>Загружаем ваш выбор…</p>:!items.length?<div className={s.empty}><h2>В корзине пока пусто.</h2><Link className={s.primary} href="/catalog">Выбрать чай ↗</Link></div>:invalid?<p>Некоторые позиции изменились. <CartTrigger>Вернитесь в корзину ↗</CartTrigger></p>:<div className={s.layout}>
 <form className={s.form} onSubmit={e=>{e.preventDefault();send(new FormData(e.currentTarget));}}>
 <p>{customer ? `Заказ будет сохранён в кабинете ${customer.account_type.toUpperCase()}.${customer.account_type==='b2b'?` Компания: ${customer.company_name}.`: ''}` : <>Оформляете без аккаунта. <Link href="/account/login">Войдите</Link>, чтобы видеть историю заказов.</>}</p><div className={s.fields}><label>Ваше имя<input defaultValue={customer?.full_name} name="name" autoComplete="name" required minLength={2} maxLength={100} disabled={pending}/></label><label>Телефон<input defaultValue={customer?.phone} name="phone" type="tel" autoComplete="tel" required maxLength={40} placeholder="+7 …" disabled={pending}/></label></div>
 <label>Email · необязательно<input defaultValue={customer?.email} name="email" type="email" autoComplete="email" maxLength={254} disabled={pending}/></label>
 <label>Как хотите получить заказ?<select name="delivery" value={delivery} onChange={e=>setDelivery(e.target.value)} disabled={pending}><option value="delivery">Доставка</option><option value="pickup">Самовывоз · согласовать с менеджером</option></select></label>
 {delivery==='delivery'?<><label>Город<input defaultValue={customer?.city} name="city" autoComplete="address-level2" required maxLength={100} disabled={pending}/></label><label>Адрес<input defaultValue={customer?.address} name="address" autoComplete="street-address" required maxLength={300} placeholder="Улица, дом, квартира" disabled={pending}/></label></>:<p className={s.notice}>Место и время самовывоза согласуем при подтверждении заявки.</p>}
 <label>Комментарий · необязательно<textarea name="comment" maxLength={2000} placeholder="Пожелания по фасовке, доставке или удобное время для звонка" disabled={pending}/></label>
 <label className={s.trap} aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
 <p className={s.notice}>Контакты используем для связи по вашей заявке. Стоимость товаров и доставки подтвердим перед оплатой.</p>
 {error&&<p className={s.error} role="alert">{error}</p>}
 <button className={s.primary} type="submit" disabled={pending}>{pending?'Сохраняем…':'Отправить заявку ↗'}</button><CartTrigger>← Вернуться в корзину</CartTrigger>
 </form><aside className={s.summary}><h2>Ваш выбор.</h2><ul>{items.map(item=><li key={`${item.id}-${item.weight}`}><span>{products.find(p=>p.id===item.id)?.name}<small>{item.weight?`${item.weight} г`:'Фасовка / комплектация по запросу'}</small></span><span>× {item.quantity}</span></li>)}</ul><p className={s.total}>Итого — по запросу</p><p>Заявка без онлайн-оплаты. Сначала согласуем все детали.</p></aside></div>}</>}
 </main></div>;
}
