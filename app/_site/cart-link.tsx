'use client';
import CartTrigger from './cart-trigger';
import { useCart } from './cart-store';
export default function CartLink({ className }: { className?: string }) {
 const {count}=useCart();
 return <CartTrigger className={className}>Корзина <span aria-live="polite">({count})</span></CartTrigger>;
}
