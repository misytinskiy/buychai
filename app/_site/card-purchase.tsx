'use client';

import { addToCart, setCartQuantity, useCart } from './cart-store';
import s from './card-purchase.module.css';

export default function CardPurchase({ id, name, weight, price, locale = 'en' }: {
  id: string; name: string; weight: number | null; price: string; locale?: 'en' | 'ru';
}) {
  const { items } = useCart();
  const item = items.find(item => item.id === id && item.weight === weight);
  const ru = locale === 'ru';
  return <div className={s.purchase}>
    <span className={s.price}>{weight !== null && `${weight} ${ru ? 'г' : 'g'} · `}{price}</span>
    {item ? <div className={s.quantity}>
      <button type="button" aria-label={ru ? `Уменьшить количество: ${name}` : `Remove one ${name}`} onClick={() => setCartQuantity(item, item.quantity - 1)}>−</button>
      <output aria-live="polite" aria-label={ru ? `Количество: ${name}` : `${name} quantity`}>{item.quantity}</output>
      <button type="button" disabled={item.quantity >= 99} aria-label={ru ? `Увеличить количество: ${name}` : `Add one ${name}`} onClick={() => addToCart({ ...item, quantity: 1 })}>+</button>
    </div> : <button type="button" className={s.add} aria-label={ru ? `Добавить в корзину: ${name}` : `Add ${name} to cart`} onClick={() => addToCart({ id, weight, quantity: 1 })}>+</button>}
  </div>;
}
