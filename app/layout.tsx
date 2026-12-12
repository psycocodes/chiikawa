import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
const gaegu = localFont({ src: "../public/fonts/gaegu-bold.ttf", variable: "--font-gaegu", display: "swap", weight: "700" });
export const metadata: Metadata = { title: "have some chiikawa", description: "enough job hunting, have some chiikawa. a little break, just for you." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
 return <html lang="en" className={gaegu.variable}><body>{children}</body></html>;
}
