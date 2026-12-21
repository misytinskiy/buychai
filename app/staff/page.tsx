import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { requireStaff } from './data';
import s from './staff.module.css';
export default async function StaffOverview({searchParams}:{searchParams:Promise<{q?:string;status?:string;page?:string}>}) {
 const {db}=await requireStaff();
 const params=await searchParams;
 // Preserve bookmarks to the former product listing.
 if(params.q||params.status||params.page){const query=new URLSearchParams();for(const key of ['q','status','page'] as const)if(params[key])query.set(key,params[key]);redirect(`/staff/products?${query}`);}
 const [products, articles, productDrafts, articleDrafts, orders]=await Promise.all([
  db.from('products').select('id,name,kind,image,published',{count:'exact'}).order('sort_order').order('id').limit(3),
  db.from('staff_blog_overview').select('id',{count:'exact',head:true}),
  db.from('products').select('id,name',{count:'exact'}).eq('published',false).order('id').limit(3),
  db.from('staff_blog_overview').select('id,title',{count:'exact'}).eq('published',false).order('id').limit(3),
  db.from('orders').select('id',{count:'exact',head:true}).eq('status','new'),
 ]);
 if([products,articles,productDrafts,articleDrafts,orders].some(result=>result.error))throw new Error('Не удалось загрузить обзор панели. Попробуйте ещё раз.');
 const draftCount=(productDrafts.count??0)+(articleDrafts.count??0);
 const drafts=[...(articleDrafts.data??[]).map(p=>({id:`article-${p.id}`,name:p.title||'Без названия',type:'Статья',href:`/staff/blog/${p.id}`})),...(productDrafts.data??[]).map(p=>({id:`product-${p.id}`,name:p.name,type:'Товар',href:`/staff/products/${p.id}`}))];
 return <>
  <header className={s.overviewHeading}><div><h1>Рабочий стол.</h1><p>Заказы / Каталог / Публикации</p></div><div className={s.quickActions}><Link className={s.primary} href="/staff/products/new">Добавить товар +</Link><Link className={s.underlink} href="/staff/blog/new">Написать статью ↗</Link></div></header>
  <div className={s.metrics}><Link href="/staff/orders?status=new"><strong>{orders.count??0}</strong><span>Новые заказы</span></Link><Link href="/staff/products"><strong>{products.count??0}</strong><span>Товары</span></Link><Link href="/staff/blog"><strong>{articles.count??0}</strong><span>Статьи</span></Link><a href="#drafts"><strong>{draftCount}</strong><span>Черновики</span></a></div>
  <div className={s.overviewGrid}><section aria-labelledby="products-title"><div className={s.sectionHeading}><h2 id="products-title">Товары</h2><Link href="/staff/products">Все товары ↗</Link></div>
   <form className={s.overviewSearch} action="/staff/products"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 4 4"/></svg><input name="q" placeholder="Поиск по товарам…" aria-label="Поиск по названию товара" maxLength={100}/><button aria-label="Найти товары" type="submit">↗</button></form>
   <div className={s.previewProducts}>{products.data?.map(product=><Link className={s.previewProduct} key={product.id} href={`/staff/products/${product.id}`}>
    {product.image?<Image src={product.image} alt="" width={90} height={90} unoptimized/>:<span className={s.previewPlaceholder}>ЧАЙ</span>}
    <div><h3>{product.name}</h3><p>{product.kind}</p><span className={s.status} data-published={product.published}>{product.published?'Опубликован':'Черновик'}</span></div><span className={s.rowArrow} aria-hidden="true">→</span>
   </Link>)}</div>{!products.data?.length&&<p className={s.overviewEmpty}>В каталоге пока нет товаров. Добавьте первый товар, чтобы начать.</p>}
  </section><section className={s.draftsPanel} id="drafts" aria-labelledby="drafts-title"><h2 id="drafts-title">В работе <span>/ {draftCount}</span></h2><div className={s.draftsList}>{drafts.map((draft,i)=><Link className={s.draftRow} href={draft.href} key={draft.id}><span className={s.draftNumber}>{String(i+1).padStart(2,'0')}</span><div><p>{draft.type}</p><h3>{draft.name}</h3><span className={s.status}>Черновик</span></div><span className={s.rowArrow} aria-hidden="true">→</span></Link>)}{!drafts.length&&<p className={s.overviewEmpty}>Всё опубликовано.<br/>Новые черновики появятся здесь.</p>}</div><div className={s.draftLinks}><Link href="/staff/products?status=draft">Черновики товаров ↗</Link><Link href="/staff/blog?status=draft">Черновики статей ↗</Link></div></section></div>
 </>;
}
