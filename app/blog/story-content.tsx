import RecipeView from './recipe-view';
import type { Recipe } from './recipe';
import type { ReactNode } from 'react';
import type { ArticleBlock } from './article-content';
import { toDocument, validImage, validLink, type StoryNode, type StoryImage } from './document';
import s from './story-content.module.css';

export default function StoryContent({ blocks, locale = 'ru', translate = text => text }: { blocks: ArticleBlock[]; locale?: string; translate?: (text: string) => string }) {
 let recipeIndex = 0;
 function render(n: StoryNode, key: number): ReactNode {
  if (n.type === 'text') {
   let text: ReactNode = translate(n.text || '');
   for (const mark of n.marks ?? []) {
    if (mark.type === 'bold') text = <strong>{text}</strong>;
    if (mark.type === 'italic') text = <em>{text}</em>;
    if (mark.type === 'underline') text = <u>{text}</u>;
    if (mark.type === 'strike') text = <s>{text}</s>;
    if (mark.type === 'code') text = <code>{text}</code>;
    if (mark.type === 'link' && validLink(mark.attrs?.href)) text = <a href={mark.attrs!.href} rel="noopener noreferrer">{text}</a>;
   }
   return <span key={key}>{text}</span>;
  }
  const children = n.content?.map(render);
  switch (n.type) {
   case 'paragraph': return <p key={key}>{children?.length ? children : <br />}</p>;
   case 'heading': return n.attrs?.level === 3 ? <h3 key={key}>{children}</h3> : <h2 key={key}>{children}</h2>;
   case 'blockquote': return <blockquote key={key}>{children}</blockquote>;
   case 'bulletList': return <ul key={key}>{children}</ul>;
   case 'orderedList': return <ol key={key} start={Number(n.attrs?.start) || 1}>{children}</ol>;
   case 'listItem': return <li key={key}>{children}</li>;
   case 'hardBreak': return <br key={key} />;
   case 'horizontalRule': return <hr key={key} />;
   case 'columns': return <div className={s.columns} data-count={n.content?.length} key={key}>{children}</div>;
   case 'column': return <div className={s.column} key={key}>{children}</div>;
   case 'recipe': {
    const recipe = n.attrs?.recipe as Recipe;
    const localized = {
     ...recipe, title: translate(recipe.title), instruction: recipe.photo ? recipe.instruction.split('\n').map(line => translate(line)).join('\n') : translate(recipe.instruction),
     photo: recipe.photo && { ...recipe.photo, alt: translate(recipe.photo.alt) },
     metrics: recipe.metrics.map(m => ({ ...m, label: translate(m.label), unit: translate(m.unit) })),
    };
    return <RecipeView key={key} recipe={localized} index={++recipeIndex} locale={locale} />;
   }
   case 'gallery': return <div className={s.gallery} data-count={n.attrs?.columns || 1} data-format={n.attrs?.format} key={key}>{(n.attrs?.images as StoryImage[] ?? []).filter(im => validImage(im.src)).map((im, i) => <figure key={i}><img src={im.src} alt={translate(im.alt)} loading="lazy" /><figcaption>{im.caption && translate(im.caption)}</figcaption></figure>)}</div>;
   default: return null;
  }
 }
 return <div className={s.document}>{toDocument(blocks).content.map(render)}</div>;
}
