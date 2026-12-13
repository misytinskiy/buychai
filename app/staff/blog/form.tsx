'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { BlogPost } from '../../blog/data';
import { initialDraft, validateDraft, type StoryDraft, type StoredDraft } from '../../blog/draft';
import { saveBlogDraft, publishBlogDraft, unpublishBlogPost, uploadBlogImage } from './actions';
import DocumentEditor from './editor/document-editor';
import StoryContent from '../../blog/story-content';
import s from './editor/form.module.css';

type LocalCopy = { id: string; data: StoryDraft; revision: number; updated: number };
export default function BlogForm({ post, stored, userId }: { post?: BlogPost; stored?: StoredDraft; userId: string }) {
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
 const persist = useCallback(async (force = false) => {
  if (saving.current || blocked.current) return false;
  const data = latest.current, snapshot = JSON.stringify(data);
  if (!force && snapshot === saved.current) return true;
  saving.current = true; setStatus('Сохраняем…'); setError(''); writeLocal(data);
  try {
   const result = await saveBlogDraft(id.current, revision.current, postRevision.current, data);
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
 function patch<K extends keyof StoryDraft>(key: K, value: StoryDraft[K]) { setDraft(prev => ({ ...prev, [key]: value })); setStatus('Есть изменения'); }
 async function publish() {
  if (working || uploads || saving.current || recovery) return;
  try { validateDraft(latest.current, true); } catch (e) { setError(e instanceof Error ? e.message : 'Проверьте статью.'); setSettings(true); return; }
  setWorking(true);
  try {
   if (!await persist(true)) return;
   const result = await publishBlogDraft(id.current, revision.current);
   if (result.error) { setError(result.error); return; }
   revision.current = result.revision!; postRevision.current = result.postRevision!; setPublished(true); setStatus('Опубликовано');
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
 async function cover(file?: File) {
  if (!file) return; busy(1); setError('');
  try { const data = new FormData(); data.set('photo', file); const result = await uploadBlogImage(data); if (result.url) patch('image', result.url); else setError(result.error || 'Ошибка загрузки.'); }
  catch { setError('Ошибка загрузки обложки.'); } finally { busy(-1); }
 }
 function download() { const url = URL.createObjectURL(new Blob([JSON.stringify(latest.current, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'story-draft.json'; a.click(); URL.revokeObjectURL(url); }
 return <div className={s.shell}>
  <header className={s.top}><Link href="/staff/blog">← Статьи</Link><span className={s.status} role="status">{uploads ? 'Загрузка фото…' : status}</span><div className={s.actions}><button type="button" onClick={() => setPreview(!preview)}>{preview ? 'Редактор' : 'Предпросмотр'}</button><button type="button" onClick={() => setSettings(!settings)} aria-expanded={settings}>Настройки</button><button type="button" disabled={!ready || working || uploads > 0 || !!recovery} onClick={() => void persist(true)}>Сохранить</button><button className={s.primary} type="button" disabled={!ready || working || uploads > 0 || !!recovery} onClick={() => void publish()}>{working ? 'Подождите…' : published ? 'Обновить публикацию ↗' : 'Опубликовать ↗'}</button></div></header>
  {error && <div className={s.error} role="alert">{error} <button type="button" onClick={download}>Скачать копию</button>{conflictUrl && <a href={conflictUrl} target="_blank" rel="noreferrer">Открыть актуальную версию ↗</a>}</div>}
  {recovery && <div className={s.recovery}><strong>В браузере есть несохранённая версия.</strong><p>Восстановите её или продолжите с серверной версией.</p><button type="button" onClick={() => { if (!post && !stored) id.current = recovery.id; setDraft(recovery.data); setEditorKey(n => n + 1); setRecovery(null); setStatus('Локальная версия восстановлена'); }}>Восстановить</button><button type="button" onClick={() => { try { localStorage.removeItem(storageKey.current); } catch {} setRecovery(null); }}>Оставить серверную</button></div>}
  <div className={s.layout} data-settings={settings}>
   <main className={s.paper} inert={working || !!recovery}>
    <div className={s.eyebrow}>{published ? 'ОПУБЛИКОВАНО · ИЗМЕНЕНИЯ В ЧЕРНОВИКЕ' : 'ЧЕРНОВИК'} / BUYCHAI JOURNAL</div>
    {preview ? <><h1 className={s.previewTitle}>{draft.title || 'Без названия'}</h1>{draft.image && <img className={s.cover} src={draft.image} alt={draft.alt} />}<p className={s.previewIntro}>{draft.intro}</p><StoryContent blocks={[{ type: 'document', version: 1, document: draft.document }]} /></> : <>
     <textarea className={s.title} rows={2} value={draft.title} aria-label="Заголовок статьи" placeholder="Новая история" maxLength={200} onChange={e => patch('title', e.target.value)} />
     <textarea className={s.intro} rows={2} value={draft.intro} aria-label="Короткий анонс" placeholder="Короткий анонс для карточек блога…" maxLength={1500} onChange={e => patch('intro', e.target.value)} />
     {draft.image ? <div className={s.coverWrap}><img className={s.cover} src={draft.image} alt={draft.alt} /><button type="button" onClick={() => setSettings(true)}>Изменить обложку</button></div> : <button className={s.addCover} type="button" onClick={() => setSettings(true)}>＋ Добавить обложку</button>}
     {ready && <DocumentEditor key={editorKey} initial={draft.document} onChange={document => patch('document', document)} onBusy={busy} />}
    </>}
   </main>
   {settings && <aside className={s.settings}><header><h2>Настройки статьи</h2><button type="button" aria-label="Закрыть настройки" onClick={() => setSettings(false)}>×</button></header><fieldset disabled={working || !!recovery}>
    <label>Адрес /blog/…<input value={draft.slug} placeholder="a-story-about-tea" maxLength={160} onChange={e => patch('slug', e.target.value)} /></label>
    <label>Категория<input value={draft.category} maxLength={100} onChange={e => patch('category', e.target.value)} list="story-categories" /><datalist id="story-categories">{['Матча', 'Пуэр', 'Заваривание', 'Культура чая', 'Чайный ритуал'].map(c => <option key={c}>{c}</option>)}</datalist></label>
    <label>Теги через запятую<input value={draft.tags} onChange={e => patch('tags', e.target.value)} /></label>
    <label>Дата статьи<input type="date" value={draft.published_at} onChange={e => patch('published_at', e.target.value)} /></label>
    <label>Порядок в блоге<input type="number" value={draft.sort_order} onChange={e => patch('sort_order', Number(e.target.value))} /></label>
    <h3>Обложка</h3><p>Одна обложка для статьи, главной и списка публикаций.</p>
    <label>Загрузить фото<input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploads > 0} onChange={e => { void cover(e.target.files?.[0]); e.target.value = ''; }} /></label>
    <label>Или ссылка на изображение<input value={draft.image} onChange={e => patch('image', e.target.value)} /></label>
    <label>Описание обложки<input value={draft.alt} maxLength={500} onChange={e => patch('alt', e.target.value)} /></label>
    {draft.image && <button type="button" onClick={() => patch('image', '')}>Убрать обложку</button>}
    <h3>Публикация</h3><p>Изменения сохраняются в черновике. На сайте они появятся только после публикации.</p>
    {published && <><a href={`/blog/${post?.slug || draft.slug}`} target="_blank" rel="noreferrer">Открыть на сайте ↗</a><button type="button" disabled={uploads > 0} onClick={() => void unpublish()}>Снять с публикации</button></>}
   </fieldset></aside>}
  </div>
 </div>;
}
