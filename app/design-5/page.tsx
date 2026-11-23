import type { Metadata } from "next";
import localFont from "next/font/local";
import TeaCatalog from "../design-4/tea-catalog";
import TeaHero from "./tea-hero";
const serif = localFont({
  src: [
    { path: "../../public/fonts/ITC Garamond Book Narrow/ITC Garamond Book Narrow Regular/ITC Garamond Book Narrow Regular.otf", weight: "400", style: "normal" },
    { path: "../../public/fonts/ITC Garamond Book Narrow/ITC Garamond Book Narrow Italic/ITC Garamond Book Narrow Italic.otf", weight: "400", style: "italic" },
  ],
  variable: "--catalog-serif",
  display: "swap",
});
const sans = localFont({
  src: "../../public/fonts/Suisse Intl/SuisseIntl-Regular.otf",
  weight: "400",
  variable: "--catalog-sans",
  display: "swap",
});
export const metadata: Metadata = { title: "BUYCHAI — Design 5", robots: { index: false, follow: false } };
export default function DesignFive() { return <div className={`${serif.variable} ${sans.variable}`}><TeaCatalog hero={<TeaHero />} homeHref="/design-5" /></div>; }
