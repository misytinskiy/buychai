'use client';
import Link from 'next/link';
export default function CatalogError({ reset }: { reset: () => void }) {
  return <main style={{ minHeight: '100svh', padding: '12vh 6vw', background: 'var(--background)', color: 'var(--ink)' }}><h1>Каталог временно недоступен.</h1><p>Не удалось загрузить товары. Попробуйте ещё раз.</p><button onClick={reset}>Повторить ↗</button><p><Link href="/">На главную</Link></p></main>;
}
