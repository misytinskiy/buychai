
import {getTranslation} from "@/lib/i18n/server";
import type { Metadata } from "next";

import SiteHeader from "../components/site-header";
import SmoothScroll from "../components/smooth-scroll";
import TeaPaths from "./tea-paths";
// import Background from "./background";
import TeaManifesto from "./tea-manifesto";
import TeaPromotions from "./tea-promotions";
import TeaJournal from "./tea-journal";
import TeaFooter from "./tea-footer";
// import TeaShowcase from "./tea-showcase";
import MatchaSelection from "./matcha-selection";
import TeaSelectionGallery from "./tea-selection-gallery";
import TeaDiptych from "./tea-diptych";
import TeaMatcha from "./tea-matcha";
import TeaMatchaPoster from "./tea-matcha-poster";
import TeaJournalPanels from "./tea-journal-panels";
import TeaJournalAccordion from "./tea-journal-accordion-data";
import styles from "./page.module.css";

export async function generateMetadata(){const {t}=await getTranslation();return {
  title: t("BUYCHAI — современная культура чая"),
  robots: { index: false, follow: false },
};}

export default async function HomePage() {
 const {t:translate}=await getTranslation();

  return (
    <SmoothScroll>
      <main>
        {/* <section id="design-two-top" className={styles.hero} aria-label="BUYCHAI">
          <Background />
          <SiteHeader />
          <h1 className={styles.wordmark}>buychai</h1>
        </section> */}
        <section id="design-two-top" className={`${styles.hero} ${styles.heroPhoto}`} aria-label={translate("BUYCHAI")}>
          <SiteHeader />
          <div className={styles.heroBottom}>
            <h1 className={styles.wordmark}>{translate("buychai")}</h1>
            <span className={styles.index} aria-hidden="true">01 / 03</span>
            <span className={styles.rule} aria-hidden="true" />
            <span>{translate("Современная культура чая")}</span>
          </div>
        </section>
       
        <TeaManifesto />
        <TeaPromotions />
        {/* <TeaShowcase /> */}
        <TeaSelectionGallery />
       
        {/* <TeaDiptych /> */}
       
        <TeaMatchaPoster />
        <MatchaSelection />
        <TeaMatcha />
        {/* <TeaJournalPanels /> */}
        
     
        <TeaJournalAccordion />
        {/* <TeaPaths /> */}
        {/* <TeaJournal /> */}
      </main>
      <TeaFooter />
    </SmoothScroll>
  );
}
