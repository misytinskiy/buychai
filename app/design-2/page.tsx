import type { Metadata } from "next";

import SiteHeader from "../components/site-header";
import SmoothScroll from "../components/smooth-scroll";
import TeaRitualSteps from "../components/tea-ritual-steps";
import Background from "./background";
import TeaManifesto from "./tea-manifesto";
// import TeaSelection from "./tea-selection";
import TeaFooter from "./tea-footer";
// import TeaShelf from "./tea-shelf";
import TeaShowcase from "./tea-showcase";
// import TeaApproach from "./tea-approach";
import TeaDiptych from "./tea-diptych";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "BUYCHAI — Design 2",
  robots: { index: false, follow: false },
};

export default function DesignTwoPage() {
  return (
    <SmoothScroll>
      <main>
        <section id="design-two-top" className={styles.hero} aria-label="BUYCHAI">
          <Background />
          <SiteHeader />
          <h1 className={styles.wordmark}>buychai</h1>
        </section>
        <TeaManifesto />
        <TeaDiptych />
        {/* <TeaApproach /> */}
        {/* <TeaSelection /> */}
        {/* <TeaShelf /> */}
        <TeaShowcase />
        <TeaRitualSteps />
      </main>
      <TeaFooter />
    </SmoothScroll>
  );
}
