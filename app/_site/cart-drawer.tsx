'use client';
import { cartTotal, formatPrice } from './pricing';
import { whatsapp } from './whatsapp';
import Spinner from '../components/spinner';
import {useTranslation} from "@/lib/i18n/client";


import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { useCart, setCartQuantity, setCartWeight } from './cart-store';
import type { Tea } from './teas';
import ProductImage from './product-image';
import s from './cart-drawer.module.css';
import { matchaDemoProducts, isDemoMatcha } from './matcha-demo-products';

type Product = Pick<Tea, 'id' | 'name' | 'slug' | 'kind' | 'image' | 'retail' | 'retail_weights' | 'price' | 'currency'>;

export default function CartDrawer() {
 const {t:translate,locale}=useTranslation();

  const dialog = useRef<HTMLDialogElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panel = useRef<HTMLElement>(null);
  const motion = useRef<Animation | null>(null);
  const restore = useRef<(() => void) | null>(null);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { items, count } = useCart();

  function close() {
    if (closing.current) return;
    setLeaving(true);
    const previousMotion = motion.current;
    motion.current = panel.current?.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }],
      { duration: 420, easing: 'ease-in-out', fill: 'forwards' },
    ) ?? null;
    previousMotion?.cancel();
    closing.current = setTimeout(() => {
      dialog.current?.close();
      motion.current?.cancel();
      motion.current = null;
      restore.current?.();
      restore.current = null;
      setOpen(false);
      setLeaving(false);
      closing.current = null;
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420);
  }

  useEffect(() => {
    function show() {
      if (dialog.current?.open) return;
      const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const overflow = document.body.style.overflow;
      const smoother = ScrollSmoother.get();
      const paused = smoother?.paused();
      smoother?.paused(true);
      document.body.style.overflow = 'hidden';
      restore.current = () => {
        document.body.style.overflow = overflow;
        if (ScrollSmoother.get() === smoother) smoother?.paused(!!paused);
        if (previous?.isConnected) previous.focus({ preventScroll: true });
      };
      dialog.current?.showModal();
      motion.current?.cancel();
      motion.current = panel.current?.animate(
        [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }],
        { duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 720,
          easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'both' },
      ) ?? null;
      setLoading(true);
      setError(false);
      setOpen(true);
    }
    window.addEventListener('buychai-cart-open', show);
    const url = new URL(window.location.href);
    const initial = url.searchParams.get('cart') === 'open' ? setTimeout(() => {
      show();
      url.searchParams.delete('cart');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    }, 0) : null;
    return () => {
      window.removeEventListener('buychai-cart-open', show);
      if (initial !== null) clearTimeout(initial);
      if (closing.current) clearTimeout(closing.current);
      motion.current?.cancel();
      restore.current?.();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch('/api/cart-products', { signal: controller.signal, cache: 'no-store' })
      .then(response => { if (!response.ok) throw new Error(); return response.json(); })
      .then((data: Product[]) => { setProducts([...data, ...matchaDemoProducts]); setLoading(false); })
      .catch(() => { if (!controller.signal.aborted) { setError(true); setLoading(false); } });
    return () => controller.abort();
  }, [open, attempt]);

  const unavailable = items.some(item => {
    const tea = products.find(product => product.id === item.id);
    return isDemoMatcha(item.id) || !tea || (tea.retail_weights.length ? item.weight === null || !tea.retail_weights.includes(item.weight) : item.weight !== null);
  });

  const total = cartTotal(items, products, locale) ?? translate("По запросу");
  const canOrder = items.length > 0 && !loading && !error && !unavailable;
  const message = canOrder ? [
    translate("Здравствуйте! Хочу сделать заказ."),
    "",
    ...items.map((item, index) => {
      const product = products.find(p => p.id === item.id)!;
      const weight = item.weight === null ? "" : `, ${item.weight} ${translate("г")}`;
      return `${index + 1}. ${translate(product.name)}${weight} × ${item.quantity}`;
    }),
    "",
    `${translate("Итого")}: ${total}`,
  ].join("\n") : "";

  return <dialog ref={dialog} className={s.dialog} data-leaving={leaving} aria-labelledby="cart-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <section ref={panel} className={s.panel}>
      <header className={s.header}><h2 id="cart-title">{translate("Корзина")}<span aria-live="polite">({count})</span></h2>
        <button className={s.close} onClick={close} aria-label={translate("Закрыть корзину")} autoFocus><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg></button>
      </header>
      <div className={s.content}>
        {!items.length ? <div className={s.empty}><p>{translate("Здесь будет")}<br/>{translate("ваш любимый чай.")}</p><Link href="/catalog" onClick={close}>{translate("Выбрать чай ↗")}</Link></div>
          : loading ? <Spinner label={translate("Загружаем ваш выбор…")}/>
          : error ? <div role="alert"><p>{translate("Не удалось загрузить товары. Попробуйте ещё раз.")}</p><button className={s.retry} onClick={() => { setLoading(true); setError(false); setAttempt(value => value + 1); }}>{translate("Повторить ↗")}</button></div>
          : items.map(item => {
            const tea = products.find(product => product.id === item.id);
            return <article className={s.item} key={`${item.id}-${item.weight}`}>
              <div className={s.photo}><ProductImage src={tea?.image ?? null} name={tea?.name ?? 'Товар'} sizes="(max-width: 600px) 80px, 110px"/></div>
              <div className={s.details}>
                <h3>{translate(tea && isDemoMatcha(item.id) ? `${translate(tea.name)} · ${translate("Demo")}` : tea ? <Link href={tea.retail === false ? '/account/wholesale' : `/catalog/${tea.slug}`} onClick={close}>{translate(tea.name)}</Link> : 'Товар недоступен')}</h3>
                <span className={s.price}>{formatPrice(tea, locale) ?? translate("По запросу")}</span>
                {tea && tea.retail_weights.length > 0 ? <select aria-label={translate(`Фасовка: ${tea.name}`)} value={item.weight ?? ''} onChange={event => setCartWeight(item, Number(event.target.value))}>
                  {(item.weight === null || !tea.retail_weights.includes(item.weight)) && <option value={item.weight ?? ''} disabled>{translate("Выберите фасовку")}</option>}
                  {tea.retail_weights.map(weight => <option key={weight} value={weight}>{weight} {translate("г")}</option>)}
                </select> : <p className={s.kind}>{translate(item.weight ? `${item.weight} г` : 'Фасовку уточним')}</p>}
                <div className={s.controls}><div className={s.quantity}>
                  <button disabled={item.quantity <= 1} aria-label={translate(`Уменьшить количество: ${tea?.name ?? 'товар'}`)} onClick={() => setCartQuantity(item, item.quantity - 1)}>−</button>
                  <output aria-live="polite">{item.quantity}</output>
                  <button disabled={item.quantity >= 99} aria-label={translate(`Увеличить количество: ${tea?.name ?? 'товар'}`)} onClick={() => setCartQuantity(item, item.quantity + 1)}>+</button>
                </div><button className={s.remove} onClick={() => setCartQuantity(item, 0)} aria-label={translate(`Удалить: ${tea?.name ?? 'товар'}`)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
              </div>
            </article>;
          })}
      </div>
      {!!items.length && <footer className={s.footer}>
        <div className={s.total}><span>{translate("Итого")}</span><span>{total}</span></div>
        <p>{translate("Отправьте заказ в WhatsApp. Мы подтвердим наличие, стоимость и доставку.")}</p>
        {!loading && !error && unavailable && <p role="alert">{translate(items.some(item => isDemoMatcha(item.id)) ? 'Матча представлена для демонстрации. Удалите демо-товары перед оформлением заявки.' : 'Удалите недоступные товары или выберите актуальную фасовку.')}</p>}
        {canOrder ? <a className={s.checkout} href={`${whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
          {translate("Заказать в WhatsApp")}<span aria-hidden="true">↗</span>
        </a> : <button className={s.checkout} disabled>{translate("Заказать в WhatsApp")}<span aria-hidden="true">↗</span></button>}
        <button className={s.continue} onClick={close}>{translate("Продолжить покупки")}</button>
      </footer>}
    </section>
  </dialog>;
}
