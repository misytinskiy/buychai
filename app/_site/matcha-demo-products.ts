// Temporary presentation products. Not orderable until real catalog entries exist.
export const matchaDemoProducts = [
  { id: 'demo-matcha-everyday', name: 'Everyday matcha', image: '/matcha/demo/everyday.png' },
  { id: 'demo-matcha-ceremonial', name: 'Ceremonial matcha', image: '/matcha/demo/ceremonial.png' },
  { id: 'demo-matcha-blend', name: 'Matcha blend', image: '/matcha/demo/blend.png' },
].map(product => ({ ...product, slug: '', kind: 'Matcha', retail: true, retail_weights: [30] }));
export const isDemoMatcha = (id: string) => matchaDemoProducts.some(product => product.id === id);
