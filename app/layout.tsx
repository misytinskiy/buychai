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
  subsets: ["latin", "cyrillic"],
  variable: "--font-source-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BUYCHAI — современная культура чая",
  description: "Чай, посуда и маленькие ежедневные ритуалы. BUYCHAI — современная культура чая.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${roobert.variable} ${raleway.variable} ${sourceCode.variable}`}><body>{children}<CartDrawer /></body></html>;
}
