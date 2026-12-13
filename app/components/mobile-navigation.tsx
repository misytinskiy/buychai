"use client";
import {useTranslation} from "@/lib/i18n/client";


import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import CartTrigger from "../_site/cart-trigger";
import { useCart } from "../_site/cart-store";
import s from "./mobile-navigation.module.css";

export default function MobileNavigation({ labels = ["Shop", "B2B", "Blog", "Contact"], languages }: { labels?: string[]; languages?: ReactNode }) {
 const {t:translate}=useTranslation();

  const dialog = useRef<HTMLDialogElement>(null);
  const animation = useRef<Animation | null>(null);
  const closing = useRef(false);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const id = useId();
  const { count } = useCart();
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const media = matchMedia("(min-width: 761px)");
    const close = () => { if (media.matches) dialog.current?.close(); };
    media.addEventListener("change", close);
    return () => { document.body.style.overflow = previous; media.removeEventListener("change", close); };
  }, [open]);
  useEffect(() => () => animation.current?.cancel(), []);

  function show() {
    const element = dialog.current;
    if (!element) return;
    animation.current?.cancel();
    closing.current = false;
    element.showModal();
    setOpen(true);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    animation.current = element.animate(
      [{ transform: "translateX(-100%)" }, { transform: "translateX(0)" }],
      { duration: 550, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  }

  async function close() {
    const element = dialog.current;
    if (!element?.open || closing.current) return;
    closing.current = true;
    const from = getComputedStyle(element).transform;
    animation.current?.cancel();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const exit = element.animate(
        [{ transform: from }, { transform: "translateX(-100%)" }],
        { duration: 380, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" },
      );
      animation.current = exit;
      try { await exit.finished; } catch { return; }
    }
    element.close();
    animation.current?.cancel();
    animation.current = null;
    closing.current = false;
  }

  async function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const href = event.currentTarget.getAttribute("href")!;
    await close();
    if (href.startsWith("/")) router.push(href);
    else window.location.assign(href);
  }
  return <div className={s.mobile}>
    <Link className={s.icon} href="/catalog?search=1" onClick={() => window.dispatchEvent(new Event("buychai-search"))} aria-label={translate("Поиск по каталогу")}><svg viewBox="0 0 28 28"><circle cx="12" cy="12" r="8"/><path d="m18 18 7 7"/></svg></Link>
    <CartTrigger className={s.icon} aria-label={translate(`Корзина, товаров: ${count}`)}><svg viewBox="0 0 28 28"><path d="M3 5h3l2.1 12.5h13.4L24 9H7"/><circle cx="10" cy="22" r="1.2"/><circle cx="20" cy="22" r="1.2"/></svg>{count > 0 && <span className={s.count}>{count}</span>}</CartTrigger>
    <button className={s.icon} type="button" aria-label={translate("Открыть меню")} aria-expanded={open} aria-controls={id} onClick={show}><svg viewBox="0 0 28 28"><path d="M3 5h22M3 14h22M3 23h22"/></svg></button>
    <dialog ref={dialog} id={id} className={s.dialog} aria-label={translate("Меню сайта")} onCancel={event => { event.preventDefault(); void close(); }} onClose={() => { animation.current?.cancel(); closing.current = false; setOpen(false); }}>
      <div className={s.top}><Link href="/" onClick={navigate} className={s.logo}>{translate("buychai")}</Link><button type="button" className={s.icon} aria-label={translate("Закрыть меню")} onClick={close} autoFocus><svg viewBox="0 0 28 28"><path d="m5 5 18 18M5 23 23 5"/></svg></button></div>
      <nav className={s.links} aria-label={translate("Мобильная навигация")}>
        {["/catalog", "/account/wholesale", "/blog", "/contacts"].map((href, index) => <Link href={href} key={href} onClick={navigate}>{translate(labels[index])}<span aria-hidden="true">↗</span></Link>)}
      </nav>
      <div className={s.bottom}><Link href="/account" onClick={navigate}>{translate("My account ↗")}</Link>{translate(languages)}</div>
      <p className={s.caption}>{translate("GOOD DAY. GOOD TEA.")}</p>
    </dialog>
  </div>;
}
