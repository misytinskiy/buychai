
import {getTranslation} from "@/lib/i18n/server";
import Link from "next/link";
import { getTeas } from "./catalog-data";
import TeaCard from "./tea-card";
import s from "./tea-showcase.module.css";

export default async function TeaShowcase() {
 const {t:translate,locale}=await getTranslation();

  const teas = await getTeas();
  const featured = teas.slice(0, 4);
  return (
    <section className={s.section} lang={locale} aria-labelledby="tea-showcase-title">
      <div className={s.header}>
        <h2 id="tea-showcase-title">{translate("Find your")}<br />{translate("kind of tea.")}</h2>
        <Link className={s.catalog} href="/catalog">{translate("Explore all teas")}<span aria-hidden="true">↗</span></Link>
      </div>
      <div className={s.products}>
        {featured.map(tea => <TeaCard key={tea.slug} tea={tea} headingLevel={3} sizes="(max-width: 600px) 78vw, 23vw" />)}
      </div>
      <p className={s.signature}>{translate("TEA FOR EVERY DAY")}</p>
    </section>
  );
}
