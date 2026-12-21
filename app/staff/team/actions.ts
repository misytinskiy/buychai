'use server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '../data';
export async function manageMember(form: FormData): Promise<{error?:string}> {
 const {db}=await requireAdmin();
 const email=String(form.get('email')??'').trim();
 const role=String(form.get('role')??'employee');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!['admin','employee'].includes(role)) return {error:'Проверьте email и роль.'};
 const {error}=await db.rpc('manage_staff',{p_email:email,p_role:role,p_remove:form.get('remove')==='true'});
 if(error) return {error:error.message.includes('ACCOUNT_NOT_FOUND')?'Аккаунт не найден. Попросите сотрудника зарегистрироваться на сайте, затем добавьте его email.':error.message.includes('SELF_CHANGE')?'Собственный доступ изменить нельзя.':'Не удалось изменить доступ. Обновите страницу и попробуйте снова.'};
 revalidatePath('/staff','layout');
 return {};
}
