import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthContext";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["300"],
  variable: "--font-figtree",
});

export const metadata: Metadata = {
  title: "TripSearch — Premium Flight & Hotel Cost Explorer",
  description:
    "An elegant, aviation-themed travel cost calculator. Calculate real flight and hotel combinations with an interactive 3D flight path globe.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${figtree.variable}`}>
      <body className="antialiased bg-bg text-text min-h-screen">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
