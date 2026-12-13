import messages from './messages.json';
export const locales = ['ru', 'kk', 'en'] as const;
export type Locale = typeof locales[number];
export const isLocale = (value: unknown): value is Locale => locales.includes(value as Locale);
export const localeTag = (locale: Locale) => ({ru:'ru-RU',kk:'kk-KZ',en:'en-GB'})[locale];
const dictionary = messages as Record<string, Record<Locale, string>>;
/** Translate display text only. IDs, category/filter values and saved user data stay unchanged. */
export function translator(locale: Locale) {
  function text(value: string): string {
    const key = value.trim().replace(/\s+/g, ' ');
    const entry = dictionary[key];
    if (entry) return value.replace(value.trim(), entry[locale]);
    // Explicit display formats; never perform substring replacement in arbitrary content.
    const unit = key.match(/^(\d+) (г|мин)(\s*·)?$/);
    if (unit) return value.replace(value.trim(), `${unit[1]} ${unit[2] === 'г' ? (locale === 'en' ? 'g' : 'г') : (locale === 'en' ? 'min' : 'мин')}${unit[3] ?? ''}`);
    const labelled = key.match(/^(Корзина, товаров|Сортировка товаров|Фасовка|Уменьшить количество|Увеличить количество|Количество|Удалить|Подробнее|Предыдущий товар|Следующий товар):? (.+)$/);
    if (labelled) return `${text(labelled[1] === 'Корзина, товаров' ? 'Корзина' : labelled[1])}: ${text(labelled[2])}`;
    const image = key.match(/^(.+): фото готовится$/);
    if (image) return `${text(image[1])}: ${text('Фото готовится')}`;
    const action = key.match(/^(Read|Explore) (.+)$/);
    if (action) return `${text(action[1] === 'Read' ? 'Читать дальше' : 'Подробнее')}: ${text(action[2])}`;
    return value;
  }
  return function translate<T>(value: T): T {
    return (typeof value === 'string' ? text(value) : value) as T;
  };
}
