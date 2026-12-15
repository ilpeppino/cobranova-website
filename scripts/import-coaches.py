#!/usr/bin/env python3
"""Refresh the public CobraNova directory. Uses Python 3, FFmpeg and cwebp for approved portraits."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from datetime import datetime, timezone
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from tempfile import NamedTemporaryFile, TemporaryDirectory
import unicodedata
from urllib.parse import urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src/content/coaches"
BASE = "https://cobranova.nl"
DIRECTORY = BASE + "/coaches-en-bestuur/"
INDEX = BASE + "/wp-sitemap.xml"
EMAIL = re.compile(r"[a-z0-9._%+-]+@cobranova\.nl\b", re.I)
PLACEHOLDER = re.compile(r"(?:cnlzwr|placeholder|default-avatar|no-photo|cropped-cobranova)", re.I)
VOID = set("area base br col embed hr img input link meta param source track wbr".split())


@dataclass
class Element:
    tag: str
    attrs: dict = field(default_factory=dict)
    children: list = field(default_factory=list)

    def select(self, tag=None, cls=None, element_id=None):
        for child in self.children:
            if isinstance(child, str):
                continue
            if ((tag is None or child.tag == tag)
                    and (cls is None or cls in child.attrs.get("class", "").split())
                    and (element_id is None or element_id == child.attrs.get("id"))):
                yield child
            yield from child.select(tag, cls, element_id)

    def text(self, exclude=()) -> str:
        value = "".join(
            child if isinstance(child, str) else child.text(exclude)
            for child in self.children if isinstance(child, str) or child.tag not in exclude
        )
        return " ".join(value.split())


class Document(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.root = Element("document")
        self.stack = [self.root]
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        element = Element(tag, {key: value or "" for key, value in attrs})
        self.stack[-1].children.append(element)
        if tag not in VOID:
            self.stack.append(element)

    def handle_endtag(self, tag):
        for position in range(len(self.stack) - 1, 0, -1):
            if self.stack[position].tag == tag:
                del self.stack[position:]
                break

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def official_url(url):
    parsed = urlsplit(url)
    if parsed.scheme != "https" or parsed.netloc != "cobranova.nl":
        raise ValueError(f"Unexpected source URL: {url}")
    return parsed.path


class OfficialRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        official_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url, params=None, limit=2_000_000):
    official_url(url)
    headers = {"User-Agent": "Mozilla/5.0 (CobraNova directory prototype import)"}
    body = None
    if params is not None:
        headers["X-Requested-With"] = "XMLHttpRequest"
        body = urlencode(params).encode()
    request = Request(url, data=body, headers=headers)
    with build_opener(OfficialRedirects()).open(request, timeout=20) as response:
        payload = response.read(limit + 1)
    if len(payload) > limit:
        raise ValueError(f"Response exceeds size limit: {url}")
    return payload


def html(url):
    return fetch(url).decode("utf-8")


def unique(values):
    return list(dict.fromkeys(values))


def identity(name):
    return unicodedata.normalize("NFC", name).casefold()


def slug(name):
    latin = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", latin.lower()).strip("-")


def emails(element):
    links = (link.attrs.get("href", "") for link in element.select("a"))
    return unique(EMAIL.findall(" ".join([element.text(), *links]).lower()))


def read_cards(root):
    cards = []
    for element in root.select(cls="coach-card"):
        photo = next(element.select("img"), None)
        source = next((photo.attrs.get(key) for key in ("data-src", "data-lazy-src", "src")
                       if photo.attrs.get(key, "").startswith(BASE + "/")), None) if photo else None
        if photo and not source:
            for key in ("data-srcset", "srcset"):
                candidates = [item.strip().split()[0] for item in photo.attrs.get(key, "").split(",") if item.strip()]
                source = next((url for url in reversed(candidates) if url.startswith(BASE + "/")), None)
                if source:
                    break
        if source:
            official_url(source)
        cards.append({
            "name": next(element.select("p", "h3")).text(),
            "roles": unique(badge.text() for badge in element.select(cls="role-badge")),
            "teams": unique(badge.text() for badge in element.select(cls="team-badge") if badge.text() != "Geen team"),
            "emails": emails(element),
            "imageSourceUrl": source,
        })
    return cards


def directory_page(url):
    markup = html(url)
    root = Document(markup).root
    grid = next(root.select(element_id="coachesGrid"))
    more = next(root.select("button", element_id="loadMore"))
    return markup, root, read_cards(grid), int(more.attrs["data-max"])


def sitemap(url):
    return [element.text for element in ET.fromstring(fetch(url)).iter() if element.tag.endswith("}loc")]


def detail(url):
    root = Document(html(url)).root
    article = next(root.select("main"))
    for card in article.select(cls="card-body"):
        title = next(card.select("h2", "card-title"), None)
        if title:
            # The club's profile template embeds the entry body inside its card.
            # Remove the heading, self-link and published contact line from biography copy.
            body = card.text(exclude=("h2", "a"))
            bio = re.sub(r"(?:e-?mail:\s*)?" + EMAIL.pattern, "", body, flags=re.I).strip(" .,:;|")
            return url, title.text(), bio or None, emails(card)
    raise ValueError("No matching public profile card")


def portrait_for(record, override, include_published=False):
    source = record["imageSourceUrl"]
    kind = "missing" if not source else "placeholder" if PLACEHOLDER.search(urlsplit(source).path) else "permission-unconfirmed"
    approved = override.get("portrait")
    if not approved and (kind != "permission-unconfirmed" or not include_published):
        return {"sourceUrl": source, "status": kind, "localPath": None}
    original = approved["sourceUrl"] if approved else source
    if not official_url(original).startswith("/wp-content/uploads/") or (approved and not approved["permission"]):
        raise ValueError("An approved portrait needs a club upload URL and a permission record.")
    local = approved["localPath"] if approved else f"/images/coaches/{record['id']}.webp"
    if not re.fullmatch(r"/images/coaches/[a-z0-9-]+\.webp", local):
        raise ValueError(f"Invalid WebP delivery path: {local}")
    masters = ROOT / "graphics/source/masters/coaches"
    destination = ROOT / "public" / local.lstrip("/")
    master = masters / Path(urlsplit(original).path).name
    if not master.exists() or not destination.exists():
        masters.mkdir(parents=True, exist_ok=True)
        destination.parent.mkdir(parents=True, exist_ok=True)
        payload = fetch(original, limit=15_000_000)
        with TemporaryDirectory(dir=masters) as work, TemporaryDirectory(dir=destination.parent) as delivery:
            photo = Path(work) / master.name
            scaled = Path(work) / "scaled.png"
            optimized = Path(delivery) / destination.name
            photo.write_bytes(payload)
            subprocess.run([
                "ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(photo), "-frames:v", "1",
                "-vf", "scale=w='min(720,iw)':h=-2", "-map_metadata", "-1",
                str(scaled),
            ], check=True, timeout=30)
            subprocess.run([
                "cwebp", "-quiet", "-q", "84", "-metadata", "none", str(scaled), "-o", str(optimized),
            ], check=True, timeout=30)
            optimized.replace(destination)
            photo.replace(master)
    return {
        "sourceUrl": source, "status": "approved" if approved else "official-published", "localPath": local,
        "originalUrl": original, "permission": approved["permission"] if approved else "Prototype use. Public redistribution rights unconfirmed.",
    }


def refresh(output, include_published=False):
    markup, root, first, maximum = directory_page(DIRECTORY)
    if not first or not 1 <= maximum <= 30:
        raise ValueError(f"Unexpected directory pagination: {maximum}")
    coverage = {"directoryPages": [], "dynamicPages": [], "filters": [], "profileSitemaps": [],
                "profilesChecked": 0, "inaccessible": [], "discrepancies": []}
    by_name = {}
    overrides = json.loads((DATA / "overrides.json").read_text())
    confirmed_profiles = {entry["profileUrl"]: key for key, entry in overrides.items() if entry.get("profileUrl")}
    option_values = {}
    for key in ("coach_role", "coach_team"):
        dropdown = next(root.select("select", element_id=key))
        option_values[key] = {node.attrs["value"]: node.text() for node in dropdown.select("option") if node.attrs["value"]}
    coverage["filterOptions"] = option_values

    ajax = json.loads(re.search(r"var cnCoaches\s*=\s*(\{[^\n]+?\})\s*;", markup)[1])
    ajax_url = ajax["ajax_url"]

    def dynamic(page, **filters):
        body = dict(action="filter_coaches", security=ajax["nonce"], paged=page,
                    coach_name="", coach_role="", coach_team="") | filters
        result = json.loads(fetch(ajax_url, body))["data"]
        return read_cards(Document(result["html"]).root), int(result["max"])

    def audit(url, inspect):
        try:
            return inspect()
        except (OSError, ValueError, KeyError, TypeError, StopIteration, ET.ParseError) as error:
            coverage["inaccessible"].append({"url": url, "reason": str(error)})
            return None

    for page in range(1, maximum + 1):
        url = DIRECTORY if page == 1 else f"{DIRECTORY}page/{page}/"
        if page == 1:
            cards = first
        else:
            _, _, cards, reported_maximum = directory_page(url)
            if reported_maximum != maximum or not cards:
                raise ValueError(f"Unexpected unfiltered results at {url}")
        coverage["directoryPages"].append({"url": url, "records": len(cards)})
        for card in cards:
            entry = by_name.setdefault(identity(card["name"]), {
                "id": slug(card["name"]), "name": card["name"], "roles": [], "teams": [], "emails": [],
                "directoryUrls": [], "imageSourceUrl": None, "profileUrls": [], "biography": None,
            })
            for key in ("roles", "teams", "emails"):
                entry[key] = unique(entry[key] + card[key])
            entry["directoryUrls"] = unique(entry["directoryUrls"] + [url])
            source = card["imageSourceUrl"]
            if source and (not entry["imageSourceUrl"] or PLACEHOLDER.search(entry["imageSourceUrl"])):
                entry["imageSourceUrl"] = source
        checked = audit(f"{ajax_url} (page {page})", lambda: dynamic(page))
        if checked:
            coverage["dynamicPages"].append({"page": page, "records": len(checked[0]), "maximum": checked[1]})
            if checked != (cards, maximum):
                coverage["discrepancies"].append(f"HTML and AJAX results differ on page {page}")

    for key, sample in (("coach_name", first[0]["name"]), ("coach_role", "tc"), ("coach_team", "v14-1")):
        options = option_values.get(key)
        value = sample if options is None or sample in options else next(iter(options))
        url = DIRECTORY + "?" + urlencode({key: value})
        numbered = audit(url, lambda: directory_page(url))
        checked = audit(f"{ajax_url} ({key}={value})", lambda: dynamic(1, **{key: value}))
        if numbered and checked:
            matches = (numbered[2], numbered[3]) == checked
            coverage["filters"].append({"url": url, "recordsOnFirstPage": len(checked[0]), "pages": checked[1], "matchesAjax": matches})
            if not matches:
                coverage["discrepancies"].append(f"HTML and AJAX results differ for {url}")

    profile_sitemaps = [url for url in sitemap(INDEX)
                        if re.fullmatch(r"/wp-sitemap-posts-coaches-\d+\.xml", official_url(url))]
    if not profile_sitemaps:
        raise ValueError("No coach profile sitemap found.")
    profiles = []
    for url in profile_sitemaps:
        listed = sitemap(url)
        coverage["profileSitemaps"].append({"url": url, "profiles": len(listed)})
        profiles.extend(url for url in listed if re.fullmatch(r"/coaches/[^/]+/", official_url(url)))
    with ThreadPoolExecutor(max_workers=4) as pool:
        for report in pool.map(lambda url: audit(url, lambda: detail(url)), unique(profiles)):
            if not report:
                continue
            url, name, bio, contacts = report
            coverage["profilesChecked"] += 1
            entry = by_name.get(identity(name))
            if not entry:
                coverage["discrepancies"].append(f"No directory card for profile: {url}")
                continue
            entry["id"] = confirmed_profiles.get(url, entry["id"])
            entry["profileUrls"].append(url)
            entry["emails"] = unique(entry["emails"] + contacts)
            entry["biography"] = entry["biography"] or bio
    entries = list(by_name.values())
    if len({entry["id"] for entry in entries}) != len(entries):
        raise ValueError("Directory names produce conflicting IDs.")
    def fetch_portrait(entry):
        return portrait_for(entry, overrides.get(entry["id"], {}), include_published)

    with ThreadPoolExecutor(max_workers=4) as executor:
        for entry, result in zip(entries, executor.map(fetch_portrait, entries)):
            entry["portrait"] = result
            del entry["imageSourceUrl"]
    for entry_id in overrides.keys() - {entry["id"] for entry in entries}:
        coverage["discrepancies"].append(f"Manual override has no current directory entry: {entry_id}")
    coverage["inaccessible"].sort(key=lambda entry: entry["url"])
    snapshot = {
        "version": 1, "extractedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sourceUrl": DIRECTORY, "recordCount": len(entries),
        "missingFields": {key: sum(not entry[key] for entry in entries)
                          for key in ("name", "roles", "teams", "emails", "biography", "profileUrls")},
        "portraits": {status: sum(entry["portrait"]["status"] == status for entry in entries)
                      for status in ("approved", "official-published", "placeholder", "missing", "permission-unconfirmed")},
        "coverage": coverage, "records": entries,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent, delete=False) as pending:
        json.dump(snapshot, pending, indent=2, ensure_ascii=False)
        pending.write("\n")
    staged = Path(pending.name)
    staged.chmod(0o644)
    staged.replace(output)
    print(json.dumps({key: value for key, value in snapshot.items() if key != "records"}, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DATA / "directory.json")
    parser.add_argument("--public-portraits", action="store_true", help="Install published club portraits for prototype use.")
    args = parser.parse_args()
    refresh(args.output, args.public_portraits or args.output.resolve() == (DATA / "directory.json").resolve())
