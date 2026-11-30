import { getAllPosts } from "@/lib/posts";
import { siteUrl } from "@/lib/siteUrls";

export const dynamic = "force-static";

function xmlText(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function GET() {
  const newsUrl = siteUrl("/news/");
  const items = getAllPosts().map((post) => {
    const url = siteUrl(`/news/${post.slug}/`);
    return `    <item>
      <title>${xmlText(post.title)}</title>
      <link>${xmlText(url)}</link>
      <guid isPermaLink="true">${xmlText(url)}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${xmlText(post.summary)}</description>
    </item>`;
  });

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Sector Zero development news</title>
    <link>${newsUrl}</link>
    <atom:link href="${newsUrl}feed.xml" rel="self" type="application/rss+xml"/>
    <description>Dispatches from the development of Sector Zero.</description>
    <language>en</language>
${items.join("\n")}
  </channel>
</rss>\n`;

  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
