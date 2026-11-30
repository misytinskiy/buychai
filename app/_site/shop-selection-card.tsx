'use client';

import Image from 'next/image';
import Link from 'next/link';
import CardPurchase from './card-purchase';
import s from './shop-selection.module.css';

export type SelectionProduct = {
  id: string; name: string; image: string; slug?: string;
  weight: number | null; price: string; demo?: boolean;
};

export default function ShopSelectionCard({ product }: { product: SelectionProduct }) {
  const photo = <Image src={product.image} alt={product.name} width={800} height={800}
    sizes="(max-width: 600px) 75vw, 28vw" className={product.demo ? s.matchaImage : s.teaImage} />;
  return <article className={s.card}>
    {product.slug ? <Link href={`/catalog/${product.slug}`} className={s.photo} aria-label={`Explore ${product.name}`}>{photo}</Link> : <div className={s.photo}>{photo}</div>}
    <h3 className={s.name}>{product.slug ? <Link href={`/catalog/${product.slug}`}>{product.name}</Link> : product.name}</h3>
    <CardPurchase id={product.id} name={product.name} weight={product.weight} price={product.price} />
  </article>;
}
