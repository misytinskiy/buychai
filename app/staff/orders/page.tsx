import Link from 'next/link';
import {requireStaff} from '../data';
import {orderStatuses,paymentStatuses,money,type OrderStatus,type PaymentStatus} from '@/lib/orders/model';
import s from '../staff.module.css';
export default async function Orders({searchParams}:{searchParams:Promise<{number?:string;status?:string;payment?:string;channel?:string;page?:string}>}){
 const {db}=await requireStaff();const p=await searchParams;
 const page=Math.max(1,Math.min(100000,Math.floor(Number(p.page))||1));
 const number=(p.number??'').replace(/[^0-9]/g,'').slice(0,15);
 let query=db.from('orders').select('id,number,created_at,customer,channel,status,payment_status,amount_minor',{count:'exact'}).order('created_at',{ascending:false}).order('id');
 if(number)query=query.eq('number',Number(number));
 if(p.status&&Object.hasOwn(orderStatuses,p.status))query=query.eq('status',p.status);
 if(p.payment&&Object.hasOwn(paymentStatuses,p.payment))query=query.eq('payment_status',p.payment);
 if(p.channel==='b2b'||p.channel==='b2c')query=query.eq('channel',p.channel);
 const {data,error,count}=await query.range((page-1)*30,page*30-1);if(error)throw Error('Не удалось загрузить заказы.');
 const href=(page:number)=>'/staff/orders?'+new URLSearchParams({number,status:p.status??'',payment:p.payment??'',channel:p.channel??'',page:String(page)});
 return <><header className={s.titlebar}><div><p className={s.eyebrow}>ИСТОРИЯ ЗАКАЗОВ / {count}</p><h1>Заказы.</h1></div><Link href="/staff/payments">Платежи ↗</Link></header>
 <form className={s.filters} style={{flexWrap:'wrap'}}><input name="number" inputMode="numeric" defaultValue={number} placeholder="Номер заказа" aria-label="Номер заказа"/><select name="status" defaultValue={p.status??''} aria-label="Статус заказа"><option value="">Все заказы</option>{Object.entries(orderStatuses).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select><select name="payment" defaultValue={p.payment??''} aria-label="Статус оплаты"><option value="">Все оплаты</option>{Object.entries(paymentStatuses).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select><select name="channel" defaultValue={p.channel??''} aria-label="Тип покупателя"><option value="">B2C / B2B</option><option value="b2c">B2C</option><option value="b2b">B2B</option></select><button>Найти ↗</button></form>
 <div className={s.tableWrap}><table className={s.table}><thead><tr><th>Заказ</th><th>Покупатель</th><th>Канал</th><th>Статус</th><th>Оплата</th><th>Сумма</th></tr></thead><tbody>{data.map(o=><tr key={o.id}><td><Link href={`/staff/orders/${o.id}`}>№ {o.number} ↗</Link><p>{new Date(o.created_at).toLocaleDateString('ru',{timeZone:'Asia/Almaty'})}</p></td><td>{o.customer.name}<br/>{o.customer.phone}</td><td>{o.channel.toUpperCase()}</td><td>{orderStatuses[o.status as OrderStatus]}</td><td>{paymentStatuses[o.payment_status as PaymentStatus]}</td><td>{money(o.amount_minor)??'Уточняется'}</td></tr>)}</tbody></table></div>
 {!data.length&&<p className={s.empty}>Заказов не найдено. Здесь появятся заявки с сайта, включая заказы без аккаунта.</p>}
 <nav className={s.pagination} aria-label="Страницы заказов">{page>1&&<Link href={href(page-1)}>← Назад</Link>}<span>Страница {page}</span>{page*30<(count??0)&&<Link href={href(page+1)}>Далее →</Link>}</nav></>;
}
