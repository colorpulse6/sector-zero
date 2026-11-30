import type { Metadata } from "next";
import { MARKETING_SITE_URL, siteUrl } from "@/lib/siteUrls";

export const SHARE_IMAGE_URL = `${MARKETING_SITE_URL}/images/sector-zero-share.jpg`;
export const SHARE_IMAGE_ALT =
  "Sector Zero: Answer the Signal. A starship flies above a planet.";

type PageMetadataOptions = {
  title: string;
  description: string;
  path?: string;
  type?: "website" | "article";
  publishedTime?: string;
  shareImage?: { url: string; alt: string; type: "image/png" | "image/jpeg" };
};

export function pageMetadata({
  title,
  description,
  path = "/",
  type = "website",
  publishedTime,
  shareImage = { url: SHARE_IMAGE_URL, alt: SHARE_IMAGE_ALT, type: "image/jpeg" },
}: PageMetadataOptions): Metadata {
  const canonical = siteUrl(path);
  const fullTitle = `${title} | Sector Zero`;

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical,
      types: { "application/rss+xml": siteUrl("/news/") + "feed.xml" },
    },
    openGraph: {
      type,
      url: canonical,
      title: fullTitle,
      description,
      siteName: "Sector Zero",
      locale: "en_US",
      images: [
        {
          ...shareImage,
          width: 1200,
          height: 630,
        },
      ],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [
        {
          url: shareImage.url,
          alt: shareImage.alt,
        },
      ],
    },
  };
}
