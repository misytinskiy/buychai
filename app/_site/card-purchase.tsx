'use client';
import {useTranslation} from "@/lib/i18n/client";


import { addToCart, setCartQuantity, useCart } from './cart-store';
import { openCart } from './cart-trigger';
import s from './card-purchase.module.css';

export default function CardPurchase({ id, name, weight, price }: {
  id: string; name: string; weight: number | null; price: string;
}) {
 const {t:translate}=useTranslation();

  const { items } = useCart();
  const item = items.find(item => item.id === id && item.weight === weight);
  return <div className={s.purchase}>
    <span className={s.price}>{translate(weight !== null && `${weight} ${translate('г')} · `)}{translate(price)}</span>
    {item ? <div className={s.quantity}>
      <button type="button" aria-label={translate(`Уменьшить количество: ${name}`)} onClick={() => setCartQuantity(item, item.quantity - 1)}>−</button>
      <output aria-live="polite" aria-label={translate(`Количество: ${name}`)}>{item.quantity}</output>
      <button type="button" disabled={item.quantity >= 99} aria-label={translate(`Увеличить количество: ${name}`)} onClick={() => addToCart({ ...item, quantity: 1 })}>+</button>
    </div> : <button type="button" className={s.add} aria-label={translate(`${translate("В корзину ↗")}: ${translate(name)}`)} onClick={() => { addToCart({ id, weight, quantity: 1 }); openCart(); }}>+</button>}
  </div>;
}
