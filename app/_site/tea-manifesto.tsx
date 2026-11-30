"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import TeaObject from "./tea-object";
import teapot from "../../public/design-2/section2/1.png";
import leaves from "../../public/design-2/section2/2.png";
import cup from "../../public/design-2/section2/3.png";
import petals from "../../public/design-2/section2/4.png";
import blend from "../../public/design-2/section2/5.png";
import styles from "./tea-manifesto.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const spreadAnimationEnabled = false;

export default function TeaManifesto() {
  const section = useRef<HTMLElement>(null);
  useGSAP(() => {
    const heading = section.current?.querySelector<HTMLElement>(`.${styles.text}`);
    if (!heading) return;

    // Fill the shared measure with tracking inside words, not oversized gaps.
    const fitLines = () => {
      heading.querySelectorAll<HTMLElement>(`.${styles.line}`).forEach(line => {
        const spread = line.style.getPropertyValue("--spread");
        line.style.setProperty("--spread", "1");
        line.style.setProperty("--tracking-extra", "0px");
        const words = Array.from(line.querySelectorAll<HTMLElement>("[data-fit-word]"));
        const children = Array.from(line.children) as HTMLElement[];
        const occupied = children.reduce((width, child) => {
          const style = getComputedStyle(child);
          return width + child.getBoundingClientRect().width + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
        }, 0);
        const fontSize = parseFloat(getComputedStyle(line).fontSize);
        const gap = fontSize * (words.length ? .2 : .12);
        const gaps = gap * (children.length - 1);
        const intervals = words.reduce((count, word) => count + Math.max(0,
          (word.textContent?.length ?? 0) - (word.hasAttribute("data-end-stop") ? 2 : 1)), 0);
        if (intervals) {
          line.style.setProperty("--tracking-extra", `${Math.max(0, line.clientWidth - occupied - gaps) / intervals}px`);
        }
        line.style.setProperty("--rest-gap", `${intervals ? gap : Math.max(gap, (line.clientWidth - occupied) / (children.length - 1))}px`);
        if (spread) line.style.setProperty("--spread", spread);
        else line.style.removeProperty("--spread");
      });
    };
    fitLines();
    const observer = new ResizeObserver(fitLines);
    observer.observe(heading);
    let disposed = false;
    void document.fonts.ready.then(() => { if (!disposed) fitLines(); });
    const media = gsap.matchMedia();
    if (spreadAnimationEnabled) media.add("(prefers-reduced-motion: no-preference)", () => {
      section.current?.querySelectorAll<HTMLElement>(`.${styles.line}`).forEach(line => {
        gsap.fromTo(line, { "--spread": 0 }, {
          "--spread": 1,
          ease: "none",
          scrollTrigger: {
            trigger: line,
            start: "top 95%",
            end: "top 65%",
            scrub: .65,
            invalidateOnRefresh: true,
          },
        });
      });
    });
    return () => { disposed = true; observer.disconnect(); media.revert(); };
  }, { scope: section });
  return (
    <section ref={section} className={styles.section} lang="en" aria-labelledby="tea-manifesto-title">
      <h2 id="tea-manifesto-title" className={styles.text}>
        <span className={styles.line}>
          <span data-fit-word className={styles.today}>Today</span>{" "}
          <TeaObject label="Move the oolong tea leaves" rotation={-5} className={styles.leaves} src={leaves} sizes="18vw" />{" "}
          <span>—</span>{" "}
          <span data-fit-word data-end-stop className={styles.oolong}>oolon<span className={styles.endStop}>g.</span></span>
        </span>{" "}
        <span className={styles.line}>
          <span data-fit-word className={styles.tomorrow}>Tomorrow</span>{" "}
          <span>—</span>{" "}
          <TeaObject label="Rock the tea bowl" rotation={8} className={styles.cup} src={cup} sizes="13vw" />{" "}
          <span data-fit-word data-end-stop className={styles.puer}>pu-er<span className={styles.endStop}>h.</span></span>
        </span>{" "}
        <span className={styles.line}>
          <span data-fit-word className={styles.then}>Then</span>{" "}
          <TeaObject label="Turn the flower petals" rotation={16} className={styles.petals} src={petals} sizes="9vw" />{" "}
          <span data-fit-word>something</span>
        </span>{" "}
        <span className={styles.line}>
          <span>with</span>{" "}
          <TeaObject label="Tilt the teapot" rotation={-14} steam className={styles.teapot} src={teapot} sizes="14vw" />{" "}
          <span data-fit-word data-end-stop className={styles.jasmine}>jasmin<span className={styles.endStop}>e.</span></span>
        </span>{" "}
        <span className={styles.line}>
          <span>So many</span>{" "}
          <TeaObject label="Turn the tea blend" rotation={-18} className={styles.blend} src={blend} sizes="9vw" />{" "}
          <span>days</span>{" "}
          <span>to</span>{" "}
          <span>enjoy.</span>
        </span>
      </h2>
    </section>
  );
}
