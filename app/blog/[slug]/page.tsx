import StoryContent from '../story-content';

import {getTranslation} from "@/lib/i18n/server";
import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {readingTime} from '../articles';
import {getArticles} from '../data';
import InnerHeader from '../../components/inner-header';
import SmoothScroll from '../../components/smooth-scroll';
import TeaFooter from '../../_site/tea-footer';
import {articleContent, articleTags, articlePublicationDates} from '../article-content';
import {ArticleSidebar} from '../article-tools';
import s from '../editorial.module.css';
type Props={params:Promise<{slug:string}>};
export async function generateStaticParams(){return (await getArticles()).map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {t}=await getTranslation();const articles=await getArticles();const {slug}=await params;const article=articles.find(a=>a.slug===slug);return {title:article?`${t(article.title)} — BUYCHAI`:t('Статья не найдена'),description:t(article?.intro)};}
export default async function ArticlePage({params}:Props){
 const {t:translate,locale}=await getTranslation();

 const articles=await getArticles();const {slug}=await params;const article=articles.find(a=>a.slug===slug);if(!article)notFound();
 const index=articles.indexOf(article);const previous=articles[(index-1+articles.length)%articles.length];const next=articles[(index+1)%articles.length];
 return <SmoothScroll><div className={s.page} id="design-two-top"><InnerHeader current="blog"/>
 <main className={s.main} lang={locale}>
 <div className={s.layout}><article className={s.article}>
 <header className={s.heading}><p className={s.eyebrow}>{translate(article.category)} · {translate(readingTime(article))} {translate("чтения ·")} {" "}<time dateTime={(article.published_at ?? articlePublicationDates[slug])}>{translate(new Intl.DateTimeFormat(locale, {day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date((article.published_at ?? articlePublicationDates[slug]))))}</time></p><h1>{translate(article.title)}</h1></header>
 <div className={s.cover}><Image unoptimized src={article.image} alt={translate(article.alt)} fill sizes="(max-width: 900px) 90vw, 65vw" preload/></div>
 <p className={s.lead}>{translate(article.intro)}</p>
 <StoryContent blocks={articleContent(article)} translate={translate}/>
 <footer className={s.articleEnd}><div className={s.tags}>{articleTags(article).map(t=><span key={t}>{translate(t)}</span>)}</div></footer>
 </article><ArticleSidebar slug={slug} articles={articles}/></div>
 <nav className={s.neighbors} aria-label={translate("Другие статьи")}>{[previous,next].map((a,i)=><Link key={`${i}-${a.slug}`} href={`/blog/${a.slug}`}><span className={s.eyebrow}>{translate(i===0?'← Предыдущая история':'Следующая история →')}</span><div><Image unoptimized src={a.image} alt="" width={150} height={170}/><h2>{translate(a.title)}</h2></div></Link>)}</nav>
 </main><TeaFooter/></div></SmoothScroll>;
}
