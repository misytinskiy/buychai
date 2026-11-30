"use client";

import CatalogSort from "./catalog-sort";
import TeaCard from "./tea-card";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Tea } from "./teas";
import InnerHeader from "../components/inner-header";
import s from "./tea-selection.module.css";

export default function TeaSelection({ teas }: { teas: Tea[] }) {
  const kinds = [...new Set(teas.map(tea => tea.kind))];
  const flavors = [...new Set(teas.flatMap(tea => tea.flavors))];
  const [selectedKinds, setKinds] = useState<string[]>([]);
  const [selectedFlavors, setFlavors] = useState<string[]>([]);
  const [sort, setSort] = useState("default");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const searchToggle = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (searchOpen) searchInput.current?.focus({ preventScroll: true }); }, [searchOpen]);
  function closeSearch() {
    setSearchOpen(false);
    setQuery("");
    searchToggle.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const activate = () => { if (new URLSearchParams(window.location.search).has("search")) setSearchOpen(true); };
    const openSearch = () => setSearchOpen(true);
    window.addEventListener("buychai-search", openSearch);
    activate();
    window.addEventListener("popstate", activate);
    return () => { window.removeEventListener("popstate", activate); window.removeEventListener("buychai-search", openSearch); };
  }, []);
  const filtered = teas.filter((tea) =>
    (!selectedKinds.length || selectedKinds.includes(tea.kind)) &&
    (!selectedFlavors.length || selectedFlavors.some((flavor) => tea.flavors.includes(flavor))) &&
    `${tea.name} ${tea.note} ${tea.original_name ?? ""} ${tea.kind}`.toLocaleLowerCase("ru").includes(query.trim().toLocaleLowerCase("ru"))
  );
  if (sort !== "default") filtered.sort((a, b) => (sort === "az" ? 1 : -1) * a.name.localeCompare(b.name, "ru"));
  const reset = () => { setKinds([]); setFlavors([]); setQuery(""); };
  const toggle = (values: string[], value: string) => values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
  const count = filtered.length;
  const countLabel = count % 10 === 1 && count % 100 !== 11 ? "товар" : [2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100) ? "товара" : "товаров";

  return (
    <div className={s.section} lang="ru">
      <InnerHeader current="catalog" />
      <main>
        <nav className={s.breadcrumb} aria-label="Хлебные крошки"><Link href="/">Главная</Link><span>/</span><span aria-current="page">Каталог</span></nav>
        <div className={s.heading}>
          <div className={s.title}><h1>Каталог чая</h1><span aria-live="polite">{count} {countLabel}</span></div>
          <div className={s.headingActions}><div className={s.inlineSearch} data-open={searchOpen}><button ref={searchToggle} className={s.searchToggle} aria-label={searchOpen ? "Закрыть поиск" : "Поиск по каталогу"} aria-expanded={searchOpen} aria-controls="catalog-search" onClick={() => searchOpen ? closeSearch() : setSearchOpen(true)}>
            <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/></svg>
          </button><div className={s.searchField} inert={!searchOpen}><input ref={searchInput} id="catalog-search" className={s.search} type="search" aria-label="Название или вкус чая" placeholder="Название или вкус" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === "Escape") closeSearch(); }} /></div></div><CatalogSort value={sort} onChange={setSort} /></div>
        </div>
        <div className={s.layout}>
          <aside className={s.filters} aria-label="Фильтры каталога">
            <details open><summary>Фильтры <span>↓</span></summary><div className={s.filterGroups}>
              <fieldset><legend>Категория</legend>{kinds.map((kind) => <label key={kind}><input type="checkbox" checked={selectedKinds.includes(kind)} onChange={() => setKinds(toggle(selectedKinds, kind))}/><span>{kind}</span></label>)}</fieldset>
              <fieldset><legend>Вкус</legend>{flavors.map((flavor) => <label key={flavor}><input type="checkbox" checked={selectedFlavors.includes(flavor)} onChange={() => setFlavors(toggle(selectedFlavors, flavor))}/><span>{flavor}</span></label>)}</fieldset>
              {(selectedKinds.length > 0 || selectedFlavors.length > 0 || query) && <button className={s.reset} onClick={reset}>Сбросить фильтры ×</button>}
            </div></details>
          </aside>
          <div className={s.grid}>
            {filtered.map(tea => <TeaCard key={tea.slug} tea={tea} />)}
            {!count && <div className={s.empty}><h2>Такого сочетания пока нет.</h2><p>Попробуйте другой вкус или сбросьте фильтры.</p><button onClick={reset}>Показать весь чай ↗</button></div>}
          </div>
        </div>
      </main>

    </div>
  );
}
