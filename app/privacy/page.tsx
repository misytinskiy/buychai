
import {getTranslation} from "@/lib/i18n/server";
import type { Metadata } from 'next';
import Link from 'next/link';
import InnerHeader from '../components/inner-header';
import s from './privacy.module.css';

export async function generateMetadata(){const {t}=await getTranslation();return {
  title: t("Данные и конфиденциальность — BUYCHAI"),
  description: t("Информация о данных аккаунта и заказов BUYCHAI: как изменить свои сведения и связаться с нами."),
};}

const sections = [
  {
    title: 'Какие данные связаны с заказом',
    text: 'Имя и контактные данные помогают связаться с вами по поводу заказа. Для доставки вы указываете город и адрес. В заказе сохраняются выбранные товары, фасовка и количество.',
    href: '/account', link: 'Личный кабинет',
  },
  {
    title: 'Как используются данные',
    text: 'Сведения из формы заказа нужны для его обработки и связи с вами. Заказы, оформленные после входа, отображаются в личном кабинете вместе с их статусами. Для корпоративного профиля также указываются название компании и регистрационный номер.',
  },
  {
    title: 'Как изменить свои сведения',
    text: 'Имя, телефон, город и адрес можно изменить в разделе «Личные данные» в кабинете. Чтобы уточнить сведения в уже оформленном заказе или задать вопрос о других данных, свяжитесь с нами и укажите номер заказа, если вопрос связан с ним.',
    href: '/account?tab=profile', link: 'Изменить личные данные',
  },
  {
    title: 'Куда обратиться с вопросом',
    text: 'По вопросам обработки персональных данных напишите нам через страницу контактов. Опишите, какие сведения или какой заказ вас интересуют. Не отправляйте пароль от аккаунта.',
    href: '/contacts', link: 'Связаться с нами',
  },
];

export default async function PrivacyPage() {
 const {t:translate}=await getTranslation();

  return <div className={s.page}>
    <InnerHeader />
    <main className={s.main}>
      <header className={s.heading}>
        <h1>{translate("Данные и")}<br />{translate("конфиденциальность.")}</h1>
        <p>{translate("Здесь — о данных, которые связаны с вашим аккаунтом и заказами.")}</p>
      </header>
      <section className={s.sections} aria-label={translate("Информация о персональных данных")}>
        {sections.map((section, index) => <details key={section.title} className={s.section} open={index === 0}>
          <summary>
            <span className={s.number} aria-hidden="true">{translate(String(index + 1).padStart(2, '0'))}</span>
            <h2>{translate(section.title)}</h2>
            <span className={s.icon} aria-hidden="true" />
          </summary>
          <div className={s.content}>
            <p>{translate(section.text)}</p>
            {translate(section.href && <Link className={s.link} href={section.href}>{translate(section.link)} <span aria-hidden="true">↗</span></Link>)}
          </div>
        </details>)}
      </section>
      <section className={s.contact} aria-label={translate("Связаться с BUYCHAI")}>
        <h2>{translate("Есть вопрос о ваших данных?")}</h2>
        <Link className={s.link} href="/contacts">{translate("Связаться с нами")}<span aria-hidden="true">↗</span></Link>
      </section>
    </main>
    <footer className={s.footer}>
      <Link className={s.logo} href="/" aria-label={translate("BUYCHAI — главная")}>{translate("buychai")}</Link>
      <nav aria-label={translate("Навигация в подвале")}><Link href="/catalog">{translate("Каталог")}</Link><Link href="/account/wholesale">{translate("B2B")}</Link><Link href="/blog">{translate("Блог")}</Link><Link href="/contacts">{translate("Контакты")}</Link></nav>
    </footer>
  </div>;
}
