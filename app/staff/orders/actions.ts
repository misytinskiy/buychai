'use server';
import {revalidatePath} from 'next/cache';
import {requireStaff} from '../data';
import {parseAmount,orderStatuses} from '@/lib/orders/model';
export async function updateOrder(form:FormData):Promise<{error?:string}>{
 const {db}=await requireStaff();
 const id=String(form.get('id')??''),status=String(form.get('status')??'');
 const revision=Number(form.get('revision')),amount=parseAmount(String(form.get('amount')??''));
 if(!/^[0-9a-f-]{36}$/i.test(id)||!Number.isSafeInteger(revision)||revision<1||!Object.hasOwn(orderStatuses,status)||amount===undefined)return {error:'Проверьте статус и сумму. Сумма указывается в тенге, до двух знаков после запятой.'};
 const {error}=await db.rpc('staff_update_order',{p_id:id,p_revision:revision,p_status:status,p_amount_minor:amount});
 if(error){const messages:Record<string,string>={CONFLICT:'Заказ уже изменился. Обновите страницу перед сохранением.',AMOUNT_LOCKED:'Сумма зафиксирована: заказ закрыт или оплата уже начата.',PAYMENT_PENDING:'Сначала дождитесь результата текущего платежа.',INVALID_TRANSITION:'Этот переход статуса недоступен.'};return {error:Object.entries(messages).find(([code])=>error.message.includes(code))?.[1]??'Не удалось сохранить заказ. Попробуйте ещё раз.'};}
 revalidatePath('/staff/orders');revalidatePath(`/staff/orders/${id}`);revalidatePath('/account');return {};
}
