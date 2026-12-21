'use server';
import {legalReceipt} from '@/lib/legal/version';
import {supabase} from '../../lib/supabase/server';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export type Result={error?:string;message?:string};
export async function accountAction(mode:string,form:FormData):Promise<Result>{
 const db=await supabase();
 const value=(key:string,max=100)=>String(form.get(key)??'').trim().slice(0,max);
 const email=value('email',254),password=String(form.get('password')??'');
 if(['register','login','forgot'].includes(mode)&&!/^\S+@\S+\.\S+$/.test(email))return {error:'Проверьте email.'};
 if(['register','reset'].includes(mode)&&(password.length<10||password.length>128))return {error:'Пароль должен содержать от 10 до 128 символов.'};
 const origin=(await headers()).get('origin');
 if(['register','forgot'].includes(mode)&&!origin)return {error:'Обновите страницу и повторите попытку.'};
 if(mode==='login'){
  const {error}=await db.auth.signInWithPassword({email,password});
  if(error)return {error:'Не удалось войти. Проверьте email, пароль и подтверждение почты.'};
 }else if(mode==='register'){
  const receipt=legalReceipt(form);if(!receipt)return {error:'Подтвердите согласие на обработку данных. Если документ обновился, обновите страницу.'};
  const type=value('account_type');
  if(!['b2c','b2b'].includes(type)||value('full_name').length<2)return {error:'Укажите имя и тип кабинета.'};
  if(type==='b2b'&&(!value('company_name')||!value('tax_id')))return {error:'Укажите компанию и её регистрационный номер.'};
  const {data,error}=await db.auth.signUp({email,password,options:{emailRedirectTo:`${origin}/auth/callback`,data:{legal_receipt:receipt,full_name:value('full_name'),account_type:type,company_name:value('company_name'),tax_id:value('tax_id')}}});
  if(error)return {error:'Регистрация не выполнена. Попробуйте позже или войдите в существующий аккаунт.'};
  if(data.session)redirect('/account');
  return {message:'Если адрес доступен для регистрации, на него придёт письмо. Подтвердите почту и войдите в кабинет.'};
 }else if(mode==='forgot'){
  await db.auth.resetPasswordForEmail(email,{redirectTo:`${origin}/auth/callback?next=reset`});
  return {message:'Если аккаунт с таким адресом существует, вы получите ссылку для восстановления пароля.'};
 }else if(mode==='reset'){
  const {data:{user}}=await db.auth.getUser();if(!user)return {error:'Откройте ссылку из письма для восстановления пароля.'};
  const {error}=await db.auth.updateUser({password});if(error)return {error:'Не удалось изменить пароль. Запросите новую ссылку или выберите другой пароль.'};
 }else if(mode==='profile'){
  const {data:{user}}=await db.auth.getUser();if(!user)redirect('/account/login');
  const type=value('account_type');
  if(value('full_name').length<2||!['b2c','b2b'].includes(type))return {error:'Проверьте имя и тип кабинета.'};
  if(type==='b2b'&&(!value('company_name')||!value('tax_id')))return {error:'Заполните данные компании.'};
  const {error}=await db.from('profiles').update({full_name:value('full_name'),phone:value('phone',40),city:value('city'),address:value('address',300),account_type:type,company_name:value('company_name'),tax_id:value('tax_id')}).eq('id',user.id);
  if(error)return {error:'Не удалось сохранить данные.'};
  revalidatePath('/account');return {message:'Данные сохранены.'};
 }else return {error:'Неизвестное действие.'};
 revalidatePath('/account');redirect('/account');
}
export async function signOut(){const db=await supabase();await db.auth.signOut();redirect('/account/login');}
export async function repeatOrder(id:string){
 const db=await supabase();const {data:{user}}=await db.auth.getUser();if(!user)return {error:'Войдите в кабинет.',items:[]};
 const {data:order,error}=await db.from('orders').select('items').eq('id',id).eq('user_id',user.id).single();
 if(error||!order)return {error:'Заказ не найден.',items:[]};
 const {getShoppingTeas}=await import('./data');const products=await getShoppingTeas();
 const items=(order.items as {product_id:string;weight:number|null;quantity:number}[]).filter(x=>products.some(p=>p.id===x.product_id&&(p.retail_weights.length?x.weight!==null&&p.retail_weights.includes(x.weight):x.weight===null))).map(x=>({id:x.product_id,weight:x.weight,quantity:x.quantity}));
 return {items,error:items.length===0?'Товары из этого заказа сейчас недоступны. Выберите другой чай в каталоге.':items.length<order.items.length?'Некоторые товары или фасовки больше недоступны. Доступные позиции добавлены в корзину.':undefined};
}
