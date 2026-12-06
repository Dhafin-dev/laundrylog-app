import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "LaundryLog — Pantau Cucian Tanpa Ribet",
  description:
    "Aplikasi kasir dan pelacakan laundry berbasis QR-First tanpa login. Pantau status Diproses/Selesai, estimasi jam beres, dan pembayaran QRIS secara real-time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-screen bg-[#F5FBFB] text-[#0F1F2E] antialiased">
        {children}
      </body>
    </html>
  );
}
