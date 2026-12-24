import { getShoppingTeas } from '../../account/data';

export async function GET() {
  try {
    const products = await getShoppingTeas();
    return Response.json(products.map(({ id, name, slug, kind, image, retail, retail_weights, price, currency }) =>
      ({ id, name, slug, kind, image, retail, retail_weights, price, currency })), {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return Response.json({ error: 'Не удалось загрузить товары' }, { status: 503 });
  }
}
