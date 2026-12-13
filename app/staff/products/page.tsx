import Link from 'next/link';
import { requireStaff } from '../data';
import s from '../staff.module.css';
export default async function StaffPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const { db } = await requireStaff();
  const params = await searchParams;
  const q = (params.q || '').slice(0, 100).replace(/[%_]/g, '');
  const page = Math.max(1, Math.min(10000, Math.floor(Number(params.page)) || 1));
  let query = db.from('products').select('id,name,kind,image,published,retail,price,slug', { count: 'exact' }).order('sort_order').order('id');
  if (q) query = query.ilike('name', `%${q}%`);
  if (params.status === 'draft') query = query.eq('published', false);
  if (params.status === 'published') query = query.eq('published', true);
  const { data, error, count } = await query.range((page - 1) * 30, page * 30 - 1);
  if (error) throw new Error('Не удалось загрузить товары.');
  const pageLink = (p: number) => `/staff/products?${new URLSearchParams({ q, status: params.status || '', page: String(p) })}`;
  return <><div className={s.titlebar}><div><p className={s.eyebrow}>УПРАВЛЕНИЕ КАТАЛОГОМ / {count} ТОВАРОВ</p><h1>Товары.</h1></div><Link className={s.primary} href="/staff/products/new">Добавить товар +</Link></div>
    <form className={s.filters}><input name="q" defaultValue={q} placeholder="Поиск по названию" aria-label="Поиск по названию"/><select name="status" defaultValue={params.status || ''} aria-label="Статус"><option value="">Все статусы</option><option value="published">Опубликованы</option><option value="draft">Черновики</option></select><button>Найти ↗</button></form>
    <div className={s.tableWrap}><table className={s.table}><thead><tr><th>Товар</th><th>Категория</th><th>Цена, ₸</th><th>Статус</th><th>Канал</th><th><span className={s.srOnly}>Действия</span></th></tr></thead><tbody>{data.map(p => <tr key={p.id}><td><Link className={s.product} href={`/staff/products/${p.id}`}>{p.image ? <img src={p.image} alt=""/> : <span className={s.placeholder}>ЧАЙ</span>}<strong>{p.name}</strong></Link></td><td>{p.kind}</td><td>{p.price === null ? 'Не задана' : p.price}</td><td><span className={p.published ? s.published : s.draft}>{p.published ? 'Опубликован' : 'Черновик'}</span></td><td>{p.retail ? 'B2C / B2B' : 'B2B'}</td><td><Link href={`/staff/products/${p.id}`}>Редактировать ↗</Link></td></tr>)}</tbody></table></div>
    {!data.length && <p className={s.empty}>Товаров не найдено. Измените поиск или добавьте новый товар.</p>}
    <div className={s.pagination}>{page > 1 && <Link href={pageLink(page - 1)}>← Назад</Link>}<span>Страница {page}</span>{page * 30 < (count || 0) && <Link href={pageLink(page + 1)}>Далее →</Link>}</div></>;
}
