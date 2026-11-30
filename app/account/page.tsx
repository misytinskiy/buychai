import {Suspense} from 'react';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAccount} from './data';
import {signOut} from './actions';
import AccountForm from './form';
import Repeat from './repeat';
import s from './style.module.css';
async function Dashboard(){
 const {db,user,profile}=await getAccount();if(!user)redirect('/account/login');
 const {data:orders,error}=await db.from('orders').select('id,number,created_at,status,items,channel,customer').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100);
 if(error)throw new Error('Не удалось загрузить заказы.');
 const statuses:Record<string,string>={new:'Получен',confirmed:'Подтверждён',completed:'Выполнен',cancelled:'Отменён'};
 return <main><p className={s.eyebrow}>Ваш кабинет / {profile.account_type.toUpperCase()}</p><h1>Чай начинается с вас.</h1><nav className={s.nav}>{profile.account_type==='b2b'&&<Link href="/account/wholesale">Оптовый ассортимент ↗</Link>}<Link href="/account/forgot">Изменить пароль</Link><form action={signOut}><button>Выйти</button></form></nav><div className={s.layout}><section><h2>Личные данные</h2><AccountForm mode="profile" profile={profile} email={user.email}/></section><section><h2>Ваши заказы</h2><p className={s.notice}>Здесь — последние 100 заказов, оформленных после входа. Наличие и стоимость подтверждает менеджер.</p><div className={s.orders}>{!orders.length&&<p>Пока пусто. <Link href={profile.account_type==='b2b'?'/account/wholesale':'/catalog'}>Выбрать первый чай ↗</Link></p>}{orders.map(order=><details className={s.order} key={order.id}><summary>№ {order.number} · {statuses[order.status]??order.status}</summary><p>{new Date(order.created_at).toLocaleDateString('ru-RU',{timeZone:'Asia/Tbilisi'})} / {order.channel.toUpperCase()}</p><ul>{(order.items as {name:string;quantity:number;weight:number|null}[]).map((item,i)=><li key={i}>{item.name} — {item.quantity} шт.{item.weight?` × ${item.weight} г`:''}</li>)}</ul><p>{order.customer.delivery==='pickup'?'Самовывоз':`Доставка: ${order.customer.city}, ${order.customer.address}`}</p><Repeat id={order.id}/></details>)}</div></section></div></main>;
}
export default function Page(){return <Suspense fallback={<p>Загружаем кабинет…</p>}><Dashboard/></Suspense>;}
