import type { StoryDocument, StoryImage, StoryNode } from './document';
import { validImage } from './image-source';
import type { Recipe } from './recipe';

export type Cover = Pick<StoryImage, 'src' | 'alt'>;

// Collect only content images, never insert the card cover into the article.
export function articlePhotos(document: StoryDocument): Cover[] {
 const photos = new Map<string, Cover>();
 function add(photo?: Cover) {
  if (photo && validImage(photo.src) && !photos.get(photo.src)?.alt) {
   photos.set(photo.src, { src: photo.src, alt: photo.alt || '' });
  }
 }
 function visit(node: StoryNode) {
  if (node.type === 'gallery') (node.attrs?.images as StoryImage[] | undefined)?.forEach(add);
  if (node.type === 'recipe') add((node.attrs?.recipe as Recipe | undefined)?.photo);
  node.content?.forEach(visit);
 }
 visit(document);
 return [...photos.values()];
}
