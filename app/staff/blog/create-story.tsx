'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { initialDraft, type StoryDraft } from '../../blog/draft';
import { saveBlogDraft } from './actions';
export default function CreateStory({ seed }: { seed?: { id: string; data: StoryDraft } }) {
 const router = useRouter();
 const started = useRef(false), id = useRef(seed?.id ?? '');
 const [error, setError] = useState('');
 async function create() {
  if (!id.current) id.current = crypto.randomUUID();
  setError('');
  try {
   const result = await saveBlogDraft(id.current, 0, 0, seed?.data ?? initialDraft());
   if (result.error && !result.conflict) { setError(result.error); return; }
   router.replace(`/staff/blog/${id.current}`);
  } catch { setError('Не удалось создать черновик. Попробуйте ещё раз.'); }
 }
 useEffect(() => {
  if (started.current) return; started.current = true;
  void create();
  // Create once after navigation, never during Next.js link prefetch.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 }, []);
 return <div><p role="status">{error || 'Подготавливаем новую историю…'}</p>{error && <button type="button" onClick={() => void create()}>Повторить</button>}</div>;
}
