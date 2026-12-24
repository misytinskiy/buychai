import type { StoryNode } from '../document';

export const text = (value: string): StoryNode => ({ type: 'text', text: value });
export const paragraph = (...parts: (string | StoryNode)[]): StoryNode => ({
  type: 'paragraph', content: parts.map(part => typeof part === 'string' ? text(part) : part),
});
export const heading = (title: string, level = 2): StoryNode => ({
  type: 'heading', attrs: { level }, content: [text(title)],
});
export const link = (title: string, href: string): StoryNode => ({
  ...text(title), marks: [{ type: 'link', attrs: { href } }],
});
export const item = (title: string, body: string): StoryNode => ({
  type: 'listItem', content: [paragraph({ ...text(title), marks: [{ type: 'bold' }] }, ' ' + body)],
});
