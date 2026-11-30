import { getShoppingTeas } from '../../account/data';

export async function GET() {
  try {
    const products = await getShoppingTeas();
    return Response.json(products.map(({ id, name, slug, kind, image, retail, retail_weights }) =>
      ({ id, name, slug, kind, image, retail, retail_weights })), {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return Response.json({ error: 'Не удалось загрузить товары' }, { status: 503 });
  }
}
