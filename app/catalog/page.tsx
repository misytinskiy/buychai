import { getTeas } from "../_site/catalog-data";
import type { Metadata } from "next";
import TeaSelection from "../_site/tea-selection";
import SmoothScroll from "../components/smooth-scroll";

export const metadata: Metadata = {
  title: "Чай — BUYCHAI",
  robots: { index: false, follow: false },
};

export default async function CatalogPage() {
  const teas = await getTeas();
  return <SmoothScroll><TeaSelection teas={teas} /></SmoothScroll>;
}
