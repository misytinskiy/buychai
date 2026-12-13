import Link from 'next/link';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { staffSession } from './data';
import Sidebar from './sidebar';
import s from './staff.module.css';
export const metadata: Metadata = { title: 'Панель сотрудников — BUYCHAI', robots: { index: false, follow: false } };
async function Access({ children }: { children: React.ReactNode }) {
 const { user, allowed } = await staffSession();
 if (!allowed) return <div className={s.empty}><h1>Доступ для сотрудников.</h1><p>Этот аккаунт пока не имеет доступа к управлению магазином.</p><Link href="/account">Вернуться в кабинет ↗</Link></div>;
 return <div className={s.workspace}><Sidebar email={user.email ?? ''}/><div className={s.workarea}><main className={s.main}>{children}</main><footer className={s.staffFooter}>BUYCHAI — ПАНЕЛЬ СОТРУДНИКОВ</footer></div></div>;
}
export default function Layout({ children }: { children: React.ReactNode }) {
 return <div className={s.shell}><Suspense fallback={<p className={s.empty}>Загружаем панель…</p>}><Access>{children}</Access></Suspense></div>;
}
