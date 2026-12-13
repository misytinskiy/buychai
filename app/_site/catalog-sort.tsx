"use client";
import {useTranslation} from "@/lib/i18n/client";


import { useEffect, useId, useRef, useState } from "react";
import s from "./catalog-sort.module.css";

const options = [
  { value: "default", label: "По умолчанию" },
  { value: "az", label: "По названию: А—Я" },
  { value: "za", label: "По названию: Я—А" },
];

export default function CatalogSort({ value, onChange }: { value: string; onChange: (value: string) => void }) {
 const {t:translate}=useTranslation();

  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const selected = Math.max(0, options.findIndex(option => option.value === value));

  useEffect(() => {
    if (!open) return;
    items.current[selected]?.focus({ preventScroll: true });
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, selected]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return <div ref={root} className={s.sort} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  }}>
    <button ref={trigger} type="button" className={s.trigger} aria-label={translate(`Сортировка товаров: ${options[selected].label}`)} aria-haspopup="menu" aria-expanded={open} aria-controls={id}
      onClick={() => setOpen(!open)} onKeyDown={event => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setOpen(true); }
      }}>
      <span>{translate(options[selected].label)}</span>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>
    </button>
    <div id={id} className={s.menu} data-open={open} role="menu" aria-label={translate("Сортировка товаров")} inert={!open} aria-hidden={!open}>
      {options.map((option, index) => <button key={option.value} ref={node => { items.current[index] = node; }}
        type="button" role="menuitemradio" aria-checked={value === option.value} tabIndex={open ? 0 : -1}
        onClick={() => { onChange(option.value); close(); }} onKeyDown={event => {
          if (event.key === "Escape") { event.preventDefault(); close(); return; }
          let next = index;
          if (event.key === "ArrowDown") next = (index + 1) % options.length;
          else if (event.key === "ArrowUp") next = (index + options.length - 1) % options.length;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = options.length - 1;
          else return;
          event.preventDefault();
          items.current[next]?.focus({ preventScroll: true });
        }}>
        <span>{translate(option.label)}</span><span className={s.mark} aria-hidden="true">{translate(value === option.value ? "✓" : "")}</span>
      </button>)}
    </div>
  </div>;
}
