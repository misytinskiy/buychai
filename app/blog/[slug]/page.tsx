import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {articles,readingTime} from '../articles';
import InnerHeader from '../../components/inner-header';
import SmoothScroll from '../../components/smooth-scroll';
import TeaFooter from '../../_site/tea-footer';
import {articleContent, articleTags, articlePublicationDates} from '../article-content';
import {ArticleSidebar} from '../article-tools';
import s from '../editorial.module.css';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return articles.map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const article=articles.find(a=>a.slug===slug);return {title:article?`${article.title} — BUYCHAI`:'Статья не найдена',description:article?.intro};}
export default async function ArticlePage({params}:Props){
 const {slug}=await params;const article=articles.find(a=>a.slug===slug);if(!article)notFound();
 const index=articles.indexOf(article);const previous=articles[(index-1+articles.length)%articles.length];const next=articles[(index+1)%articles.length];
 return <SmoothScroll><div className={s.page} id="design-two-top"><InnerHeader current="blog"/>
 <main className={s.main} lang="ru">
 <div className={s.layout}><article className={s.article}>
 <header className={s.heading}><p className={s.eyebrow}>{article.category} · {readingTime(article)} чтения · <time dateTime={articlePublicationDates[slug]}>{new Intl.DateTimeFormat("ru-RU", {day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(articlePublicationDates[slug]))}</time></p><h1>{article.title}</h1></header>
 <div className={s.cover}><Image src={article.image} alt={article.alt} fill sizes="(max-width: 900px) 90vw, 65vw" preload/></div>
 <p className={s.lead}>{article.intro}</p>
 <div className={s.content}>{articleContent(article).map((block,i)=>{
 if(block.type==='paragraph') return <p key={i}>{block.text}</p>;
 if(block.type==='heading') return block.level===2?<h2 key={i}>{block.text}</h2>:<h3 key={i}>{block.text}</h3>;
 if(block.type==='quote') return <blockquote key={i}><span aria-hidden="true">“</span><p>{block.text}</p>{block.attribution&&<cite>{block.attribution}</cite>}</blockquote>;
 return <div key={i} className={s.gallery} data-columns={block.images.length} data-format={block.format ?? "portrait"}>{block.images.map((photo,j)=><figure key={j}><div><Image src={photo.src} alt={photo.alt} fill sizes={block.images.length === 1 ? "(max-width:760px) 90vw, 65vw" : "(max-width:760px) 45vw, 32vw"}/></div>{photo.caption&&<figcaption>{photo.caption}</figcaption>}</figure>)}</div>;
 })}</div>
 <footer className={s.articleEnd}><div className={s.tags}>{articleTags(article).map(t=><span key={t}>{t}</span>)}</div></footer>
 </article><ArticleSidebar slug={slug}/></div>
 <nav className={s.neighbors} aria-label="Другие статьи">{[previous,next].map((a,i)=><Link key={a.slug} href={`/blog/${a.slug}`}><span className={s.eyebrow}>{i===0?'← Предыдущая история':'Следующая история →'}</span><div><Image src={a.image} alt="" width={150} height={170}/><h2>{a.title}</h2></div></Link>)}</nav>
 </main><TeaFooter/></div></SmoothScroll>;
}
