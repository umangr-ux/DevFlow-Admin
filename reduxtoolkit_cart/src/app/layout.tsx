import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import QueryProvider from "./QueryProvider";
import ClientThemeSync from "@/components/ClientThemeSync";
import StoreProvider from "../store/StoreProvider";
import CartDrawer from "@/components/CartDrawer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "React Query Pro Console | Product & Cache Dashboard",
  description: "Demonstrating 75+ advanced TanStack Query v5 features, client-side state synchronizations using Redux Toolkit, and highly responsive Tailwind styling.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100 selection:bg-indigo-500/30 selection:text-indigo-200">
        <StoreProvider>
          <QueryProvider>
            <ClientThemeSync />
            <CartDrawer />
            {children}
          </QueryProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
