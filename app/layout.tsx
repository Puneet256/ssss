import type { Metadata } from "next";
import { Limelight, Jost } from "next/font/google";
import "./globals.css";

const limelight = Limelight({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-limelight",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SSSS Extravaganza · Three Clues, One Santa",
  description:
    "Slingshot Swing Secret Santa Extravaganza — 23 December, Khar Social.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${limelight.variable} ${jost.variable}`}>
      <body className="h-full">{children}</body>
    </html>
  );
}
