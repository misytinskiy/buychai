'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n/client';
import s from './tea-promotions.module.css';

// Presentation offers only. Replace with approved campaigns before enabling real discounts.
const copy = {
 ru: { eyebrow: 'ПРИЯТНЫЕ ПРЕДЛОЖЕНИЯ', catalog: 'Весь каталог', lines: ['БОЛЬШЕ', 'ЧАЯ.', 'БОЛЬШЕ', 'ВЫГОДЫ.'], intro: 'Любимые вкусы и маленькие поводы попробовать новое.', foot: 'ДЛЯ ВАШИХ\nЧАЙНЫХ РИТУАЛОВ', cards: [{ title: 'Матча', text: 'Новая привычка.\nОсобенный вкус.', badge: '−15%', small: 'НА МАТЧУ' }, { title: 'Листовой чай', text: 'Больше вкусов\nв вашей коллекции.', badge: '−10%', small: 'НА ЧАЙ' }, { title: 'Любимая чаша', text: 'Для той самой\nпаузы.', badge: '−20%', small: 'НА ПОСУДУ' }, { title: 'Всё для ритуала', text: 'Начните с малого.\nСоберите своё.', badge: '−15%', small: 'НА АКСЕССУАРЫ' }] },
 kk: { eyebrow: 'ТИІМДІ ҰСЫНЫСТАР', catalog: 'Барлық тауар', lines: ['КӨБІРЕК', 'ШАЙ.', 'КӨБІРЕК', 'ТИІМ.'], intro: 'Сүйікті дәмдер және жаңасын байқап көруге себептер.', foot: 'СІЗДІҢ ШАЙ\nРӘСІМДЕРІҢІЗ ҮШІН', cards: [{ title: 'Матча', text: 'Жаңа әдет.\nЕрекше дәм.', badge: '−15%', small: 'МАТЧАҒА' }, { title: 'Жапырақты шай', text: 'Жинағыңызда\nкөбірек дәм.', badge: '−10%', small: 'ШАЙҒА' }, { title: 'Сүйікті кесе', text: 'Өзіңізге арналған\nбір сәт.', badge: '−20%', small: 'ЫДЫСҚА' }, { title: 'Рәсімге қажеттінің бәрі', text: 'Шағын қадамнан\nбастаңыз.', badge: '−15%', small: 'АКСЕССУАРЛАРҒА' }] },
 en: { eyebrow: 'THE GOOD TEA EDIT', catalog: 'Shop all', lines: ['MORE', 'TEA.', 'MORE', 'TO LOVE.'], intro: 'Favourite flavours. Little reasons to try something new.', foot: 'GOOD THINGS\nFOR DAILY RITUALS', cards: [{ title: 'Matcha', text: 'A new habit.\nA different kind of green.', badge: '−15%', small: 'ON MATCHA' }, { title: 'Loose leaf', text: 'A little more flavour\nfor your collection.', badge: '−10%', small: 'ON TEA' }, { title: 'Your daily cup', text: 'Made for your\nquiet moment.', badge: '−20%', small: 'ON TEAWARE' }, { title: 'Ritual essentials', text: 'Start small.\nMake it yours.', badge: '−15%', small: 'ON TOOLS' }] },
} as const;
const media = [
 { className: 'matcha', src: '/matcha/demo/ceremonial.png', width: 1280, height: 1280 },
 { className: 'tea', src: '/design4/products/summer-peach-tea-art-of-tea-1152102199.webp', width: 1185, height: 1500 },
 { className: 'cup', src: '/cup.png', width: 588, height: 532 },
 { className: 'tools', src: '/whisk.png', width: 600, height: 600 },
] as const;
function Stamp({ label, small }: { label: string; small: string }) {
 return <div className={s.stamp}><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="47" />{Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return <circle key={i} cx={55 + Math.cos(a) * 46} cy={55 + Math.sin(a) * 46} r="7" />; })}</svg><div><strong>{label}</strong><span>{small}</span></div></div>;
}
export default function TeaPromotions() {
 const { locale } = useTranslation(); const text = copy[locale];
 return <section className={s.section} id="offers" lang={locale} aria-labelledby="offers-title">
  <header className={s.top}><span>{text.eyebrow}</span><i aria-hidden="true" /><Link href="/catalog">{text.catalog} <span aria-hidden="true">↗</span></Link></header>
  <div className={s.layout}>
   <div className={s.intro}><h2 id="offers-title">{text.lines.map((line, i) => <span key={i}>{line}</span>)}</h2><p>{text.intro}</p><div className={s.signature}><div className={s.barcode} aria-hidden="true" /><span>{text.foot}</span></div></div>
   <div className={s.offers}>{text.cards.map((card, i) => <Link href="/catalog" className={`${s.card} ${s[media[i].className]}`} key={media[i].className} aria-label={`${card.title} — ${card.badge}`}>
    <div className={s.cardHeading}><h3>{card.title}</h3><span className={s.arrow} aria-hidden="true">↗</span><p>{card.text}</p></div>
    <Image className={s.product} src={media[i].src} alt="" width={media[i].width} height={media[i].height} sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 32vw" />
    <Stamp label={card.badge} small={card.small} />
   </Link>)}</div>
  </div>
 </section>;
}
