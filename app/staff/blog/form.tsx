'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { BlogPost } from '../../blog/data';
import { initialDraft, validateDraft, type StoryDraft, type StoredDraft } from '../../blog/draft';
import { saveBlogDraft, publishBlogDraft, unpublishBlogPost, uploadBlogImage } from './actions';
import DocumentEditor from './editor/document-editor';
import AutoTextarea from './editor/auto-textarea';
import CardCover from './editor/card-cover';
import type { Cover } from '../../blog/cover';
import BlogPreview from './editor/preview';
import { publicationIssues, requiredFields, suggestSlug } from './editor/draft-ux';
import s from './editor/form.module.css';

type LocalCopy = { id: string; data: StoryDraft; revision: number; updated: number };
export default function BlogForm({ post, stored, userId }: { post?: BlogPost; stored?: StoredDraft; userId: string }) {
 const backgroundInput = useRef<HTMLInputElement>(null);
 const [review, setReview] = useState(false);
 const [publishedSnapshot, setPublishedSnapshot] = useState(() => post ? JSON.stringify(initialDraft(post)) : '');
 const slugEdited = useRef(Boolean(stored?.data.slug || post?.slug));
 const [draft, setDraft] = useState<StoryDraft>(() => stored?.data ?? initialDraft(post));
 const [editorKey, setEditorKey] = useState(0), [preview, setPreview] = useState(false), [settings, setSettings] = useState(false);
 const [status, setStatus] = useState('Все изменения сохранены'), [error, setError] = useState(''), [uploads, setUploads] = useState(0), [working, setWorking] = useState(false);
 const [conflictUrl, setConflictUrl] = useState('');
 const [published, setPublished] = useState(post?.published ?? false), [recovery, setRecovery] = useState<LocalCopy | null>(null), [ready, setReady] = useState(false);
 const id = useRef(stored?.id ?? post?.id ?? '');
 const revision = useRef(stored?.revision ?? 0), postRevision = useRef(stored?.post_revision ?? post?.revision ?? 0);
 const latest = useRef(draft); useLayoutEffect(() => { latest.current = draft; });
 const saved = useRef(JSON.stringify(draft)), saving = useRef(false), blocked = useRef(false), localAvailable = useRef(true);
 const storageKey = useRef(`buychai:story:${userId}:${stored?.id ?? post?.id ?? 'new'}`);
 const initialized = useRef(false);
 const pendingSave = useRef<Promise<boolean> | null>(null);
 const mounted = useRef(true);
 useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
 useEffect(() => {
  if (initialized.current) return; initialized.current = true;
  if (!id.current) id.current = crypto.randomUUID();
  let copy: LocalCopy | null = null;
  try {
   const raw = localStorage.getItem(storageKey.current);
   if (raw) { const item = JSON.parse(raw) as LocalCopy; validateDraft(item.data); if (JSON.stringify(item.data) !== saved.current && (!stored || item.updated > Date.parse(stored.updated_at))) copy = item; }
  } catch { localAvailable.current = false; }
  queueMicrotask(() => { if (!mounted.current) return; setRecovery(copy); setReady(true); if (!post && !stored) setStatus('Новая статья'); });
 }, [post, stored]);
 const writeLocal = useCallback((data: StoryDraft) => {
  try { localStorage.setItem(storageKey.current, JSON.stringify({ id: id.current, data, revision: revision.current, updated: Date.now() })); return true; }
  catch { localAvailable.current = false; return false; }
 }, []);
 const saveNow = useCallback(async (force = false) => {
  if (saving.current || blocked.current) return false;
  const data = latest.current, snapshot = JSON.stringify(data);
  if (!force && snapshot === saved.current) return true;
  saving.current = true; setStatus('Сохраняем…'); setError(''); writeLocal(data);
  try {
   const result = await saveBlogDraft(id.current, revision.current, postRevision.current, JSON.parse(snapshot));
   if (result.error || result.revision === undefined) { blocked.current = Boolean(result.conflict); if (result.conflict) setConflictUrl(`/staff/blog/${id.current}`); setError(result.error || 'Ошибка сохранения.'); setStatus('Не сохранено на сервере'); return false; }
   revision.current = result.revision; saved.current = snapshot;
   const previousKey = storageKey.current;
   storageKey.current = `buychai:story:${userId}:${id.current}`;
   try { localStorage.removeItem(previousKey); } catch {}
   if (JSON.stringify(latest.current) !== snapshot) { writeLocal(latest.current); setDraft({ ...latest.current }); }
   else { try { localStorage.removeItem(storageKey.current); } catch {} }
   setStatus('Черновик сохранён');
   return true;
  } catch { setError('Нет связи с сервером. Попробуйте сохранить ещё раз.'); setStatus(localAvailable.current ? 'Копия сохранена в браузере' : 'Не сохранено'); return false; }
  finally { saving.current = false; }
 }, [post, stored, userId, writeLocal]);
 const persist = useCallback(async (force = false): Promise<boolean> => {
  if (pendingSave.current) {
   const succeeded = await pendingSave.current;
   if (!succeeded) return false;
  }
  const task = saveNow(force); pendingSave.current = task;
  try { return await task; } finally { if (pendingSave.current === task) pendingSave.current = null; }
 }, [saveNow]);

 useEffect(() => {
  if (!ready || recovery || working || uploads) return;
  const changed = JSON.stringify(draft) !== saved.current;
  if (!changed) return;
  const local = writeLocal(draft);
  const timer = window.setTimeout(() => { if (!local) setError('Браузер не позволяет сохранить резервную копию. Не закрывайте страницу до сохранения на сервере.'); void persist(); }, 1400);
  return () => clearTimeout(timer);
 }, [draft, ready, recovery, working, uploads, persist, writeLocal]);
 useEffect(() => {
  const warn = (event: BeforeUnloadEvent) => { if (JSON.stringify(latest.current) !== saved.current || saving.current) { event.preventDefault(); event.returnValue = ''; } };
  window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn);
 }, []);
 const busy = useCallback((delta: number) => setUploads(n => Math.max(0, n + delta)), []);
 function patch<K extends keyof StoryDraft>(key: K, value: StoryDraft[K]) { setDraft(prev => ({ ...prev, [key]: value, ...(key === 'title' && !slugEdited.current ? { slug: suggestSlug(String(value)) } : {}) })); setStatus('Есть изменения'); }
 async function publish() {
  if (working || uploads || recovery) return;
  try { validateDraft(latest.current, true); } catch (e) { setError(e instanceof Error ? e.message : 'Проверьте статью.'); setSettings(true); return; }
  setWorking(true);
  try {
   if (!await persist(true)) return;
   const result = await publishBlogDraft(id.current, revision.current);
   if (result.error) { setError(result.error); return; }
   revision.current = result.revision!; postRevision.current = result.postRevision!; setPublished(true); setPublishedSnapshot(JSON.stringify(latest.current)); setReview(false); setStatus('Все изменения сохранены');
  } catch { setError('Не удалось опубликовать. Попробуйте ещё раз.'); } finally { setWorking(false); }
 }
 async function unpublish() {
  if (!window.confirm('Снять статью с публикации? Черновик сохранится.')) return;
  setWorking(true);
  try {
   if (!await persist(true)) return;
   const result = await unpublishBlogPost(id.current, postRevision.current, revision.current);
   if (result.error) { setError(result.error); return; }
   postRevision.current = result.postRevision!; revision.current += 1; setPublished(false); setStatus('Снято с публикации');
  } catch { setError('Не удалось снять статью с публикации.'); } finally { setWorking(false); }
 }
 function setCover(cover?: Cover) {
  setDraft(prev => ({ ...prev, document: { ...prev.document, cover } }));
  setStatus('Есть изменения');
 }
 function setBackground(image: string) {
  setDraft(prev => ({ ...prev, image, alt: '' }));
  setStatus('Есть изменения');
 }
 async function upload(file?: File, card = false) {
  if (!file) return; busy(1); setError('');
  try { const data = new FormData(); data.set('photo', file); const result = await uploadBlogImage(data); if (result.url) {
    if (card) setCover({ src: result.url, alt: '' });
    else setBackground(result.url);
   } else setError(result.error || 'Ошибка загрузки.'); }
  catch { setError('Ошибка загрузки фото.'); } finally { busy(-1); }
 }
 function download() { const url = URL.createObjectURL(new Blob([JSON.stringify(latest.current, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'story-draft.json'; a.click(); URL.revokeObjectURL(url); }
 const issues = publicationIssues(draft);
 function fieldError(key: keyof StoryDraft) { return review && issues[key] ? <small id={`issue-${key}`} className={s.fieldError} role="alert">{issues[key]}</small> : null; }
 function goToField(key: string) {
  setPreview(false);
  if (['slug', 'category', 'tags', 'published_at', 'sort_order'].includes(key)) setSettings(true);
  window.setTimeout(() => {
   const field = key === 'document' && draft.document.cover && !draft.document.cover.alt.trim() ? 'cover-alt' : key === 'alt' && !draft.image ? 'image' : key;
   const el = document.getElementById(`story-${field}`);
   el?.scrollIntoView({ behavior: 'smooth', block: 'center' }); el?.focus();
  }, 50);
 }
 return <div className={s.shell}>
  <header className={s.top}><Link href="/staff/blog">← Статьи</Link><span className={s.status} role="status">{uploads ? 'Загрузка фото…' : status}</span><div className={s.actions}><button type="button" onClick={() => setPreview(!preview)}>{preview ? 'Редактор' : 'Предпросмотр'}</button><button type="button" onClick={() => setSettings(!settings)} aria-expanded={settings}>Настройки</button><button type="button" className={s.saveSecondary} disabled={!ready || working || uploads > 0 || !!recovery || status === 'Сохраняем…'} onClick={() => void persist(true)}>Сохранить сейчас</button><button className={s.primary} type="button" disabled={!ready || working || uploads > 0 || !!recovery} onClick={() => setReview(true)}>{working ? 'Публикуем…' : published ? 'Обновить публикацию ↗' : 'Опубликовать ↗'}</button></div></header>
  {error && <div className={s.error} role="alert">{error} <button type="button" onClick={download}>Скачать копию</button>{conflictUrl && <a href={conflictUrl} target="_blank" rel="noreferrer">Открыть актуальную версию ↗</a>}</div>}
  {recovery && <div className={s.recovery}><strong>В браузере есть несохранённая версия.</strong><p>Восстановите её или продолжите с серверной версией.</p><button type="button" onClick={() => { if (!post && !stored) id.current = recovery.id; setDraft(recovery.data); setEditorKey(n => n + 1); setRecovery(null); setStatus('Локальная версия восстановлена'); }}>Восстановить</button><button type="button" onClick={() => { try { localStorage.removeItem(storageKey.current); } catch {} setRecovery(null); }}>Оставить серверную</button></div>}
  {review && <section className={s.publishReview} aria-label="Проверка перед публикацией">
   <header><h2>Готово к публикации?</h2><button type="button" onClick={() => setReview(false)} aria-label="Закрыть проверку">×</button></header>
   <p>Изменения появятся на сайте после подтверждения.</p>
   <div>{Object.entries(requiredFields).map(([key, label]) => <button type="button" key={key} onClick={() => goToField(key)}>{issues[key as keyof StoryDraft] ? '○' : '✓'} {label}</button>)}</div>
   {Object.entries(issues).map(([key, message]) => <button className={s.fieldError} type="button" key={key} onClick={() => goToField(key)}>{message} →</button>)}
   <button className={s.primary} type="button" disabled={Object.keys(issues).length > 0 || working || uploads > 0 || !!recovery} onClick={() => void publish()}>{working ? 'Сохраняем и публикуем…' : published ? 'Подтвердить обновление' : 'Опубликовать статью'}</button>
  </section>}
  <div className={s.layout} data-settings={settings}>
   <main className={preview ? s.previewPaper : s.paper} inert={working || !!recovery}>
    <div className={s.eyebrow}>{published ? (JSON.stringify(draft) === publishedSnapshot ? 'ОПУБЛИКОВАНО' : 'ЕСТЬ НЕОПУБЛИКОВАННЫЕ ИЗМЕНЕНИЯ') : 'ЧЕРНОВИК'} / BUYCHAI JOURNAL</div>
    {preview ? <BlogPreview draft={draft} /> : <>
     <AutoTextarea id="story-title" aria-required="true" aria-invalid={review && !!issues.title} aria-describedby="issue-title" className={s.title} value={draft.title} aria-label="Заголовок статьи" placeholder="Новая история" maxLength={200} onChange={e => patch('title', e.target.value)} />
     {fieldError('title')}<AutoTextarea id="story-intro" aria-required="true" aria-invalid={review && !!issues.intro} aria-describedby="issue-intro" className={s.intro} value={draft.intro} aria-label="Короткий анонс" placeholder="Короткий анонс для карточек блога…" maxLength={1500} onChange={e => patch('intro', e.target.value)} />
     {fieldError('intro')}
     <input ref={backgroundInput} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { void upload(e.target.files?.[0]); e.target.value = ''; }} />
     <CardCover document={draft.document} disabled={uploads > 0} onChange={setCover} onUpload={file => void upload(file, true)} />
     <section id="story-image" tabIndex={-1} className={s.coverEditor} onDragOver={e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }} onDrop={e => { if (e.dataTransfer.files.length) { e.preventDefault(); if (!uploads) void upload(e.dataTransfer.files[0]); } }}>
      <strong>Фон в начале статьи *</strong>
      {draft.image ? <><img className={s.cover} src={draft.image} alt={draft.alt} /><div className={s.coverActions}><button type="button" disabled={uploads > 0} onClick={() => backgroundInput.current?.click()}>Заменить фон</button><button type="button" onClick={() => setBackground('')}>Удалить</button><span>Обрезку для сайта смотрите в предпросмотре</span></div></> : <button className={s.addCover} type="button" disabled={uploads > 0} onClick={() => backgroundInput.current?.click()}>＋ Добавить фон *<small>Выберите файл или перетащите сюда · JPG, PNG, WebP до 5 МБ</small></button>}
      {fieldError('image')}
      {draft.image && <label className={s.coverAlt}>Описание фона *<input id="story-alt" aria-required="true" aria-invalid={review && !!issues.alt} aria-describedby="issue-alt" value={draft.alt} maxLength={500} placeholder="Коротко опишите, что изображено" onChange={e => patch('alt', e.target.value)} />{fieldError('alt')}</label>}
     </section>
     <p className={s.requiredHint}>Заголовок, анонс и фон обязательны для публикации. Черновик сохраняется автоматически.</p>
     <div id="story-document" tabIndex={-1}>{fieldError('document')}</div>
     {ready && <DocumentEditor key={editorKey} initial={draft.document} onChange={document => {
      setDraft(prev => ({ ...prev, document: { ...document, cover: prev.document.cover } }));
      setStatus('Есть изменения');
     }} onBusy={busy} />}
    </>}
   </main>
   {settings && <aside className={s.settings}><header><h2>Настройки статьи</h2><button type="button" aria-label="Закрыть настройки" onClick={() => setSettings(false)}>×</button></header><fieldset disabled={working || !!recovery}>
    <label>Адрес /blog/… *<input id="story-slug" aria-required="true" aria-invalid={review && !!issues.slug} aria-describedby="issue-slug" value={draft.slug} placeholder="a-story-about-tea" maxLength={160} onChange={e => { slugEdited.current = true; patch('slug', e.target.value); }} />{fieldError('slug')}</label>
    <label>Категория *<input id="story-category" aria-required="true" aria-invalid={review && !!issues.category} aria-describedby="issue-category" value={draft.category} maxLength={100} onChange={e => patch('category', e.target.value)} list="story-categories" /><datalist id="story-categories">{['Матча', 'Пуэр', 'Заваривание', 'Культура чая', 'Чайный ритуал'].map(c => <option key={c}>{c}</option>)}</datalist>{fieldError('category')}</label>
    <label>Теги через запятую<input id="story-tags" aria-invalid={review && !!issues.tags} aria-describedby="issue-tags" value={draft.tags} onChange={e => patch('tags', e.target.value)} />{fieldError('tags')}</label>
    <label>Дата статьи<input type="date" id="story-published_at" aria-invalid={review && !!issues.published_at} aria-describedby="issue-published_at" value={draft.published_at} onChange={e => patch('published_at', e.target.value)} />{fieldError('published_at')}</label>
    <label>Порядок в блоге<input type="number" id="story-sort_order" aria-invalid={review && !!issues.sort_order} aria-describedby="issue-sort_order" value={draft.sort_order} onChange={e => patch('sort_order', Number(e.target.value))} />{fieldError('sort_order')}</label>
    <details><summary>Фон статьи по ссылке</summary><label>Ссылка на изображение<input value={draft.image} onChange={e => patch('image', e.target.value)} /></label></details>
    <h3>Публикация</h3><p>Изменения сохраняются в черновике. На сайте они появятся только после публикации.</p>
    {published && <><a href={`/blog/${post?.slug || draft.slug}`} target="_blank" rel="noreferrer">Открыть на сайте ↗</a><button type="button" disabled={uploads > 0} onClick={() => void unpublish()}>Снять с публикации</button></>}
   </fieldset></aside>}
  </div>
 </div>;
}
