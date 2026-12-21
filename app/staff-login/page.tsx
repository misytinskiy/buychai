import Spinner from '../components/spinner';
import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabase } from '../../lib/supabase/server';
import StaffLoginForm from './form';
import s from './login.module.css';
export const metadata = { title: 'Вход для сотрудников — BUYCHAI', robots: { index: false, follow: false } };
async function Login({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
 const db = await supabase();
 const { data: { user } } = await db.auth.getUser();
 if (user) {
  const { data, error } = await db.from('staff_members').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!error && data) redirect('/staff');
 }
 const denied = (await searchParams).denied === '1';
 return <main className={s.page}>
  <Link href="/" className={s.logo}>buychai <span>STAFF</span></Link>
  <section className={s.panel}>
   <p className={s.eyebrow}>Панель сотрудников</p>
   <h1>Вход для команды.</h1>
   <p>Доступ выдаёт администратор. Регистрация покупателя не открывает панель управления.</p>
   {denied && <p role="alert">У текущего аккаунта нет прав сотрудника.</p>}
   <StaffLoginForm />
   <div className={s.links}><Link href="/account/forgot">Восстановить пароль</Link><Link href="/account/login">Вход для покупателей ↗</Link></div>
  </section>
 </main>;
}
export default function Page(props: { searchParams: Promise<{ denied?: string }> }) {
 return <Suspense fallback={<Spinner label="Проверяем доступ…"/>}><Login {...props} /></Suspense>;
}
