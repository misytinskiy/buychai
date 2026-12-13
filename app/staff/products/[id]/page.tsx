import { notFound } from 'next/navigation';
import { requireStaff, type StaffProduct } from '../../data';
import ProductForm from '../../product-form';
export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
 const { db } = await requireStaff();
 const { id } = await params;
 const { data: product, error } = await db.from('products').select('*').eq('id', id).maybeSingle();
 if (error) throw new Error('Не удалось загрузить товар.');
 if (!product) notFound();
 const { data, error: categoriesError } = await db.from('products').select('kind');
 if (categoriesError) throw new Error('Не удалось загрузить категории.');
 return <ProductForm key={`${id}:${product.revision}`} product={product as StaffProduct} saved={(await searchParams).saved === '1'} categories={[...new Set(data.map(p => p.kind as string))]}/>;
}
