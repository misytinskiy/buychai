import { requireStaff } from '../../data';
import ProductForm from '../../product-form';
export default async function NewProduct() {
 const { db } = await requireStaff();
 const { data, error } = await db.from('products').select('kind');
 if (error) throw new Error('Не удалось загрузить категории.');
 return <ProductForm categories={[...new Set(data.map(p => p.kind as string))]}/>;
}
