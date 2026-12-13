import { notFound } from 'next/navigation';
import { requireStaff } from '../../data';
import BlogForm from '../form';
export default async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
 const { db, user } = await requireStaff(); const { id } = await params;
 if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
 const [post, draft] = await Promise.all([
  db.from('blog_posts').select('*').eq('id', id).maybeSingle(),
  db.from('blog_drafts').select('*').eq('id', id).maybeSingle(),
 ]);
 if (post.error || draft.error) throw new Error('Не удалось загрузить статью');
 if (!post.data && !draft.data) notFound();
 return <BlogForm key={id} post={post.data ?? undefined} stored={draft.data ?? undefined} userId={user.id} />;
}
