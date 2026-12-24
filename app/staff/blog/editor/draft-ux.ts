import { validateDraft, type StoryDraft } from '../../../blog/draft';

const transliteration: Record<string, string> = Object.fromEntries(
 'а:a б:b в:v г:g д:d е:e ё:yo ж:zh з:z и:i й:y к:k л:l м:m н:n о:o п:p р:r с:s т:t у:u ф:f х:kh ц:ts ч:ch ш:sh щ:shch ъ: ы:y ь: э:e ю:yu я:ya ә:a ғ:gh қ:q ң:ng ө:o ұ:u ү:u һ:h і:i'.split(' ').map(pair => pair.split(':'))
);
export function suggestSlug(title: string) {
 return [...title.toLowerCase()].map(c => transliteration[c] ?? c).join('').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 160).replace(/-$/g, '');
}
export const requiredFields = {
 title: 'Заголовок', intro: 'Анонс', image: 'Фон статьи', alt: 'Описание фона', category: 'Категория', slug: 'Адрес статьи',
} as const;
export function publicationIssues(draft: StoryDraft) {
 const issues: Partial<Record<keyof StoryDraft, string>> = {};
 for (const [key, label] of Object.entries(requiredFields)) {
  if (!(draft[key as keyof typeof requiredFields]).trim()) issues[key as keyof StoryDraft] = `Добавьте: ${label.toLowerCase()}`;
 }
 if (draft.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(draft.slug)) issues.slug = 'Используйте латинские буквы, цифры и дефисы';
 for (const key of ['title', 'intro', 'image', 'alt', 'category', 'slug', 'tags', 'published_at', 'sort_order', 'document'] as const) {
  if (issues[key]) continue;
  const probe = { ...draft };
  // Validate each field independently so errors can point to the right input.
  const valid: StoryDraft = { title: 'Статья', intro: 'Анонс', image: '/blog/matcha.jpg', alt: 'Обложка', category: 'Чай', slug: 'story', tags: '', published_at: '2026-01-01', sort_order: 0, document: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Текст' }] }] } };
  try { validateDraft({ ...valid, [key]: probe[key] }, true); }
  catch (e) { issues[key] = e instanceof Error ? e.message : 'Проверьте поле'; }
 }
 return issues;
}
