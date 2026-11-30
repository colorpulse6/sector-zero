export const MARKETING_SITE_URL =
  "https://colorpulse6.github.io/sector-zero/site";
export const GAME_URL = "https://colorpulse6.github.io/sector-zero/";

export function siteUrl(path = ""): string {
  if (!path || path === "/") {
    return `${MARKETING_SITE_URL}/`;
  }

  const normalizedPath = `/${path.replace(/^\/+/, "").replace(/\/+$/, "")}/`;
  return `${MARKETING_SITE_URL}${normalizedPath}`;
}
