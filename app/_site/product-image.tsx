
"use client";
import {useTranslation} from "@/lib/i18n/client";
import Image from 'next/image';
import s from './product-image.module.css';
export default function ProductImage({ src, name, sizes, preload = false }: { src: string | null; name: string; sizes: string; preload?: boolean }) {
 const {t:translate}=useTranslation();

  // Remote URLs are rendered without optimization until a storage domain is configured.
  if (src) return <Image src={src} alt={translate(name)} width={800} height={800} sizes={sizes} preload={preload} unoptimized={src.startsWith('https://')} />;
  return <div className={s.placeholder} role="img" aria-label={translate(`${name}: фото готовится`)}><span className={s.mark} aria-hidden="true">{translate("buychai")}</span><span>{translate("Фото готовится")}</span></div>;
}
