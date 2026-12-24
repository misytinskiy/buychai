'use client';
import { useState, useRef, useLayoutEffect } from 'react';
import Image from 'next/image';
import { uploadBlogImage } from '../actions';
import { Node } from '@tiptap/core';
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from '@tiptap/react';
import { latte, validateRecipe, type Recipe, type Metric } from '../../../blog/recipe';

function RecipeEditor({ node, updateAttributes, extension }: NodeViewProps) {
  const recipe = node.attrs.recipe as Recipe;
  const { metrics, photo } = recipe;
  const current = useRef(recipe);
  useLayoutEffect(() => { current.current = recipe; }, [recipe]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function upload(file: File) {
    setError('');
    setBusy(true);
    extension.options.onBusy(1);
    try {
      const form = new FormData();
      form.set('photo', file);
      const result = await uploadBlogImage(form);
      if (!result.url) throw Error(result.error || 'Не удалось загрузить фото.');
      updateAttributes({ recipe: { ...current.current, photo: { src: result.url, alt: '' } } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить фото.');
    } finally {
      setBusy(false);
      extension.options.onBusy(-1);
    }
  }
  function edit(patch: Partial<Recipe>) {
    updateAttributes({ recipe: { ...recipe, ...patch } });
  }
  function change(index: number, patch: Partial<Metric>) {
    edit({ metrics: metrics.map((item, i) => i === index ? { ...item, ...patch } : item) });
  }
  return <NodeViewWrapper className="story-recipe" contentEditable={false}>
    <strong>{photo ? 'Рецепт с фото' : 'Рецепт'} · на одну порцию</strong>
    {photo && <div className="story-recipe-photo">
      <Image unoptimized width={120} height={120} src={photo.src} alt={photo.alt} />
      <div>
        <label>{busy ? 'Загрузка…' : 'Заменить фото · JPG, PNG или WebP до 5 МБ'}
          <input type="file" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={e => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
            e.target.value = '';
          }} />
        </label>
        {error && <span role="alert">{error}</span>}
        <label>Описание фото<input maxLength={500} value={photo.alt} onChange={e => edit({ photo: { ...photo, alt: e.target.value } })} /></label>
      </div>
    </div>}
    <label>Название<input maxLength={150} value={recipe.title} onChange={e => edit({ title: e.target.value })} /></label>
    {metrics.map((m, i) => <div className="story-metric" key={i}>
      <label>Параметр<input maxLength={50} value={m.label} onChange={e => change(i, { label: e.target.value })} /></label>
      <label>Значение<input inputMode="decimal" maxLength={9} value={m.amount} onChange={e => change(i, { amount: e.target.value })} /></label>
      <label>Ед. изм.<input maxLength={10} value={m.unit} onChange={e => change(i, { unit: e.target.value })} /></label>
      <label><input type="checkbox" checked={m.scale} onChange={e => change(i, { scale: e.target.checked })} /> По порциям</label>
      <button type="button" disabled={metrics.length === 1} aria-label={`Удалить параметр ${i+1}`} onClick={() => edit({ metrics: metrics.filter((_, j) => j !== i) })}>×</button>
    </div>)}
    {metrics.length < (photo ? 12 : 4) && <button type="button" onClick={() => edit({ metrics: [...metrics, { label: '', amount: '', unit: '', scale: true }] })}>+ Параметр</button>}
    <label>Приготовление{photo && ' · каждый шаг с новой строки'}<textarea rows={2} maxLength={1500} value={recipe.instruction} onChange={e => edit({ instruction: e.target.value })} /></label>
    <label>Таймер в секундах · оставьте пустым для отключения<input inputMode="numeric" maxLength={4} value={recipe.seconds} onChange={e => edit({ seconds: e.target.value.replace(/\D/g, '') })} /></label>
  </NodeViewWrapper>;
}

export const RecipeBlock = Node.create({
  name: 'recipe', group: 'block', atom: true, draggable: true,
  addOptions: () => ({ onBusy: (delta: number) => { void delta; } }),
  addAttributes: () => ({ recipe: { default: latte } }),
  renderHTML: ({ node }) => ['div', { 'data-story-recipe': JSON.stringify(node.attrs.recipe) }],
  parseHTML: () => [{ tag: 'div[data-story-recipe]', getAttrs: el => {
    try { return { recipe: validateRecipe(JSON.parse(el.getAttribute('data-story-recipe')!), false) }; }
    catch { return false; }
  } }],
  addNodeView: () => ReactNodeViewRenderer(RecipeEditor),
});
