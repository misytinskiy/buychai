"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import "./site-header.css";

type Language = "en" | "ru" | "kz";
const copy = {
  en: { menu: ["Shop", "B2B", "Blog", "Contact"], message: "This section is being prepared. More from BUYCHAI is coming soon.", close: "Close", languages: "Language", navigation: "Main navigation" },
  ru: { menu: ["Магазин", "B2B", "Блог", "Контакты"], message: "Раздел готовится к открытию. Скоро здесь появится больше о BUYCHAI.", close: "Закрыть", languages: "Язык", navigation: "Основная навигация" },
  kz: { menu: ["Дүкен", "B2B", "Блог", "Байланыс"], message: "Бұл бөлім дайындалып жатыр. Жақында BUYCHAI туралы көбірек ақпарат пайда болады.", close: "Жабу", languages: "Тіл", navigation: "Негізгі мәзір" },
};

export default function SiteHeader() {
  const [language, setLanguage] = useState<Language>("en");
  const [section, setSection] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const content = copy[language];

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
            {content.menu.map((title, index) => <button type="button" key={index} onClick={() => { setSection(index); dialog.current?.showModal(); }}>{title}</button>)}
          </nav>
        </div>
      </header>
      <dialog className="site-dialog" ref={dialog} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }} aria-labelledby="section-title">
        <button className="site-dialog-close" type="button" aria-label={content.close} onClick={() => dialog.current?.close()}>×</button>
        <h2 id="section-title">{content.menu[section]}</h2>
        <p>{content.message}</p>
      </dialog>
    </>
  );
}
