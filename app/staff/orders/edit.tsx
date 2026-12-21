'use client';
import {useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {updateOrder} from './actions';
import {orderStatuses,nextStatuses,type Order} from '@/lib/orders/model';
import s from '../staff.module.css';
export default function Edit({order}:{order:Order}){
 const [pending,start]=useTransition(),[message,setMessage]=useState('');const router=useRouter();
 const locked=['completed','cancelled'].includes(order.status)||['pending','paid','refunded'].includes(order.payment_status);
 return <form className={s.panel} onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);setMessage('');start(async()=>{try{const result=await updateOrder(data);setMessage(result.error??'Заказ сохранён.');if(!result.error)router.refresh();}catch{setMessage('Не удалось сохранить заказ. Проверьте соединение.');}});}}><h2>Управление заказом</h2><input type="hidden" name="id" value={order.id}/><input type="hidden" name="revision" value={order.revision}/><label>Статус<select aria-label="Статус заказа" name="status" defaultValue={order.status} disabled={pending}>{nextStatuses(order.status).map(v=><option key={v} value={v}>{orderStatuses[v]}</option>)}</select></label><label>Согласованная сумма, ₸<input name="amount" inputMode="decimal" defaultValue={order.amount_minor===null?'':(order.amount_minor/100).toFixed(2)} readOnly={locked} disabled={pending}/></label><p className={s.hint}>Итоговая сумма с доставкой после согласования с покупателем. Пустое поле — стоимость уточняется. Изменение статуса заказа не подтверждает оплату и не выполняет возврат.</p><button className={s.primary} disabled={pending}>{pending?'Сохраняем…':'Сохранить'}</button><p role="status">{message}</p></form>;
}
