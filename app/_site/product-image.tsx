import Image from 'next/image';
import s from './product-image.module.css';
export default function ProductImage({ src, name, sizes, preload = false }: { src: string | null; name: string; sizes: string; preload?: boolean }) {
  // Remote URLs are rendered without optimization until a storage domain is configured.
  if (src) return <Image src={src} alt={name} width={800} height={800} sizes={sizes} preload={preload} unoptimized={src.startsWith('https://')} />;
  return <div className={s.placeholder} role="img" aria-label={`${name}: фото готовится`}><span className={s.mark} aria-hidden="true">buychai</span><span>Фото готовится</span></div>;
}
