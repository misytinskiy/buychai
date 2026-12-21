import 'server-only';
import { cache } from 'react';
import { supabase } from '../../lib/supabase/server';
import { redirect } from 'next/navigation';

export const staffSession = cache(async () => {
  const db = await supabase();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect('/staff-login');
  const { data, error } = await db.from('staff_members').select('user_id, role').eq('user_id', user.id).maybeSingle();
  if (error) throw new Error('Не удалось проверить доступ сотрудников.');
  return { db, user, allowed: !!data, role: data?.role as 'admin' | 'employee' | undefined };
});
export async function requireStaff() {
  const session = await staffSession();
  if (!session.allowed) throw new Error('Доступ разрешён только сотрудникам.');
  return session;
}
export type StaffProduct = {
  revision: number; id: string; slug: string; name: string; kind: string; description: string;
  original_name: string | null; region: string | null; harvest: string | null;
  brewing: string | null; note: string; flavors: string[]; image: string | null;
  price: number | null; retail_weights: number[]; wholesale_weights: number[];
  published: boolean; retail: boolean; sort_order: number;
};

export async function requireAdmin() {
 const session = await requireStaff();
 if (session.role !== 'admin') redirect('/staff');
 return session;
}
