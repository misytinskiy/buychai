"use client";
import {useTranslation} from "@/lib/i18n/client";


import { useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "./tea-paths.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const paths = [
  { title: ["Найдите", "свой вкус."], text: "Знакомые сорта и новые открытия для вашей чашки.", href: "/catalog", link: "В каталог" },
  { title: ["Угостите", "своих."], text: "Подберите чай для гостей вашего кафе, ресторана или команды.", href: "/account/wholesale", link: "Для бизнеса" },
  { title: ["Сделайте", "паузу."], text: "Истории о чае, вкусах и маленьких ежедневных ритуалах.", href: "/blog", link: "В блог" },
];

export default function TeaPaths() {
 const {t:translate}=useTranslation();

  const section = useRef<HTMLElement>(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // Keep the trigger registered until context cleanup. `once` can remove it
      // during another trigger’s refresh and corrupt GSAP’s iteration on remount.
      gsap.from(`.${s.number}`, {
        y: 45,
        opacity: 0,
        duration: .85,
        stagger: .12,
        ease: "power2.out",
        scrollTrigger: { trigger: section.current, start: "top 80%", toggleActions: "play none none none" },
      });
    });
    return () => media.revert();
  }, { scope: section });

  return <section ref={section} className={s.section} aria-label={translate("Чай для себя, для гостей и для паузы")}>
    <ol className={s.grid}>
      {paths.map((path, index) => <li key={path.href} className={s.column}>
        <span className={s.number} aria-hidden="true">{index + 1}</span>
        <h2 className={s.title}>{translate(path.title[0])}<br />{translate(path.title[1])}</h2>
        <div className={s.bottom}>
          <p>{translate(path.text)}</p>
          <Link className={s.link} href={path.href}>{translate(path.link)}<span aria-hidden="true">↗</span></Link>
        </div>
      </li>)}
    </ol>
  </section>;
}
