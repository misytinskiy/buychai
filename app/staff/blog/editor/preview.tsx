'use client';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { StoryDraft } from '../../../blog/draft';
import InnerHeader from '../../../components/inner-header';
import ArticleView from '../../../blog/article-view';
import { readingTime } from '../../../blog/articles';
import editorial from '../../../blog/editorial.module.css';
import journal from '../../../_site/tea-journal-feature.module.css';
import home from '../../../_site/tea-journal-accordion.module.css';
import s from './form.module.css';

const featured: Record<string, string> = {
 'how-to-read-matcha': 'МАТЧА', 'one-tea-five-flavours': 'ВКУС',
 'choosing-a-teapot': 'ЧАЙНИК', 'mango-matcha': 'МАНГО',
};
export default function BlogPreview({ draft }: { draft: StoryDraft }) {
 const [device, setDevice] = useState('desktop');
 const [mode, setMode] = useState('article');
 const [body, setBody] = useState<HTMLElement | null>(null);
 const frame = useRef<HTMLIFrameElement>(null);
 useEffect(() => {
  if (!body) return;
  const doc = frame.current?.contentDocument;
  if (!doc) return;
  const sync = () => {
   doc.head.querySelectorAll('[data-preview-style]').forEach(el => el.remove());
   document.querySelectorAll('link[rel="stylesheet"], style').forEach(el => {
    const clone = el.cloneNode(true) as HTMLElement; clone.setAttribute('data-preview-style', ''); doc.head.append(clone);
   });
   doc.documentElement.className = document.documentElement.className;
   doc.body.setAttribute('class', document.body.className);
   const computed = getComputedStyle(document.body);
   for (const key of ['--font-roobert', '--font-source-code', '--background', '--ink']) doc.documentElement.style.setProperty(key, computed.getPropertyValue(key));
   doc.body.setAttribute('style', 'margin:0');
  };
  sync();
  const observer = new MutationObserver(sync); observer.observe(document.head, { childList: true, subtree: true });
  return () => observer.disconnect();
 }, [body]);
 const story = featured[draft.slug];
 const cover = draft.document.cover ?? { src: draft.image, alt: draft.alt };
 const blocks = [{ type: 'document' as const, version: 1 as const, document: draft.document }];
 return <div>
  <div className={s.previewControls}>
   <div aria-label="Размер экрана">{[['desktop', 'Компьютер'], ['mobile', 'Телефон']].map(([key, label]) => <button key={key} type="button" aria-pressed={device === key} onClick={() => setDevice(key)}>{label}</button>)}</div>
   <div aria-label="Вид предпросмотра">{[['article', 'Статья'], ['blog', 'Карточка /blog'], ['home', 'Блок на главной']].map(([key, label]) => <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>)}</div>
  </div>
  {mode === 'home' && <p className={s.requiredHint}>На главной показываются первые четыре статьи блога.</p>}
  <div className={s.previewViewport}><iframe ref={frame} title="Предпросмотр статьи" className={s.previewFrame} style={{ width: device === 'mobile' ? 390 : 1200 }} srcDoc="<!doctype html><html lang='ru'><head><meta name='viewport' content='width=device-width, initial-scale=1'></head><body></body></html>" onLoad={() => setBody(frame.current?.contentDocument?.body ?? null)} /></div>
  {body && createPortal(<div className={editorial.page} lang="ru" onClick={e => { if ((e.target as HTMLElement).closest('a')) e.preventDefault(); }}>
   {mode === 'article' ? <>
    <div inert><InnerHeader current="blog" /></div>
    <ArticleView title={draft.title || 'Заголовок статьи'} category={draft.category}
      date={draft.published_at} image={draft.image} alt={draft.alt} intro={draft.intro}
      duration={readingTime({ intro: draft.intro, blocks, sections: [], closing: '' })} blocks={blocks} />
   </> : mode === 'blog' ? <section className={`${journal.section} ${journal.editorialPage}`} style={{ padding: '32px', maxWidth: 640, margin: 'auto' }}>
    <article className={journal.card}><div className={journal.link}><div className={journal.photo}>{cover.src && <img src={cover.src} alt={cover.alt} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />}</div><p className={journal.meta}>{draft.category}</p><h2>{draft.title || 'Заголовок статьи'}<span aria-hidden="true">↗</span></h2></div></article>
   </section> : <section className={home.section}><div className={home.story} style={{ width: '100%' }}><div className={home.copy}><p className={home.eyebrow}>Featured story</p><p className={home.description}>{draft.intro}</p><div className={home.bottom}><p className={home.meta}>{draft.category}</p><h2 className={home.title}>{story || draft.title}</h2></div></div><div className={home.photo}><svg viewBox="0 0 600 727" preserveAspectRatio="xMidYMid slice"><image href={cover.src || undefined} width="600" height="727" preserveAspectRatio="xMidYMid slice" /></svg></div></div></section>}
  </div>, body)}
 </div>;
}
