'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { articles } from './articles';
import { articleTags } from './article-content';
import s from './editorial.module.css';
export function ArticleSidebar({slug}:{slug:string}) {
 const [filter,setFilter]=useState('');
 const categories=[...new Set(articles.map(a=>a.category))];
 const tags=[...new Set(articles.flatMap(articleTags))];
 const results=articles.filter(a=>a.slug!==slug && (!filter || a.category===filter || articleTags(a).includes(filter)));
 return <aside className={s.sidebar} aria-label="Найти другие статьи">
 <section><h2>Категории</h2><div className={s.categories}><button onClick={()=>setFilter('')} aria-pressed={!filter}><span className={s.categoryName}>Все истории</span><span className={s.categoryCount}>{articles.length}</span></button>{categories.map(c=><button key={c} onClick={()=>setFilter(c)} aria-pressed={filter===c}><span className={s.categoryName}>{c}</span><span className={s.categoryCount}>{articles.filter(a=>a.category===c).length}</span></button>)}</div></section>
 <section><h2>{filter ? 'Нашлось для вас' : 'Читать дальше'}</h2><div className={s.related} aria-live="polite">{results.length ? results.map(a=><Link key={a.slug} href={`/blog/${a.slug}`}><Image src={a.image} alt="" width={100} height={110}/><span>{a.title}</span></Link>) : <p>Других историй пока нет. Попробуйте другую тему.</p>}</div></section>
 <section><h2>По настроению</h2><div className={s.tags}>{tags.map(t=><button key={t} aria-pressed={filter===t} onClick={()=>setFilter(filter===t?'':t)}>{t}</button>)}</div></section>
 </aside>;
}
