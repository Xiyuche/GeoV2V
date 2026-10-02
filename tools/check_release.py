#!/usr/bin/env python3
"""Validate and optionally export the public project-page allowlist."""
import argparse
import hashlib
import json
import pathlib
import re
import sys
import zipfile
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

ROOT = pathlib.Path(__file__).resolve().parents[1]
PUBLIC_FILES = {
    "index.html", "styles.css", "app.js", "favicon.svg", ".nojekyll",
    "README.md", "CITATION.cff", ".gitignore", ".gitattributes", "preview.command",
    "404.html", "robots.txt", "sitemap.xml"
}
PUBLIC_DIRS = {"assets", "film", "tools", "docs"}
FILM_FILES = {"index.html", "player.css", "poster.jpg", "captions-en.vtt",
              "captions-zh.vtt", "geov2v-en.srt", "geov2v-zh.srt",
              "storyboard.json", "production.md", "narration.md"}
PUBLIC_TOOLS = {"check_release.py", "publish_reviewed.py", "preview.py", "range_http.py"}
GEOMETRY_NOTICES = {"assets/geometry/NOTICE.md", "assets/geometry/LICENSE-WAYMO-CODE.txt",
                    "assets/geometry/main-result/README.md"}

def public_files():
    result = []
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT)
        # The production checkout is intentionally richer than the online release.
        # Raw scans require registered Waymo access and never enter a public export.
        if rel.parts[:2] == ("assets", "geometry") and str(rel) not in GEOMETRY_NOTICES:
            continue
        if rel.parts[0] == "film" and (len(rel.parts) != 2 or rel.name not in FILM_FILES):
            continue
        if rel.parts[0] == "tools" and (len(rel.parts) != 2 or rel.name not in PUBLIC_TOOLS):
            continue
        if any(p.startswith(".") and p not in {".nojekyll", ".gitignore", ".gitattributes"} for p in rel.parts):
            continue
        if any(p in {"node_modules", "__pycache__", ".render-venv", ".frame-cache"} for p in rel.parts):
            continue
        if path.name.startswith("shot-") or path.name == "contact-sheet.png" or path.suffix == ".pyc":
            continue
        if str(rel) in PUBLIC_FILES or rel.parts[0] in PUBLIC_DIRS:
            result.append(path)
    return result

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
        self.ids = []
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if values.get("id"):
            self.ids.append(values["id"])
        for key in ("src", "href", "poster", "data-figure", "data-src"):
            if values.get(key):
                self.refs.append(values[key])

def validate():
    files = public_files()
    included = {p.resolve() for p in files}
    errors = []
    for page in (p for p in files if p.suffix == ".html"):
        parser = References()
        parser.feed(page.read_text())
        if len(parser.ids) != len(set(parser.ids)):
            errors.append(f"Duplicate HTML id: {page.relative_to(ROOT)}")
        for ref in parser.refs:
            split = urlsplit(ref)
            if split.scheme or split.netloc:
                continue
            if not split.path:
                if split.fragment and unquote(split.fragment) not in parser.ids:
                    errors.append(f"Missing page anchor: {page.name}: {ref}")
                continue
            resolved = (page.parent / unquote(split.path)).resolve()
            if not resolved.is_relative_to(ROOT):
                errors.append(f"Reference leaves public root: {page.name}: {ref}")
            elif not resolved.exists():
                errors.append(f"Missing local reference: {page.name}: {ref}")
            elif resolved.is_file() and resolved not in included:
                errors.append(f"Reference excluded from public export: {page.name}: {ref}")
            elif resolved.is_dir() and (resolved / "index.html").resolve() not in included:
                errors.append(f"Directory has no exported index: {page.name}: {ref}")
            if split.fragment and (not split.path or resolved == page.resolve()) and unquote(split.fragment) not in parser.ids:
                errors.append(f"Missing page anchor: {page.name}: {ref}")
    manifest_path = ROOT / "assets/manifest.json"
    manifest = json.loads(manifest_path.read_text())
    for item in manifest.get("clips", []):
        path = ROOT / item["path"]
        if not path.is_file():
            errors.append(f"Missing result clip: {item['path']}")
        elif hashlib.sha256(path.read_bytes()).hexdigest() != item["sha256"]:
            errors.append(f"Result hash differs from source manifest: {item['path']}")
    required = ["assets/papers/geov2v-author-manuscript.pdf",
                "assets/papers/supplementary.pdf",
                "assets/video/geov2v-explainer.mp4",
                "film/poster.jpg", "film/captions-en.vtt", "film/captions-zh.vtt",
                "film/storyboard.json", "film/production.md", "film/narration.md"]
    for rel in required:
        if not (ROOT / rel).is_file():
            errors.append(f"Missing deliverable: {rel}")
    for path in files:
        if path.stat().st_size >= 100_000_000:
            errors.append(f"Individual file exceeds conservative GitHub upload limit: {path.relative_to(ROOT)}")
        if path.is_symlink():
            errors.append(f"Symlink must not be published: {path.relative_to(ROOT)}")
    report = {
        "status": "pass" if not errors else "fail",
        "scope": "Static online release; excludes raw point arrays, authoring experiments, private code, local history and arXiv rights documents",
        "errors": errors,
        "file_count": len(files),
        "total_bytes": sum(f.stat().st_size for f in files),
        "files": [{"path": str(f.relative_to(ROOT)), "bytes": f.stat().st_size,
                   "sha256": hashlib.sha256(f.read_bytes()).hexdigest()} for f in files]
    }
    return report, files

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--archive", type=pathlib.Path)
    parser.add_argument("--report", type=pathlib.Path)
    args = parser.parse_args()
    report, files = validate()
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(json.dumps(report, indent=2) + "\n")
    print(f"GeoV2V public release: {report['status']} · {len(files)} files · {report['total_bytes']/1024**2:.1f} MiB")
    for error in report["errors"]:
        print(error, file=sys.stderr)
    if report["errors"]:
        return 1
    if args.archive:
        args.archive.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(args.archive, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
            for path in files:
                archive.write(path, str(path.relative_to(ROOT)))
        with zipfile.ZipFile(args.archive) as archive:
            if archive.testzip() is not None:
                raise RuntimeError("Archive integrity check failed")
        print(f"Exported and checked: {args.archive.resolve()}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
