'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useTranslation } from '@/lib/i18n/client';
import type { Tea } from './teas';
import s from './tea-brewing.module.css';
import { brewedPreview } from './brewed-preview';

// Starting recipes by style, not supplier specifications for an individual batch.
// Matcha: Ippodo basic usucha (2 g / 60 ml / 80°C / 15 s).
const profiles: Record<string, { temperature: number; seconds: number; grams: number }> = {
 'Зелёный чай': { temperature: 80, seconds: 120, grams: 2 },
 'Белый чай': { temperature: 85, seconds: 180, grams: 2 },
 'Улуны': { temperature: 90, seconds: 180, grams: 2 },
 'Красный чай': { temperature: 95, seconds: 180, grams: 2 },
 'Пуэр': { temperature: 95, seconds: 180, grams: 2 },
 'Травы, цветы и сборы': { temperature: 100, seconds: 300, grams: 2 },
};

export default function TeaBrewing({ tea }: { tea: Tea }) {
 const isMatcha = tea.kind === 'Матча' && /матча|matcha/i.test(tea.name);
 if (!isMatcha && !profiles[tea.kind]) return null;
 return <BrewingControls key={tea.id} tea={tea} isMatcha={isMatcha} />;
}

function BrewingControls({ tea, isMatcha }: { tea: Tea; isMatcha: boolean }) {
 const { t, locale } = useTranslation();
 const [method, setMethod] = useState(0);
 const [volume, setVolume] = useState(isMatcha ? 60 : 300);
 const [remaining, setRemaining] = useState<number | null>(null);
 const [deadline, setDeadline] = useState<number | null>(null);
 const methods = isMatcha ? ['Классическая', 'Латте', 'Айс-латте'] : tea.kind === 'Травы, цветы и сборы' ? ['Чашка', 'Чайник'] : ['Чашка', 'Чайник', 'Проливы'];
 const profile = profiles[tea.kind];
 const brewedImage = brewedPreview(tea.kind, tea.name);
 const latte = isMatcha && method > 0;
 const gongfu = !isMatcha && method === 2;
 const seconds = isMatcha ? 15 : gongfu ? 30 : profile.seconds;
 const temperature = isMatcha ? 80 : profile.temperature;
 const grams = isMatcha ? volume * (latte ? 3 / 100 : 2 / 60) : volume * (gongfu ? 4 / 100 : profile.grams / 200);
 const min = isMatcha ? (latte ? 50 : 40) : gongfu ? 80 : 200;
 const max = isMatcha ? (latte ? 150 : 120) : gongfu ? 250 : 1000;
 const clock = remaining ?? seconds;
 const formattedTime = `${Math.floor(clock / 60).toString().padStart(2, '0')}:${(clock % 60).toString().padStart(2, '0')}`;
 const reset = () => { setDeadline(null); setRemaining(null); };

 useEffect(() => {
  if (deadline === null) return;
  const tick = () => {
   const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
   setRemaining(next);
   if (next === 0) setDeadline(null);
  };
  const interval = window.setInterval(tick, 200);
  document.addEventListener('visibilitychange', tick);
  return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', tick); };
 }, [deadline]);

 const toggleTimer = () => {
  if (deadline !== null) {
   setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
   setDeadline(null);
  } else {
   const duration = remaining === null || remaining === 0 ? seconds : remaining;
   setRemaining(duration);
   setDeadline(Date.now() + duration * 1000);
  }
 };
 const action = deadline !== null ? 'Пауза' : remaining === 0 ? 'Ещё раз' : remaining !== null ? 'Продолжить' : isMatcha ? 'Начать взбивание' : 'Начать заваривание';

 return <section className={s.section} aria-labelledby="brewing-heading">
  <header className={s.header}><h2 id="brewing-heading">{t('Заварите под себя.')}</h2><span>{t('Простой рецепт / 01')}</span></header>
  <div className={s.layout}>
   <div className={`${s.photo} ${brewedImage ? s.brewedPhoto : ''}`}><Image src={brewedImage ?? '/blog/matcha.jpg'} alt={t(isMatcha ? 'Чаша с матча' : 'Готовый напиток')} fill sizes="(max-width: 700px) 92vw, 31vw" /></div>
   <div className={s.controls}>
    <div className={s.methods} role="group" aria-label={t('Способ приготовления')}>{methods.map((name, index) => <button key={name} type="button" aria-pressed={method === index} onClick={() => { setMethod(index); setVolume(isMatcha ? (index === 0 ? 60 : 100) : index === 2 ? 100 : index === 1 ? 500 : 300); reset(); }}>{t(name)}</button>)}</div>
    <div className={s.volume}>
     <label htmlFor="brewing-volume">{t('Объём воды')}<output htmlFor="brewing-volume">{volume} {t('мл')}</output></label>
     <div className={s.slider}>
      <input id="brewing-volume" type="range" min={min} max={max} step={1} value={volume} aria-valuetext={`${volume} ${t('мл')}`} onChange={event => { setVolume(Number(event.target.value)); reset(); }} />
      <span className={s.thumb} aria-hidden="true" style={{ left: `${(volume - min) / (max - min) * 100}%` }} />
     </div>
     <div className={s.bounds} aria-hidden="true"><span>{min}</span><span>{max}</span></div>
    </div>
    <dl className={s.metrics}>
     <div><dd>{new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(grams)} <small>{t('г')}</small></dd><dt>{t(isMatcha ? 'Матча' : 'Листья')}</dt></div>
     <div><dd>{temperature}<small> °C</small></dd><dt>{t('Температура')}</dt></div>
     <div><dd>{seconds >= 60 ? seconds / 60 : seconds} <small>{t(seconds >= 60 ? 'мин' : 'сек')}</small></dd><dt>{t(isMatcha ? 'Взбивание' : gongfu ? 'Первый пролив' : 'Заваривание')}</dt></div>
    </dl>
    {isMatcha && <p className={s.steps}>
     {t('Просейте матча, добавьте воду и взбейте венчиком.')}
     {latte && <>{' '}{t('Затем добавьте молоко:')} {volume} {t('мл')}. {method === 2 && t('Подавайте со льдом.')}</>}
    </p>}
    <div className={s.bottom}>
     <p>{t('Базовый рецепт. Пропорцию можно менять по вкусу.')}</p>
     <div className={s.timer}>
      <button className={s.start} type="button" onClick={toggleTimer}><span>{t(action)}</span><span className={s.play} aria-hidden="true">{deadline !== null ? <svg viewBox="0 0 20 20"><path d="M5 3h3v14H5zM12 3h3v14h-3z" /></svg> : <svg viewBox="0 0 20 20"><path d="M5 2l13 8L5 18z" /></svg>}</span></button>
      {remaining !== null && <div className={s.timerDetails}><output role="timer" aria-label={t('Осталось времени')}>{formattedTime}</output><button type="button" onClick={reset}>{t('Сбросить')}</button></div>}
     </div>
    </div>
    <p className={s.status} role="status">{remaining === 0 ? t(isMatcha ? 'Матча готова к следующему шагу.' : 'Время вышло — отделите настой от листьев.') : ''}</p>
   </div>
  </div>
 </section>;
}
