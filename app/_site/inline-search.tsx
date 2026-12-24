'use client';

import { useEffect, useRef } from 'react';
import { useTranslation } from '@/lib/i18n/client';
import s from './inline-search.module.css';

type Props = {
 id: string;
 label: string;
 inputLabel?: string;
 placeholder: string;
 open: boolean;
 onOpenChange: (open: boolean) => void;
 value: string;
 onChange: (value: string) => void;
};

export default function InlineSearch({ id, label, inputLabel = label, placeholder, open, onOpenChange, value, onChange }: Props) {
 const { t } = useTranslation();
 const root = useRef<HTMLDivElement>(null);
 const input = useRef<HTMLInputElement>(null);
 const toggle = useRef<HTMLButtonElement>(null);

 useEffect(() => {
  if (!open) return;
  input.current?.focus({ preventScroll: true });
  function outside(event: MouseEvent) {
   if (!root.current || event.composedPath().includes(root.current)) return;
   onOpenChange(false);
   onChange('');
  }
  document.addEventListener('click', outside, true);
  return () => document.removeEventListener('click', outside, true);
 }, [open, onOpenChange, onChange]);

 function close() {
  onOpenChange(false);
  onChange('');
  toggle.current?.focus({ preventScroll: true });
 }

 return <div ref={root} className={s.inlineSearch} data-open={open}>
  <button type="button" ref={toggle} className={s.searchToggle} aria-label={open ? t("Закрыть поиск") : label}
   aria-expanded={open} aria-controls={id} onClick={() => open ? close() : onOpenChange(true)}>
   <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/>
   </svg>
  </button>
  <div className={s.searchField} inert={!open}>
   <input ref={input} id={id} className={s.search} type="search" aria-label={inputLabel} placeholder={placeholder}
    value={value} onChange={event => onChange(event.target.value)} onKeyDown={event => { if (event.key === "Escape") close(); }} />
  </div>
 </div>;
}
