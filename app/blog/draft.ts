import { emptyDocument, validateDocument, validImage, type StoryDocument } from './document';
import type { BlogPost } from './data';
import { toDocument } from './document';
export type StoryDraft = { title: string; slug: string; category: string; intro: string; image: string; alt: string; tags: string; published_at: string; sort_order: number; document: StoryDocument };
export type StoredDraft = { id: string; data: StoryDraft; revision: number; post_revision: number; updated_at: string };
export function initialDraft(post?: BlogPost): StoryDraft {
 return { title: post?.title ?? '', slug: post?.slug ?? '', category: post?.category ?? 'Культура чая', intro: post?.intro ?? '', image: post?.image ?? '', alt: post?.alt ?? '', tags: post?.tags.join(', ') ?? '', published_at: post?.published_at ?? new Date().toISOString().slice(0, 10), sort_order: post?.sort_order ?? 0, document: post ? toDocument(post.blocks) : emptyDocument() };
}
export function validateDraft(value: unknown, publishing = false): StoryDraft {
 if (!value || typeof value !== 'object' || JSON.stringify(value).length > 500000) throw Error('Статья слишком большая.');
 const d = value as StoryDraft;
 for (const [key, max] of Object.entries({ title: 200, slug: 160, category: 100, intro: 1500, alt: 500, tags: 1000, image: 2000, published_at: 10 })) {
  if (typeof d[key as keyof StoryDraft] !== 'string' || (d[key as keyof StoryDraft] as string).length > max) throw Error(`Проверьте поле «${key}».`);
 }
 if (d.image && !validImage(d.image)) throw Error('Проверьте ссылку на фон статьи.');
 if (d.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) throw Error('Адрес: латинские строчные буквы, цифры и дефисы.');
 if (!/^\d{4}-\d{2}-\d{2}$/.test(d.published_at) || Number.isNaN(Date.parse(d.published_at)) || new Date(d.published_at).toISOString().slice(0, 10) !== d.published_at) throw Error('Проверьте дату статьи.');
 if (!Number.isInteger(d.sort_order) || Math.abs(d.sort_order) > 1000000) throw Error('Проверьте порядок статьи.');
 const tags = d.tags.split(',').map(t => t.trim()).filter(Boolean);
 if (tags.length > 15 || tags.some(t => t.length > 60)) throw Error('До 15 тегов, каждый до 60 символов.');
 if (publishing && [d.title, d.slug, d.category, d.intro, d.image, d.alt].some(t => !t.trim())) throw Error('Для публикации нужны заголовок, адрес, категория, анонс, фон статьи и его описание.');
 return { title: d.title, slug: d.slug, category: d.category, intro: d.intro, image: d.image, alt: d.alt, tags: d.tags, published_at: d.published_at, sort_order: d.sort_order, document: validateDocument(d.document, publishing) };
}
