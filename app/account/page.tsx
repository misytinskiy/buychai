import Spinner from '../components/spinner';

import {getTranslation} from "@/lib/i18n/server";
import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { getAccount } from './data';
import { signOut } from './actions';
import AccountForm from './form';
import Repeat from './repeat';
import ProductImage from '../_site/product-image';
import s from './dashboard.module.css';

import {type Order, orderStatuses as statuses, paymentStatuses, money} from '@/lib/orders/model';
type Search = Promise<{ tab?: string | string[]; page?: string }>;
const tabs = [{ id: 'overview', title: 'Обзор' }, { id: 'orders', title: 'Мои заказы' }, { id: 'profile', title: 'Личные данные' }];
const date = (value: string, locale: string) => new Date(value).toLocaleDateString(locale, { timeZone: 'Asia/Almaty' });

async function Progress({ status }: { status: string }) {
 const {t:translate}=await getTranslation();

 const step = ['new', 'confirmed', 'completed'].indexOf(status);
 if (step < 0) return <p className={s.cancelled}>{translate(statuses[status as keyof typeof statuses] ?? 'Статус уточняется')}</p>;
 return <ol className={s.progress} aria-label={translate("Статус заказа")}>
  {['Получен', 'Подтверждён', 'Выполнен'].map((label, i) => <li key={label} data-done={i <= step} aria-current={i === step ? 'step' : undefined}><span aria-hidden="true" />{translate(label)}</li>)}
 </ol>;
}
async function OrderDetails({ order, images }: { order: Order; images: Map<string, string | null> }) {
 const {t:translate,locale}=await getTranslation();

 return <>
  <Progress status={order.status} />
  <ul className={s.items}>{order.items.map((item, i) => <li key={`${item.product_id}-${i}`}>
   <div className={s.photo}><ProductImage src={images.get(item.product_id) ?? null} name={item.name} sizes="100px" /></div>
   <div><h3>{translate(item.name)}</h3><p>{translate(item.weight ? `${item.weight} г · ` : '')}{item.quantity} {translate("шт.")}</p></div>
  </li>)}</ul>
  <div className={s.total}><span>{translate("Стоимость")}</span><span>{money(order.amount_minor,locale)??translate("Уточняется")}</span></div>
  <p className={s.note}>{translate(order.amount_minor===null?"Наличие и итоговую стоимость подтвердит менеджер.":"Согласованная сумма с учётом доставки.")}</p>
  <p className={s.note}>{translate("Оплата")}: {translate(paymentStatuses[order.payment_status])}</p>
  <p className={s.delivery}>{translate(order.customer.delivery === 'pickup' ? 'Самовывоз' : [translate('Доставка'), order.customer.city, order.customer.address].filter(Boolean).join(' · '))}</p>
  <div className={s.repeat}><Repeat id={order.id} /></div>
 </>;
}
async function Dashboard({ searchParams }: { searchParams: Search }) {
 const {t:translate,locale}=await getTranslation();

 const [{ db, user, profile }, params] = await Promise.all([getAccount(), searchParams]);
 if (!user) redirect('/account/login');
 const tab = tabs.some(t => t.id === params.tab) ? params.tab : 'overview';
 const page = tab==='orders'?Math.max(1,Math.min(100000,Math.floor(Number(params.page))||1)):1;
 const [{ data, error, count }, { data: staff }] = await Promise.all([
  db.from('orders').select('id,number,created_at,status,items,channel,customer,amount_minor,payment_status,currency', {count:'exact'}).eq('user_id', user.id).order('created_at', { ascending: false }).order('id').range((page-1)*20, page*20-1),
  db.from('staff_members').select('user_id').eq('user_id', user.id).maybeSingle(),
 ]);
 if (error) throw new Error('Не удалось загрузить заказы.');
 const orders = (data ?? []) as unknown as Order[];
 const visibleOrders = tab === 'overview' ? orders.slice(0, 1) : tab === 'orders' ? orders : [];
 const ids = [...new Set(visibleOrders.flatMap(order => order.items.map(item => item.product_id)))];
 const images = new Map<string, string | null>();
 if (ids.length) {
  const { data: products } = await db.from('products').select('id,image').in('id', ids);
  products?.forEach(product => images.set(product.id, product.image));
 }
 const name = profile.full_name?.trim().split(/\s+/)[0];
 const catalog = profile.account_type === 'b2b' ? '/account/wholesale' : '/catalog';
 return <main className={s.dashboard}>
  <header className={s.heading}><p className={s.kicker}>{translate("Личный кабинет ·")}{translate(profile.account_type.toUpperCase())}</p><h1>{translate(name ? `${translate("Снова за чаем,")} ${name}.` : 'Снова за чаем.')}</h1><p>{translate("Ваши заказы и личные данные — в одном месте.")}</p></header>
  <nav className={s.tabs} aria-label={translate("Разделы кабинета")}>
   {tabs.map(item => <Link key={item.id} href={`/account?tab=${item.id}`} aria-current={tab === item.id ? 'page' : undefined}>{translate(item.title)}</Link>)}
   <form action={signOut}><button type="submit">{translate("Выйти")}<span aria-hidden="true">↗</span></button></form>
  </nav>
  <div className={s.columns}>
   <section className={s.content} aria-labelledby="account-content-title">
    <h2 id="account-content-title">{translate(tab === 'profile' ? 'Личные данные' : tab === 'orders' ? 'Мои заказы' : 'Последний заказ')}</h2>
    {tab === 'profile' ? <div className={s.profileForm}><AccountForm mode="profile" profile={profile} email={user.email} /><Link className={s.textLink} href="/account/forgot">{translate("Изменить пароль ↗")}</Link></div> : (count??0) === 0 ? <div className={s.empty}><h3>{translate("Ваша чайная история")}<br />{translate("ещё впереди.")}</h3><p>{translate("После оформления здесь появятся состав и статус заказа. Любимый чай можно будет заказать снова.")}</p><Link className={s.primary} href={catalog}>{translate("Выбрать первый чай ↗")}</Link></div> : tab === 'overview' ? <>
     <div className={s.orderMeta}><span>№ {orders[0].number} · {translate(date(orders[0].created_at,locale))}</span><strong>{translate(statuses[orders[0].status] ?? 'Статус уточняется')}</strong></div>
     <OrderDetails order={orders[0]} images={images} />
     <Link className={s.textLink} href="/account?tab=orders">{translate("Все заказы ↗")}</Link>
    </> : <><p className={s.note}>{translate("Заказы, оформленные после входа в кабинет.")}</p><div className={s.history}>{orders.map(order => <details key={order.id} className={s.order}>
     <summary><span>№ {order.number}<small>{translate(date(order.created_at,locale))} · {translate(order.channel.toUpperCase())}</small></span><span>{translate(statuses[order.status] ?? 'Статус уточняется')}</span><span className={s.expand} aria-hidden="true">+</span></summary>
     <OrderDetails order={order} images={images} />
    </details>)}</div><nav className={s.repeat} aria-label={translate("Страницы заказов")}>{page>1&&<Link className={s.textLink} href={`/account?tab=orders&page=${page-1}`}>{translate("← Назад")}</Link>}<span>{translate("Страница")} {page}</span>{page*20<(count??0)&&<Link className={s.textLink} href={`/account?tab=orders&page=${page+1}`}>{translate("Далее →")}</Link>}</nav></>}
   </section>
   <aside className={s.profile} aria-label={translate("Сводка профиля")}><h2>{translate("Ваш профиль")}</h2><dl>
    <div><dt>{translate("Имя")}</dt><dd>{profile.full_name || translate('Не указано')}</dd></div>
    <div><dt>{translate("Email")}</dt><dd>{translate(user.email)}</dd></div>
    {translate(profile.phone && <div><dt>{translate("Телефон")}</dt><dd>{translate(profile.phone)}</dd></div>)}
    {profile.account_type === 'b2b' && <div><dt>{translate("Компания")}</dt><dd>{profile.company_name || translate('Не указана')}</dd></div>}
   </dl>
   {tab !== 'profile' && <Link className={s.textLink} href="/account?tab=profile">{translate("Изменить данные ↗")}</Link>}
   <div className={s.shortcuts}>{profile.account_type === 'b2b' && <Link href="/account/wholesale">{translate("Оптовый ассортимент ↗")}</Link>}{staff && <Link href="/staff">{translate("Панель сотрудников ↗")}</Link>}<Link href="/contacts">{translate("Связаться с нами ↗")}</Link></div>
   <Image className={s.profileCup} src="/cup.png" width={584} height={535} sizes="(max-width: 760px) 160px, 200px" alt="" />
   </aside>
  </div>
 </main>;
}
export default async function Page({ searchParams }: { searchParams: Search }) {
 const {t:translate}=await getTranslation();

 return <Suspense fallback={<Spinner label={translate("Загружаем кабинет…")}/>}><Dashboard searchParams={searchParams} /></Suspense>;
}
