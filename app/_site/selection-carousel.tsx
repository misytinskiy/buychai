"use client";
import {useTranslation} from "@/lib/i18n/client";


import { Children, useRef, useState, type ReactNode } from "react";
import s from "./shop-selection.module.css";

export default function SelectionCarousel({ children, label }: { children: ReactNode; label: string }) {
 const {t:translate}=useTranslation();

  const track = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const slides = Children.toArray(children);
  const count = slides.length;

  function go(direction: number) {
    const element = track.current;
    if (!element) return;
    const next = Math.max(0, Math.min(count - 1, position + direction));
    element.scrollTo({
      left: next * element.getBoundingClientRect().width,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
    setPosition(next);
  }

  function syncPosition() {
    const element = track.current;
    if (element?.clientWidth) setPosition(Math.round(element.scrollLeft / element.clientWidth));
  }

  return <div className={s.carousel} aria-label={translate(label)}>
    <div ref={track} className={s.grid} onScroll={syncPosition}>{slides}</div>
    {count > 1 && <div className={s.carouselControls}>
      <button type="button" onPointerDown={() => go(-1)} onClick={(event) => { if (event.detail === 0) go(-1); }} disabled={position === 0} aria-label={translate(`Предыдущий товар: ${label}`)}>←</button>
      <button type="button" onPointerDown={() => go(1)} onClick={(event) => { if (event.detail === 0) go(1); }} disabled={position >= count - 1} aria-label={translate(`Следующий товар: ${label}`)}>→</button>
    </div>}
  </div>;
}
