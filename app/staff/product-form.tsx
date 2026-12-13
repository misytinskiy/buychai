'use client';
import Link from 'next/link';
import { useActionState, useState, startTransition } from 'react';
import { saveProduct } from './actions';
import type { StaffProduct } from './data';
import s from './staff.module.css';
export default function ProductForm({ product, saved = false, categories }: { product?: StaffProduct; saved?: boolean; categories: string[] }) {
  const [state, action, pending] = useActionState(saveProduct.bind(null, product?.id || null), {});
  const [preview, setPreview] = useState(product?.image || '');
  const field = (key: keyof StaffProduct, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => <label>{label}<input name={key} defaultValue={String(product?.[key] ?? '')} {...props}/></label>;
  return <><Link href="/staff/products" className={s.back}>← Все товары</Link><div className={s.titlebar}><div><p className={s.eyebrow}>{product ? 'РЕДАКТИРОВАНИЕ' : 'НОВЫЙ ТОВАР'}</p><h1>{product?.name || 'Добавить товар.'}</h1></div>{product?.published && product.retail && <Link href={`/catalog/${product.slug}`} target="_blank">Открыть на сайте ↗</Link>}</div>
    <form onSubmit={event => {
      event.preventDefault();
      if (pending) return;
      const form = new FormData(event.currentTarget);
      startTransition(() => action(form));
    }} className={s.editor}>
      <input type="hidden" name="revision" value={product?.revision ?? ''}/>
      <fieldset disabled={pending} className={s.formFields}>
      <div className={s.editorMain}><section className={s.panel}><h2>Основное</h2><div className={s.fields}>{field('name', 'Название', { required: true, maxLength: 160 })}{field('slug', 'Адрес страницы (латиницей)', { required: true, pattern: '[a-z0-9]+(-[a-z0-9]+)*', maxLength: 160 })}{field('kind', 'Категория', { required: true, list: 'categories', maxLength: 120 })}<datalist id="categories">{categories.map(c => <option key={c} value={c}/>)}</datalist>{field('original_name', 'Оригинальное название')}{field('region', 'Регион')}{field('harvest', 'Урожай')}</div><label>Описание<textarea name="description" rows={7} maxLength={15000} defaultValue={product?.description}/></label><label>Как заваривать<textarea name="brewing" rows={4} maxLength={5000} defaultValue={product?.brewing || ''}/></label>{field('note', 'Короткая заметка', { maxLength: 1000 })}<label>Вкусы через запятую<input name="flavors" defaultValue={product?.flavors.join(', ')}/></label></section>
      <section className={s.panel}><h2>Цена и фасовки</h2><p className={s.hint}>Цена в тенге. Пустое значение — цена не задана. Фасовки — в граммах через запятую.</p><div className={s.fields}>{field('price', 'Цена, ₸', { type: 'number', min: 0, step: '0.01' })}<label>Розничные фасовки<input name="retail_weights" placeholder="50, 100, 250" defaultValue={product?.retail_weights.join(', ')}/></label><label>Оптовые фасовки<input name="wholesale_weights" placeholder="500, 1000" defaultValue={product?.wholesale_weights.join(', ')}/></label>{field('sort_order', 'Порядок в каталоге', { type: 'number', defaultValue: product?.sort_order ?? 0, step: 1 })}</div></section></div>
      <aside className={s.editorSide}><section className={s.panel}><h2>Фотография</h2><div className={s.photo}>{preview ? <img src={preview} alt="Предпросмотр товара"/> : <span>Добавьте фото товара</span>}</div><label>Загрузить фото<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const f = e.target.files?.[0]; if (f) { const reader = new FileReader(); reader.onload = () => setPreview(String(reader.result)); reader.readAsDataURL(f); } else setPreview(product?.image || ''); }}/></label><p className={s.hint}>JPG, PNG, WebP · до 5 МБ. Новое фото заменит указанную ниже ссылку.</p><label>Или путь / ссылка на фото<input name="image" defaultValue={product?.image || ''} onChange={e => setPreview(e.target.value)}/></label></section><section className={s.panel}><h2>Публикация</h2><label className={s.check}><input name="published" type="checkbox" defaultChecked={product?.published ?? false}/>Опубликован на сайте</label><label className={s.check}><input name="retail" type="checkbox" defaultChecked={product?.retail ?? true}/>Доступен в розницу</label><p className={s.hint}>Отдельная публичная страница есть только у розничных товаров. Оптовые товары отображаются в B2B-ассортименте.</p><p className={s.hint}>Без публикации товар останется черновиком. Без розницы он доступен только B2B.</p>{state.error && <p role="alert" className={s.error}>{state.error}</p>}{saved && !state.error && <p role="status">Товар сохранён.</p>}<button className={s.primary} disabled={pending}>{pending ? 'Сохраняем…' : 'Сохранить товар ↗'}</button></section></aside>
    </fieldset></form></>;
}
