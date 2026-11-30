'use client';
import type { ComponentProps } from 'react';

export function openCart() {
  window.dispatchEvent(new Event('buychai-cart-open'));
}

export default function CartTrigger({ children, onClick, ...props }: Omit<ComponentProps<'a'>, 'href'>) {
  return <a {...props} href="/cart" aria-haspopup="dialog" onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openCart();
  }}>{children}</a>;
}
