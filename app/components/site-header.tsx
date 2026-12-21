"use client";
import {useTranslation} from "@/lib/i18n/client";


import MobileNavigation from "./mobile-navigation";
import Link from "next/link";
import CartTrigger from "../_site/cart-trigger";
import { useCart } from "../_site/cart-store";
import LanguageSwitcher from "@/lib/i18n/client";
import "./site-header.css";

export default function SiteHeader({ inner = false, current }: { inner?: boolean; current?: "catalog" | "blog" | "contacts" | "b2b" }) {
 const {t:translate,locale}=useTranslation();

  const { count } = useCart();
  const language = locale;
  const content = { menu: [translate("Каталог"), "B2B", translate("Блог"), translate("Контакты")], languages: "Language", navigation: translate("Основная навигация") };

  return (
    <>
      <header className={`site-header${inner ? " site-header-inner" : ""}`}>
        <Link className="site-logo" href="/" aria-label={translate("buychai — home")}>{translate("buychai")}</Link>
        <div className="site-header-right">
          <LanguageSwitcher />
          <nav className="site-nav" aria-label={translate(content.navigation)}>
            {content.menu.map((title, index) => index === 0 ? <Link key={index} href="/catalog" aria-current={current === "catalog" ? "page" : undefined}>{translate(title)}</Link> : index === 1 ? <Link key={index} href="/b2b" aria-current={current === "b2b" ? "page" : undefined}>{translate(title)}</Link> : index === 2 ? <Link key={index} href="/blog" aria-current={current === "blog" ? "page" : undefined}>{translate(title)}</Link> : <Link key={index} href="/contacts" aria-current={current === "contacts" ? "page" : undefined}>{translate(title)}</Link>)}
            <div className="site-actions">
              <CartTrigger aria-label={translate(language === "en" ? `Cart, ${count} items` : language === "ru" ? `Корзина, товаров: ${count}` : `Себет, тауарлар: ${count}`)} title={translate(language === "en" ? "Cart" : language === "ru" ? "Корзина" : "Себет")}><svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M3 5h3l2.1 12.5h13.4L24 9H7"/><circle cx="10" cy="22" r="1.2"/><circle cx="20" cy="22" r="1.2"/></svg>{count > 0 && <span className="site-cart-count" aria-hidden="true">{count}</span>}</CartTrigger>
              <Link href="/account" aria-label={translate(language === "en" ? "My account" : language === "ru" ? "Личный кабинет" : "Жеке кабинет")} title={translate(language === "en" ? "My account" : language === "ru" ? "Личный кабинет" : "Жеке кабинет")}><svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="9" r="4"/><path d="M5.5 24c.6-5 3.7-7.5 8.5-7.5s7.9 2.5 8.5 7.5"/></svg></Link>
            </div>
          </nav>
        </div>
        <MobileNavigation labels={content.menu} languages={<LanguageSwitcher />} />
      </header>
    </>
  );
}
