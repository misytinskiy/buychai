'use client';
import Spinner from '../../../components/spinner';
import { type ComponentProps, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EditorContent, useEditor, type Editor, type JSONContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import { DragHandle } from '@tiptap/extension-drag-handle-react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { photoLatte } from '../../../blog/recipe';
import { RecipeBlock } from './recipe-block';
import { Gallery, Columns, Column } from './blocks';
import type { StoryDocument } from '../../../blog/document';
import { validLink } from '../../../blog/document';
import './editor.css';

const dragPosition: ComponentProps<typeof DragHandle>['computePositionConfig'] = { placement: 'left-start' };
const dragNesting: ComponentProps<typeof DragHandle>['nested'] = {
 rules: [{ id: 'stable-blocks', evaluate: ({ node, parent }) => node.type.name === 'column' || (parent && !['doc', 'column'].includes(parent.type.name)) ? 1000 : 0 }],
 defaultRules: false,
};
type InsertType = 'paragraph' | 'heading' | 'subheading' | 'bulletList' | 'orderedList' | 'blockquote' | 'gallery' | 'recipe' | 'photoRecipe' | 'horizontalRule' | 'twoColumns' | 'threeColumns';
const choices: { type: InsertType; label: string; icon: string }[] = [
 { type: 'paragraph', label: 'Текст', icon: 'Т' }, { type: 'heading', label: 'Заголовок', icon: 'H2' }, { type: 'subheading', label: 'Подзаголовок', icon: 'H3' },
 { type: 'bulletList', label: 'Маркированный список', icon: '•' }, { type: 'orderedList', label: 'Нумерованный список', icon: '1.' },
 { type: 'blockquote', label: 'Цитата', icon: '“' }, { type: 'gallery', label: 'Фото / галерея', icon: '▧' }, { type: 'recipe', label: 'Рецепт', icon: '½' }, { type: 'photoRecipe', label: 'Рецепт с фото', icon: '◩' }, { type: 'horizontalRule', label: 'Разделитель', icon: '—' },
 { type: 'twoColumns', label: 'Две колонки', icon: 'Ⅱ' }, { type: 'threeColumns', label: 'Три колонки', icon: 'Ⅲ' },
];
function newNode(type: InsertType): JSONContent {
 if (type === 'photoRecipe') return { type: 'recipe', attrs: { recipe: photoLatte } };
 if (type === 'heading' || type === 'subheading') return { type: 'heading', attrs: { level: type === 'heading' ? 2 : 3 } };
 if (type === 'twoColumns' || type === 'threeColumns') return { type: 'columns', content: Array.from({ length: type === 'twoColumns' ? 2 : 3 }, () => ({ type: 'column', content: [{ type: 'paragraph' }] })) };
 if (type === 'bulletList' || type === 'orderedList') return { type, content: [{ type: 'listItem', content: [{ type: 'paragraph' }] }] };
 if (type === 'blockquote') return { type, content: [{ type: 'paragraph' }] };
 return { type };
}
export default function DocumentEditor({ initial, onChange, onBusy }: { initial: StoryDocument; onChange: (doc: StoryDocument) => void; onBusy: (delta: number) => void }) {
 const root = useRef<HTMLDivElement>(null);
 const popup = useRef<HTMLDivElement>(null);
 const insertion = useRef<number | null>(null);
 const [marker, setMarker] = useState<number | null>(null);
 const [moveAllowed, setMoveAllowed] = useState({ up: false, down: false });
 const actionPos = useRef<number | null>(null);
 const [menuPoint, setMenuPoint] = useState({ top: 160, left: 300 });
 const [slashMode, setSlashMode] = useState(false);
 const [menu, setMenu] = useState(false), [query, setQuery] = useState(''), [active, setActive] = useState(0);
 const slash = useRef<{ from: number; to: number } | null>(null);
 const [blockPos, setBlockPos] = useState<number | null>(null), [blockMenu, setBlockMenu] = useState(false);
 const keyHandler = useRef<(event: KeyboardEvent) => boolean>(() => false);
 const changes = useRef(onChange); useLayoutEffect(() => { changes.current = onChange; });
 function positionMenu(editor: Editor, anchor?: HTMLElement) {
  const container = root.current?.getBoundingClientRect();
  if (!container) return;
  const rect = anchor?.getBoundingClientRect() ?? editor.view.coordsAtPos(editor.state.selection.from);
  setMenuPoint({ top: rect.bottom - container.top + 8, left: Math.max(0, Math.min(rect.left - container.left, container.width - 320)) });
 }
 function closeMenus() {
  insertion.current = null; setMarker(null);
  root.current?.querySelectorAll('.story-active-block').forEach(el => el.classList.remove('story-active-block'));
  setMenu(false); setBlockMenu(false); setSlashMode(false); setQuery(''); slash.current = null;
 }
 function openInsert(editor: Editor, pos: number, anchor: HTMLElement) {
  closeMenus(); insertion.current = pos;
  const container = root.current!.getBoundingClientRect();
  const previous = editor.state.doc.resolve(pos).nodeBefore;
  const preceding = previous ? editor.view.nodeDOM(pos - previous.nodeSize) : null;
  const rect = preceding instanceof HTMLElement ? preceding.getBoundingClientRect() : anchor.getBoundingClientRect();
  setMarker(rect.bottom - container.top);
  positionMenu(editor, anchor); setMenu(true); setActive(0);
 }
 function openBlock(editor: Editor, pos: number, anchor: HTMLElement) {
  closeMenus(); actionPos.current = pos;
  const resolved = editor.state.doc.resolve(pos);
  setMoveAllowed({ up: resolved.index() > 0, down: resolved.index() < resolved.parent.childCount - 1 });
  const element = editor.view.nodeDOM(pos);
  if (element instanceof HTMLElement) element.classList.add('story-active-block');
  positionMenu(editor, anchor); setBlockMenu(true);
 }
 function sync(editor: Editor) {
  const { $from, empty } = editor.state.selection;
  const before = $from.parent.textBetween(0, $from.parentOffset, '\n');
  if (empty && $from.parent.type.name === 'paragraph' && /^\/[^\s]*$/.test(before)) {
   positionMenu(editor);
   slash.current = { from: $from.start(), to: $from.pos }; setBlockMenu(false); setSlashMode(true); setQuery(before.slice(1)); setMenu(true); setActive(0);
  } else if (slash.current) { slash.current = null; setSlashMode(false); setMenu(false); setQuery(''); }
 }
 const editor = useEditor({
  immediatelyRender: false,
  extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, codeBlock: false, link: { openOnClick: false, protocols: ['https', 'http', 'mailto', 'tel'] } }), Placeholder.configure({ placeholder: 'Начните писать или введите / для выбора блока…' }), RecipeBlock.configure({ onBusy }), Gallery.configure({ onBusy }), Columns, Column],
  content: initial,
  editorProps: { attributes: { class: 'story-editor-document', 'aria-label': 'Содержание статьи' }, handleKeyDown: (_view, event) => keyHandler.current(event) },
  onUpdate: ({ editor }) => { changes.current(JSON.parse(JSON.stringify(editor.getJSON())) as StoryDocument); sync(editor); },
  onSelectionUpdate: ({ editor }) => sync(editor),
 });
 useEffect(() => {
  if (!editor || (!menu && !blockMenu)) return;
  // Hide/reset the hover target while the menu owns the interaction.
  editor.view.dispatch(editor.state.tr.setMeta('hideDragHandle', true).setMeta('lockDragHandle', true));
  const outside = (event: PointerEvent) => {
   if (event.target instanceof Node && !popup.current?.contains(event.target)) closeMenus();
  };
  const escape = (event: KeyboardEvent) => {
   if (event.key === 'Escape') { event.preventDefault(); closeMenus(); editor.commands.focus(); }
  };
  document.addEventListener('pointerdown', outside);
  document.addEventListener('keydown', escape);
  return () => {
   document.removeEventListener('pointerdown', outside);
   document.removeEventListener('keydown', escape);
   if (!editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta('hideDragHandle', true));
  };
 }, [editor, menu, blockMenu]);
 const inColumn = editor?.isActive('column') ?? false;
 const filtered = choices.filter(item => (!inColumn || !item.type.endsWith('Columns')) && item.label.toLowerCase().includes(query.toLowerCase()));
 function insert(type: InsertType) {
  if (!editor) return;
  const range = slash.current;
  let chain = editor.chain().focus();
  if (range) chain = chain.deleteRange(range);
  if (insertion.current !== null) {
   const pos = insertion.current;
   chain = chain.insertContentAt(pos, newNode(type));
   if (!['gallery', 'recipe', 'photoRecipe', 'horizontalRule'].includes(type)) chain = chain.setTextSelection(pos + (type.endsWith('Columns') || type.endsWith('List') || type === 'blockquote' ? (type.endsWith('List') ? 3 : 2) : 1));
   chain.run();
  }
  else chain.insertContent(newNode(type)).run();
  closeMenus();
  editor.view.focus();
  slash.current = null; setSlashMode(false); setMenu(false); setQuery('');
 }
 useLayoutEffect(() => { keyHandler.current = event => {
  if (event.altKey && event.key === 'Enter' && editor) {
   const p = editor.state.selection.$from;
   const pos = p.depth ? p.before() : p.pos;
   const el = editor.view.nodeDOM(pos);
   if (el instanceof HTMLElement) { openBlock(editor, pos, el); return true; }
  }
  if (!menu) return false;
  if (event.key === 'Escape') { closeMenus(); return true; }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { setActive(n => (n + (event.key === 'ArrowDown' ? 1 : -1) + Math.max(1, filtered.length)) % Math.max(1, filtered.length)); return true; }
  if (event.key === 'Enter' && filtered[active]) { insert(filtered[active].type); return true; }
  return false;
 }; });
 if (!editor) return <Spinner label="Загружаем редактор…"/>;
 function changeBlock(action: 'up' | 'down' | 'duplicate' | 'delete') {
  const blockPos = actionPos.current;
  closeMenus();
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
 return <div ref={root} className="story-editor" data-menu-open={menu || blockMenu}>
  <div className="story-editor-toolbar"><span>Пишите текст · / — добавить блок · Alt + Enter — действия с блоком</span><div><button type="button" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()} aria-label="Отменить действие">↶</button><button type="button" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()} aria-label="Повторить действие">↷</button></div></div>
  {marker !== null && menu && <div className="story-insertion-line" style={{ top: marker }} />}

  {menu && <div ref={popup} className="story-insert-menu" style={menuPoint} role="dialog" aria-label="Добавить блок">{!slashMode && <input autoFocus value={query} placeholder="Найти блок…" onChange={e => { setQuery(e.target.value); setActive(0); }} onKeyDown={e => { if (keyHandler.current(e.nativeEvent)) e.preventDefault(); }} />}{filtered.map((item, i) => <button type="button" key={item.type} data-active={i === active} onMouseDown={e => e.preventDefault()} onClick={() => insert(item.type)}><span>{item.type.endsWith('Columns') ? <span className="story-layout-icon" aria-hidden="true">{Array.from({ length: item.type === 'twoColumns' ? 2 : 3 }, (_, n) => <i key={n} />)}</span> : item.icon}</span>{item.label}</button>)}{!filtered.length && <p>Блоки не найдены</p>}<button type="button" onClick={closeMenus}>Закрыть · Esc</button></div>}
  <BubbleMenu editor={editor}><div className="story-bubble">{(['bold', 'italic', 'underline', 'strike'] as const).map((mark, i) => <button type="button" key={mark} aria-label={['Жирный', 'Курсив', 'Подчёркнутый', 'Зачёркнутый'][i]} aria-pressed={editor.isActive(mark)} onClick={() => editor.chain().focus().toggleMark(mark).run()}>{['B', 'I', 'U', 'S'][i]}</button>)}<button type="button" onClick={() => { const url = window.prompt('Адрес ссылки (https://…)', editor.getAttributes('link').href || 'https://'); if (url === null) return; if (!url) { editor.chain().focus().unsetLink().run(); return; } if (validLink(url)) editor.chain().focus().setLink({ href: url }).run(); else window.alert('Введите корректную ссылку.'); }}>Ссылка</button></div></BubbleMenu>
  <DragHandle editor={editor} nested={dragNesting} computePositionConfig={dragPosition} onNodeChange={({ pos }) => { if (!blockMenu && !menu) setBlockPos(pos >= 0 ? pos : null); }}><div className="story-handle"><button type="button" aria-label="Добавить блок после этого" onClick={e => { if (blockPos === null) return; const node = editor.state.doc.nodeAt(blockPos); if (node) openInsert(editor, blockPos + node.nodeSize, e.currentTarget); }}>+</button><button type="button" className="story-drag" aria-label="Перетащить блок или открыть меню" onClick={e => { if (blockPos !== null) openBlock(editor, blockPos, e.currentTarget); }}>⠿</button></div></DragHandle>
  {blockMenu && <div ref={popup} role="dialog" aria-label="Действия с блоком" className="story-block-menu" style={menuPoint}><button type="button" disabled={!moveAllowed.up} onClick={() => changeBlock('up')}>↑ Выше</button><button type="button" disabled={!moveAllowed.down} onClick={() => changeBlock('down')}>↓ Ниже</button><button type="button" onClick={() => changeBlock('duplicate')}>Дублировать</button><button type="button" onClick={() => changeBlock('delete')}>Удалить</button><button type="button" onClick={closeMenus}>Закрыть</button></div>}
  <EditorContent editor={editor} />
  <button className="story-add-end" type="button" onClick={e => openInsert(editor, editor.state.doc.content.size, e.currentTarget)}>＋ Добавить блок в конце</button>
 </div>;
}
