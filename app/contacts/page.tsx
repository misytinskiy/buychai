
import {getTranslation} from "@/lib/i18n/server";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InnerHeader from "../components/inner-header";
import SmoothScroll from "../components/smooth-scroll";
import teaSet from "../../public/contacts/tea-set.png";
import s from "./contacts.module.css";

export async function generateMetadata(){const {t}=await getTranslation();return {
  title: t("Контакты — BUYCHAI"),
  description: t("Свяжитесь с BUYCHAI: поможем выбрать чай, оформить заказ и обсудить оптовые поставки для вашего бизнеса."),
};}

const whatsapp = "https://wa.me/77758677096";
const instagram = "https://www.instagram.com/buychai_/";

export default async function ContactsPage() {
 const {t:translate}=await getTranslation();

  return <SmoothScroll><div className={s.page} id="design-two-top">
    <InnerHeader current="contacts" />
    <main className={s.main}>
      <div className={s.copy}>
        <h1>{translate("Контакты.")}</h1>
        <p className={s.intro}>{translate("Хороший чай начинается")}<br />{translate("с хорошего разговора.")}</p>
        <div className={s.channels}>
          <section>
            <h2>{translate("Для себя")}</h2>
            <a className={s.link} href={whatsapp} target="_blank" rel="noopener noreferrer">{translate("Выбрать чай")}<span aria-hidden="true">↗</span></a>
            <p>{translate("Поможем с выбором и заказом.")}<br />{translate("Напишите нам в WhatsApp.")}</p>
          </section>
          <section>
            <h2>{translate("Для бизнеса")}</h2>
            <a className={s.link} href={`${whatsapp}?text=${encodeURIComponent(translate("Здравствуйте! Хочу обсудить оптовые поставки чая."))}`} target="_blank" rel="noopener noreferrer">{translate("Обсудить опт")}<span aria-hidden="true">↗</span></a>
            <p>{translate("Поставки для кафе, магазинов")}<br />{translate("и команд.")}</p>
          </section>
        </div>
        <a className={`${s.link} ${s.social}`} href={instagram} target="_blank" rel="noopener noreferrer">{translate("Мы в Instagram")}<span aria-hidden="true">↗</span></a>
      </div>
      <div className={s.visual}>
        <Image src={teaSet} alt={translate("Зелёный керамический чайник с плетёной ручкой и чашка чая")} sizes="(max-width: 760px) 90vw, 50vw" preload />
      </div>
    </main>
    <footer className={s.footer}>
      <span className={s.caption}>{translate("Чай для людей и бизнеса")}</span>
      <nav aria-label={translate("Навигация в подвале")}>
        <Link href="/catalog">{translate("Каталог")}</Link>
        <Link href="/account/wholesale">{translate("B2B")}</Link>
        <Link href="/blog">{translate("Блог")}</Link>
      </nav>
      <Link className={s.wordmark} href="/" aria-label={translate("BUYCHAI — главная")}>{translate("buychai")}</Link>
    </footer>
  </div></SmoothScroll>;
}
