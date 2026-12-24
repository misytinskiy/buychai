import { notFound } from 'next/navigation';
import InnerHeader from '../../../components/inner-header';
import ArticleView from '../../article-view';
import { readingTime } from '../../articles';
import { validateDraft } from '../../draft';
import { mangoMatchaDraft } from '../../drafts/mango-matcha';

export const metadata = { title: 'Манго-матча на кокосовой воде — Предпросмотр', robots: { index: false } };

export default function MangoMatchaPreview() {
  if (process.env.NODE_ENV !== 'development') notFound();
  const draft = validateDraft(mangoMatchaDraft, true);
  const blocks = [{ type: 'document' as const, version: 1 as const, document: draft.document }];
  return <div id="design-two-top">
    <InnerHeader current="blog" />
    <ArticleView title={draft.title} category={draft.category} date={draft.published_at}
      duration={readingTime({ intro: draft.intro, blocks, sections: [], closing: '' })}
      image={draft.image} alt={draft.alt} intro={draft.intro} blocks={blocks} />
  </div>;
}
