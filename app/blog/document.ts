import { validImage } from './image-source';
import { validateRecipe, type Recipe } from './recipe';
import type { ArticleBlock } from './article-content';

export type RichMark = { type: 'bold' | 'italic' | 'strike' | 'underline' | 'code' | 'link'; attrs?: { href: string } };
export type StoryImage = { src: string; alt: string; caption?: string };
export type StoryNode = { type: string; text?: string; attrs?: Record<string, unknown>; marks?: RichMark[]; content?: StoryNode[] };
// The publishing RPC copies the whole document. Keep cover metadata outside editable blocks.
export type StoryDocument = { type: 'doc'; content: StoryNode[]; cover?: import('./cover').Cover };
export const emptyDocument = (): StoryDocument => ({ type: 'doc', content: [{ type: 'paragraph' }] });
export { validImage };
export const validLink = (s: unknown): s is string => typeof s === 'string' && s.length <= 2000 && /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(s) && !/[\s\\]/.test(s);
const inline = (text: string): StoryNode[] => text.split('\n').flatMap((line, i) => [...(i ? [{ type: 'hardBreak' }] : []), ...(line ? [{ type: 'text', text: line }] : [])]);
export function toDocument(blocks: ArticleBlock[]): StoryDocument {
 const existing = blocks.find(b => b.type === 'document');
 if (existing?.type === 'document') return existing.document;
 return { type: 'doc', content: blocks.flatMap((b): StoryNode[] => {
  if (b.type === 'paragraph') return [{ type: 'paragraph', content: inline(b.text) }];
  if (b.type === 'heading') return [{ type: 'heading', attrs: { level: b.level }, content: inline(b.text) }];
  if (b.type === 'quote') return [{ type: 'blockquote', content: [{ type: 'paragraph', content: inline(b.text) }, ...(b.attribution ? [{ type: 'paragraph', content: inline(b.attribution) }] : [])] }];
  if (b.type === 'gallery') return [{ type: 'gallery', attrs: { images: b.images, format: b.format || 'portrait', columns: Math.min(3, b.images.length) } }];
  return [];
 }).concat([{ type: 'paragraph' }]) };
}
export function documentText(node: StoryNode): string {
 if (node.type === 'recipe') {
  const recipe = node.attrs?.recipe as Recipe;
  return [recipe.title, ...recipe.metrics.map(m => m.label), recipe.instruction].join(' ');
 }
 return node.text ?? (node.content ?? []).map(documentText).join(node.type === 'paragraph' || node.type === 'heading' ? '' : ' ');
}

// Whitelist the document tree instead of accepting HTML or arbitrary node attributes.
export function validateDocument(input: unknown, publishing = false): StoryDocument {
 let count = 0;
 const walk = (value: unknown, depth: number, parent: string): StoryNode => {
  if (++count > 6000 || depth > 12 || !value || typeof value !== 'object') throw Error('Слишком сложная структура статьи.');
  const n = value as StoryNode;
  const blocks = ['paragraph', 'heading', 'blockquote', 'bulletList', 'orderedList', 'horizontalRule', 'gallery', 'recipe', 'columns'];
  const allowed = parent === '' ? ['doc'] : parent === 'paragraph' || parent === 'heading' ? ['text', 'hardBreak'] : parent === 'columns' ? ['column'] : parent === 'bulletList' || parent === 'orderedList' ? ['listItem'] : parent === 'listItem' ? ['paragraph', 'bulletList', 'orderedList'] : parent === 'blockquote' ? ['paragraph', 'heading', 'bulletList', 'orderedList'] : parent === 'column' ? blocks.filter(t => t !== 'columns') : blocks;
  if (!allowed.includes(n.type)) throw Error('Недопустимый блок статьи.');
  if (n.type === 'text') {
   if (typeof n.text !== 'string' || !n.text.length || n.text.length > 40000) throw Error('Некорректный текст.');
   const marks = (n.marks ?? []).map(m => {
    if (!['bold', 'italic', 'strike', 'underline', 'code', 'link'].includes(m.type)) throw Error('Недопустимое форматирование.');
    if (m.type === 'link') { if (!validLink(m.attrs?.href)) throw Error('Проверьте адрес ссылки.'); return { type: m.type, attrs: { href: m.attrs!.href } }; }
    return { type: m.type };
   });
   return { type: 'text', text: n.text, ...(marks.length ? { marks } : {}) };
  }
  if (n.type === 'recipe') return { type: 'recipe', attrs: { recipe: validateRecipe(n.attrs?.recipe, publishing) } };
  if (n.type === 'gallery') {
   const images = n.attrs?.images;
   if (!Array.isArray(images) || images.length > 12 || (publishing && !images.length)) throw Error('Добавьте фотографии в галерею (до 12).');
   const format = n.attrs?.format ?? 'landscape', columns = Number(n.attrs?.columns ?? 1);
   if (!['landscape', 'portrait', 'square', 'original'].includes(String(format)) || ![1, 2, 3].includes(columns)) throw Error('Проверьте формат галереи.');
   return { type: n.type, attrs: { format, columns, images: images.map((im: StoryImage) => {
    if (!im || !validImage(im.src) || typeof im.alt !== 'string' || im.alt.length > 500 || (im.caption !== undefined && (typeof im.caption !== 'string' || im.caption.length > 500))) throw Error('Проверьте фотографии и подписи.');
    if (publishing && !im.alt.trim()) throw Error('Добавьте описание каждой фотографии для доступности.');
    return { src: im.src, alt: im.alt, caption: im.caption || '' };
   }) } };
  }
  if (n.type === 'hardBreak' || n.type === 'horizontalRule') return { type: n.type };
  if (n.content !== undefined && !Array.isArray(n.content)) throw Error('Некорректное содержимое.');
  const content = (n.content ?? []).map(c => walk(c, depth + 1, n.type));
  if (['doc', 'column', 'listItem', 'blockquote', 'bulletList', 'orderedList'].includes(n.type) && !content.length) throw Error('Пустая структура блока.');
  if (n.type === 'columns' && (content.length < 2 || content.length > 3)) throw Error('В ряду должно быть две или три колонки.');
  if (n.type === 'listItem' && content[0]?.type !== 'paragraph') throw Error('Пункт списка должен начинаться текстом.');
  const attrs: Record<string, unknown> = {};
  if (n.type === 'heading') { if (![2, 3].includes(Number(n.attrs?.level))) throw Error('Неверный уровень заголовка.'); attrs.level = Number(n.attrs?.level); }
  if (n.type === 'orderedList') { const start = Number(n.attrs?.start ?? 1); if (!Number.isInteger(start) || start < 1 || start > 10000) throw Error('Неверная нумерация.'); attrs.start = start; }
  return { type: n.type, ...(Object.keys(attrs).length ? { attrs } : {}), ...(content.length ? { content } : {}) };
 };
 const document = walk(input, 0, '') as StoryDocument;
 if (publishing && !documentText(document).trim()) throw Error('Добавьте текст статьи.');
 const cover = (input as StoryDocument).cover;
 if (cover !== undefined) {
  if (!cover || !validImage(cover.src) || typeof cover.alt !== 'string' || cover.alt.length > 500) throw Error('Проверьте обложку карточки.');
  if (publishing && !cover.alt.trim()) throw Error('Добавьте описание обложки карточки.');
  document.cover = { src: cover.src, alt: cover.alt };
 }
 return document;
}
