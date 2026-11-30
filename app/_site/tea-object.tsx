"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, type PointerEvent } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./tea-manifesto.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type TeaObjectProps = {
  src: StaticImageData;
  className: string;
  sizes: string;
  label: string;
  rotation: number;
  steam?: boolean;
};

export default function TeaObject({ src, className, sizes, label, rotation, steam = false }: TeaObjectProps) {
  const root = useRef<HTMLButtonElement>(null);
  const object = useRef<HTMLSpanElement>(null);
  const vapour = useRef<HTMLSpanElement>(null);
  const hint = useRef<gsap.core.Timeline | null>(null);
  const { contextSafe } = useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const button = root.current;
      if (!button || !object.current) return;
      const siblings = Array.from(button.closest("section")?.querySelectorAll(`.${styles.object}`) ?? []);
      const index = Math.max(0, siblings.indexOf(button));
      // Do not self-remove during refresh; the useGSAP context owns cleanup.
      hint.current = gsap.timeline({
        delay: .1 + index * .09,
        scrollTrigger: { trigger: button, start: "top 85%", toggleActions: "play none none none" },
      })
        .to(object.current, { y: -7, rotation: Math.sign(rotation) * 6, duration: .4, ease: "sine.out" })
        .to(object.current, { y: -2, rotation: Math.sign(rotation) * -3, duration: .35, ease: "sine.inOut" })
        .to(object.current, { y: 0, rotation: 0, duration: .5, ease: "sine.out" });
    });
    return () => { media.revert(); hint.current = null; };
  }, { scope: root });
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const animate = () => contextSafe(() => {
    if (reducedMotion()) return;
    hint.current?.scrollTrigger?.kill();
    hint.current?.kill();
    gsap.killTweensOf(object.current);
    gsap.timeline()
      .to(object.current, { rotation, y: -8, duration: .45, ease: "power2.out" })
      .to(object.current, { rotation: 0, x: 0, y: 0, duration: .8, ease: "power2.inOut" });
    if (vapour.current) {
      const wisps = vapour.current.children;
      gsap.killTweensOf(wisps);
      gsap.fromTo(wisps, { opacity: 0, y: 8, scaleX: .65 }, {
        keyframes: [
          { opacity: .65, y: -8, scaleX: 1, duration: .45 },
          { opacity: 0, y: -42, scaleX: 1.25, duration: 1.1 },
        ],
        stagger: .13,
        ease: "sine.out",
      });
    }
  })();

  const follow = (event: PointerEvent<HTMLButtonElement>) => contextSafe(() => {
    if (event.pointerType === "touch" || reducedMotion() || !root.current) return;
    hint.current?.scrollTrigger?.kill();
    hint.current?.kill();
    const bounds = root.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    gsap.to(object.current, {
      x: x * 14, y: y * 10 - 4, rotation: rotation + x * 5,
      duration: .45, ease: "power2.out", overwrite: true,
    });
  })();

  const reset = () => contextSafe(() => {
    hint.current?.scrollTrigger?.kill();
    hint.current?.kill();
    gsap.killTweensOf(object.current);
    gsap.to(object.current, {
      x: 0, y: 0, rotation: 0, duration: reducedMotion() ? 0 : .65,
      ease: "power2.out",
    });
  })();

  return (
    <button ref={root} type="button" className={styles.object} aria-label={label}
      onPointerEnter={event => { if (event.pointerType !== "touch") animate(); }}
      onPointerMove={follow} onPointerLeave={reset} onPointerCancel={reset}
      onFocus={animate} onBlur={reset} onClick={animate}>
      <span ref={object} className={styles.objectVisual}>
        <Image className={className} src={src} alt="" sizes={sizes} draggable={false} />
        {steam && (
          <span ref={vapour} className={styles.steam} aria-hidden="true">
            <span /><span /><span />
          </span>
        )}
      </span>
    </button>
  );
}
