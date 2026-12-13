/** Temporary presentation images; replace with each product's actual brew photos after the shoot. */
export function brewedPreview(kind: string, name: string): string | null {
  const text = `${kind} ${name}`.toLocaleLowerCase('ru');
  if (/матч|матт|matcha|аксессуар|посуда|accessor/.test(text)) return null;
  return /зел[её]н|белый|улун|green|white|oolong/.test(text) ? '/green.png' : '/black.png';
}
