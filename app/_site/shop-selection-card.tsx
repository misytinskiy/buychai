'use client';
import {useTranslation} from "@/lib/i18n/client";


import Image from 'next/image';
import Link from 'next/link';
import CardPurchase from './card-purchase';
import s from './shop-selection.module.css';

export type SelectionProduct = {
  id: string; name: string; image: string; slug?: string;
  weight: number | null; price: string; demo?: boolean; brewedImage?: string | null;
};

export default function ShopSelectionCard({ product }: { product: SelectionProduct }) {
 const {t:translate}=useTranslation();

  const brew = product.demo ? null : product.brewedImage;
  const photo = <><Image src={product.image} alt={translate(product.name)} width={800} height={800}
    sizes="(max-width: 600px) 75vw, 28vw" className={product.demo ? s.matchaImage : s.teaImage} />
    {translate(brew && <Image className={s.brewed} src={brew} alt="" aria-hidden="true" width={530} height={530} sizes="(max-width: 600px) 75vw, 28vw" />)}</>;
  return <article className={s.card}>
    {product.slug ? <Link href={`/catalog/${product.slug}`} className={s.photo} data-brew={brew ? "true" : undefined} aria-label={translate(`Explore ${product.name}`)}>{photo}</Link> : <div className={s.photo}>{photo}</div>}
    <h3 className={s.name}>{translate(product.slug ? <Link href={`/catalog/${product.slug}`}>{translate(product.name)}</Link> : product.name)}</h3>
    <CardPurchase id={product.id} name={product.name} weight={product.weight} price={product.price} />
  </article>;
}
