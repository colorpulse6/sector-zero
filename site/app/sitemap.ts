import type { MetadataRoute } from "next";
import { getAllSlugs } from "@/lib/posts";
import { siteUrl } from "@/lib/siteUrls";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/about/", "/coming-soon/", "/guides/ashfall/", "/news/"];
  const articles = getAllSlugs().map((slug) => `/news/${slug}/`);
  return [...routes, ...articles].map((path) => ({ url: siteUrl(path) }));
}
