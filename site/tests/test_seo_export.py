"""Black-box SEO checks for the static Sector Zero marketing export.

Run after ``yarn build`` from ``site/``.  The test reads only ``out/`` so it
checks the HTML and assets that GitHub Pages will receive, including all MDX
articles discovered through the generated sitemap.
"""

from __future__ import annotations

import os
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import xml.etree.ElementTree as ET


PRODUCTION_ORIGIN = "https://colorpulse6.github.io"
PRODUCTION_MOUNT = "/sector-zero/site"
GAME_URL = "https://colorpulse6.github.io/sector-zero/"


class DocumentParser(HTMLParser):
    """Capture the small SEO-oriented subset of a static page."""

    def __init__(self) -> None:
        super().__init__()
        self.meta: list[dict[str, str]] = []
        self.links: list[dict[str, str]] = []
        self.images: list[dict[str, str]] = []
        self.json_ld: list[str] = []
        self.title_parts: list[str] = []
        self.title_count = 0
        self.title_in_head = False
        self._in_head = False
        self._in_title = False
        self._in_json_ld = False
        self._json_ld_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = {key.lower(): value or "" for key, value in attrs}
        if tag == "head":
            self._in_head = True
        elif tag == "title":
            self._in_title = True
            self.title_count += 1
            self.title_in_head = self._in_head
        elif tag == "meta":
            attributes["_in_head"] = str(self._in_head).lower()
            self.meta.append(attributes)
        elif tag == "link":
            attributes["_in_head"] = str(self._in_head).lower()
            self.links.append(attributes)
        elif tag == "img":
            self.images.append(attributes)
        elif tag == "script" and attributes.get("type") == "application/ld+json":
            self._in_json_ld = True
            self._json_ld_parts = []

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title_parts.append(data)
        if self._in_json_ld:
            self._json_ld_parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "head":
            self._in_head = False
        elif tag == "title":
            self._in_title = False
        if tag == "script" and self._in_json_ld:
            self.json_ld.append("".join(self._json_ld_parts))
            self._in_json_ld = False


def export_root() -> Path:
    configured = os.environ.get("SITE_SEO_EXPORT_ROOT")
    root = Path(configured) if configured else Path(__file__).resolve().parents[1] / "out"
    if not root.is_dir():
        raise AssertionError(f"Static export not found at {root}. Run yarn build first.")
    return root.resolve()


def route_from_url(url: str) -> str:
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.netloc != "colorpulse6.github.io":
        raise AssertionError(f"Sitemap contains a non-production URL: {url}")
    if not parsed.path.startswith(f"{PRODUCTION_MOUNT}/"):
        raise AssertionError(f"Sitemap URL is outside the marketing mount: {url}")
    return parsed.path.removeprefix(PRODUCTION_MOUNT).strip("/")


def html_path(root: Path, route: str) -> Path:
    return root / route / "index.html" if route else root / "index.html"


def jpeg_size(path: Path) -> tuple[int, int]:
    """Read JPEG dimensions without Pillow or an image-processing dependency."""
    data = path.read_bytes()
    if not data.startswith(b"\xff\xd8"):
        raise AssertionError(f"Share image is not a JPEG: {path}")
    offset = 2
    while offset < len(data):
        if data[offset] != 0xFF:
            offset += 1
            continue
        marker = data[offset + 1]
        offset += 2
        if marker in {0xD8, 0xD9}:
            continue
        length = int.from_bytes(data[offset:offset + 2], "big")
        if marker in {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}:
            return (
                int.from_bytes(data[offset + 5:offset + 7], "big"),
                int.from_bytes(data[offset + 3:offset + 5], "big"),
            )
        offset += length
    raise AssertionError(f"No JPEG frame header found in {path}")


def metadata_values(document: DocumentParser, attribute: str, name: str) -> list[dict[str, str]]:
    return [
        tag for tag in document.meta
        if tag.get(attribute, "").lower() == name.lower()
    ]


