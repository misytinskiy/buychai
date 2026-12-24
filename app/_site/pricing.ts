import type { Tea } from './teas';
import type { CartItem } from './cart-store';

type Price = Pick<Tea, 'price' | 'currency'>;

export function formatPrice(product: Price | undefined, locale: string) {
 if (product?.price == null || !product.currency) return null;
 return new Intl.NumberFormat(locale, {
  style: 'currency', currency: product.currency, currencyDisplay: 'narrowSymbol',
  minimumFractionDigits: 0,
 }).format(product.price);
}

export function cartTotal(items: CartItem[], products: (Price & { id: string })[], locale: string) {
 let currency: string | null = null;
 let price = 0;
 for (const item of items) {
  const product = products.find(p => p.id === item.id);
  if (product?.price == null || !product.currency || (currency && currency !== product.currency)) return null;
  currency = product.currency;
  price += product.price * item.quantity;
 }
 return formatPrice({ price, currency }, locale);
}
