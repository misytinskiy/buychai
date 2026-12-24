import { validImage } from './image-source';
export type Metric = { label: string; amount: string; unit: string; scale: boolean };
export type Recipe = { title: string; metrics: Metric[]; instruction: string; seconds: string; photo?: { src: string; alt: string } };

export const latte: Recipe = {
  title: 'Матча-латте',
  metrics: [
    { label: 'Матча', amount: '2', unit: 'г', scale: true },
    { label: 'Вода', amount: '60', unit: 'мл', scale: true },
    { label: 'Температура', amount: '80', unit: '°C', scale: false },
    { label: 'Молоко', amount: '150', unit: 'мл', scale: true },
  ],
  instruction: 'Взбивайте матча 15 секунд, затем влейте тёплое молоко.',
  seconds: '15',
};

export const photoLatte: Recipe = {
  ...latte,
  photo: { src: '/blog/recipe-matcha-latte.webp', alt: 'Стакан матча-латте' },
  instruction: 'Взбейте матча с водой в течение 15 секунд.\nВлейте тёплое молоко.',
  seconds: '',
};

export function validateRecipe(value: unknown, publishing: boolean): Recipe {
  const recipe = value as Recipe;
  function field(text: unknown, max: number, required = true) {
    if (typeof text !== 'string' || text.length > max || (publishing && required && !text.trim())) {
      throw Error('Проверьте название и поля рецепта.');
    }
    return text;
  }
  const limit = recipe?.photo ? 12 : 4;
  if (!Array.isArray(recipe?.metrics) || !recipe.metrics.length || recipe.metrics.length > limit) {
    throw Error(`Добавьте от 1 до ${limit} параметров рецепта.`);
  }
  const seconds = field(recipe.seconds, 4, false);
  if (seconds && !/^\d{1,4}$/.test(seconds)) throw Error('Укажите время таймера в секундах.');
  const metrics = recipe.metrics.map(m => {
    const amount = field(m?.amount, 9);
    if (typeof m.scale !== 'boolean' || (publishing && !/^\d{1,5}([.,]\d{1,3})?$/.test(amount))) {
      throw Error('Укажите количество числом, например 2,5.');
    }
    return { label: field(m.label, 50), amount, unit: field(m.unit, 10, false), scale: m.scale };
  });
  const result: Recipe = { title: field(recipe.title, 150), metrics, seconds, instruction: field(recipe.instruction, 1500, false) };
  if (recipe.photo !== undefined) {
    if (!validImage(recipe.photo?.src)) throw Error('Проверьте фото напитка.');
    if (publishing && !recipe.photo.alt?.trim()) throw Error('Добавьте описание фото напитка.');
    result.photo = { src: recipe.photo.src, alt: field(recipe.photo.alt, 500) };
  }
  return result;
}
