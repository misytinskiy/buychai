import Link from 'next/link';
import {requireStaff} from '../data';
import {money,paymentStatuses,type PaymentStatus} from '@/lib/orders/model';
import s from '../staff.module.css';
export default async function Payments({searchParams}:{searchParams:Promise<{page?:string}>}){
 const {db}=await requireStaff();const params=await searchParams;const page=Math.max(1,Math.min(100000,Math.floor(Number(params.page))||1));
 const {data,error,count}=await db.from('payment_attempts').select('*,orders(number)',{count:'exact'}).order('created_at',{ascending:false}).order('id').range((page-1)*30,page*30-1);if(error)throw Error('Не удалось загрузить платежи.');
 return <><header className={s.titlebar}><h1>Платежи.</h1><Link href="/staff/orders">Заказы ↗</Link></header><div className={s.panel}><h2>Halyk ePay · подключение впереди</h2><p>Здесь будет история попыток оплаты, их статусы и связь с заказами. Пока онлайн-оплата недоступна.</p></div><div className={s.tableWrap}><table className={s.table}><thead><tr><th>Счёт ePay</th><th>Заказ</th><th>Дата</th><th>Сумма</th><th>Статус</th></tr></thead><tbody>{data.map(p=><tr key={p.id}><td>{p.invoice_id}</td><td><Link href={`/staff/orders/${p.order_id}`}>№ {p.orders?.number} ↗</Link></td><td>{new Date(p.created_at).toLocaleString('ru',{timeZone:'Asia/Almaty'})}</td><td>{money(p.amount_minor)}</td><td>{paymentStatuses[p.status as PaymentStatus]}</td></tr>)}</tbody></table></div>{!data.length&&<p className={s.empty}>Платежей пока нет.</p>}<nav className={s.pagination}>{page>1&&<Link href={`/staff/payments?page=${page-1}`}>← Назад</Link>}<span>Страница {page}</span>{page*30<(count??0)&&<Link href={`/staff/payments?page=${page+1}`}>Далее →</Link>}</nav></>;
}
