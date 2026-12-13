'use server';
import {updateTag,revalidatePath} from 'next/cache';
import {requireStaff} from '../data';
import {validateDraft} from '../../blog/draft';
export async function uploadBlogImage(form:FormData):Promise<{url?:string;error?:string}> {
 const {db,user}=await requireStaff();const file=form.get('photo');
 if(!(file instanceof File))return {error:'Выберите фото.'};
 const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp'} as Record<string,string>)[file.type];
 if(!ext||!file.size||file.size>5242880)return {error:'Фото: JPG, PNG или WebP до 5 МБ.'};
 const path=`${user.id}/${crypto.randomUUID()}.${ext}`;
 const {error}=await db.storage.from('blog-images').upload(path,file,{contentType:file.type});
 if(error)return {error:'Не удалось загрузить фотографию.'};
 return {url:db.storage.from('blog-images').getPublicUrl(path).data.publicUrl};
}
export async function saveBlogDraft(id: string, revision: number, postRevision: number, value: unknown) {
 const { db } = await requireStaff();
 if (!/^[0-9a-f-]{36}$/i.test(id) || !Number.isSafeInteger(revision) || revision < 0 || !Number.isSafeInteger(postRevision) || postRevision < 0) return { error: 'Некорректная версия статьи.' };
 let draft;
 try { draft = validateDraft(value); } catch (e) { return { error: e instanceof Error ? e.message : 'Проверьте статью.' }; }
 const payload = { data: draft, updated_at: new Date().toISOString() };
 const result = revision === 0
  ? await db.from('blog_drafts').insert({ ...payload, id, post_revision: postRevision }).select('revision').single()
  : await db.from('blog_drafts').update(payload).eq('id', id).eq('revision', revision).select('revision').maybeSingle();
 if (result.error?.code === '23505' || (!result.error && !result.data)) return { error: 'Черновик изменён в другой вкладке. Сохраните локальную копию и откройте актуальную версию.', conflict: true };
 if (result.error) return { error: 'Не удалось сохранить черновик на сервере. Локальная копия остаётся в браузере.' };
 return { revision: result.data!.revision as number };
}
export async function publishBlogDraft(id: string, revision: number) {
 const { db } = await requireStaff();
 const { data: draft, error } = await db.from('blog_drafts').select('*').eq('id', id).eq('revision', revision).maybeSingle();
 if (error || !draft) return { error: 'Черновик изменился. Обновите редактор и сравните изменения.' };
 try { validateDraft(draft.data, true); } catch (e) { return { error: e instanceof Error ? e.message : 'Проверьте статью.' }; }
 const result = await db.rpc('publish_blog_draft', { p_id: id, p_revision: revision });
 if (result.error) return { error: result.error.code === '23505' ? 'Этот адрес статьи уже занят.' : 'Не удалось опубликовать: проверьте, не изменилась ли статья в другой вкладке.' };
 updateTag('blog'); revalidatePath('/blog', 'layout'); revalidatePath('/'); revalidatePath('/staff/blog');
 return { revision: revision + 1, postRevision: result.data as number };
}
export async function unpublishBlogPost(id: string, revision: number, draftRevision: number) {
 const { db } = await requireStaff();
 const { data, error } = await db.rpc('unpublish_blog_story', { p_id: id, p_revision: revision, p_draft_revision: draftRevision });
 if (error) return { error: 'Не удалось снять с публикации: обновите версию статьи.' };
 updateTag('blog'); revalidatePath('/blog', 'layout'); revalidatePath('/'); revalidatePath('/staff/blog');
 return { postRevision: data as number };
}
