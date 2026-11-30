"""Verify the static marketing export with Python's standard library. Run after next build."""

import json
import os
import struct
import unittest
from collections import defaultdict
from datetime import date
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree


PUBLIC = "https://colorpulse6.github.io/sector-zero/site/"
GAME = "https://colorpulse6.github.io/sector-zero/"
LOCAL = "https://preview.invalid"
SITEMAP_TAG = "{http://www.sitemaps.org/schemas/sitemap/0.9}"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.title = []
        self.h1 = []
        self.schemas = []
        self.meta = defaultdict(list)
        self.links = defaultdict(list)
        self.anchors = []
        self.images = []
        self.scripts = []
        self.ids = set()
        self.dates = []
        self.in_head = False
        self.capture = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "head":
            self.in_head = True
        elif tag == "title" and self.in_head:
            self.capture = ("title", self.title, [])
        elif tag == "h1":
            self.capture = ("h1", self.h1, [])
        elif tag == "script" and a.get("type") == "application/ld+json":
            self.capture = ("script", self.schemas, [])
        elif tag == "script" and a.get("src"):
            self.scripts.append(a["src"])
        elif tag == "meta" and self.in_head:
            self.meta[a.get("property") or a.get("name")].append(a.get("content", ""))
        elif tag == "link" and self.in_head:
            for rel in a.get("rel", "").split():
                self.links[rel].append(a)
        elif tag == "a":
            self.anchors.append(a.get("href", ""))
        elif tag == "img":
            self.images.append(a)
        elif tag == "time" and "datetime" in a:
            self.dates.append(a["datetime"])

    def handle_data(self, data):
        if self.capture:
            self.capture[2].append(data)

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False
        if self.capture and tag == self.capture[0]:
            _, target, parts = self.capture
            target.append("".join(parts).strip())
            self.capture = None


def jpeg_size(path):
    """Read the dimensions of a baseline or progressive share JPEG."""
    with path.open("rb") as image:
        if image.read(2) != b"\xff\xd8":
            raise ValueError(f"Invalid JPEG signature in {path}")
        while image.read(1) == b"\xff":
            marker = image.read(1)
            length = int.from_bytes(image.read(2), "big")
            if length < 2:
                break
            if marker in (b"\xc0", b"\xc2"):
                frame = image.read(5)
                return int.from_bytes(frame[3:5], "big"), int.from_bytes(frame[1:3], "big")
            image.seek(length - 2, 1)
    raise ValueError(f"No supported JPEG frame in {path}")


class StaticExportTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = Path(os.environ.get("SITE_SEO_EXPORT_ROOT", Path(__file__).resolve().parents[1] / "out"))
        if not (cls.root / "index.html").is_file():
            raise AssertionError(f"Build the site first. No static export at {cls.root}")
        # Inventory the real relative names. An insensitive macOS disk could
        # otherwise hide a URL that only fails on the Pages host.
        cls.files = {p.relative_to(cls.root).as_posix() for p in cls.root.rglob("*") if p.is_file()}
        routes = sorted(p.removesuffix("index.html") for p in cls.files if p.endswith("/index.html") or p == "index.html")
        cls.pages = {route: Page(cls.root / route / "index.html") for route in routes if route != "404/"}
        cls.articles = {route for route in cls.pages if route.startswith("news/") and route != "news/"}
        script = next(src for src in cls.pages[""].scripts if "/_next/" in src)
        cls.mount = os.environ.get("SITE_EXPORT_MOUNT", script.split("/_next/", 1)[0]).rstrip("/")
        cls.share_url = PUBLIC + "images/sector-zero-share.jpg"

    def only(self, values):
        self.assertEqual(len(values), 1, f"Expected a single value, found {values!r}")
        return values[0]

    def test_sitemap_and_robots_cover_indexable_html(self):
        tree = ElementTree.parse(self.root / "sitemap.xml")
        self.assertEqual(tree.getroot().tag, SITEMAP_TAG + "urlset")
        locations = [e.text for e in tree.findall(f"{SITEMAP_TAG}url/{SITEMAP_TAG}loc")]
        self.assertCountEqual(locations, [PUBLIC + route for route in self.pages])
        self.assertTrue({"", "about/", "news/", "coming-soon/", "guides/ashfall/"} <= self.pages.keys())
        rules = RobotFileParser()
        rules.parse((self.root / "robots.txt").read_text().splitlines())
        self.assertEqual(rules.site_maps(), [PUBLIC + "sitemap.xml"])
        for url in locations:
            self.assertTrue(rules.can_fetch("Googlebot", url), url)

    def test_each_page_has_unique_titles_descriptions_and_self_canonical(self):
        titles, descriptions = set(), set()
        for route, page in self.pages.items():
            with self.subTest(route=route):
                title = self.only(page.title)
                description = self.only(page.meta["description"])
                self.assertTrue(title and description)
                self.assertNotIn(title, titles)
                self.assertNotIn(description, descriptions)
                titles.add(title)
                descriptions.add(description)
                self.assertEqual(self.only(page.links["canonical"])["href"], PUBLIC + route)
                self.assertTrue(self.only(page.h1))
                for value in page.meta["robots"] + page.meta["googlebot"]:
                    self.assertFalse({"noindex", "none"} & set(value.lower().replace(",", " ").split()))

    def test_social_cards_match_the_page_and_image(self):
        self.assertEqual(jpeg_size(self.root / "images/sector-zero-share.jpg"), (1200, 630))
        for route, page in self.pages.items():
            with self.subTest(route=route):
                title, description = self.only(page.title), self.only(page.meta["description"])
                url, mime = self.share_url, "image/jpeg"
                card = route + "share.png"
                if route in self.articles and card in self.files:
                    url, mime = PUBLIC + card, "image/png"
                    with (self.root / card).open("rb") as handle:
                        header = handle.read(24)
                    self.assertEqual(header[:8], b"\x89PNG\r\n\x1a\n")
                    self.assertEqual(header[12:16], b"IHDR")
                    self.assertEqual(struct.unpack(">II", header[16:24]), (1200, 630))
                expected = {
                    "og:url": PUBLIC + route, "og:site_name": "Sector Zero", "og:locale": "en_US",
                    "og:type": "article" if route in self.articles else "website",
                    "og:title": title, "og:description": description, "og:image": url,
                    "og:image:type": mime, "og:image:width": "1200", "og:image:height": "630",
                    "twitter:card": "summary_large_image", "twitter:title": title,
                    "twitter:description": description, "twitter:image": url,
                }
                for key, value in expected.items():
                    self.assertEqual(self.only(page.meta[key]), value, key)
                alt = self.only(page.meta["og:image:alt"])
                self.assertTrue(alt.strip())
                self.assertEqual(self.only(page.meta["twitter:image:alt"]), alt)

    def target(self, route, href):
        """Resolve a URL exactly as a request under the preview's mount would."""
        self.assertTrue(href)
        url = urljoin(f"{LOCAL}{self.mount}/{route}", href)
        target = urlsplit(url)
        if url.startswith(PUBLIC):
            relative = target.path.removeprefix(urlsplit(PUBLIC).path)
        elif target.netloc == urlsplit(LOCAL).netloc:
            self.assertTrue(target.path.startswith(self.mount + "/"), f"{href} escapes {self.mount}/ on {route}")
            relative = target.path.removeprefix(self.mount + "/")
        else:
            return None
        return unquote(relative), unquote(target.fragment)

    def test_internal_links_reach_every_page_and_images_load(self):
        reachable, pending = {""}, [""]
        while pending:
            route = pending.pop()
            page = self.pages[route]
            for href in page.anchors:
                target = self.target(route, href)
                if target is None:
                    continue
                destination, fragment = target
                if destination in self.pages:
                    if fragment:
                        self.assertIn(fragment, self.pages[destination].ids, href)
                    if destination not in reachable:
                        reachable.add(destination)
                        pending.append(destination)
                else:
                    self.assertIn(destination, self.files, f"{route} links to {href}")
            for image in page.images:
                self.assertIn("alt", image)
                if not image["alt"].strip():
                    self.assertEqual(image.get("aria-hidden"), "true", image["src"])
                target = self.target(route, image["src"])
                self.assertIsNotNone(target, image["src"])
                self.assertIn(target[0], self.files, image["src"])
        self.assertEqual(reachable, self.pages.keys())

    def test_game_schema_and_play_link_point_to_their_own_destinations(self):
        home = self.pages[""]
        game = self.only([node for node in map(json.loads, home.schemas) if node.get("@type") == "VideoGame"])
        self.assertEqual(game["url"], PUBLIC)
        self.assertEqual(game["description"], self.only(home.meta["description"]))
        self.assertEqual(game["image"], self.only(home.meta["og:image"]))
        self.assertEqual(game["mainEntityOfPage"], PUBLIC)
        self.assertEqual(game["author"]["@id"], "https://nichalasbarnes.com/#person")
        self.assertEqual(game["potentialAction"]["@type"], "PlayAction")
        self.assertEqual(game["potentialAction"]["target"], GAME)
        self.assertIn(GAME, home.anchors)

    def test_article_schema_matches_the_visible_article(self):
        for route in self.articles:
            with self.subTest(route=route):
                page = self.pages[route]
                post = self.only([n for n in map(json.loads, page.schemas) if n.get("@type") == "BlogPosting"])
                self.assertEqual(post["headline"], self.only(page.h1))
                self.assertEqual(post["url"], PUBLIC + route)
                self.assertEqual(post["description"], self.only(page.meta["description"]))
                self.assertEqual(post["datePublished"], self.only(page.dates))
                self.assertEqual(post["datePublished"], self.only(page.meta["article:published_time"]))
                self.assertTrue(post["image"].startswith(PUBLIC))
                self.assertIn(post["image"].removeprefix(PUBLIC), self.files)

    def test_feed_matches_the_news_archive_and_is_discoverable(self):
        feed_url = PUBLIC + "news/feed.xml"
        channel = ElementTree.parse(self.root / "news/feed.xml").find("channel")
        self.assertEqual(channel.findtext("link"), PUBLIC + "news/")
        self.assertEqual(channel.find("{http://www.w3.org/2005/Atom}link").get("href"), feed_url)
        for page in self.pages.values():
            rss = [link for link in page.links["alternate"] if link.get("type") == "application/rss+xml"]
            self.assertEqual(self.only(rss)["href"], feed_url)
        urls, dates = [], []
        for item in channel.findall("item"):
            url = item.findtext("link")
            self.assertTrue(url.startswith(PUBLIC))
            route = url.removeprefix(PUBLIC)
            self.assertIn(route, self.articles)
            page = self.pages[route]
            self.assertEqual(url, item.findtext("guid"))
            self.assertEqual(item.findtext("title"), self.only(page.h1))
            self.assertEqual(item.findtext("description"), self.only(page.meta["description"]))
            published = parsedate_to_datetime(item.findtext("pubDate"))
            self.assertEqual(published.date(), date.fromisoformat(self.only(page.dates)))
            urls.append(url)
            dates.append(published)
        self.assertCountEqual(urls, [PUBLIC + route for route in self.articles])
        self.assertEqual(dates, sorted(dates, reverse=True))

    def test_error_document_is_excluded_from_indexing(self):
        page = Page(self.root / "404.html")
        self.assertTrue(self.only(page.title))
        self.assertIn("noindex", page.meta["robots"])
        self.assertFalse(page.links["canonical"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
