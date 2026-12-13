import Link from 'next/link';
import { requireStaff } from '../data';
import s from '../staff.module.css';
export const metadata = { title: 'Блог — BUYCHAI Staff' };
export default async function BlogList({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
 const { db } = await requireStaff(); const params = await searchParams;
 const q = (params.q || '').trim().slice(0, 200), page = Math.max(1, Math.min(10000, Number.parseInt(params.page || '1') || 1));
 const query = db.from('staff_blog_overview').select('*', { count: 'exact' }).order('sort_order').order('id').range((page - 1) * 30, page * 30 - 1);
 if (q) query.ilike('title', `%${q.replace(/[%_\\]/g, '\\$&')}%`);
 if (params.status === 'published' || params.status === 'draft') query.eq('published', params.status === 'published');
 const { data, error, count } = await query; if (error) throw new Error('Не удалось загрузить статьи');
 const href = (n: number) => `/staff/blog?${new URLSearchParams({ q, status: params.status || '', page: String(n) })}`;
 return <><div className={s.titlebar}><h1>Истории к чаю.</h1><Link className={s.primary} href="/staff/blog/new">Добавить статью ↗</Link></div><form className={s.filters}><input name="q" defaultValue={q} placeholder="Поиск по заголовку" aria-label="Поиск по заголовку" /><select name="status" defaultValue={params.status || ''} aria-label="Статус"><option value="">Все статьи</option><option value="published">Опубликованные</option><option value="draft">Черновики</option></select><button>Найти</button></form><div className={s.tableWrap}><table className={s.table}><thead><tr><th>Статья</th><th>Категория</th><th>Дата</th><th>Статус</th><th /></tr></thead><tbody>{(data ?? []).map(a => <tr key={a.id}><td><Link href={`/staff/blog/${a.id}`}>{a.title || 'Без названия'}</Link></td><td>{a.category}</td><td>{a.published_at}</td><td><span className={a.published ? s.published : s.draft}>{a.published ? 'Опубликована' : 'Черновик'}</span></td><td><Link href={`/staff/blog/${a.id}`}>Редактировать ↗</Link></td></tr>)}</tbody></table></div>{!data?.length && <p>Статей не найдено.</p>}<nav className={s.pagination}>{page > 1 && <Link href={href(page - 1)}>← Назад</Link>}<span>{count ?? 0} статей</span>{page * 30 < (count ?? 0) && <Link href={href(page + 1)}>Далее →</Link>}</nav></>;
}
