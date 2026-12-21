'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { staffSignOut } from '../staff-login/actions';
import s from './staff.module.css';
export default function Sidebar({ email, admin }: { email: string; admin: boolean }) {
 const path = usePathname();
 const sections = [{href:'/staff',label:'Обзор'},{href:'/staff/orders',label:'Заказы'},{href:'/staff/payments',label:'Платежи'},{href:'/staff/products',label:'Товары'},{href:'/staff/blog',label:'Блог'},...(admin?[{href:'/staff/team',label:'Команда'}]:[])];
 return <aside className={s.sidebar}>
  <Link className={s.logo} href="/staff">buychai <span>STAFF</span></Link>
  <nav aria-label="Разделы панели сотрудников">{sections.map(item=>{
   const active=item.href==='/staff'?path==='/staff':path.startsWith(item.href);
   return <Link key={item.href} href={item.href} aria-current={active?'page':undefined}>{item.label}<span aria-hidden="true">{active?'→':''}</span></Link>;
  })}</nav>
  <div className={s.sidebarBottom}><Link href="/">На сайт ↗</Link><Link href="/account" title={email}>{admin?'Админ':'Сотрудник'}<span className={s.email}>{email}</span></Link><form action={staffSignOut}><button type="submit">Выйти ↗</button></form></div>
 </aside>;
}
