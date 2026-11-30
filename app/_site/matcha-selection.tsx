import ShopSelectionCard from './shop-selection-card';
import SelectionCarousel from './selection-carousel';
import { matchaDemoProducts } from './matcha-demo-products';
import s from './shop-selection.module.css';

export default function MatchaSelection() {
  return <section className={s.section} lang="en" aria-labelledby="matcha-selection-title">
    <header className={s.header}><h2 id="matcha-selection-title">Matcha</h2><a href="#matcha-poster-title" className={s.explore}>Discover matcha <span aria-hidden="true">↗</span></a></header>
    <SelectionCarousel label="Matcha">{matchaDemoProducts.map(product => <ShopSelectionCard key={product.id} product={{ ...product, weight: 30, price: '1 000 ₸', demo: true }} />)}</SelectionCarousel>
    <p className={s.note}>Preview collection · Sample products and prices</p>
  </section>;
}
