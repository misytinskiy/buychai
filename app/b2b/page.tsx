import ArtFilters from "./art-filters";
import Image from "next/image";
import { getLocale } from "@/lib/i18n/server";
import SiteHeader from "../components/site-header";
import TeaFooter from "../_site/tea-footer";
import shelf from "../../public/b2b/tea-shelf-chrome.webp";
import Audience from "./audience";
import SmoothScroll from "../components/smooth-scroll";
import Faq from "./faq";
import Partnership from "./partnership";
import { SupplyScroll } from "./supply";
import Services from "./services";
import ActionLink from "./action-link";
import s from "./page.module.css";

const copy = {
  ru: {
    first: "Чайный бар", last: "под ключ.",
    intro: "От выбора чая до обучения бариста.",
    action: "Обсудить запуск",
    message: "Здравствуйте! Хочу обсудить запуск чайного направления в нашем заведении.",
  },
  kk: {
    first: "Шай барын", last: "іске қосамыз.",
    intro: "Шай таңдаудан баристаны оқытуға дейін.",
    action: "Жобаны талқылау",
    message: "Сәлеметсіз бе! Мекемемізде шай мәзірін іске қосуды талқылағым келеді.",
  },
  en: {
    first: "Your tea bar,", last: "ready to go.",
    intro: "From tea selection to barista training.",
    action: "Discuss your launch",
    message: "Hi! I’d like to discuss launching a tea menu at our venue.",
  },
};

export async function generateMetadata() {
  const { first, last, intro } = copy[await getLocale()];
  return { title: `${first} ${last} — BUYCHAI`, description: intro };
}

export default async function BusinessPage() {
  const locale = await getLocale();
  const content = copy[locale];
  return <SmoothScroll>
    <main id="design-two-top" lang={locale}>
      <ArtFilters />
      <section className={s.hero}>
        <SiteHeader current="b2b" />
        <h1 className={s.title}>
          <span className={s.first}>{content.first}</span>{" "}
          <Image className={s.shelf} src={shelf} alt="" preload unoptimized />
          <span className={s.last}>{content.last}</span>
        </h1>
        <div className={s.details}>
          <p>{content.intro}</p>
          <ActionLink href={`https://wa.me/77758677096?text=${encodeURIComponent(content.message)}`}
             target="_blank" rel="noopener noreferrer">{content.action}</ActionLink>
        </div>
      </section>
    <Audience />
    {/* <Supply /> */}
    <SupplyScroll />
    {/* <Geography /> */}
    <Services />
    <Faq />
    <Partnership />
    </main>
    <TeaFooter />
  </SmoothScroll>;
}
