# Sector Zero marketing site SEO

## Session log · Madrid

- 30 Nov, 21:48. Created `codex/site-seo-20261201` from committed `6e14072`. The primary checkout had 64 modified or untracked paths. Their combined status, names and SHA-256 values produced fingerprint `26d71bb2647d291915ad00cb9d6f5a707559b5c51ee3742b2071ea07ccf877a8`.
- 30 Nov, 21:50. Public HTTP checks found 200s on both the browser game and marketing home. Marketing Home, About, News, and a sample article shared the same title and description. Their static heads lacked a canonical URL and social card tags. The game root had the old space-shooter description. The marketing robots file, sitemap and the host's root robots file each returned 404.
- The Pages workflow mounts separate exports at `/sector-zero/` (game) and `/sector-zero/site/` (marketing). The candidate keeps the two destinations distinct and can describe their relationship from the marketing site. The game's own HTML and the host's root robots file belong to separate scopes. Production crawling and indexing can only be observed after a separately authorized release.
- 30 Nov, 21:56. The Pages-path production export and all seven static SEO checks passed on the four sections and eight articles. Each has a unique title, description, canonical, OG and Twitter card in the HTML. The 1200 × 630 share image uses the project’s existing art. The news previews and screenshots now have descriptions. The decorative maker mark leaves the adjacent creator name as the link text.
- The first sandboxed build could not download Inter from Google Fonts. A network-enabled baseline build succeeded. The candidate keeps its Latin variable font locally with the upstream SIL license. A second production build succeeded without font network access.
