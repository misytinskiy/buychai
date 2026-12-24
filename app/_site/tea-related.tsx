'use client';

import { formatPrice } from './pricing';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n/client';
import ProductImage from './product-image';
import CardPurchase from './card-purchase';
import { teaCharacters } from './tea-character';
import type { Tea } from './teas';
import s from './tea-related.module.css';

const number = (value: number) => String(value).padStart(2, '0');

export default function TeaRelated({ teas }: { teas: Tea[] }) {
  const { t, locale } = useTranslation();
  const count = teas.length;
  const [position, setPosition] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  if (!count) return null;

  const indexAt = (offset: number) => ((position + offset) % count + count) % count;
  const current = teas[indexAt(0)];
  const href = `/catalog/${current.slug}`;
  const name = t(current.name);
  const price = formatPrice(current, locale);
  const move = (step: number) => setPosition(previous => previous + step);
  const directions = count > 1 ? [-1, 1] : [];

  return (
    <section className={s.section} aria-labelledby="related-poster-heading" lang={locale}
      onMouseDown={event => {
        // Keep focus scrolling from moving the target between press and release.
        if (event.button === 0 && event.target instanceof Element && event.target.closest('button, a')) {
          event.preventDefault();
        }
      }}
      onKeyDown={event => {
        if (count < 2 || event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <header className={s.header}>
        <h2 id="related-poster-heading">{t('Попробуйте рядом.')}</h2>
        <Link href="/catalog" className={s.link}>{t('Весь чай')} ↗</Link>
      </header>
      <div className={s.intro} aria-live="polite" aria-atomic="true">
        <h3><Link href={href}>{name}</Link></h3>
      </div>
      <div className={s.stage}
        onTouchStart={event => {
          swiped.current = false;
          const finger = event.touches[0];
          touch.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
        }}
        onTouchEnd={event => {
          if (!touch.current || count < 2) return;
          const finger = event.changedTouches[0];
          const dx = finger.clientX - touch.current.x;
          const dy = finger.clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > Math.max(36, Math.abs(dy))) {
            swiped.current = true;
            move(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={event => {
          if (swiped.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
            swiped.current = false;
          }
        }}
        onPointerDown={() => { swiped.current = false; }}>
        {/* Keep one slide beyond each edge so wraparound uses the same transition. */}
        {(count > 1 ? [-2, -1, 0, 1, 2] : [0]).map(offset => {
          const tea = teas[indexAt(offset)];
          const src = tea.image || (tea.slug === 'lavanda' ? '/tea-lavender.webp' : null);
          const padded = src?.startsWith('/design4/products/') && src.endsWith('.webp');
          return (
            <div key={position + offset} aria-hidden="true" className={s.dish} data-slot={offset}
              data-padded={padded}>
              <ProductImage src={src} name={tea.name} sizes={padded ? "(max-width: 700px) 115vw, 74vw" : "(max-width: 700px) 60vw, 36vw"} />
            </div>
          );
        })}
        <Link className={s.center} href={href} aria-label={name} />
        {directions.map(step => (
          <button type="button" key={step} className={s.arrow} data-step={step}
            aria-label={t(step < 0 ? 'Предыдущий товар' : 'Следующий товар')} onClick={() => move(step)}>
            <svg viewBox="0 0 120 50" aria-hidden="true">
              <path d="M2 25h115M94 2l23 23-23 23" fill="none" stroke="currentColor" strokeWidth="4"/>
            </svg>
          </button>
        ))}
        {directions.map(step => (
          <button type="button" className={s.preview} key={step} data-step={step} onClick={() => move(step)}
            aria-label={t(teas[indexAt(step)].name)} />
        ))}
      </div>
      <div className={s.summary}>
        <span>{number(indexAt(0) + 1)} / {number(count)}</span>
        <span>{teaCharacters(current).map(note => t(note)).join(' · ') || t(current.kind)}</span>
        <div className={s.purchase}>
          {price ? <CardPurchase id={current.id} name={current.name} weight={current.retail_weights[0] ?? null} price={price} />
            : <Link className={s.link} href={href}>{t('Стоимость по запросу')} ↗</Link>}
        </div>
      </div>
    </section>
  );
}
