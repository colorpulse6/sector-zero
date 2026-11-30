import type { ComponentPropsWithoutRef } from "react";
import { withBasePath } from "@/lib/basePath";
import GameImage from "@/components/mdx/GameImage";
import ModeTag from "@/components/mdx/ModeTag";
import Callout from "@/components/mdx/Callout";

function ArticleLink({ href, ...props }: ComponentPropsWithoutRef<"a">) {
  const url = href && href.startsWith("/") && !href.startsWith("//") ? withBasePath(href) : href;
  return <a {...props} href={url} />;
}

export const mdxComponents = {
  a: ArticleLink,
  GameImage,
  ModeTag,
  Callout,
};
