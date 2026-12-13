'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '../account/actions';
import s from './staff.module.css';
export default function Sidebar({ email }: { email: string }) {
 const path = usePathname();
 return <aside className={s.sidebar}>
  <Link className={s.logo} href="/staff">buychai <span>STAFF</span></Link>
  <nav aria-label="Разделы панели сотрудников">{[{href:'/staff',label:'Обзор'},{href:'/staff/products',label:'Товары'},{href:'/staff/blog',label:'Блог'}].map(item=>{
   const active=item.href==='/staff'?path==='/staff':path.startsWith(item.href);
   return <Link key={item.href} href={item.href} aria-current={active?'page':undefined}>{item.label}<span aria-hidden="true">{active?'→':''}</span></Link>;
  })}</nav>
  <div className={s.sidebarBottom}><Link href="/">На сайт ↗</Link><Link href="/account" title={email}>Сотрудник<span className={s.email}>{email}</span></Link><form action={signOut}><button type="submit">Выйти ↗</button></form></div>
 </aside>;
}
