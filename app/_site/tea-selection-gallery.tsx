import Link from 'next/link';
import { getTeas } from './catalog-data';
import ShopSelectionCard from './shop-selection-card';
import SelectionCarousel from './selection-carousel';
import s from './shop-selection.module.css';

const selection = [
  { id: 'assortment-073', name: 'Chamomile' },
  { id: 'assortment-066', name: 'Hibiscus' },
  { id: 'assortment-072', name: 'Rose buds' },
];

export default async function TeaSelectionGallery() {
  const teas = await getTeas();
  return <section className={`${s.section} ${s.teaSection}`} lang="en" aria-labelledby="tea-selection-title">
    <header className={s.header}><h2 id="tea-selection-title">Tea</h2><Link href="/catalog" className={s.explore}>Explore tea <span aria-hidden="true">↗</span></Link></header>
    <SelectionCarousel label="Tea">{selection.map(({ id, name }) => {
      const tea = teas.find(tea => tea.id === id);
      if (!tea?.image) return null;
      return <ShopSelectionCard key={id} product={{ id, name, image: tea.image, slug: tea.slug, weight: tea.retail_weights[0] ?? null,
        price: tea.price !== null && tea.currency ? new Intl.NumberFormat('en', { style: 'currency', currency: tea.currency, maximumFractionDigits: 0 }).format(tea.price) : 'Price on request' }} />;
    })}</SelectionCarousel>
  </section>;
}
