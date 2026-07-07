import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Navbar from "@/components/Layout/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FinPilot | AI Credit Risk Sentinel",
  description: "Modern, classy, and dark-themed financial dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body suppressHydrationWarning className={`${inter.className} min-h-screen flex flex-col antialiased bg-black text-white selection:bg-blue-500/30`}>
        <Navbar />
        <main className="flex-1 flex flex-col relative z-0">
          {children}
        </main>
        <Toaster theme="dark" position="top-right" />
      </body>
    </html>
  );
}
