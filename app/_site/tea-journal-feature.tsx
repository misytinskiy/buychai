'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { articles, readingTime } from '../blog/articles';
import s from './tea-journal-feature.module.css';

export default function TeaJournalFeature({ full = false }: { full?: boolean }) {
 const [category, setCategory] = useState('Все');
 const [query, setQuery] = useState('');
 const categories = ['Все', ...new Set(articles.map(article => article.category))];
 const normalizedQuery = query.trim().toLocaleLowerCase('ru');
 const visibleArticles = full ? articles.filter(article =>
  (category === 'Все' || article.category === category) &&
  (!normalizedQuery || [article.title, article.intro, article.category, ...article.sections.map(section => `${section.heading} ${section.text}`)]
   .join(' ').toLocaleLowerCase('ru').includes(normalizedQuery))
 ) : articles.slice(0, 3);

 return <section id="journal" className={s.section} lang="ru" aria-labelledby="journal-heading">
  <div className={s.header}>
   {full ? <h1 id="journal-heading" className={s.heading}>Истории к чаю.</h1> : <h2 id="journal-heading" className={s.heading}>Истории к чаю.</h2>}
   {!full && <Link className={s.all} href="/blog">Все истории <span aria-hidden="true">↗</span></Link>}
  </div>
  {full && <div className={s.toolbar}>
   <div className={s.filters} role="group" aria-label="Темы статей">
    {categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
   </div>
   <label className={s.search}><span className={s.visuallyHidden}>Поиск по статьям</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Поиск по статьям"/><svg aria-hidden="true" viewBox="0 0 32 32" fill="none"><circle cx="13.5" cy="13.5" r="8.5"/><path d="m20 20 5.5 5.5"/></svg></label>
  </div>}
  <div className={`${s.grid} ${full ? s.gridFour : ''}`}>
   {visibleArticles.map(article => <article className={s.card} key={article.slug}>
    <Link className={s.link} href={`/blog/${article.slug}`}>
     <div className={s.photo}><Image src={article.image} alt={article.alt} fill sizes="(max-width: 600px) 90vw, (max-width: 900px) 45vw, 31vw"/></div>
     <p className={s.meta}>{article.category} <span aria-hidden="true">·</span> {readingTime(article)} чтения</p>
     <h3>{article.title}</h3>
     <p className={s.preview}>{article.intro}</p>
    </Link>
   </article>)}
  </div>
  {full && visibleArticles.length === 0 && <div className={s.empty}><p>По этому запросу историй пока нет.</p><button type="button" onClick={() => { setCategory('Все'); setQuery(''); }}>Сбросить фильтры ↗</button></div>}
 </section>;
}
