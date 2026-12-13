'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireStaff } from './data';
export type SaveState = { error?: string };
export async function saveProduct(id: string | null, _state: SaveState, form: FormData): Promise<SaveState> {
  const { db } = await requireStaff();
  const text = (key: string) => String(form.get(key) ?? '').trim();
  const name = text('name'), slug = text('slug'), kind = text('kind');
  if (!name || name.length > 160 || !kind || kind.length > 120) return { error: 'Укажите название (до 160 символов) и категорию.' };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 160) return { error: 'Адрес: латинские строчные буквы, цифры и дефисы, до 160 символов.' };
  if (text('description').length > 15000 || text('brewing').length > 5000 || text('note').length > 1000) return { error: 'Слишком длинный текст описания, заваривания или заметки.' };
  if (form.has('published') && !text('description')) return { error: 'Перед публикацией добавьте описание.' };
  const weights = (key: string) => text(key) ? text(key).split(/[,;\s]+/).map(Number) : [];
  const retail_weights = weights('retail_weights'), wholesale_weights = weights('wholesale_weights');
  if ([...retail_weights, ...wholesale_weights].some(n => !Number.isInteger(n) || n <= 0 || n > 1000000)) return { error: 'Фасовки укажите целыми числами в граммах через запятую.' };
  const price = text('price') === '' ? null : Number(text('price'));
  const sort_order = Number(text('sort_order'));
  if (price !== null && (!Number.isFinite(price) || price < 0 || price > 9999999999.99 || Math.round(price * 100) / 100 !== price)) return { error: 'Проверьте цену: положительное число, до двух знаков после запятой.' };
  if (!Number.isInteger(sort_order) || Math.abs(sort_order) > 1000000) return { error: 'Порядок должен быть целым числом от −1000000 до 1000000.' };
  let image = text('image') || null;
  if (image && !(/^\/(?!\/)[^\s]*$/.test(image) || /^https:\/\/[^\s]+$/.test(image))) return { error: 'Для фото используйте путь /… или https://…' };
  const revision = Number(text('revision'));
  if (id && (!Number.isSafeInteger(revision) || revision < 1)) return { error: 'Не удалось определить версию товара. Откройте редактор заново.' };
  const conflict = 'Товар уже изменён в другой вкладке или другим сотрудником. Ваши данные остались в форме. Откройте актуальную версию в новой вкладке и сравните изменения перед сохранением.';
  let oldSlug: string | undefined;
  if (id) {
    const { data, error } = await db.from('products').select('slug,revision').eq('id', id).maybeSingle();
    if (error || !data) return { error: 'Товар не найден. Обновите страницу.' };
    if (data.revision !== revision) return { error: conflict };
    oldSlug = data.slug;
  }
  let uploaded: string | null = null;
  const file = form.get('photo');
  if (file instanceof File && file.size) {
    const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[file.type];
    if (!ext || file.size > 5 * 1024 * 1024) return { error: 'Фото: JPG, PNG или WebP, не больше 5 МБ.' };
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage.from('product-images').upload(path, file, { contentType: file.type, upsert: false });
    if (error) return { error: 'Не удалось загрузить фото. Попробуйте ещё раз.' };
    uploaded = path;
    image = db.storage.from('product-images').getPublicUrl(path).data.publicUrl;
  }
  const payload = { name, slug, kind, description: text('description'), original_name: text('original_name') || null, region: text('region') || null, harvest: text('harvest') || null, brewing: text('brewing') || null, note: text('note'), flavors: text('flavors').split(',').map(s => s.trim()).filter(Boolean), image, price, currency: price === null ? null : 'KZT', retail_weights: [...new Set(retail_weights)], wholesale_weights: [...new Set(wholesale_weights)], retail: form.has('retail'), published: form.has('published'), sort_order };
  const productId = id || crypto.randomUUID();
  const { data, error } = id
    ? await db.from('products').update(payload).eq('id', id).eq('revision', revision).select('id').maybeSingle()
    : await db.from('products').insert({ ...payload, id: productId, description_basis: 'supplier', brewing_basis: payload.brewing ? 'supplier' : null }).select('id').single();
  if (error || !data) {
    if (uploaded) await db.storage.from('product-images').remove([uploaded]);
    if (!error && !data) return { error: conflict };
    return { error: error?.code === '23505' ? 'Этот адрес уже занят другим товаром.' : 'Не удалось сохранить товар. Изменения остались в форме.' };
  }
  updateTag('catalog');
  revalidatePath('/staff');
  revalidatePath('/staff/products');
  revalidatePath(`/staff/products/${productId}`);
  if (oldSlug) revalidatePath(`/catalog/${oldSlug}`);
  revalidatePath(`/catalog/${slug}`);
  redirect(`/staff/products/${productId}?saved=1`);
}
