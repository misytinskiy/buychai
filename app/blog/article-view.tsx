import Image from 'next/image';
import Link from 'next/link';
import type { ArticleBlock } from './article-content';
import TeaFooter from '../_site/tea-footer';
import StoryContent from './story-content';
import s from './article-view.module.css';

type Props = {
  title: string;
  category: string;
  date: string;
  duration: string;
  image: string;
  alt: string;
  intro: string;
  blocks: ArticleBlock[];
  locale?: string;
  translate?: (text: string) => string;
  next?: { title: string; slug: string };
};

export default function ArticleView({
  title, category, date, duration, image, alt, intro, blocks,
  locale = 'ru', translate = text => text, next,
}: Props) {
  const published = new Date(date);
  return (
    <>
      <main className={s.page} lang={locale}>
        <article>
          <header>
            {image && <div className={s.cover}>
              <Image src={image} alt={translate(alt)} unoptimized fill sizes="100vw" preload />
            </div>}
            <div className={s.meta}>
              <Link href="/blog">← {translate('Все статьи')}</Link>
              <span>{translate(category)} / {translate(duration)}</span>
              {Number.isFinite(published.getTime()) && <time dateTime={date}>
                {new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(published)}
              </time>}
            </div>
            <h1>{translate(title)}</h1>
            {intro && <p className={s.lead}>{translate(intro)}</p>}
          </header>
          <StoryContent locale={locale} blocks={blocks} translate={translate} />
        </article>
        {next && <Link className={s.next} href={`/blog/${next.slug}`}>
          <span>{translate('Следующая статья')}</span>
          <strong>{translate(next.title)} ↗</strong>
        </Link>}
      </main>
      <TeaFooter />
    </>
  );
}
