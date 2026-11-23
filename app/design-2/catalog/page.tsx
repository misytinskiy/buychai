import type { Metadata } from "next";
import TeaSelection from "../tea-selection";

export const metadata: Metadata = {
  title: "Чай — BUYCHAI",
  robots: { index: false, follow: false },
};

export default function CatalogPage() {
  return <main><TeaSelection full /></main>;
}
