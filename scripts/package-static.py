#!/usr/bin/env python3
"""Copy the Next static export and make asset URLs relative to each HTML file."""

import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "out"
DEST = Path("/cursor/stores/self/bet-on-yourself-static")

LOCAL_ROOTS = (
    "/_next/",
    "/manifest.webmanifest",
    "/favicon.ico",
    "/icon-192.png",
    "/icon-512.png",
    "/apple-touch-icon.png",
    "/file.svg",
    "/globe.svg",
    "/next.svg",
    "/vercel.svg",
    "/window.svg",
)


def prefix_for(html: Path) -> str:
    depth = len(html.relative_to(DEST).parts) - 1
    return "../" * depth if depth else "./"


def rewrite_html(text: str, prefix: str) -> str:
    for needle in LOCAL_ROOTS:
        text = text.replace(needle, prefix + needle[1:])
    boot = f'<script>self.TURBOPACK_CHUNK_BASE_PATH="{prefix}_next/";</script>'
    if "TURBOPACK_CHUNK_BASE_PATH" not in text:
        text = text.replace("<head>", "<head>" + boot, 1)
    return text


def rewrite_manifest(path: Path) -> None:
    data = json.loads(path.read_text())
    data["start_url"] = "./"
    data["scope"] = "./"
    for icon in data.get("icons", []):
        src = icon.get("src", "")
        if src.startswith("/"):
            icon["src"] = "." + src
    path.write_text(json.dumps(data, indent=2) + "\n")


def copy_bytes(src: str, dst: str) -> None:
    shutil.copyfile(src, dst)


def main() -> None:
    if not (SOURCE / "index.html").is_file():
        sys.exit("missing out/index.html; run npm run build first")
    try:
        shutil.copytree(SOURCE, DEST, copy_function=copy_bytes, dirs_exist_ok=True)
    except shutil.Error as err:
        # The agent store rejects metadata updates. The file bytes are already copied.
        print(f"copy metadata skipped ({len(err.args[0])} notices)")
    for html in DEST.rglob("*.html"):
        prefix = prefix_for(html)
        html.write_text(rewrite_html(html.read_text(), prefix))
    manifest = DEST / "manifest.webmanifest"
    if manifest.is_file():
        rewrite_manifest(manifest)
    index = DEST / "index.html"
    text = index.read_text()
    if 'src="/_next/' in text or 'href="/_next/' in text:
        sys.exit("index.html still has absolute /_next paths")
    if 'TURBOPACK_CHUNK_BASE_PATH="./_next/"' not in text:
        sys.exit("index.html is missing the relative chunk base")
    print(f"packaged {DEST}")


if __name__ == "__main__":
    main()
