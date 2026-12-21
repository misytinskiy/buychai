import TeaFooter from '../_site/tea-footer';
import {getTranslation} from "@/lib/i18n/server";
import { getTeas } from "../_site/catalog-data";
import type { Metadata } from "next";
import TeaSelection from "../_site/tea-selection";
import SmoothScroll from "../components/smooth-scroll";

export async function generateMetadata(){const {t}=await getTranslation();return {
  title: t("Чай — BUYCHAI"),
  robots: { index: false, follow: false },
};}

export default async function CatalogPage() {
  const teas = await getTeas();
  return <SmoothScroll><TeaSelection teas={teas} /><TeaFooter /></SmoothScroll>;
}
