import Link from "next/link";
import CardPurchase from "./card-purchase";
import ProductImage from "./product-image";
import type { Tea } from "./teas";
import s from "./tea-card.module.css";

export default function TeaCard({ tea, headingLevel = 2, sizes = "(max-width: 600px) 90vw, (max-width: 1050px) 35vw, 25vw" }: {
  tea: Tea;
  headingLevel?: 2 | 3;
  sizes?: string;
}) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const presentationPhoto = !!tea.image && /\.webp$/i.test(tea.image) && tea.image.startsWith('/design4/products/');
  const price = tea.price !== null && tea.currency
    ? new Intl.NumberFormat('ru', { style: 'currency', currency: tea.currency, maximumFractionDigits: 0 }).format(tea.price)
    : 'По запросу';
  return <article className={s.card} id={tea.slug}>
    <Link className={`${s.photo} ${presentationPhoto ? s.presentationPhoto : ""}`} href={`/catalog/${tea.slug}`} aria-label={`Подробнее: ${tea.name}`}>
      <ProductImage src={tea.image} name={tea.name} sizes={sizes} />
    </Link>
    <div className={s.caption}>
      <Heading className={s.title}><Link href={`/catalog/${tea.slug}`}>{tea.name}</Link></Heading>

    </div>
    <CardPurchase id={tea.id} name={tea.name} weight={tea.retail_weights[0] ?? null} price={price} locale="ru" />
  </article>;
}
