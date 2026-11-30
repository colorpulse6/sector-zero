import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getAllPosts, getPostBySlug } from "@/lib/posts";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().filter(post => post.shareCapture).map(post => ({ slug: post.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post?.shareCapture) return new Response(null, { status: 404 });

  // The OG renderer accepts PNG and JPEG. Its source is one of the site's
  // original captures, while the article loads the smaller WebP.
  const source = path.resolve("public", "." + post.shareCapture);
  if (!source.startsWith(path.resolve("public/images") + path.sep) || !/\.(png|jpe?g)$/i.test(source)) {
    throw new Error(`Invalid share capture for ${slug}: ${post.shareCapture}`);
  }
  const capture = await readFile(source);
  const type = source.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
  const image = `data:${type};base64,${capture.toString("base64")}`;
  const [heading, ...rest] = post.title.split(" - ");
  const subtitle = rest.join(" - ");

  return new ImageResponse(
    <div style={{
      display: "flex", alignItems: "center", width: "100%", height: "100%", padding: "40px 64px",
      backgroundColor: "#0a1722", backgroundImage: "linear-gradient(110deg, #07121a, #162b35)",
      color: "#f0f7fa",
    }}>
      <div style={{ display: "flex", flex: 1, flexDirection: "column", paddingRight: 48 }}>
        <div style={{ fontSize: 27, letterSpacing: 5, color: "#9adce7", marginBottom: 32 }}>SECTOR ZERO</div>
        <div style={{ fontSize: heading.length > 36 ? 48 : 64, lineHeight: 1.08 }}>{heading}</div>
        {subtitle && <div style={{ fontSize: 34, lineHeight: 1.14, color: "#c2d6df", marginTop: 14 }}>{subtitle}</div>}
        <div style={{ fontSize: 22, color: "#9adce7", marginTop: 36 }}>{post.date}</div>
      </div>
      <img src={image} alt={post.heroAlt} width={365} height={550} style={{ objectFit: "contain" }} />
    </div>,
    { width: 1200, height: 630 }
  );
}
