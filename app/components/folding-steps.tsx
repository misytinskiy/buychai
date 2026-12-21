"use client";

import { useTranslation } from "@/lib/i18n/client";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./tea-ritual-steps.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function FoldingSteps({ id, children }: { id: string; children: ReactNode }) {
  const { locale } = useTranslation();
  const section = useRef<HTMLElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 701px) and (min-height: 550px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".tea-step", section.current);
      if (cards.length < 2) return;
      const last = cards[cards.length - 1];
      // The first grid row grows with the translated description.
      const offset = (index: number) => cards.slice(0, index).reduce((total, card) => {
        const heading = card.querySelector("h3");
        return total + (heading?.offsetHeight ?? 0) + 24;
      }, 0);

      cards.slice(0, -1).forEach((card, index) => {
        gsap.to(card, {
          y: () => Math.max(0, last.offsetTop - card.offsetTop - offset(cards.length - 1) + offset(index)),
          ease: "none",
          scrollTrigger: {
            trigger: card,
            start: () => `top top+=${24 + offset(index)}`,
            endTrigger: last,
            end: () => `top top+=${24 + offset(cards.length - 1)}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    });
    return () => media.revert();
  }, { scope: section });

  // Translated headings and preceding sections can change the scroll offsets.
  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [locale]);

  return (
    <section ref={section} id={id} className="tea-steps" aria-labelledby={`${id}-title`}>
      {children}
    </section>
  );
}
