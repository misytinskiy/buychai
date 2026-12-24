import ArticleView from '../article-view';

import {getTranslation} from "@/lib/i18n/server";
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {readingTime} from '../articles';
import {getArticles} from '../data';
import InnerHeader from '../../components/inner-header';
import SmoothScroll from '../../components/smooth-scroll';
import {articleContent, articlePublicationDates} from '../article-content';
type Props={params:Promise<{slug:string}>};
export async function generateStaticParams(){return (await getArticles()).map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {t}=await getTranslation();const articles=await getArticles();const {slug}=await params;const article=articles.find(a=>a.slug===slug);return {title:article?`${t(article.title)} — BUYCHAI`:t('Статья не найдена'),description:t(article?.intro)};}
export default async function ArticlePage({params}:Props){
 const {t:translate,locale}=await getTranslation();

 const articles=await getArticles();const {slug}=await params;const article=articles.find(a=>a.slug===slug);if(!article)notFound();
 const next = articles.length > 1 ? articles[(articles.indexOf(article) + 1) % articles.length] : undefined;
 return (
   <SmoothScroll>
     <div id="design-two-top">
       <InnerHeader current="blog" />
       <ArticleView
         title={article.title}
         category={article.category}
         date={article.published_at ?? articlePublicationDates[slug]}
         duration={readingTime(article)}
         image={article.image.src}
         alt={article.alt}
         intro={article.intro}
         blocks={articleContent(article)}
         locale={locale}
         translate={translate}
         next={next}
       />
     </div>
   </SmoothScroll>
 );
}
