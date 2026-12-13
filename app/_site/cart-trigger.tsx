'use client';

import { useEffect, useRef, type ComponentProps } from 'react';

export function openCart() {
  window.dispatchEvent(new Event('buychai-cart-open'));
}

export function animateCartIcon() {
  window.dispatchEvent(new Event('buychai-cart-added'));
}

export default function CartTrigger({ children, onClick, ...props }: Omit<ComponentProps<'a'>, 'href' | 'ref'>) {

  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    let animation: Animation | undefined;
    function pulse() {
      const icon = link.current?.querySelector('svg');
      if (!icon || !icon.getBoundingClientRect().width) return;
      animation?.cancel();
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      animation = icon.animate(reduced
        ? [{ opacity: 1 }, { opacity: .5 }, { opacity: 1 }]
        : [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-2px) scale(1.14)', offset: .35 },
          { transform: 'translateY(0) scale(.98)', offset: .75 },
          { transform: 'translateY(0) scale(1)' },
        ], { duration: reduced ? 250 : 480, easing: 'ease-out' });
    }
    window.addEventListener('buychai-cart-added', pulse);
    return () => { window.removeEventListener('buychai-cart-added', pulse); animation?.cancel(); };
  }, []);
  return <a ref={link} {...props} href="/cart" aria-haspopup="dialog" onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openCart();
  }}>{children}</a>;
}
