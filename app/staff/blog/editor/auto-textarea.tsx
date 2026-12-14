'use client';
import { useLayoutEffect, useRef, type TextareaHTMLAttributes } from 'react';
export default function AutoTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
 const ref = useRef<HTMLTextAreaElement>(null);
 useLayoutEffect(() => {
  const el = ref.current;
  if (!el) return;
  const fit = () => { el.style.height = '0px'; el.style.height = el.scrollHeight + 'px'; };
  fit();
  let width = el.getBoundingClientRect().width;
  const resize = new ResizeObserver(() => { const next = el.getBoundingClientRect().width; if (next !== width) { width = next; fit(); } });
  resize.observe(el);
  return () => resize.disconnect();
 }, [props.value]);
 return <textarea {...props} rows={1} ref={ref} />;
}
