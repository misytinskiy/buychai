'use client';
import Spinner from '../../../components/spinner';
import { useLayoutEffect, useRef, useState } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { NodeViewWrapper, NodeViewContent, ReactNodeViewRenderer, type NodeViewProps } from '@tiptap/react';
import type { StoryImage } from '../../../blog/document';
import { uploadBlogImage } from '../actions';

function GalleryView({ node, updateAttributes, extension }: NodeViewProps) {
 const images = node.attrs.images as StoryImage[];
 const [busy, setBusy] = useState(false), [error, setError] = useState('');
 const draggedPhoto = useRef<number | null>(null);
 const [dropIndex, setDropIndex] = useState<number | null>(null);
 const input = useRef<HTMLInputElement>(null);
 const current = useRef(images); useLayoutEffect(() => { current.current = images; });
 async function upload(files: FileList | null, replace?: number) {
  if (!files?.length || busy) return;
  const chosen = Array.from(files);
  if (replace === undefined && images.length + chosen.length > 12) { setError('В одном блоке можно разместить до 12 фото.'); return; }
  setBusy(true); setError(''); extension.options.onBusy(1);
  try {
   for (const file of chosen) {
    const data = new FormData(); data.set('photo', file);
    const result = await uploadBlogImage(data);
    if (!result.url) throw Error(result.error || 'Не удалось загрузить фото.');
    const image = { src: result.url, alt: '', caption: '' };
    const next = replace === undefined ? [...current.current, image] : current.current.map((im, i) => i === replace ? { ...im, src: result.url! } : im);
    current.current = next; updateAttributes({ images: next });
   }
  } catch (e) { setError(e instanceof Error ? e.message : 'Ошибка загрузки.'); }
  finally { setBusy(false); extension.options.onBusy(-1); }
 }
 function edit(i: number, patch: Partial<StoryImage>) { updateAttributes({ images: images.map((im, j) => j === i ? { ...im, ...patch } : im) }); }
 function move(i: number, delta: number) { const next = [...images]; [next[i], next[i + delta]] = [next[i + delta], next[i]]; updateAttributes({ images: next }); }
 return <NodeViewWrapper className="story-gallery-editor" contentEditable={false} onDragOver={(e: React.DragEvent) => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }} onDrop={(e: React.DragEvent) => { if (e.dataTransfer.files.length) { e.preventDefault(); e.stopPropagation(); void upload(e.dataTransfer.files); } }}>
  <div className="story-gallery-toolbar"><span>Фотографии</span><div className="story-layout-options" role="group" aria-label="Фотографий в ряд">{[1, 2, 3].map(n => <button type="button" key={n} aria-label={`${n} фото в ряд`} aria-pressed={node.attrs.columns === n} onClick={() => updateAttributes({ columns: n })}><span className="story-layout-icon" aria-hidden="true">{Array.from({ length: n }, (_, k) => <i key={k} />)}</span></button>)}</div><select aria-label="Пропорции фотографий" value={node.attrs.format} onChange={e => updateAttributes({ format: e.target.value })}><option value="landscape">16:9</option><option value="square">1:1</option><option value="portrait">3:4</option><option value="original">Оригинал</option></select><button type="button" disabled={busy} onClick={() => input.current?.click()}>+ Фото</button><input ref={input} hidden type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={e => { void upload(e.target.files); e.target.value = ''; }} /></div>
  {!images.length && <button type="button" className="story-upload" disabled={busy} onClick={() => input.current?.click()}>Перетащите фотографии сюда<br /><small>или выберите файлы · JPG, PNG, WebP до 5 МБ</small></button>}
  <div className="story-gallery-grid" data-format={node.attrs.format} style={{ gridTemplateColumns: `repeat(${node.attrs.columns}, minmax(0, 1fr))` }}>{images.map((im, i) => <figure key={`${i}-${im.src}`} data-drop-target={dropIndex === i} onDragOver={e => { if (draggedPhoto.current !== null && !busy) { e.preventDefault(); e.stopPropagation(); setDropIndex(i); } }} onDrop={e => { if (draggedPhoto.current === null || busy) return; e.preventDefault(); e.stopPropagation(); const next = [...images]; const [photo] = next.splice(draggedPhoto.current, 1); next.splice(i, 0, photo); updateAttributes({ images: next }); draggedPhoto.current = null; setDropIndex(null); }}><button type="button" className="story-photo-grip" draggable={!busy} aria-label={`Перетащить фото ${i + 1}`} title="Перетащите, чтобы изменить порядок" onDragStart={e => { e.stopPropagation(); draggedPhoto.current = i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); }} onDragEnd={() => { draggedPhoto.current = null; setDropIndex(null); }}>⠿</button><img draggable={false} src={im.src} alt={im.alt} /><input aria-label={`Подпись к фото ${i + 1}`} placeholder="Добавить подпись…" value={im.caption || ''} maxLength={500} onChange={e => edit(i, { caption: e.target.value })} /><details><summary>Настройки фото</summary><label>Описание для доступности<input value={im.alt} maxLength={500} onChange={e => edit(i, { alt: e.target.value })} /></label><div className="story-photo-actions"><button type="button" disabled={!i || busy} onClick={() => move(i, -1)} aria-label="Фото раньше">←</button><button type="button" disabled={i === images.length - 1 || busy} onClick={() => move(i, 1)} aria-label="Фото позже">→</button><label>Заменить<input type="file" disabled={busy} accept="image/png,image/jpeg,image/webp" onChange={e => { void upload(e.target.files, i); e.target.value = ''; }} /></label><button type="button" disabled={busy} onClick={() => updateAttributes({ images: images.filter((_, j) => j !== i) })}>Удалить</button></div></details></figure>)}</div>
  {busy && <Spinner label="Загружаем фотографии…"/>}{error && <p role="alert">{error}</p>}
 </NodeViewWrapper>;
}
export const Gallery = Node.create({
 name: 'gallery', group: 'block', atom: true, draggable: true,
 addOptions() { return { onBusy: (_delta: number) => { void _delta; } }; },
 addAttributes() { return { images: { default: [] }, format: { default: 'landscape' }, columns: { default: 1 } }; },
 parseHTML() { return [{ tag: 'div[data-story-gallery]' }]; },
 renderHTML({ HTMLAttributes }) { return ['div', mergeAttributes(HTMLAttributes, { 'data-story-gallery': '' })]; },
 addNodeView() { return ReactNodeViewRenderer(GalleryView); },
});
function ColumnsView({ node, editor, getPos }: NodeViewProps) {
 return <NodeViewWrapper className="story-columns-editor"><div className="story-columns-toolbar" contentEditable={false}><span>{node.childCount} колонки · перетащите сюда текст или фото</span><button type="button" onClick={() => { const pos = getPos(); if (pos === undefined) return; const content = node.content.content.flatMap(col => col.content.content.map(child => child.toJSON())); editor.chain().focus().insertContentAt({ from: pos, to: pos + node.nodeSize }, content).run(); }}>Развернуть в один столбец</button></div><NodeViewContent className="story-columns-content" data-count={node.childCount} /></NodeViewWrapper>;
}
export const Columns = Node.create({ name: 'columns', group: 'block', content: 'column{2,3}', isolating: true, draggable: true, parseHTML() { return [{ tag: 'div[data-story-columns]' }]; }, renderHTML() { return ['div', { 'data-story-columns': '' }, 0]; }, addNodeView() { return ReactNodeViewRenderer(ColumnsView); } });
export const Column = Node.create({ name: 'column', content: '(paragraph|heading|blockquote|bulletList|orderedList|horizontalRule|gallery|recipe)+', isolating: true, parseHTML() { return [{ tag: 'div[data-story-column]' }]; }, renderHTML() { return ['div', { 'data-story-column': '' }, 0]; } });
