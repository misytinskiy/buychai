'use client';
import {useTranslation} from "@/lib/i18n/client";

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { type Article } from './articles';
import { articleTags } from './article-content';
import s from './editorial.module.css';
export function ArticleSidebar({slug,articles}:{slug:string;articles:Article[]}) {
 const {t:translate}=useTranslation();

 const [filter,setFilter]=useState('');
 const categories=[...new Set(articles.map(a=>a.category))];
 const tags=[...new Set(articles.flatMap(articleTags))];
 const results=articles.filter(a=>a.slug!==slug && (!filter || a.category===filter || articleTags(a).includes(filter)));
 return <aside className={s.sidebar} aria-label={translate("Найти другие статьи")}>
 <section><h2>{translate("Категории")}</h2><div className={s.categories}><button onClick={()=>setFilter('')} aria-pressed={!filter}><span className={s.categoryName}>{translate("Все истории")}</span><span className={s.categoryCount}>{articles.length}</span></button>{categories.map(c=><button key={c} onClick={()=>setFilter(c)} aria-pressed={filter===c}><span className={s.categoryName}>{translate(c)}</span><span className={s.categoryCount}>{articles.filter(a=>a.category===c).length}</span></button>)}</div></section>
 <section><h2>{translate(filter ? 'Нашлось для вас' : 'Читать дальше')}</h2><div className={s.related} aria-live="polite">{results.length ? results.map(a=><Link key={a.slug} href={`/blog/${a.slug}`}><Image unoptimized src={a.image} alt="" width={100} height={110}/><span>{translate(a.title)}</span></Link>) : <p>{translate("Других историй пока нет. Попробуйте другую тему.")}</p>}</div></section>
 <section><h2>{translate("По настроению")}</h2><div className={s.tags}>{tags.map(t=><button key={t} aria-pressed={filter===t} onClick={()=>setFilter(filter===t?'':t)}>{translate(t)}</button>)}</div></section>
 </aside>;
}
