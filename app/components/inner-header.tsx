"use client";

import MobileNavigation from "./mobile-navigation";
import Link from "next/link";
import CartTrigger from "../_site/cart-trigger";
import { useCart } from "../_site/cart-store";
import s from "./inner-header.module.css";

type InnerHeaderProps = { current?: "catalog" | "blog" };

export default function InnerHeader({ current }: InnerHeaderProps) {
  const { count } = useCart();

  return <header className={s.header}>
    <Link className={s.logo} href="/" aria-label="BUYCHAI — главная">buychai</Link>
    <nav className={s.nav} aria-label="Основная навигация">
      <Link href="/catalog" aria-current={current === "catalog" ? "page" : undefined}>Каталог</Link>
      <Link href="/account/wholesale">B2B</Link>
      <Link href="/blog" aria-current={current === "blog" ? "page" : undefined}>Блог</Link>
      <a href="https://www.instagram.com/buychai_/" target="_blank" rel="noopener noreferrer">Контакты</a>
      <div className={s.actions}>
        <CartTrigger aria-label={`Корзина, товаров: ${count}`} title="Корзина">
          <svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M3 5h3l2.1 12.5h13.4L24 9H7"/><circle cx="10" cy="22" r="1.2"/><circle cx="20" cy="22" r="1.2"/></svg>
          {count > 0 && <span className={s.count} aria-hidden="true">{count}</span>}
        </CartTrigger>
        <Link href="/account" aria-label="Личный кабинет" title="Личный кабинет">
          <svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="9" r="4"/><path d="M5.5 24c.6-5 3.7-7.5 8.5-7.5s7.9 2.5 8.5 7.5"/></svg>
        </Link>
      </div>
    </nav>
    <MobileNavigation labels={["Каталог", "B2B", "Блог", "Контакты"]} />
  </header>;
}
