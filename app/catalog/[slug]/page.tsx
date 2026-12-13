import {getTranslation} from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTeas } from "../../_site/catalog-data";
import TeaProduct from "../../_site/tea-product";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { const teas = await getTeas(); return teas.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const {t}=await getTranslation();
  const { slug } = await params;
  const tea = (await getTeas()).find((item) => item.slug === slug);
  return { title: tea ? `${t(tea.name)} — BUYCHAI` : t("Чай не найден — BUYCHAI") };
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const teas = await getTeas();
  const tea = teas.find((item) => item.slug === slug);
  if (!tea) notFound();
  const score = (item: typeof tea) => (item.kind === tea.kind ? 4 : 0) + item.flavors.filter(flavor => tea.flavors.includes(flavor)).length * 2 + (item.image ? 1 : 0);
  const related = teas.filter(item => item.id !== tea.id && item.kind !== 'Аксессуары')
    .sort((a, b) => score(b) - score(a)).slice(0, 9);
  return <TeaProduct key={tea.slug} tea={tea} related={related} />;
}
