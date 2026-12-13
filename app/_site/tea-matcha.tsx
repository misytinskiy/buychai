"use client";
import {useTranslation} from "@/lib/i18n/client";


import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import cup from "../../public/cup.png";
import s from "./tea-matcha.module.css";

gsap.registerPlugin(useGSAP);

const lines = [
  ["A little", "matcha."],
  ["Warm", "water."],
  ["A whisk", "in motion."],
  ["Soft", "foam."],
  ["A moment", "for yourself."],
];

export default function TeaMatcha() {
 const {t:translate,locale}=useTranslation();

  const section = useRef<HTMLElement>(null);
  const composition = useRef<HTMLDivElement>(null);
  const object = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!section.current || !composition.current || !object.current) return;
    const area = composition.current;
    const model = object.current;
    const rows = Array.from(area.querySelectorAll<HTMLElement>("[data-matcha-line]"));
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const halves = rows.map(row => ({
        left: gsap.quickSetter(row.children[0], "x", "px"),
        right: gsap.quickSetter(row.children[1], "x", "px"),
      }));
      const setY = gsap.quickSetter(model, "y", "px");
      const setRotation = gsap.quickSetter(model, "rotation", "deg");
      let centers: number[] = [];
      let rowHeight = 0;
      let imageSize = 0;
      let baseGap = 0;
      const measure = () => {
        centers = rows.map(row => row.offsetTop + row.offsetHeight / 2);
        rowHeight = rows[0].offsetHeight;
        imageSize = model.clientWidth;
        baseGap = parseFloat(getComputedStyle(rows[0]).fontSize) * .22;
      };
      const render = () => {
        const bounds = area.getBoundingClientRect();
        if (bounds.bottom < -imageSize || bounds.top > window.innerHeight + imageSize) return;
        const y = gsap.utils.clamp(0, bounds.height, window.innerHeight * .52 - bounds.top);
        setY(y - imageSize / 2);
        setRotation(-8 + 16 * y / Math.max(1, bounds.height));
        const radius = imageSize * .5 + rowHeight * .5;
        centers.forEach((center, index) => {
          const distance = Math.abs(center - y) / radius;
          const opening = distance < 1 ? Math.sqrt(1 - distance * distance) : 0;
          const gap = baseGap + imageSize * 1.08 * opening;
          halves[index].left(-gap / 2);
          halves[index].right(gap / 2);
        });
      };
      measure();
      render();
      gsap.ticker.add(render);
      const resize = new ResizeObserver(() => { measure(); render(); });
      resize.observe(area);
      resize.observe(model);
      let active = true;
      void document.fonts.ready.then(() => { if (active) { measure(); render(); } });
      return () => {
        active = false;
        resize.disconnect();
        gsap.ticker.remove(render);
        gsap.set(rows.flatMap(row => Array.from(row.children)), { clearProps: "transform" });
        gsap.set(model, { clearProps: "transform" });
      };
    });
    return () => media.revert();
  }, { scope: section });

  return <section ref={section} className={s.section} lang={locale} aria-labelledby="matcha-title">
    <div ref={composition} className={s.composition}>
      <h2 id="matcha-title" className={s.heading}>
        {lines.map(([left, right]) => <span key={left} className={s.line} data-matcha-line>
          <span>{translate(left)}</span>{translate(" ")}<span>{translate(right)}</span>
        </span>)}
      </h2>
      <div ref={object} className={s.object} aria-hidden="true">
        <Image src={cup} alt="" sizes="(max-width: 600px) 20vw, 16vw" />
      </div>
    </div>
    <p className={s.caption}>{translate("Whisk. Breathe. Be here.")}</p>
  </section>;
}
