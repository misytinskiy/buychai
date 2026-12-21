'use server';
import { redirect } from 'next/navigation';
import { supabase } from '../../lib/supabase/server';

export async function staffLogin(form: FormData): Promise<{ error: string }> {
 const email = String(form.get('email') ?? '').trim();
 const password = String(form.get('password') ?? '');
 if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254 || !password || password.length > 128) return { error: 'Проверьте email и пароль.' };
 const db = await supabase();
 const { data, error } = await db.auth.signInWithPassword({ email, password });
 if (error || !data.user) return { error: 'Не удалось войти. Проверьте email и пароль.' };
 const membership = await db.from('staff_members').select('user_id').eq('user_id', data.user.id).maybeSingle();
 if (membership.error || !membership.data) {
  await db.auth.signOut();
  return { error: membership.error ? 'Не удалось проверить доступ. Попробуйте позже.' : 'У аккаунта нет доступа сотрудника. Обратитесь к администратору.' };
 }
 redirect('/staff');
}

export async function staffSignOut() {
 const db = await supabase();
 await db.auth.signOut();
 redirect('/staff-login');
}
