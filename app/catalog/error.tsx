'use client';
import {useTranslation} from "@/lib/i18n/client";

import Link from 'next/link';
export default function CatalogError({ reset }: { reset: () => void }) {
 const {t:translate}=useTranslation();

  return <main style={{ minHeight: '100svh', padding: '12vh 6vw', background: 'var(--background)', color: 'var(--ink)' }}><h1>{translate("Каталог временно недоступен.")}</h1><p>{translate("Не удалось загрузить товары. Попробуйте ещё раз.")}</p><button onClick={reset}>{translate("Повторить ↗")}</button><p><Link href="/">{translate("На главную")}</Link></p></main>;
}
