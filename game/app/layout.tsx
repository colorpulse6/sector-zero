import type { Metadata } from "next";
import { Space_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./components/OpeningScreen.css";
import "./components/colony/meta/RegionMapScreen.css";
import "./components/galaxy/system/SystemAtlasScreen.css";
import "./components/galaxy/GalaxyAtlasScreen.css";
import {
  DESCRIPTION,
  SHARE_IMAGE,
  SHARE_IMAGE_ALT,
  SHARED_OPEN_GRAPH,
  TITLE,
} from "./seo";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://colorpulse6.github.io"),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: SHARED_OPEN_GRAPH,
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: SHARE_IMAGE,
        alt: SHARE_IMAGE_ALT,
      },
    ],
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
      </head>
      <body className={`${spaceMono.variable} ${orbitron.variable} antialiased font-mono`}>
        {children}
      </body>
    </html>
  );
}
