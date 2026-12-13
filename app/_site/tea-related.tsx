'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n/client';
import ProductImage from './product-image';
import { addToCart, useCart } from './cart-store';
import { animateCartIcon } from './cart-trigger';
import type { Tea } from './teas';
import s from './tea-related.module.css';

export default function TeaRelated({ teas }: { teas: Tea[] }) {
 const { t, locale } = useTranslation();
 const [page, setPage] = useState(0);
 const [announcement, setAnnouncement] = useState('');
 const { items } = useCart();
 if (!teas.length) return null;
 const pages = Math.ceil(teas.length / 3);
 const visible = teas.slice(page * 3, page * 3 + 3);

 return <section className={s.section} aria-labelledby="related-heading">
  <header className={s.header}>
   <div><h2 id="related-heading">{t('Попробуйте рядом.')}</h2><p>{t('Ещё несколько вкусов для вашей коллекции.')}</p></div>
   <Link className={s.all} href="/catalog">{t('Весь чай')} <span aria-hidden="true">↗</span></Link>
  </header>
  <div className={s.grid}>
   {visible.map((tea, index) => {
    const weight = tea.retail_weights[0] ?? null;
    const quantity = items.find(item => item.id === tea.id && item.weight === weight)?.quantity ?? 0;
    const price = tea.price !== null && tea.currency ? new Intl.NumberFormat(locale, { style: 'currency', currency: tea.currency, maximumFractionDigits: 0 }).format(tea.price) : t('Стоимость по запросу');
    return <article key={tea.id} className={s.card}>
     <p className={s.meta}><span>{String(page * 3 + index + 1).padStart(2, '0')}</span> / {t(tea.flavors[0] || tea.kind)}</p>
     <Link className={s.product} href={`/catalog/${tea.slug}`}>
      <div className={s.image} data-padded={Boolean(tea.image?.startsWith("/design4/products/") && tea.image.endsWith(".webp"))}><ProductImage src={tea.image} name={tea.name} sizes="(max-width: 600px) 85vw, 28vw" /></div>
      <h3>{t(tea.name)} <span aria-hidden="true">↗</span></h3>
     </Link>
     <div className={s.purchase}>
      <span className={s.weight}>{weight !== null ? `${weight} ${t('г')}` : t('За единицу')}</span>
      <span className={s.price}>{price}</span>
      <button type="button" className={s.add} disabled={quantity >= 99} aria-label={`${t('В корзину')}: ${t(tea.name)}, ${weight !== null ? `${weight} ${t('г')}` : t('За единицу')}`} onClick={() => {
       addToCart({ id: tea.id, weight, quantity: 1 });
       animateCartIcon();
       setAnnouncement(`${t(tea.name)} — ${t('Добавлено в корзину')}`);
      }}><span aria-hidden="true">+</span></button>
     </div>
    </article>;
   })}
  </div>
  <footer className={s.footer}>
   <p>{t('Выбирайте по настроению.')}</p>
   {pages > 1 && <nav className={s.paging} aria-label={t('Другие рекомендации')}>
    <span aria-live="polite">{page + 1} / {pages}</span>
    <button type="button" disabled={page === 0} aria-label={t('Предыдущие товары')} onClick={() => setPage(page - 1)}>←</button>
    <button type="button" disabled={page >= pages - 1} aria-label={t('Следующие товары')} onClick={() => setPage(page + 1)}>→</button>
   </nav>}
  </footer>
  <p role="status" className={s.srOnly}>{announcement}</p>
 </section>;
}
