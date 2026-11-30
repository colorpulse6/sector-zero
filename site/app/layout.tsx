import type { Metadata } from "next";
import localFont from "next/font/local";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { MARKETING_SITE_URL } from "@/lib/seo";
import "./globals.css";

const inter = localFont({
  src: "./fonts/InterLatin.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const orbitron = localFont({
  src: "../public/fonts/Orbitron-Variable.ttf",
  variable: "--font-orbitron",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`${MARKETING_SITE_URL}/`),
  title: "Sector Zero",
  authors: [{ name: "Nic Barnes", url: "https://nichalasbarnes.com/" }],
  creator: "Nic Barnes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${orbitron.variable} antialiased`}>
        <div className="min-h-screen flex flex-col">
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <Nav />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
