"use client";

import MobileNavigation from "./mobile-navigation";
import Link from "next/link";
import CartTrigger from "../_site/cart-trigger";
import { useCart } from "../_site/cart-store";
import { useEffect, useRef, useState } from "react";
import "./site-header.css";

type Language = "en" | "ru" | "kz";
const copy = {
  en: { menu: ["Shop", "B2B", "Blog", "Contact"], message: "This section is being prepared. More from BUYCHAI is coming soon.", close: "Close", languages: "Language", navigation: "Main navigation" },
  ru: { menu: ["Каталог", "B2B", "Блог", "Контакты"], message: "Раздел готовится к открытию. Скоро здесь появится больше о BUYCHAI.", close: "Закрыть", languages: "Язык", navigation: "Основная навигация" },
  kz: { menu: ["Дүкен", "B2B", "Блог", "Байланыс"], message: "Бұл бөлім дайындалып жатыр. Жақында BUYCHAI туралы көбірек ақпарат пайда болады.", close: "Жабу", languages: "Тіл", navigation: "Негізгі мәзір" },
};

export default function SiteHeader() {
  const [language, setLanguage] = useState<Language>("en");
  const [section, setSection] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const content = copy[language];
  const { count } = useCart();

  useEffect(() => {
    document.documentElement.setAttribute("lang", language === "kz" ? "kk" : language);
  }, [language]);

  function changeLanguage(next: Language) {
    setLanguage(next);
  }

  return (
    <>
      <header className="site-header">
        <Link className="site-logo" href="/" aria-label="buychai — home">buychai</Link>
        <div className="site-header-right">
          <div className="site-languages" role="group" aria-label={content.languages}>
            {(["en", "ru", "kz"] as const).map(item => <button type="button" key={item} lang={item === "kz" ? "kk" : item} aria-pressed={language === item} onClick={() => changeLanguage(item)}>{item}</button>)}
          </div>
          <nav className="site-nav" aria-label={content.navigation}>
            {content.menu.map((title, index) => index === 0 ? <Link key={index} href="/catalog">{title}</Link> : index === 1 ? <Link key={index} href="/account/wholesale">{title}</Link> : index === 2 ? <Link key={index} href="/blog">{title}</Link> : <button type="button" key={index} onClick={() => { setSection(index); dialog.current?.showModal(); }}>{title}</button>)}
            <div className="site-actions">
              <CartTrigger aria-label={language === "en" ? `Cart, ${count} items` : language === "ru" ? `Корзина, товаров: ${count}` : `Себет, тауарлар: ${count}`} title={language === "en" ? "Cart" : language === "ru" ? "Корзина" : "Себет"}><svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M3 5h3l2.1 12.5h13.4L24 9H7"/><circle cx="10" cy="22" r="1.2"/><circle cx="20" cy="22" r="1.2"/></svg>{count > 0 && <span className="site-cart-count" aria-hidden="true">{count}</span>}</CartTrigger>
              <Link href="/account" aria-label={language === "en" ? "My account" : language === "ru" ? "Личный кабинет" : "Жеке кабинет"} title={language === "en" ? "My account" : language === "ru" ? "Личный кабинет" : "Жеке кабинет"}><svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="9" r="4"/><path d="M5.5 24c.6-5 3.7-7.5 8.5-7.5s7.9 2.5 8.5 7.5"/></svg></Link>
            </div>
          </nav>
        </div>
        <MobileNavigation labels={content.menu} languages={<div className="site-languages" role="group" aria-label={content.languages}>{(["en", "ru", "kz"] as const).map(item => <button type="button" key={item} aria-pressed={language === item} onClick={() => changeLanguage(item)}>{item}</button>)}</div>} />
      </header>
      <dialog className="site-dialog" ref={dialog} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }} aria-labelledby="section-title">
        <button className="site-dialog-close" type="button" aria-label={content.close} onClick={() => dialog.current?.close()}>×</button>
        <h2 id="section-title">{content.menu[section]}</h2>
        <p>{content.message}</p>
      </dialog>
    </>
  );
}
