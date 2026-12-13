"use client";
import {useTranslation} from "@/lib/i18n/client";

import Link from "next/link";
import s from "./tea-footer.module.css";

export default function TeaFooter() {
 const {t:translate,locale}=useTranslation();

  return (
    <footer className={s.footer} lang={locale}>
      <div className={s.top}>
        <div className={s.message}>
          <span className={s.label}>{translate("LET&apos;S TALK OVER TEA")}</span>
          <p>{translate("Good day.")}<br />{translate("Good tea.")}</p>
        </div>
        <nav className={s.navigation} aria-label={translate("Footer navigation")}>
          <Link href="/catalog">{translate("Explore tea")}<span aria-hidden="true">↗</span></Link>
          <Link href="/account">{translate("My account")}<span aria-hidden="true">↗</span></Link>
          <Link href="/blog">{translate("Read the journal")}<span aria-hidden="true">↗</span></Link>
          <a href="https://www.instagram.com/buychai_/" target="_blank" rel="noopener noreferrer">{translate("Instagram")}<span aria-hidden="true">↗</span></a>
          <a href="#design-two-top">{translate("Back to top")}<span aria-hidden="true">↑</span></a>
        </nav>
      </div>
      <Link className={s.wordmark} href="/" aria-label={translate("BUYCHAI — home")}>{translate("buychai")}</Link>
      <div className={s.bottom}>
        <span>{translate("© 2026 BUYCHAI")}</span>
        <Link href="/privacy" lang={locale}>{translate("Данные и конфиденциальность ↗")}</Link>
      </div>
    </footer>
  );
}
