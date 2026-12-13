import type { Article } from './articles';

// Serializable blocks: a future editor can save these directly as JSON.
export type ArticleBlock =
 | { type: 'document'; version: 1; document: import('./document').StoryDocument }
 | { type: 'paragraph'; text: string }
 | { type: 'heading'; text: string; level: 2 | 3 }
 | { type: 'quote'; text: string; attribution?: string }
 | { type: 'gallery'; format?: 'landscape' | 'portrait' | 'square'; images: { src: string; alt: string; caption?: string }[] };

export function articleContent(article: Article): ArticleBlock[] {
 if (article.blocks) return article.blocks;
 const section = (index: number, level: 2 | 3 = 2): ArticleBlock[] => {
  const item = article.sections[index];
  return item ? [{ type: 'heading', text: item.heading, level }, { type: 'paragraph', text: item.text }] : [];
 };
 const quote: ArticleBlock = { type: 'quote', text: article.closing };
 const pouring = { src: '/design4/teaStoriesModule/1.jpg', alt: 'Чай наливают из стеклянного чайника в чашку', caption: 'Оставьте время для своей чашки.' };
 const measuring = { src: '/blog/howmuchtea.jpg', alt: 'Чайные листья отмеряют деревянной ложкой', caption: 'Небольшая порция — удобная отправная точка.' };
 const matcha = { src: '/design4/teaStoriesModule/2.jpg', alt: 'Бамбуковый венчик в чаше с матча', caption: 'Чаша, венчик и немного практики.' };
 const teapots = { src: '/design4/teaStoriesModule/3.jpg', alt: 'Три стеклянных чайника с разными настоями', caption: 'Разные вкусы за одним столом.' };
 const cover = { src: article.image.src, alt: article.alt };
 const gallery = (images: Extract<ArticleBlock, { type: 'gallery' }>['images'], format: 'landscape' | 'portrait' | 'square' = 'portrait'): ArticleBlock => ({ type: 'gallery', format, images });
 // Each article has its own ordered composition. The renderer only styles blocks.
 switch (article.slug) {
  case 'how-much-tea':
   return [...section(0), gallery([pouring], 'landscape'), ...section(1), quote, ...section(2, 3), gallery([measuring, teapots], 'square'), ...section(3, 3)];
  case 'puer-for-beginners':
   return [...section(0), ...section(1), gallery([cover, measuring]), ...section(2), quote, ...section(3, 3)];
  case 'first-matcha':
   return [quote, ...section(0), ...section(1), gallery([matcha], 'landscape'), ...section(2, 3)];
  case 'tea-for-company':
   return [...section(0), gallery([measuring, pouring, teapots]), ...section(1, 3), ...section(2), quote, ...section(3, 3)];
  default:
   return article.sections.flatMap((_, index) => section(index));
 }
}
export function articleTags(article: Article) { return article.tags ?? [article.category, 'Чайный ритуал', ...(article.slug === 'first-matcha' ? ['Матча'] : ['Листовой чай'])]; }

// Publication date belongs to article data, not to the page layout.
export const articlePublicationDates: Record<string, string> = {
 "the-art-of-matcha": "2026-11-29",
 "origins-japan": "2026-11-29",
 "tea-and-mindfulness": "2026-11-29",
 "cold-brew-teas": "2026-11-29",
 "how-much-tea": "2026-11-26",
 "puer-for-beginners": "2026-11-26",
 "first-matcha": "2026-11-26",
 "tea-for-company": "2026-11-26",
};
