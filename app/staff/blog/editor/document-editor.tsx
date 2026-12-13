'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { EditorContent, useEditor, type Editor, type JSONContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import { DragHandle } from '@tiptap/extension-drag-handle-react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Gallery, Columns, Column } from './blocks';
import type { StoryDocument } from '../../../blog/document';
import { validLink } from '../../../blog/document';
import './editor.css';

type InsertType = 'paragraph' | 'heading' | 'subheading' | 'bulletList' | 'orderedList' | 'blockquote' | 'gallery' | 'horizontalRule' | 'twoColumns' | 'threeColumns';
const choices: { type: InsertType; label: string; icon: string }[] = [
 { type: 'paragraph', label: 'Текст', icon: 'Т' }, { type: 'heading', label: 'Заголовок', icon: 'H2' }, { type: 'subheading', label: 'Подзаголовок', icon: 'H3' },
 { type: 'bulletList', label: 'Маркированный список', icon: '•' }, { type: 'orderedList', label: 'Нумерованный список', icon: '1.' },
 { type: 'blockquote', label: 'Цитата', icon: '“' }, { type: 'gallery', label: 'Фото / галерея', icon: '▧' }, { type: 'horizontalRule', label: 'Разделитель', icon: '—' },
 { type: 'twoColumns', label: 'Две колонки', icon: 'Ⅱ' }, { type: 'threeColumns', label: 'Три колонки', icon: 'Ⅲ' },
];
function newNode(type: InsertType): JSONContent {
 if (type === 'heading' || type === 'subheading') return { type: 'heading', attrs: { level: type === 'heading' ? 2 : 3 } };
 if (type === 'twoColumns' || type === 'threeColumns') return { type: 'columns', content: Array.from({ length: type === 'twoColumns' ? 2 : 3 }, () => ({ type: 'column', content: [{ type: 'paragraph' }] })) };
 if (type === 'bulletList' || type === 'orderedList') return { type, content: [{ type: 'listItem', content: [{ type: 'paragraph' }] }] };
 if (type === 'blockquote') return { type, content: [{ type: 'paragraph' }] };
 return { type };
}
export default function DocumentEditor({ initial, onChange, onBusy }: { initial: StoryDocument; onChange: (doc: StoryDocument) => void; onBusy: (delta: number) => void }) {
 const [menuPoint, setMenuPoint] = useState({ top: 160, left: 300 });
 const [slashMode, setSlashMode] = useState(false);
 const [menu, setMenu] = useState(false), [query, setQuery] = useState(''), [active, setActive] = useState(0);
 const slash = useRef<{ from: number; to: number } | null>(null);
 const [blockPos, setBlockPos] = useState<number | null>(null), [blockMenu, setBlockMenu] = useState(false);
 const keyHandler = useRef<(event: KeyboardEvent) => boolean>(() => false);
 const changes = useRef(onChange); useLayoutEffect(() => { changes.current = onChange; });
 function positionMenu(editor: Editor) {
  const rect = editor.view.coordsAtPos(editor.state.selection.from);
  setMenuPoint({ top: Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - 420)), left: Math.max(12, Math.min(rect.left, window.innerWidth - 340)) });
 }
 function sync(editor: Editor) {
  const { $from, empty } = editor.state.selection;
  const before = $from.parent.textBetween(0, $from.parentOffset, '\n');
  if (empty && $from.parent.type.name === 'paragraph' && /^\/[^\s]*$/.test(before)) {
   positionMenu(editor);
   slash.current = { from: $from.start(), to: $from.pos }; setSlashMode(true); setQuery(before.slice(1)); setMenu(true); setActive(0);
  } else if (slash.current) { slash.current = null; setSlashMode(false); setMenu(false); setQuery(''); }
 }
 const editor = useEditor({
  immediatelyRender: false,
  extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, codeBlock: false, link: { openOnClick: false, protocols: ['https', 'http', 'mailto', 'tel'] } }), Placeholder.configure({ placeholder: 'Начните писать или введите / для выбора блока…' }), Gallery.configure({ onBusy }), Columns, Column],
  content: initial,
  editorProps: { attributes: { class: 'story-editor-document', 'aria-label': 'Содержание статьи' }, handleKeyDown: (_view, event) => keyHandler.current(event) },
  onUpdate: ({ editor }) => { changes.current(editor.getJSON() as StoryDocument); sync(editor); },
  onSelectionUpdate: ({ editor }) => sync(editor),
 });
 const inColumn = editor?.isActive('column') ?? false;
 const filtered = choices.filter(item => (!inColumn || !item.type.endsWith('Columns')) && item.label.toLowerCase().includes(query.toLowerCase()));
 function insert(type: InsertType) {
  if (!editor) return;
  const range = slash.current;
  let chain = editor.chain().focus();
  if (range) chain = chain.deleteRange(range);
  chain.insertContent(newNode(type)).run();
  slash.current = null; setSlashMode(false); setMenu(false); setQuery('');
 }
 useLayoutEffect(() => { keyHandler.current = event => {
  if (!menu) return false;
  if (event.key === 'Escape') { setMenu(false); slash.current = null; return true; }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { setActive(n => (n + (event.key === 'ArrowDown' ? 1 : -1) + Math.max(1, filtered.length)) % Math.max(1, filtered.length)); return true; }
  if (event.key === 'Enter' && filtered[active]) { insert(filtered[active].type); return true; }
  return false;
 }; });
 if (!editor) return <p className="story-editor-loading">Загружаем редактор…</p>;
 function changeBlock(action: 'up' | 'down' | 'duplicate' | 'delete') {
  if (blockPos === null || !editor) return;
  const node = editor.state.doc.nodeAt(blockPos); if (!node) return;
  if (action === 'delete') editor.chain().focus().deleteRange({ from: blockPos, to: blockPos + node.nodeSize }).run();
  if (action === 'duplicate') editor.chain().focus().insertContentAt(blockPos + node.nodeSize, node.toJSON()).run();
  if (action === 'up' || action === 'down') {
   const $pos = editor.state.doc.resolve(blockPos), index = $pos.index();
   const neighbor = action === 'up' ? $pos.parent.maybeChild(index - 1) : $pos.parent.maybeChild(index + 1);
   if (!neighbor) return;
   const from = action === 'up' ? blockPos - neighbor.nodeSize : blockPos;
   editor.chain().focus().insertContentAt({ from, to: from + neighbor.nodeSize + node.nodeSize }, action === 'up' ? [node.toJSON(), neighbor.toJSON()] : [neighbor.toJSON(), node.toJSON()]).run();
  }
  setBlockMenu(false);
 }
 return <div className="story-editor">
  <div className="story-editor-toolbar"><button type="button" onClick={() => { slash.current = null; setSlashMode(false); setQuery(''); positionMenu(editor); setMenu(!menu); setActive(0); }}>＋ Добавить блок</button><div><button type="button" onClick={() => { const p = editor.state.selection.$from; setBlockPos(p.depth ? p.before() : p.pos); positionMenu(editor); setBlockMenu(!blockMenu); }}>Блок ⋯</button><button type="button" onClick={() => editor.chain().focus().undo().run()} aria-label="Отменить действие">↶</button><button type="button" onClick={() => editor.chain().focus().redo().run()} aria-label="Повторить действие">↷</button><span>Выделите текст для форматирования</span></div></div>
  {menu && <div className="story-insert-menu" style={menuPoint} role="dialog" aria-label="Добавить блок">{!slashMode && <input autoFocus value={query} placeholder="Найти блок…" onChange={e => { setQuery(e.target.value); setActive(0); }} onKeyDown={e => { if (keyHandler.current(e.nativeEvent)) e.preventDefault(); }} />}{filtered.map((item, i) => <button type="button" key={item.type} data-active={i === active} onMouseDown={e => e.preventDefault()} onClick={() => insert(item.type)}><span>{item.icon}</span>{item.label}</button>)}{!filtered.length && <p>Блоки не найдены</p>}<button type="button" onClick={() => { setMenu(false); slash.current = null; }}>Закрыть · Esc</button></div>}
  <BubbleMenu editor={editor}><div className="story-bubble">{(['bold', 'italic', 'underline', 'strike'] as const).map((mark, i) => <button type="button" key={mark} aria-label={['Жирный', 'Курсив', 'Подчёркнутый', 'Зачёркнутый'][i]} aria-pressed={editor.isActive(mark)} onClick={() => editor.chain().focus().toggleMark(mark).run()}>{['B', 'I', 'U', 'S'][i]}</button>)}<button type="button" onClick={() => { const url = window.prompt('Адрес ссылки (https://…)', editor.getAttributes('link').href || 'https://'); if (url === null) return; if (!url) { editor.chain().focus().unsetLink().run(); return; } if (validLink(url)) editor.chain().focus().setLink({ href: url }).run(); else window.alert('Введите корректную ссылку.'); }}>Ссылка</button></div></BubbleMenu>
  <DragHandle editor={editor} nested onNodeChange={({ pos }) => { if (!blockMenu) setBlockPos(pos); }}><div className="story-handle"><button type="button" aria-label="Добавить блок после этого" onClick={() => { if (blockPos === null) return; const node = editor.state.doc.nodeAt(blockPos); if (!node) return; const pos = blockPos + node.nodeSize; editor.chain().focus().insertContentAt(pos, { type: 'paragraph' }).setTextSelection(pos + 1).run(); positionMenu(editor); slash.current = null; setSlashMode(false); setQuery(''); setMenu(true); }}>+</button><button type="button" className="story-drag" aria-label="Перетащить блок или открыть меню" onClick={e => { const rect = e.currentTarget.getBoundingClientRect(); setMenuPoint({ top: Math.min(rect.bottom + 6, window.innerHeight - 180), left: Math.max(10, rect.left) }); setBlockMenu(!blockMenu); }}>⠿</button></div></DragHandle>
  {blockMenu && <div className="story-block-menu" style={menuPoint}><button type="button" onClick={() => changeBlock('up')}>↑ Выше</button><button type="button" onClick={() => changeBlock('down')}>↓ Ниже</button><button type="button" onClick={() => changeBlock('duplicate')}>Дублировать</button><button type="button" onClick={() => changeBlock('delete')}>Удалить</button><button type="button" onClick={() => setBlockMenu(false)}>Закрыть</button></div>}
  <EditorContent editor={editor} />
  <button className="story-add-end" type="button" onClick={() => { editor.chain().focus('end').insertContent({ type: 'paragraph' }).run(); slash.current = null; setSlashMode(false); setQuery(''); positionMenu(editor); setMenu(true); }}>＋ Добавить блок в конце</button>
 </div>;
}
