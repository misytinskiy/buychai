import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTeas } from "../../_site/catalog-data";
import TeaProduct from "../../_site/tea-product";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { const teas = await getTeas(); return teas.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tea = (await getTeas()).find((item) => item.slug === slug);
  return { title: tea ? `${tea.name} — BUYCHAI` : "Чай не найден — BUYCHAI" };
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const tea = (await getTeas()).find((item) => item.slug === slug);
  if (!tea) notFound();
  return <TeaProduct key={tea.slug} tea={tea} />;
}
