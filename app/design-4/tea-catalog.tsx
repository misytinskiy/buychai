"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import s from "./tea-catalog.module.css";
import TeaStories from "./tea-stories";
import TeaCategories from "./tea-categories";
import TeaJournal from "./tea-journal";
import TeaFooter from "./tea-footer";
import TeaHero from "./tea-hero";

// Demonstration prices for the design preview; replace with the final catalogue.
const products = [
  { name: "Earl Grey tea", price: 3200, tags: ["Loose leaf", "Black tea"], image: "earl-grey-tea-art-of-tea-1152107530.webp" },
  { name: "Summer Peach tea", price: 3400, tags: ["Loose leaf", "Tea blend"], image: "summer-peach-tea-art-of-tea-1152102199.webp" },
  { name: "Mint tea", price: 2400, tags: ["Herbal", "Mint"], image: "mint-tea-alaya-1152102157.webp" },
  { name: "Rose buds & petals", price: 2800, tags: ["Floral", "Rose"], image: "rose-bud-petals-re--1152102143.webp" },
  { name: "Hibiscus flowers", price: 2200, tags: ["Herbal", "Hibiscus"], image: "hibiscus-flowers-cut-sifted-re--1146884044.webp" },
  { name: "Chamomile tea", price: 2600, tags: ["Herbal", "Chamomile"], image: "chamomile-tea-alaya-1237381695.webp" },
  { name: "Lemon Ginger tea", price: 3100, tags: ["Tea blend", "Lemon & ginger"], image: "lemon-ginger-tea-art-of-tea-1152102114.webp" },
  { name: "Sleep tea", price: 3600, tags: ["Loose leaf", "Tea blend"], image: "sleep-tea-art-of-tea-1152107527.webp" },
];
const formatPrice = (price: number) => `${new Intl.NumberFormat("ru-KZ").format(price)} ₸`;
const collections = [
  { name: "Everyday", ids: [0, 2, 4, 5] },
  { name: "New arrivals", ids: [0, 1, 2, 3, 4, 5, 6, 7] },
  { name: "Blends", ids: [1, 6, 7, 0] },
];
export default function TeaCatalog({ hero, homeHref = "/design-4" }: { hero?: ReactNode; homeHref?: string }) {
  const [active, setActive] = useState(1);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [view, setView] = useState<"menu" | "all" | "search" | number>("menu");
  const [query, setQuery] = useState("");
  const header = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const scrollTarget = useRef(0);
  const outgoingRail = useRef<HTMLDivElement | null>(null);
  const direction = useRef(1);
  const dialog = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const collection = collections[active];
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useLayoutEffect(() => {
    const element = rail.current;
    if (!element) return;
    element.scrollLeft = 0;
    scrollTarget.current = 0;
    const update = () => setEdges({ start: element.scrollLeft < 2, end: element.scrollLeft >= element.scrollWidth - element.clientWidth - 2 });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    update();
    const outgoing = outgoingRail.current;
    outgoingRail.current = null;
    const transition = gsap.timeline();
    if (outgoing) {
      const distance = element.clientWidth * direction.current;
      transition.fromTo(element.children, { x: distance }, {
        x: 0, duration: .45, ease: "power2.inOut", clearProps: "transform",
      }, 0);
      transition.to(outgoing, {
        x: -distance, duration: .45, ease: "power2.inOut",
        onComplete: () => outgoing.remove(),
      }, 0);
    }
    return () => {
      transition.kill();
      outgoing?.remove();
      gsap.killTweensOf(element);
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [active]);
  useEffect(() => {
    const element = header.current;
    const footer = document.getElementById("design-four-footer");
    if (!element || !footer) return;
    gsap.registerPlugin(ScrollTrigger);
    // The footer's top edge pushes the sticky header out of the viewport.
    const context = gsap.context(() => {
      ScrollTrigger.create({
        trigger: "#design-four-collection",
        start: () => `top ${element.offsetHeight}px`,
        onEnter: () => { element.dataset.hero = "false"; },
        onLeaveBack: () => { element.dataset.hero = "true"; },
        onRefresh: self => { element.dataset.hero = String(self.scroll() < self.start); },
      });
      gsap.to(element, {
        y: () => -element.offsetHeight,
        ease: "none",
        scrollTrigger: {
          trigger: footer,
          start: () => `top ${element.offsetHeight}px`,
          end: "top top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    });
    return () => context.revert();
  }, []);
  function slide(direction: number) {
    const element = rail.current;
    if (!element) return;
    const firstCard = element.querySelector<HTMLElement>(`.${s.card}`);
    const step = firstCard ? firstCard.getBoundingClientRect().width + parseFloat(getComputedStyle(element).columnGap) : element.clientWidth;
    const from = gsap.isTweening(element) ? scrollTarget.current : element.scrollLeft;
    scrollTarget.current = Math.max(0, Math.min(element.scrollWidth - element.clientWidth, from + direction * step));
    gsap.to(element, { scrollLeft: scrollTarget.current, duration: reduce() ? 0 : .45, ease: "power2.out", overwrite: true });
  }
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const animation = gsap.fromTo(menu.current, { opacity: 0 }, { opacity: 1, duration: reduce() ? 0 : .25, ease: "power1.out" });
    return () => { animation.kill(); gsap.killTweensOf(menu.current); document.body.style.overflow = previous; };
  }, [menuOpen]);
  useEffect(() => {
    if (!menuOpen || !menu.current) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pixelsPerSecond = 400;
    const cleanups = Array.from(
      menu.current.querySelectorAll<HTMLElement>(`.${s.menuGrid} a, .${s.menuGrid} button`),
    ).map(element => {
      const edges = { start: 0, end: 0 };
      let hovered = false;
      let focused = false;

      function render() {
        element.style.setProperty("--line-start", `${edges.start}%`);
        element.style.setProperty("--line-end", `${100 - edges.end}%`);
      }

      function animate() {
        gsap.killTweensOf(edges);
        const visible = hovered || focused;
        // Restart only when the previous line has completely disappeared.
        if (visible && edges.end - edges.start < .01) {
          edges.start = 0;
          edges.end = 0;
          render();
        }
        const width = element.getBoundingClientRect().width;
        const start = visible ? 0 : 100;
        gsap.to(edges, {
          start,
          duration: motion.matches ? 0 : Math.abs(start - edges.start) / 100 * width / pixelsPerSecond,
          ease: "none",
          onUpdate: render,
        });
        gsap.to(edges, {
          end: 100,
          duration: motion.matches ? 0 : Math.abs(100 - edges.end) / 100 * width / pixelsPerSecond,
          ease: "none",
          onUpdate: render,
        });
      }

      const enter = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        hovered = true;
        animate();
      };
      const leave = () => { hovered = false; animate(); };
      const focus = () => { focused = element.matches(":focus-visible"); animate(); };
      const blur = () => { focused = false; animate(); };
      element.addEventListener("pointerenter", enter);
      element.addEventListener("pointerleave", leave);
      element.addEventListener("focus", focus);
      element.addEventListener("blur", blur);
      motion.addEventListener("change", animate);
      return () => {
        gsap.killTweensOf(edges);
        element.removeEventListener("pointerenter", enter);
        element.removeEventListener("pointerleave", leave);
        element.removeEventListener("focus", focus);
        element.removeEventListener("blur", blur);
        motion.removeEventListener("change", animate);
        element.style.removeProperty("--line-start");
        element.style.removeProperty("--line-end");
      };
    });
    return () => cleanups.forEach(cleanup => cleanup());
  }, [menuOpen]);

  function closeMenu() { gsap.killTweensOf(menu.current); menu.current?.close(); setMenuOpen(false); }
  function dismissMenu() {
    gsap.to(menu.current, { opacity: 0, duration: reduce() ? 0 : .2, ease: "power1.out", overwrite: true, onComplete: closeMenu });
  }
  function open(value: typeof view) {
    if (value === "menu") { setMenuOpen(true); menu.current?.showModal(); return; }
    closeMenu(); setView(value); dialog.current?.showModal();
  }
  function menuCollection(index: number) {
    select(index); closeMenu();
    document.getElementById("design-four-collection")?.scrollIntoView();
  }
  function select(index: number) {
    if (index === active) return;
    const element = rail.current;
    if (element && !reduce()) {
      const snapshot = element.cloneNode(true) as HTMLDivElement;
      snapshot.removeAttribute("id");
      snapshot.removeAttribute("role");
      snapshot.removeAttribute("aria-labelledby");
      snapshot.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
      snapshot.inert = true;
      snapshot.setAttribute("aria-hidden", "true");
      snapshot.classList.add(s.outgoingRail);
      element.parentElement?.append(snapshot);
      snapshot.scrollLeft = element.scrollLeft;
      outgoingRail.current = snapshot;
      direction.current = index > active ? 1 : -1;
    }
    setActive(index);
  }
  return <main className={s.page} id="design-four-top">
    <header ref={header} className={s.header} data-hero="true"><button aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls="tea-main-menu" onClick={() => open("menu")}>Menu</button><a className={s.logo} href={homeHref}>buychai</a><div><button aria-label="Search teas" className={s.search} onClick={() => open("search")}><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="13.2" cy="13.2" r="10.1" stroke="currentColor" strokeWidth="2.2"/><path d="M21 21 29 29" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square"/></svg></button><button className={s.order} onClick={() => open("all")}>Order</button></div></header>
    <div className={hero ? undefined : s.introduction}>
    {!hero && <Image className={s.introductionBackground} src="/design4/mainBg2.JPG" alt="" fill preload sizes="100vw" />}
    {hero ?? <TeaHero />}
    <section id="design-four-collection" className={s.catalog} aria-label="Tea collection">
      <div className={s.tabs} role="tablist" aria-label="Choose a collection">{collections.map((item, index) => <button ref={node => { tabs.current[index] = node; }} key={item.name} role="tab" id={`tea-tab-${index}`} aria-selected={active === index} aria-controls="tea-panel" tabIndex={active === index ? 0 : -1} onClick={() => select(index)} onKeyDown={event => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) { event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? 2 : (index + (event.key === "ArrowRight" ? 1 : -1) + 3) % 3; select(next); tabs.current[next]?.focus(); } }}>{item.name}</button>)}</div>
      <div className={s.carousel}>
        <div className={s.rail} ref={rail} role="tabpanel" id="tea-panel" aria-labelledby={`tea-tab-${active}`} tabIndex={0} onPointerDown={() => { if (rail.current) gsap.killTweensOf(rail.current); }} onWheel={() => { if (rail.current) gsap.killTweensOf(rail.current); }}>
          {collection.ids.map(id => <button key={id} className={s.card} onClick={() => open(id)}><div className={s.photo}><Image src={`/design4/products/${products[id].image}`} alt={products[id].name} fill sizes="(max-width: 600px) 76vw, (max-width: 900px) 33vw, 25vw" priority={id < 4} /></div><h2>{products[id].name}</h2><p>{formatPrice(products[id].price)}</p><div className={s.tags}>{products[id].tags.map(tag => <span key={tag}>{tag}</span>)}</div></button>)}
          <div className={s.lastCard}><button className={s.circle} onClick={() => open("all")}>Shop All<br /><span className={s.circleLabel}>{collection.name}<svg viewBox="0 0 32 24" fill="none" aria-hidden="true"><path d="M29 3v10H3m9-9-9 9 9 9" stroke="currentColor" strokeWidth="1.8" /></svg></span></button></div>
        </div>
        <button className={`${s.arrow} ${s.previous}`} disabled={edges.start} aria-label="Previous teas" onClick={() => slide(-1)}><svg viewBox="0 0 66 34" fill="none" aria-hidden="true"><path d="M2 17h60M46 2l16 15-16 15" stroke="currentColor" strokeWidth="2" /></svg></button><button className={`${s.arrow} ${s.next}`} disabled={edges.end} aria-label="Next teas" onClick={() => slide(1)}><svg viewBox="0 0 66 34" fill="none" aria-hidden="true"><path d="M2 17h60M46 2l16 15-16 15" stroke="currentColor" strokeWidth="2" /></svg></button>
      </div>
    </section>
    </div>
    <TeaStories />
    <TeaCategories onSelect={open} />
    <TeaJournal />
    <TeaFooter />
    <dialog id="tea-main-menu" className={s.menu} ref={menu} aria-label="BUYCHAI navigation" onCancel={event => { event.preventDefault(); dismissMenu(); }} onClose={() => setMenuOpen(false)}>
      <div className={s.menuHeader}><span>Menu</span><a className={s.logo} href="#design-four-top" onClick={closeMenu}>buychai</a><button autoFocus onClick={dismissMenu}>Close</button></div>
      <div className={s.menuGrid}>
        <nav className={s.menuColumn} aria-label="Collections">
          <button onClick={() => menuCollection(1)}>All<sup>{products.length}</sup></button>
          {collections.map((item, index) => <button key={item.name} onClick={() => menuCollection(index)}>{item.name}<sup>{item.ids.length}</sup></button>)}
        </nav>
        <nav className={s.menuColumn} aria-label="Teas">
          {products.map((product, index) => <button key={product.name} onClick={() => open(index)}>{product.name}</button>)}
        </nav>
        <nav className={s.menuColumn} aria-label="Discover BUYCHAI">
          <a href="#design-four-categories" onClick={closeMenu}>All categories</a>
          <a href="#design-four-business" onClick={closeMenu}>For business</a>
          <a href="#design-four-ritual" onClick={closeMenu}>Daily rituals</a>
          <a href="#design-four-journal" onClick={closeMenu}>Tea journal</a>
        </nav>
        <div className={s.menuSecondary}>
          <nav aria-label="Our story"><a href="#design-four-business" onClick={closeMenu}>Wholesale</a><a href="#design-four-ritual" onClick={closeMenu}>Our approach</a></nav>
          <nav aria-label="Stay in touch"><a href="https://www.instagram.com/buychai_/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="#tea-moments-title" onClick={closeMenu}>Tea moments</a><a href="#design-four-footer" onClick={closeMenu}>Keep in touch</a></nav>
        </div>
      </div>
    </dialog>
    <dialog className={s.dialog} ref={dialog} aria-labelledby="tea-dialog-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}><button className={s.close} aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
      {typeof view === "number" ? <><h2 id="tea-dialog-title">{products[view].name}</h2><div className={s.dialogPhoto}><Image src={`/design4/products/${products[view].image}`} alt={products[view].name} width={1200} height={1500} /></div><p>{formatPrice(products[view].price)}</p><p className={s.notice}>Design preview. Prices are illustrative and will be confirmed with the final catalogue.</p></> : <><h2 id="tea-dialog-title">{view === "menu" ? "A world of tea." : view === "search" ? "Find your tea." : collection.name}</h2>{view === "search" && <label className={s.input}>Search the collection<input type="search" placeholder="Green tea…" value={query} onChange={event => setQuery(event.target.value)} /></label>}<div className={s.links}>{view === "menu" ? collections.map((item, index) => <button key={item.name} onClick={() => { select(index); dialog.current?.close(); }}>{item.name}<span>↗</span></button>) : (view === "all" ? collection.ids : products.map((_, index) => index)).filter(id => view !== "search" || products[id].name.toLowerCase().includes(query.toLowerCase())).map(id => <button key={id} onClick={() => setView(id)}>{products[id].name}<span>↗</span></button>)}{view === "search" && !products.some(item => item.name.toLowerCase().includes(query.toLowerCase())) && <p>No matching teas. Try another name.</p>}</div></>}
    </dialog>
  </main>;
}
