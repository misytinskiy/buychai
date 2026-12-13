'use client';
import {useTranslation} from "@/lib/i18n/client";


import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { type Article, readingTime } from '../blog/articles';
import s from './tea-journal-feature.module.css';

export default function TeaJournalFeature({ full = false, articles }: { full?: boolean; articles:Article[] }) {
 const {t:translate,locale}=useTranslation();

 const [category, setCategory] = useState('Все');
 const [query, setQuery] = useState('');
 const categories = ['Все', ...new Set(articles.map(article => article.category))];
 const normalizedQuery = query.trim().toLocaleLowerCase(locale);
 const visibleArticles = full ? articles.filter(article =>
  (category === 'Все' || article.category === category) &&
  (!normalizedQuery || [article.title, article.intro, article.category, ...(article.blocks?.flatMap(block => 'text' in block ? [block.text] : []) ?? article.sections.map(section => `${section.heading} ${section.text}`))]
   .map(translate).join(' ').toLocaleLowerCase(locale).includes(normalizedQuery))
 ) : articles.slice(0, 3);

 const editorial = full && category === 'Все' && !normalizedQuery && visibleArticles.length >= 4;
 const [lead, side, ...otherArticles] = visibleArticles;
 const renderCard = (article: Article, variant = '') => <article className={`${s.card} ${variant}`} key={article.slug}>
  <Link className={s.link} href={`/blog/${article.slug}`}>
   <div className={s.photo}><Image unoptimized src={article.image} alt={translate(article.alt)} fill sizes={full ? '(max-width: 600px) 92vw, (max-width: 1000px) 45vw, 46vw' : '(max-width: 600px) 92vw, 31vw'}/></div>
   <p className={s.meta}>{translate(article.category)} <span aria-hidden="true">·</span> {translate(readingTime(article))} {translate("чтения")}</p>
   <h3>{translate(article.title)}</h3>
   <p className={s.preview}>{translate(article.intro)}</p>
  </Link>
 </article>;

 return <section id="journal" className={`${s.section} ${full ? s.editorialPage : ''}`} lang={locale} aria-labelledby="journal-heading">
  <div className={s.header}>
   {full ? <h1 id="journal-heading" className={s.heading}>{translate("Истории к чаю.")}</h1> : <h2 id="journal-heading" className={s.heading}>{translate("Истории к чаю.")}</h2>}
   {full && <p className={s.subtitle}>{translate("О вкусе и простых ритуалах.")}</p>}
   {!full && <Link className={s.all} href="/blog">{translate("Все истории")}<span aria-hidden="true">↗</span></Link>}
  </div>
  {full && <div className={s.toolbar}>
   <div className={s.filters} role="group" aria-label={translate("Темы статей")}>
    {categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{translate(item)}</button>)}
   </div>
   <label className={s.search}><span className={s.visuallyHidden}>{translate("Поиск по статьям")}</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={translate("Поиск по статьям")}/><svg aria-hidden="true" viewBox="0 0 32 32" fill="none"><circle cx="13.5" cy="13.5" r="8.5"/><path d="m20 20 5.5 5.5"/></svg></label>
  </div>}
  {editorial ? <>
   <div className={s.frontPage}>
    {renderCard(lead, s.leadCard)}
    {renderCard(side, s.sideCard)}
    <div className={s.rightColumn}>{otherArticles.slice(0, 2).map(article => renderCard(article, s.compactCard))}</div>
   </div>
   {otherArticles.length > 2 && <section className={s.more} aria-labelledby="more-stories-heading">
    <h2 id="more-stories-heading">{translate("Ещё немного о чае")}</h2>
    <div className={`${s.grid} ${s.archiveGrid}`}>{otherArticles.slice(2).map(article => renderCard(article))}</div>
   </section>}
  </> : <div className={`${s.grid} ${full ? s.archiveGrid : ''}`}>
   {visibleArticles.map(article => renderCard(article))}
  </div>}
  {full && visibleArticles.length === 0 && <div className={s.empty}><p>{translate("По этому запросу историй пока нет.")}</p><button type="button" onClick={() => { setCategory('Все'); setQuery(''); }}>{translate("Сбросить фильтры ↗")}</button></div>}
 </section>;
}
