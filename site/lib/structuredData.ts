// Structured data for the Sector Zero hub.
//
// The author node deliberately uses the same @id as every other site this
// person builds. In schema.org the @id *is* the identity, so a per-domain
// identifier would declare a different person on each site and leave search
// engines with several near-duplicate entities instead of one.

import type { PostFrontmatter } from "@/lib/posts";
import { SHARE_IMAGE_URL } from "@/lib/seo";
import { GAME_URL, MARKETING_SITE_URL, siteUrl } from "@/lib/siteUrls";

export const CREATOR_ID = "https://nichalasbarnes.com/#person";

export const CREATOR = {
  "@type": "Person",
  "@id": CREATOR_ID,
  name: "Nichalas Barnes",
  alternateName: "Nic Barnes",
  url: "https://nichalasbarnes.com/",
  sameAs: [
    "https://github.com/colorpulse6",
    "https://www.linkedin.com/in/nic-barnes-a3297217/",
  ],
} as const;

export const VIDEO_GAME_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  "@id": `${siteUrl()}#game`,
  name: "Sector Zero",
  url: siteUrl(),
  mainEntityOfPage: siteUrl(),
  potentialAction: {
    "@type": "PlayAction",
    target: GAME_URL,
  },
  image: SHARE_IMAGE_URL,
  description:
    "Fly from the Vanguard to Ashfall, walk the settlement and build a colony. Play Sector Zero in your browser, from space combat to first-person missions.",
  genre: ["Space adventure", "Space shooter"],
  gamePlatform: "Web browser",
  applicationCategory: "GameApplication",
  operatingSystem: "Web",
  isAccessibleForFree: true,
  author: CREATOR,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
} as const;

export function articleJsonLd(post: PostFrontmatter) {
  const url = siteUrl(`/news/${post.slug}/`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    image: `${MARKETING_SITE_URL}${post.heroImage}`,
    isPartOf: { "@type": "Blog", name: "Sector Zero development news", url: siteUrl("/news/") },
    about: { "@id": VIDEO_GAME_JSON_LD["@id"] },
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
