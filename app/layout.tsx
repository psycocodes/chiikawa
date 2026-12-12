import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
const gaegu = localFont({ src: "../public/fonts/architects-daughter.ttf", variable: "--font-gaegu", display: "swap", weight: "400" });
export const metadata: Metadata = { title: "have some chiikawa", description: "enough job hunting, have some chiikawa. a little break, just for you." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
 return <html lang="en" className={gaegu.variable}><body>{children}<Analytics /></body></html>;
}
