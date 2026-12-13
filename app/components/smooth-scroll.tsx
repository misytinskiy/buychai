"use client";


import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother);

export default function SmoothScroll({ children }: { children: ReactNode }) {

  const wrapper = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      if (!wrapper.current || !content.current) return;

      const smoother = ScrollSmoother.create({
        wrapper: wrapper.current,
        content: content.current,
        smooth: 1.1,
        smoothTouch: 0.1,
        effects: false,
        onFocusIn: (_self, event) => {
          if (event.target instanceof Element && event.target.closest("dialog")) return false;
        },
      });

      let active = true;
      void document.fonts.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      });

      return () => {
        active = false;
        smoother.kill();
      };
    });

    return () => media.revert();
  }, { scope: wrapper });

  return (
    <div ref={wrapper} className="smooth-wrapper">
      <div ref={content} className="smooth-content">{children}</div>
    </div>
  );
}
