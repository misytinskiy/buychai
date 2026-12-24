import { teapotDraft } from '../../../blog/drafts/choosing-a-teapot';
import { requireStaff } from '../../data';
import CreateStory from '../create-story';
import { greenTeaDraft } from '../../../blog/drafts/one-tea-five-flavours';
import { matchaDraft } from '../../../blog/drafts/how-to-read-matcha';

export default async function NewArticle({ searchParams }: { searchParams: Promise<{ story?: string }> }) {
  await requireStaff();
  const { story } = await searchParams;
  // Reopening the editorial link must lead to the same draft without overwriting edits.
  if (story === matchaDraft.slug) {
    return <CreateStory seed={{ id: '80663028-a6da-4a31-bf13-516a67c1070e', data: matchaDraft }} />;
  }
  if (story === greenTeaDraft.slug) {
    return <CreateStory seed={{ id: 'e4ce3f90-e2b8-4052-89a7-b705e77619ca', data: greenTeaDraft }} />;
  }
  if (story === teapotDraft.slug) {
    return <CreateStory seed={{ id: 'a7ca1a56-2b39-4e6d-b71b-95c02194e6d8', data: teapotDraft }} />;
  }
  return <CreateStory />;
}
