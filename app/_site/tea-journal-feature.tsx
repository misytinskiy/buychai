'use client';
import {useTranslation} from "@/lib/i18n/client";


import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { type Article, readingTime } from '../blog/articles';
import InlineSearch from './inline-search';
import s from './tea-journal-feature.module.css';

export default function TeaJournalFeature({ full = false, articles }: { full?: boolean; articles:Article[] }) {
 const {t:translate,locale}=useTranslation();

 const [searchOpen, setSearchOpen] = useState(false);
 const [category, setCategory] = useState('Все');
 const [query, setQuery] = useState('');
 const categories = ['Все', ...new Set(articles.map(article => article.category))];
 const normalizedQuery = query.trim().toLocaleLowerCase(locale);
 const visibleArticles = full ? articles.filter(article =>
  (category === 'Все' || article.category === category) &&
  (!normalizedQuery || [article.title, article.intro, article.category, ...(article.blocks?.flatMap(block => 'text' in block ? [block.text] : []) ?? article.sections.map(section => `${section.heading} ${section.text}`))]
   .map(translate).join(' ').toLocaleLowerCase(locale).includes(normalizedQuery))
 ) : articles.slice(0, 3);

 const count = visibleArticles.length;
 const plural = new Intl.PluralRules(locale).select(count);
 const unit = locale === 'kk' ? 'мақала' : locale === 'en' ? (count === 1 ? 'article' : 'articles')
  : plural === 'one' ? 'статья' : plural === 'few' ? 'статьи' : 'статей';
 const renderCard = (article: Article) => <article className={s.card} key={article.slug}>
  <Link className={s.link} href={`/blog/${article.slug}`}>
   <div className={s.photo}><Image unoptimized src={article.cover?.src ?? article.image} alt={translate(article.cover?.alt ?? article.alt)} fill sizes={full ? "(max-width: 600px) 92vw, (max-width: 1000px) 45vw, 22vw" : "(max-width: 600px) 92vw, (max-width: 900px) 45vw, 31vw"}/></div>
   <p className={s.meta}>{translate(article.category)} <span aria-hidden="true">{full ? '/' : '·'}</span> {translate(readingTime(article))} {!full && translate("чтения")}</p>
   {full ? <h2>{translate(article.title)}<span aria-hidden="true">↗</span></h2> : <h3>{translate(article.title)}</h3>}
   {!full && <p className={s.preview}>{translate(article.intro)}</p>}
  </Link>
 </article>;

 return <section id="journal" className={`${s.section} ${full ? s.editorialPage : ''}`} lang={locale} aria-labelledby="journal-heading">
  {full ? <div className={s.masthead}>
   <h1 id="journal-heading" className={s.heading}>{translate("Истории к чаю.")}</h1>
   <span className={s.count} aria-live="polite">{String(count).padStart(2, '0')} {unit}</span>
   <InlineSearch id="journal-search" open={searchOpen} onOpenChange={setSearchOpen} value={query} onChange={setQuery}
    label={translate("Поиск по статьям")} placeholder={translate("Поиск по статьям")} />
  </div> : <div className={s.header}>
   <h2 id="journal-heading" className={s.heading}>{translate("Истории к чаю.")}</h2>
   <Link className={s.all} href="/blog">{translate("Все истории")}<span aria-hidden="true">↗</span></Link>
  </div>}
  {full && <div className={s.filters} role="group" aria-label={translate("Темы статей")}>
    {categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{translate(item)}</button>)}
  </div>}
  {count > 0 && <div className={s.grid}>{visibleArticles.map(renderCard)}</div>}
  {full && visibleArticles.length === 0 && <div className={s.empty}><p>{translate("По этому запросу историй пока нет.")}</p><button type="button" onClick={() => { setCategory('Все'); setQuery(''); }}>{translate("Сбросить фильтры ↗")}</button></div>}
 </section>;
}
