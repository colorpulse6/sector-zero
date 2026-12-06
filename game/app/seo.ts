import type { Metadata } from "next";

export const GAME_URL = "https://colorpulse6.github.io/sector-zero/";
export const SHARE_IMAGE =
  "https://colorpulse6.github.io/sector-zero/site/images/sector-zero-share.jpg";
export const SHARE_IMAGE_ALT =
  "Sector Zero: Answer the Signal. A starship flies above a planet.";
export const TITLE = "Sector Zero — Play Free Browser Space Adventure & Shooter";
export const DESCRIPTION =
  "Play Sector Zero free in your browser. Fly from the Vanguard to Ashfall, fight through 8 sectors against The Hollow, walk the settlement, and build a colony.";

export const SHARED_OPEN_GRAPH: NonNullable<Metadata["openGraph"]> = {
  type: "website",
  siteName: "Sector Zero",
  title: TITLE,
  description: DESCRIPTION,
  images: [
    {
      url: SHARE_IMAGE,
      width: 1200,
      height: 630,
      alt: SHARE_IMAGE_ALT,
    },
  ],
};

export const GAME_JSON_LD = {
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