def one_metadata_value(document: DocumentParser, attribute: str, name: str) -> str:
    tags = metadata_values(document, attribute, name)
    if len(tags) != 1:
        raise AssertionError(f"Expected exactly one {attribute}={name} tag, found {len(tags)}")
    if tags[0].get("_in_head") != "true":
        raise AssertionError(f"{attribute}={name} must be in the head")
    return normalize_text(tags[0].get("content", ""))


def normalize_text(value: str) -> str:
    return " ".join(value.split())


class StaticExportSeoTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.root = export_root()
        cls.robots = (cls.root / "robots.txt").read_text(encoding="utf-8")
        sitemap_path = cls.root / "sitemap.xml"
        cls.sitemap = ET.fromstring(sitemap_path.read_text(encoding="utf-8"))
        cls.urls = [element.text for element in cls.sitemap.iter() if element.tag.endswith("loc")]
        if any(url is None for url in cls.urls):
            raise AssertionError("Sitemap contains an empty location")
        cls.routes = [route_from_url(url) for url in cls.urls]
        cls.exported_routes = sorted(
            path.parent.relative_to(cls.root).as_posix()
            for path in cls.root.rglob("index.html")
        )
        cls.exported_routes = ["" if route == "." else route for route in cls.exported_routes]
        cls.exported_routes = [route for route in cls.exported_routes if route != "404"]

    def document(self, route: str) -> DocumentParser:
        path = html_path(self.root, route)
        self.assertTrue(path.is_file(), f"Sitemap route has no static page: {path}")
        parser = DocumentParser()
        parser.feed(path.read_text(encoding="utf-8"))
        return parser

    def test_robots_points_crawlers_to_the_site_sitemap(self) -> None:
        self.assertIn("user-agent: *", self.robots.lower())
        self.assertIn(f"sitemap: {PRODUCTION_ORIGIN}{PRODUCTION_MOUNT}/sitemap.xml", self.robots.lower())

    def test_sitemap_covers_the_site_and_discovers_its_articles(self) -> None:
        self.assertEqual(len(self.urls), len(set(self.urls)), "Sitemap contains duplicate URLs")
        self.assertGreaterEqual(len(self.urls), 5, "Expected home, sections and at least one article")
        self.assertEqual(len(self.routes), len(set(self.routes)), "Sitemap contains duplicate routes")
        for route in ("", "about", "coming-soon", "news"):
            self.assertIn(route, self.routes)
        self.assertTrue(any(route.startswith("news/") for route in self.routes), "No news articles discovered")

    def test_sitemap_matches_every_exported_public_page(self) -> None:
        self.assertEqual(
            set(self.routes),
            set(self.exported_routes),
            "Sitemap must describe every exported index page. Generated 404 documents are not index pages.",
        )

    def test_every_sitemap_page_has_unique_complete_share_metadata(self) -> None:
        titles: set[str] = set()
        descriptions: set[str] = set()
        share_image = f"{PRODUCTION_ORIGIN}{PRODUCTION_MOUNT}/images/sector-zero-share.jpg"

        for route in self.routes:
            with self.subTest(route=route):
                document = self.document(route)
                title = normalize_text("".join(document.title_parts))
                description = one_metadata_value(document, "name", "description")
                canonical_tags = [
                    link for link in document.links
                    if link.get("rel", "").lower() == "canonical"
                ]
                expected = f"{PRODUCTION_ORIGIN}{PRODUCTION_MOUNT}/" if not route else f"{PRODUCTION_ORIGIN}{PRODUCTION_MOUNT}/{route}/"

                self.assertTrue(title, "Missing title")
                self.assertEqual(document.title_count, 1, "Expected exactly one title")
                self.assertTrue(document.title_in_head, "Title must be in the head")
                self.assertTrue(description, "Missing meta description")
                self.assertEqual(len(canonical_tags), 1, "Expected exactly one canonical")
                self.assertEqual(canonical_tags[0].get("_in_head"), "true", "Canonical must be in the head")
                self.assertEqual(canonical_tags[0].get("href"), expected, "Canonical must be the page's own public URL")
                self.assertEqual(one_metadata_value(document, "property", "og:url"), expected)
                self.assertEqual(one_metadata_value(document, "property", "og:title"), title)
                self.assertEqual(one_metadata_value(document, "property", "og:description"), description)
                self.assertEqual(one_metadata_value(document, "property", "og:image"), share_image)
                self.assertEqual(one_metadata_value(document, "property", "og:image:width"), "1200")
                self.assertEqual(one_metadata_value(document, "property", "og:image:height"), "630")
                self.assertEqual(one_metadata_value(document, "property", "og:image:type"), "image/jpeg")
                self.assertTrue(one_metadata_value(document, "property", "og:image:alt"))
                self.assertEqual(one_metadata_value(document, "name", "twitter:card"), "summary_large_image")
                self.assertEqual(one_metadata_value(document, "name", "twitter:title"), title)
                self.assertEqual(one_metadata_value(document, "name", "twitter:description"), description)
                self.assertEqual(one_metadata_value(document, "name", "twitter:image"), share_image)
                self.assertTrue(one_metadata_value(document, "name", "twitter:image:alt"))
                self.assertNotIn(title, titles, "Page title must be unique")
                self.assertNotIn(description, descriptions, "Page description must be unique")
                titles.add(title)
                descriptions.add(description)

    def test_share_image_is_accessible_and_1200_by_630(self) -> None:
        path = self.root / "images" / "sector-zero-share.jpg"
        self.assertTrue(path.is_file(), "Missing public share image")
        self.assertEqual(jpeg_size(path), (1200, 630))

    def test_exported_images_are_reachable_and_have_meaningful_alternatives(self) -> None:
        for route in self.routes:
            with self.subTest(route=route):
                for image in self.document(route).images:
                    source = image.get("src", "")
                    self.assertTrue(source, "Image has no source")
                    parsed = urlparse(source)
                    if parsed.netloc == "colorpulse6.github.io":
                        self.assertTrue(parsed.path.startswith(f"{PRODUCTION_MOUNT}/"), source)
                        asset = self.root / parsed.path.removeprefix(f"{PRODUCTION_MOUNT}/")
                    elif parsed.path.startswith(f"{PRODUCTION_MOUNT}/"):
                        asset = self.root / parsed.path.removeprefix(f"{PRODUCTION_MOUNT}/")
                    elif not parsed.scheme:
                        asset = self.root / source.lstrip("/")
                    else:
                        continue
                    self.assertTrue(asset.is_file(), f"Missing exported image asset: {source}")
                    if image.get("alt", "") == "":
                        self.assertEqual(image.get("aria-hidden"), "true", f"Decorative image needs aria-hidden=true: {source}")

    def test_home_schema_distinguishes_marketing_page_from_playable_game(self) -> None:
        import json

        schema_values = [json.loads(value) for value in self.document("").json_ld]
        game = next((value for value in schema_values if value.get("@type") == "VideoGame"), None)
        self.assertIsNotNone(game, "Missing VideoGame JSON-LD")
        self.assertEqual(game["url"], f"{PRODUCTION_ORIGIN}{PRODUCTION_MOUNT}/")
        self.assertEqual(game["mainEntityOfPage"], f"{PRODUCTION_ORIGIN}{PRODUCTION_MOUNT}/")
        self.assertNotEqual(game["url"], GAME_URL)
        play_action = game.get("potentialAction", {})
        self.assertEqual(play_action.get("@type"), "PlayAction")
        self.assertEqual(play_action.get("target"), GAME_URL)


if __name__ == "__main__":
    unittest.main(verbosity=2)
