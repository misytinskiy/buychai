'use client';
import { cartTotal } from '../_site/pricing';
import ConsentFields from '../components/legal/consent-fields';
import Spinner from '../components/spinner';
import InnerHeader from '../components/inner-header';
import {useTranslation} from "@/lib/i18n/client";

import {useRef,useState,useTransition} from 'react';
import Link from 'next/link';
import CartTrigger from '../_site/cart-trigger';
import type {Tea} from '../_site/teas';
import {useCart,removePurchased} from '../_site/cart-store';
import type {Profile} from '../account/form';
import {submitOrder} from './actions';
import s from '../cart/shop.module.css';
export default function Checkout({products,customer}:{products:Tea[];customer?:Profile & {email:string}}) {
 const {t:translate,locale}=useTranslation();

 const {items,ready}=useCart();
 const total=cartTotal(items,products,locale);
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
 return <><InnerHeader /><div className={s.page}><main>
 {number?<div className={s.success} role="status"><p className={s.eyebrow}>{translate("ЗАЯВКА №")}{number}</p><h1>{translate("Скоро заварим.")}</h1><p>{translate("Ваш выбор сохранён. Мы свяжемся с вами, чтобы согласовать наличие, фасовку, стоимость и получение заказа.")}</p><Link className={s.secondary} href="/catalog">{translate("Вернуться в каталог ↗")}</Link>{customer&&<Link className={s.secondary} href="/account?tab=orders">{translate("Мои заказы ↗")}</Link>}</div>:<><p className={s.eyebrow}>{translate("КОНТАКТЫ И ПОЛУЧЕНИЕ / 02")}</p><h1>{translate("Осталось немного.")}</h1>
 {!ready?<Spinner label={translate("Загружаем ваш выбор…")}/>:!items.length?<div className={s.empty}><h2>{translate("В корзине пока пусто.")}</h2><Link className={s.primary} href="/catalog">{translate("Выбрать чай ↗")}</Link></div>:invalid?<p>{translate("Некоторые позиции изменились.")}<CartTrigger>{translate("Вернитесь в корзину ↗")}</CartTrigger></p>:<div className={s.layout}>
 <form className={s.form} onSubmit={e=>{e.preventDefault();send(new FormData(e.currentTarget));}}>
 <p>{translate(customer ? `${translate("Заказ будет сохранён в кабинете")} ${customer.account_type.toUpperCase()}.${customer.account_type==='b2b'?` ${translate("Компания")}: ${customer.company_name}.`: ''}` : <>{translate("Оформляете без аккаунта.")} {" "}<Link href="/account/login">{translate("Войдите")}</Link>{translate(", чтобы видеть историю заказов.")}</>)}</p><div className={s.fields}><label>{translate("Ваше имя")}<input defaultValue={customer?.full_name} name="name" autoComplete="name" required minLength={2} maxLength={100} disabled={pending}/></label><label>{translate("Телефон")}<input defaultValue={customer?.phone} name="phone" type="tel" autoComplete="tel" required maxLength={40} placeholder="+7 …" disabled={pending}/></label></div>
 <label>{translate("Email · необязательно")}<input defaultValue={customer?.email} name="email" type="email" autoComplete="email" maxLength={254} disabled={pending}/></label>
 <label>{translate("Как хотите получить заказ?")}<select name="delivery" value={delivery} onChange={e=>setDelivery(e.target.value)} disabled={pending}><option value="delivery">{translate("Доставка")}</option><option value="pickup">{translate("Самовывоз · согласовать с менеджером")}</option></select></label>
 {delivery==='delivery'?<><label>{translate("Город")}<input defaultValue={customer?.city} name="city" autoComplete="address-level2" required maxLength={100} disabled={pending}/></label><label>{translate("Адрес")}<input defaultValue={customer?.address} name="address" autoComplete="street-address" required maxLength={300} placeholder={translate("Улица, дом, квартира")} disabled={pending}/></label></>:<p className={s.notice}>{translate("Место и время самовывоза согласуем при подтверждении заявки.")}</p>}
 <label>{translate("Комментарий · необязательно")}<textarea name="comment" maxLength={2000} placeholder={translate("Пожелания по фасовке, доставке или удобное время для звонка")} disabled={pending}/></label>
 <label className={s.trap} aria-hidden="true">{translate("Website")}<input name="website" tabIndex={-1} autoComplete="off"/></label>
 <p className={s.notice}>{translate("Контакты используем для связи по вашей заявке. Стоимость товаров и доставки подтвердим перед оплатой.")}</p>
 <ConsentFields offer disabled={pending}/>
 {translate(error&&<p className={s.error} role="alert">{translate(error)}</p>)}
 <button className={s.primary} type="submit" disabled={pending}>{translate(pending?'Сохраняем…':'Отправить заявку ↗')}</button><CartTrigger>{translate("← Вернуться в корзину")}</CartTrigger>
 </form><aside className={s.summary}><h2>{translate("Ваш выбор.")}</h2><ul>{items.map(item=><li key={`${item.id}-${item.weight}`}><span>{translate(products.find(p=>p.id===item.id)?.name)}<small>{translate(item.weight?`${item.weight} г`:'Фасовка / комплектация по запросу')}</small></span><span>× {item.quantity}</span></li>)}</ul><p className={s.total}>{total ? `${translate("Итого")} — ${total}` : translate("Итого — по запросу")}</p><p>{translate("Заявка без онлайн-оплаты. Сначала согласуем все детали.")}</p></aside></div>}</>}
 </main></div></>;
}
