'use client';
import {useTranslation} from "@/lib/i18n/client";

import CartTrigger from './cart-trigger';
import { useCart } from './cart-store';
export default function CartLink({ className }: { className?: string }) {
 const {t:translate}=useTranslation();

 const {count}=useCart();
 return <CartTrigger className={className}>{translate("Корзина")}<span aria-live="polite">({count})</span></CartTrigger>;
}
