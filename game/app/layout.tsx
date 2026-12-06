import type { Metadata } from "next";
import { Space_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./components/OpeningScreen.css";
import "./components/colony/meta/RegionMapScreen.css";
import "./components/galaxy/system/SystemAtlasScreen.css";
import "./components/galaxy/GalaxyAtlasScreen.css";

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const orbitron = localFont({
  src: "../public/fonts/Orbitron-Variable.ttf",
  variable: "--font-orbitron",
  display: "swap",
  weight: "400 900",
});

const GAME_URL = "https://colorpulse6.github.io/sector-zero/";
const SHARE_IMAGE = "https://colorpulse6.github.io/sector-zero/site/images/sector-zero-share.jpg";
const TITLE = "Sector Zero — Play Free Browser Space Adventure & Shooter";
const DESCRIPTION =
  "Play Sector Zero free in your browser. Fly from the Vanguard to Ashfall, fight through 8 sectors against The Hollow, walk the settlement, and build a colony.";

const GAME_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: "Sector Zero",
  url: GAME_URL,
  description: DESCRIPTION,
  genre: ["Space shooter", "Action RPG", "Browser game"],
  gamePlatform: "Web Browser",
  applicationCategory: "Game",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  image: SHARE_IMAGE,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  author: {
    "@type": "Person",
    "@id": "https://nichalasbarnes.com/#person",
    name: "Nichalas Barnes",
    url: "https://nichalasbarnes.com/",
  },
};

export const metadata: Metadata = {
  metadataBase: new URL("https://colorpulse6.github.io"),
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: GAME_URL,
  },
  openGraph: {
    type: "website",
    url: GAME_URL,
    siteName: "Sector Zero",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: SHARE_IMAGE,
        width: 1200,
        height: 630,
        alt: "Sector Zero browser space adventure and shooter",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(GAME_JSON_LD) }}
        />
      </head>
      <body className={`${spaceMono.variable} ${orbitron.variable} antialiased font-mono`}>
        {children}
      </body>
    </html>
  );
}
