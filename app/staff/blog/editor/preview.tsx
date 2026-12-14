'use client';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { StoryDraft } from '../../../blog/draft';
import InnerHeader from '../../../components/inner-header';
import TeaFooter from '../../../_site/tea-footer';
import StoryContent from '../../../blog/story-content';
import editorial from '../../../blog/editorial.module.css';
import journal from '../../../_site/tea-journal-feature.module.css';
import home from '../../../_site/tea-journal-accordion.module.css';
import s from './form.module.css';

const featured: Record<string, { title: string; label: string }> = {
 'origins-japan': { title: 'JAPAN', label: 'Origins' },
 'tea-and-mindfulness': { title: 'RITUAL', label: 'Rituals' },
 'cold-brew-teas': { title: 'BREW', label: 'Brewing' },
 'the-art-of-matcha': { title: 'MATCHA', label: 'Culture' },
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
 return <div>
  <div className={s.previewControls}>
   <div aria-label="Размер экрана">{[['desktop', 'Компьютер'], ['mobile', 'Телефон']].map(([key, label]) => <button key={key} type="button" aria-pressed={device === key} onClick={() => setDevice(key)}>{label}</button>)}</div>
   <div aria-label="Вид предпросмотра">{[['article', 'Статья'], ['blog', 'Карточка /blog'], ['home', 'Блок на главной']].map(([key, label]) => <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>)}</div>
  </div>
  {mode === 'home' && !story && <p className={s.requiredHint}>Пример оформления. Эта статья сейчас не входит в фиксированную подборку главной страницы.</p>}
  <div className={s.previewViewport}><iframe ref={frame} title="Предпросмотр статьи" className={s.previewFrame} style={{ width: device === 'mobile' ? 390 : 1200 }} srcDoc="<!doctype html><html lang='ru'><head><meta name='viewport' content='width=device-width, initial-scale=1'></head><body></body></html>" onLoad={() => setBody(frame.current?.contentDocument?.body ?? null)} /></div>
  {body && createPortal(<div className={editorial.page} lang="ru" onClick={e => { if ((e.target as HTMLElement).closest('a')) e.preventDefault(); }}>
   {mode === 'article' ? <>
    <div inert><InnerHeader current="blog" /></div>
    <main className={editorial.main}><div className={editorial.layout}><article className={editorial.article}>
     <header className={editorial.heading}><p className={editorial.eyebrow}>{draft.category} · {draft.published_at}</p><h1>{draft.title || 'Заголовок статьи'}</h1></header>
     {draft.image && <div className={editorial.cover}><img src={draft.image} alt={draft.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>}
     <p className={editorial.lead}>{draft.intro}</p><StoryContent blocks={[{ type: 'document', version: 1, document: draft.document }]} />
     <div className={editorial.tags}>{draft.tags.split(',').filter(Boolean).map(tag => <span key={tag}>{tag.trim()}</span>)}</div>
    </article><aside className={editorial.sidebar}><h2>Категории</h2><p>{draft.category}</p></aside></div></main>
    <div inert><TeaFooter /></div>
   </> : mode === 'blog' ? <section className={journal.section} style={{ padding: '32px', maxWidth: 640, margin: 'auto' }}>
    <article className={journal.card}><div className={journal.link}><div className={journal.photo}>{draft.image && <img src={draft.image} alt={draft.alt} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />}</div><p className={journal.meta}>{draft.category}</p><h3>{draft.title || 'Заголовок статьи'}</h3><p className={journal.preview}>{draft.intro}</p></div></article>
   </section> : <section className={home.section}><div className={home.story} style={{ width: '100%' }}><div className={home.copy}><p className={home.eyebrow}>Featured story</p><p className={home.description}>{draft.intro}</p><div className={home.bottom}><p className={home.meta}>{story?.label || draft.category}</p><h2 className={home.title}>{story?.title || draft.title}</h2></div></div><div className={home.photo}><svg viewBox="0 0 600 727" preserveAspectRatio="xMidYMid slice"><image href={draft.image} width="600" height="727" preserveAspectRatio="xMidYMid slice" /></svg></div></div></section>}
  </div>, body)}
 </div>;
}
