import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import type { Tea } from './teas';

// Temporary presentation photos. Replace with photos of the actual BUYCHAI products.
const presentationProducts = [
  { id: 'assortment-073', image: '/design4/products/chamomile-tea-alaya-1237381695.webp' },
  { id: 'assortment-066', image: '/design4/products/hibiscus-flowers-cut-sifted-re--1146884044.webp' },
  { id: 'assortment-072', image: '/design4/products/rose-bud-petals-re--1152102143.webp' },
  { id: 'assortment-061', image: '/design4/products/sleep-tea-art-of-tea-1152107527.webp' },
  { id: 'assortment-021', image: '/design4/products/lemon-ginger-tea-art-of-tea-1152102114.webp' },
  { id: 'assortment-040', image: '/design4/products/summer-peach-tea-art-of-tea-1152102199.webp' },
] as const;

/** The public key deliberately uses RLS: wholesale/draft rows are inaccessible. */
export async function getTeas(): Promise<Tea[]> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  cacheTag('catalog');
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) throw new Error('Catalog database is not configured');
  const url = new URL('/rest/v1/products', base);
  url.searchParams.set('select', 'id,slug,name,kind,original_name,region,harvest,description,description_basis,brewing,brewing_basis,note,flavors,image,price,currency,retail_weights');
  url.searchParams.set('retail', 'eq.true');
  url.searchParams.set('published', 'eq.true');
  url.searchParams.set('order', 'sort_order.asc,id.asc');
  const products: Tea[] = [];
  for (let offset = 0; ; offset += 500) {
    url.searchParams.set('offset', String(offset));
    url.searchParams.set('limit', '500');
    const response = await fetch(url, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Catalog database request failed (${response.status})`);
    const page: Tea[] = await response.json();
    products.push(...page);
    if (page.length < 500) break;
  }

  const byId = new Map(products.map((product) => [product.id, product]));
  const featured = presentationProducts.flatMap(({ id, image }) => {
    const product = byId.get(id);
    return product ? [{ ...product, image }] : [];
  });
  const featuredIds = new Set<string>(presentationProducts.map(({ id }) => id));
  return [...featured, ...products.filter((product) => !featuredIds.has(product.id))];
}
