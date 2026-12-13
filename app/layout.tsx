import {getTranslation} from "@/lib/i18n/server";
import { Suspense } from "react";
import { LocalizedApp } from "@/lib/i18n/server";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Source_Code_Pro } from "next/font/google";
import "./globals.css";
import CartDrawer from "./_site/cart-drawer";

const roobert = localFont({
  src: [
    { path: "../public/fonts/robert pro/RoobertPRO-Regular.woff2", weight: "400" },
    { path: "../public/fonts/robert pro/RoobertPRO-Bold.woff2", weight: "700" },
  ],
  variable: "--font-roobert",
  display: "swap",
});
const raleway = localFont({
  src: "../public/fonts/raleway/Raleway-Regular.woff2",
  weight: "400",
  variable: "--font-raleway",
  display: "swap",
});
const sourceCode = Source_Code_Pro({
  weight: ["300", "500", "600"],
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-source-code",
  display: "swap",
});

export async function generateMetadata(){const {t}=await getTranslation();return {
  title: t("BUYCHAI — современная культура чая"),
  description: t("Чай, посуда и маленькие ежедневные ритуалы. BUYCHAI — современная культура чая."),
};}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru" suppressHydrationWarning className={`${roobert.variable} ${raleway.variable} ${sourceCode.variable}`}><body><Suspense><LocalizedApp>{children}<CartDrawer /></LocalizedApp></Suspense></body></html>;
}
