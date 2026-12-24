'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { Recipe } from './recipe';
import s from './recipe-view.module.css';

const labels = {
  ru: { recipe: 'Рецепт', forms: ['порция', 'порции', 'порций'], less: 'Уменьшить порции', more: 'Добавить порцию', play: 'Запустить таймер', pause: 'Пауза', done: 'Время вышло' },
  en: { recipe: 'Recipe', forms: ['serving', 'servings', 'servings'], less: 'Fewer servings', more: 'Add serving', play: 'Start timer', pause: 'Pause', done: 'Time is up' },
  kk: { recipe: 'Рецепт', forms: ['порция', 'порция', 'порция'], less: 'Порцияны азайту', more: 'Порция қосу', play: 'Таймерді іске қосу', pause: 'Кідірту', done: 'Уақыт аяқталды' },
};

function Timer({ seconds, copy }: { seconds: number; copy: typeof labels.ru }) {
  const [left, setLeft] = useState(seconds);
  const [end, setEnd] = useState<number | null>(null);
  useEffect(() => {
    if (!end) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) setEnd(null);
    }, 200);
    return () => clearInterval(interval);
  }, [end]);
  function toggle() {
    if (end) return setEnd(null);
    const duration = left || seconds;
    setLeft(duration);
    setEnd(Date.now() + duration * 1000);
  }
  return <button type="button" className={s.timer} onClick={toggle} aria-label={end ? copy.pause : copy.play}>
    <span role="timer">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span>
    <span className={s.icon} aria-hidden>{end ? 'Ⅱ' : '▶'}</span>
    <span role="status">{left === 0 ? copy.done : ''}</span>
  </button>;
}

export default function RecipeView({ recipe, index, locale }: { recipe: Recipe; index: number; locale: string }) {
  const [count, setCount] = useState(1);
  const copy = labels[locale === 'en' || locale === 'kk' ? locale : 'ru'];
  const format = new Intl.NumberFormat(locale, { useGrouping: false });
  const seconds = Number(recipe.seconds);
  const label = <div className={s.label}>{copy.recipe} / {String(index).padStart(2, '0')}</div>;
  const servings = recipe.metrics.some(m => m.scale) && <div className={s.servings}>
        <button type="button" disabled={count === 1} aria-label={copy.less} onClick={() => setCount(count - 1)}>−</button>
        <output>{count} {copy.forms[count === 1 ? 0 : count <= 4 ? 1 : 2]}</output>
        <button type="button" disabled={count === 12} aria-label={copy.more} onClick={() => setCount(count + 1)}>+</button>
      </div>;
  const metrics = (
    <dl className={recipe.photo ? s.ingredients : s.metrics}>
      {recipe.metrics.map((m, i) => {
        const number = Number(m.amount.replace(',', '.'));
        const value = m.amount && Number.isFinite(number) ? format.format(number * (m.scale ? count : 1)) : '–';
        return <div key={i}>
          <dt>{m.label}</dt>
          <dd style={recipe.photo ? undefined : { fontSize: `${Math.min(1, 4 / (value.length + m.unit.length * .5))}em` }}>{value} <small>{m.unit}</small></dd>
        </div>;
      })}
    </dl>
  );
  const timer = seconds > 0 && <Timer key={seconds} seconds={seconds} copy={copy} />;
  if (recipe.photo) {
    const steps = recipe.instruction.split('\n').filter(line => line.trim());
    return <section data-recipe="" className={s.recipe} aria-label={recipe.title}>
      <div className={s.photoHeader}>{label}{servings}</div>
      <div className={s.photoLayout}>
        <Image unoptimized width={460} height={360} src={recipe.photo.src} alt={recipe.photo.alt} />
        <div><h3>{recipe.title}</h3>{metrics}</div>
      </div>
      <div className={s.directions}>
        {steps.length > 0 && <ol>{steps.map((line, i) => <li key={i}>{line}</li>)}</ol>}
        {timer}
      </div>
    </section>;
  }
  return <section data-recipe="" className={s.recipe} aria-label={recipe.title}>
    {label}
    <div className={s.top}><h3>{recipe.title}</h3>{servings}</div>
    {metrics}
    {(recipe.instruction || timer) && <div className={s.bottom}>
      <span>{recipe.instruction}</span>
      {timer}
    </div>}
  </section>;
}
