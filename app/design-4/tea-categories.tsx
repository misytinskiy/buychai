"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "./tea-categories.module.css";
gsap.registerPlugin(useGSAP, ScrollTrigger);
const categories = [
  { name: "Black tea", id: 0 }, { name: "Tea blends", id: 1 },
  { name: "Mint tea", id: 2 }, { name: "Chamomile", id: 5 },
  { name: "Lemon & ginger", id: 6 }, { name: "Sleep tea", id: 7 },
  { name: "Rose petals", id: 3 }, { name: "Hibiscus", id: 4 },
];
export default function TeaCategories({ onSelect }: { onSelect: (id: number) => void }) {
  const root = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      root.current?.querySelectorAll<HTMLElement>("[data-float]").forEach((element, index) => {
        const direction = index % 2 === 0 ? 1 : -1;
        gsap.fromTo(element, { y: 12, rotation: -12 * direction }, { y: -12, rotation: 12 * direction, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: .5 } });
      });
    });
    return () => media.revert();
  }, { scope: root });
  return <section id="design-four-categories" className={s.section} ref={root} aria-label="Explore tea categories">
    <div className={s.stage}>
      <div className={s.categoryStage}>
        <div className={s.decorations} aria-hidden="true">
          {(["leaf", "ginger", "rosebud", "tea"] as const).map(name => <div key={name} className={`${s.decoration} ${s[name]}`} data-float>
            <Image src={`/design4/teaCatalogModule/${name}.png`} alt="" fill sizes="(max-width: 700px) 26vw, 220px" />
          </div>)}
        </div>
        <div className={s.list} id="tea-category-list">{categories.slice(0, expanded ? categories.length : 7).map(category => <button key={category.id} className={s.category} onClick={() => onSelect(category.id)}>{category.name}</button>)}</div>
      </div>
      <button className={s.more} aria-expanded={expanded} aria-controls="tea-category-list" onClick={() => { setExpanded(value => !value); requestAnimationFrame(() => ScrollTrigger.refresh()); }}><span>{expanded ? "Less" : "More"}</span><svg className={s.moreIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M1 12h22" stroke="currentColor" strokeWidth="1.2" />{!expanded && <path d="M12 1v22" stroke="currentColor" strokeWidth="1.2" />}</svg></button>
    </div>
  </section>;
}
