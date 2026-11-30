import type { Metadata } from "next";

import SiteHeader from "../components/site-header";
import SmoothScroll from "../components/smooth-scroll";
import TeaPaths from "./tea-paths";
// import Background from "./background";
import TeaManifesto from "./tea-manifesto";
import TeaJournal from "./tea-journal";
import TeaFooter from "./tea-footer";
// import TeaShowcase from "./tea-showcase";
import MatchaSelection from "./matcha-selection";
import TeaSelectionGallery from "./tea-selection-gallery";
import TeaDiptych from "./tea-diptych";
import TeaMatcha from "./tea-matcha";
import TeaMatchaPoster from "./tea-matcha-poster";
import TeaJournalPanels from "./tea-journal-panels";
import TeaJournalAccordion from "./tea-journal-accordion";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "BUYCHAI — modern tea culture",
  robots: { index: false, follow: false },
};

export default function HomePage() {
  return (
    <SmoothScroll>
      <main>
        {/* <section id="design-two-top" className={styles.hero} aria-label="BUYCHAI">
          <Background />
          <SiteHeader />
          <h1 className={styles.wordmark}>buychai</h1>
        </section> */}
        <section id="design-two-top" className={`${styles.hero} ${styles.heroPhoto}`} aria-label="BUYCHAI">
          <SiteHeader />
          <h1 className={styles.wordmark}>buychai</h1>
        </section>
       
        <TeaManifesto />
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
