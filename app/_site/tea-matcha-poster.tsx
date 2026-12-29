"use client";
import {useTranslation} from "@/lib/i18n/client";

import Link from "next/link";
import s from "./tea-matcha-poster.module.css";

export default function TeaMatchaPoster() {
 const {t:translate,locale}=useTranslation();

  return <section className={s.section} lang={locale} aria-labelledby="matcha-poster-title">
    <video className={s.background} src="/matcha/bgVideo.mp4" poster="/matcha/bg.png" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
    <div className={s.topline}>
      <span>{translate("BUYCHAI — MATCHA")}</span>
      <span>{translate("An everyday ritual")}</span>
    </div>
    <div className={s.bottom}>
      <div className={s.intro}>
        <p>{translate("A little green.")}<br />{translate("A little time for yourself.")}</p>
        <Link className={s.link} href="/catalog">{translate("Explore matcha")}<span aria-hidden="true">↗</span></Link>
      </div>
      <h2 id="matcha-poster-title" className={s.heading} lang="en" translate="no">matcha</h2>
    </div>
  </section>;
}
