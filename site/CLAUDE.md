# Sector Zero Site — Development Guide

## Purpose

Static companion website for the Sector Zero game. Deployed to GitHub Pages at:

- **Site**: `https://colorpulse6.github.io/sector-zero/site/`
- **Live game**: `https://colorpulse6.github.io/sector-zero/`

## Tech Stack

| Technology | Version |
|---|---|
| Next.js | 15 (static export) |
| React | 19 |
| TypeScript | 5.x |
| Tailwind CSS | 4 |
| gray-matter | 4 (MDX frontmatter parsing) |
| next-mdx-remote/rsc | 5 (MDX rendering in RSC) |

## Directory Structure

```
site/
├── app/                     # Next.js App Router pages
│   ├── about/               # About the game
│   ├── coming-soon/         # Ashfall colony overview and future plans
│   ├── news/                # News index + [slug] dynamic route
│   ├── guides/ashfall/      # First-colony guide for browser players
│   ├── globals.css          # Global styles + @theme tokens
│   ├── layout.tsx           # Root layout (Nav, Footer)
│   └── page.tsx             # Homepage (hero, modes, news preview)
├── components/              # Reusable UI components
│   ├── mdx/                 # MDX-specific components
│   │   ├── Callout.tsx      # Highlighted callout box
│   │   ├── GameImage.tsx    # Captioned image for posts
│   │   └── ModeTag.tsx      # Colored tag pill (NEW MODE, etc.)
│   ├── mdx-components.tsx   # MDX component registry
│   ├── CtaButton.tsx        # Call-to-action link button
│   ├── Footer.tsx           # Site footer
│   ├── HudSection.tsx       # Section wrapper with HUD label
│   ├── ModeCard.tsx         # Card for game mode display
│   ├── Nav.tsx              # Top navigation
│   └── NewsItem.tsx         # News post preview card
├── lib/
│   └── posts.ts             # MDX post loading utilities (gray-matter)
├── data/
│   ├── modes.ts             # Game mode definitions
│   └── posts.ts             # Re-exports or post metadata (if used)
├── content/
│   └── posts/               # MDX news/update posts
│       └── *.mdx
└── public/
    └── images/              # Static image assets
        ├── modes/           # Mode hero images
        ├── bosses/          # Boss screenshots
        ├── colony/          # Colony system screenshots
        ├── enemies/         # Enemy screenshots
        └── ui/              # UI screenshots
```

## Adding a New News Post

1. Create a `.mdx` file in `content/posts/` with frontmatter:

   ```mdx
   ---
   title: "Your Post Title"
   slug: your-post-slug
   date: 2026-04-07
   tag: NEW MODE
   summary: "One-sentence summary shown on the news index."
   heroImage: /images/modes/your-image.webp
   shareCapture: /images/modes/your-image.png
   heroWidth: 470
   heroHeight: 771
   heroAlt: "Describe what the player can see in this capture."
   ---

   Post body here. Use MDX components as needed.

   <GameImage src="/images/modes/your-image.webp" caption="Caption text" alt="Visual description" />
   ```

2. Add hero image to `public/images/modes/` (or the appropriate subdirectory under `public/images/`).

3. Use MDX components in the post body:
   - `<GameImage src="..." caption="..." alt="..." />` — captioned screenshot
   - `<ModeTag label="NEW MODE" />` — colored tag pill
   - `<Callout>Important note here.</Callout>` — highlighted callout box

   The optional `shareCapture` is an original PNG or JPEG under `public/images/`. The export combines the capture with the post headline for link previews. A post without this field uses the branded site card.

   Write internal Markdown links as site paths such as `/guides/ashfall/`. Use the full public game URL for play links.

4. Run the export checks below. The post contributes its title, summary, publication date and screenshot to the page, sitemap and news feed.

## Styling Conventions

All design tokens are defined in the `@theme` block in `app/globals.css`.

### Color Tokens

| Token | Value | Use |
|---|---|---|
| `--color-deep` | `#0a0e17` | Page background |
| `--color-deep-lighter` | `#0f1520` | Card backgrounds |
| `--color-cyan-accent` | `#00f0ff` | Primary accent, borders |
| `--color-purple-accent` | `#7800ff` | Secondary accent |
| `--color-text-primary` | `#e0e6ed` | Body text |
| `--color-text-muted` | `rgba(0,240,255,0.5)` | Labels, secondary text |
| `--color-danger-accent` | `#ff3366` | Warnings, alerts |
| `--color-border-hud` | `rgba(0,240,255,0.15)` | Subtle HUD borders |
| `--color-border-purple` | `rgba(120,0,255,0.4)` | News/content borders |

### Utility Classes

| Class | Use |
|---|---|
| `.hud-label` | Section labels in monospace uppercase (e.g. `// MODES`) |
| `.mode-card` | Game mode card with HUD border and hover glow |
| `.news-accent` | Purple left-border accent for news items |
| `.cta-button` | Monospace uppercase link button with cyan border |

## Available Components

| Component | Location | Description |
|---|---|---|
| `Nav` | `components/Nav.tsx` | Top navigation bar |
| `Footer` | `components/Footer.tsx` | Site footer |
| `HudSection` | `components/HudSection.tsx` | Section wrapper with HUD label |
| `CtaButton` | `components/CtaButton.tsx` | CTA link button |
| `ModeCard` | `components/ModeCard.tsx` | Game mode display card |
| `NewsItem` | `components/NewsItem.tsx` | News post preview |
| `GameImage` | `components/mdx/GameImage.tsx` | Captioned image (MDX only) |
| `ModeTag` | `components/mdx/ModeTag.tsx` | Tag pill (MDX only) |
| `Callout` | `components/mdx/Callout.tsx` | Highlighted callout (MDX only) |

## Build Commands

```bash
yarn dev        # Start dev server (Turbopack)
yarn build      # Production build (static export)
yarn lint       # Run ESLint
```

## Verify the public export

From `site/`, use the Pages mount when building a release candidate.

```sh
NEXT_PUBLIC_BASE_PATH=/sector-zero/site yarn build
SITE_EXPORT_MOUNT=/sector-zero/site yarn test:seo
```

The test uses Python 3.9+ and reads the built `out/` directory. A plain `yarn build` creates a root-mounted preview. Its metadata still names the public URLs. Run the same checks with `SITE_EXPORT_MOUNT="" yarn test:seo` for that build.

News posts in `content/posts/` generate article pages, news cards, sitemap entries and the RSS feed at `/news/feed.xml`. When adding a standalone page, give it route metadata and a link from an existing page, then include its path in `app/sitemap.ts`. `lib/siteUrls.ts` defines the public marketing and play destinations. The 1200 × 630 JPEG in `public/images/sector-zero-share.jpg` supplies the share card.

## Hosting

GitHub Actions builds the game and the site separately. The Pages workflow takes the game export for `/sector-zero/` and the marketing export for `/sector-zero/site/`. A local export can verify page files, links and metadata. Publishing requires a separate release action.

The project's `robots.txt` and footer both link to the marketing sitemap. Host-wide crawl policy is served from `https://colorpulse6.github.io/robots.txt`. If the host owner wants automatic sitemap discovery there, they can add the absolute marketing sitemap URL. [Google's robots.txt location rules](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec#file-location)

## Future Features

- **Playable embeds**: iframe or React canvas components embedding the game build directly on the site
- **Comments**: Giscus (GitHub Discussions-based, zero backend required) on news posts
- **Email subscriptions**: client-side form wired to Buttondown or Resend for update announcements
