'use server';
import {legalReceipt} from '@/lib/legal/version';
import {supabase} from '../../lib/supabase/server';
export async function submitOrder(form: FormData): Promise<{number?:number;error?:string}> {
 const receipt=legalReceipt(form,true);if(!receipt)return {error:'Подтвердите согласие на обработку данных и ознакомление с офертой. Если документы обновились, обновите страницу.'};
 const field=(name:string,max:number)=>String(form.get(name)??'').trim().slice(0,max);
 if(field('website',200))return {error:'Не удалось отправить заявку.'};
 const customer={legal_receipt:receipt,name:field('name',100),phone:field('phone',40).replace(/[\s()\-]/g,''),email:field('email',254),delivery:field('delivery',20),city:field('city',100),address:field('address',300),comment:field('comment',2000)};
 if(customer.name.length<2 || !/^\+?\d{7,15}$/.test(customer.phone))return {error:'Укажите имя и корректный номер телефона.'};
 if(customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email))return {error:'Проверьте email.'};
 if(!['delivery','pickup'].includes(customer.delivery))return {error:'Выберите способ получения.'};
 if(customer.delivery==='delivery' && (!customer.city || !customer.address))return {error:'Укажите город и адрес доставки.'};
 if(customer.delivery==='pickup'){customer.city='';customer.address='';}
 const requestId=field('requestId',36);
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId))return {error:'Обновите страницу и попробуйте снова.'};
 let items;
 try {
  const raw=String(form.get('items')??'');if(raw.length>30000)throw Error();
  const input:unknown=JSON.parse(raw);
  if(!Array.isArray(input)||!input.length||input.length>100)throw Error();
  const seen=new Set<string>();
  items=input.map(x=>{
   if(!x || typeof x.id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(x.id)||!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>99||(x.weight!==null&&(!Number.isInteger(x.weight)||x.weight<1||x.weight>100000)))throw Error();
   const key=`${x.id}:${x.weight}`;if(seen.has(key))throw Error();seen.add(key);
   return {id:x.id,weight:x.weight,quantity:x.quantity};
  });
 }catch{return {error:'Проверьте товары в корзине.'};}
 const db=await supabase();
 const {data:{user},error:authError}=await db.auth.getUser();
 if(authError && authError.name!=='AuthSessionMissingError')return {error:'Не удалось проверить аккаунт. Обновите страницу.'};
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
 if(!url||!key)return {error:'Оформление временно недоступно. Попробуйте позже.'};
 try {
  const response=await fetch(new URL('/rest/v1/rpc/submit_order',url),{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({request_id:requestId,customer_data:customer,cart_items:items,owner_id:user?.id??null}),signal:AbortSignal.timeout(20000),cache:'no-store'});
  const result=await response.json();
  if(!response.ok){
   const message=String(result.message??'');
   if(message.includes('too_many_orders'))return {error:'С этого номера недавно отправлено несколько заявок. Попробуйте позже.'};
   if(message.includes('unavailable'))return {error:'Товар или фасовка больше недоступны. Вернитесь в корзину и обновите выбор.'};
   return {error:'Не удалось сохранить заявку. Попробуйте ещё раз.'};
  }
  if(!Number.isSafeInteger(result.number))throw Error();
  return {number:result.number};
 }catch{return {error:'Не удалось получить подтверждение. Повторите отправку — повторная заявка не создастся.'};}
}
