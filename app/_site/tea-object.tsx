"use client";
import {useTranslation} from "@/lib/i18n/client";


import Image, { type StaticImageData } from "next/image";
import { useRef, type PointerEvent } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./tea-manifesto.module.css";

gsap.registerPlugin(useGSAP);

type TeaObjectProps = {
  src: StaticImageData;
  className: string;
  sizes: string;
  label: string;
  rotation: number;
  steam?: boolean;
};

export default function TeaObject({ src, className, sizes, label, rotation, steam = false }: TeaObjectProps) {
 const {t:translate}=useTranslation();

  const root = useRef<HTMLButtonElement>(null);
  const object = useRef<HTMLSpanElement>(null);
  const vapour = useRef<HTMLSpanElement>(null);
  const { contextSafe } = useGSAP({ scope: root });
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const animate = () => contextSafe(() => {
    if (reducedMotion()) return;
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
    const bounds = root.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    gsap.to(object.current, {
      x: x * 14, y: y * 10 - 4, rotation: rotation + x * 5,
      duration: .45, ease: "power2.out", overwrite: true,
    });
  })();

  const reset = () => contextSafe(() => {
    gsap.killTweensOf(object.current);
    gsap.to(object.current, {
      x: 0, y: 0, rotation: 0, duration: reducedMotion() ? 0 : .65,
      ease: "power2.out",
    });
  })();

  return (
    <button ref={root} type="button" className={styles.object} aria-label={translate(label)}
      onPointerEnter={event => { if (event.pointerType !== "touch") animate(); }}
      onPointerMove={follow} onPointerLeave={reset} onPointerCancel={reset}
      >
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
