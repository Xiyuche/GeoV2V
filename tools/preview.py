#!/usr/bin/env python3
"""Serve the self-contained project page on localhost with correct MIME types."""
import argparse
import errno
import functools
import http.server
import pathlib
import socketserver
import urllib.request
import webbrowser
from range_http import RangeRequestHandler

parser = argparse.ArgumentParser()
parser.add_argument("--port", type=int, default=8765)
parser.add_argument("--no-open", action="store_true")
args = parser.parse_args()
root = pathlib.Path(__file__).resolve().parents[1]
url = f"http://127.0.0.1:{args.port}/"
class Handler(RangeRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".vtt": "text/vtt", ".webp": "image/webp", ".mp4": "video/mp4", ".js": "text/javascript"}
    def log_message(self, format, *args):
        if args and "404" in str(args):
            super().log_message(format, *args)
class PreviewServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True
handler = functools.partial(Handler, directory=str(root))
try:
    server = PreviewServer(("127.0.0.1", args.port), handler)
except OSError as exc:
    if exc.errno != errno.EADDRINUSE:
        raise
    try:
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        with opener.open(url, timeout=3) as response:
            is_geov2v = "GeoV2V" in response.read(8192).decode("utf-8", errors="replace")
    except Exception:
        is_geov2v = False
    if not is_geov2v:
        parser.exit(1, f"Port {args.port} is used by another service. Run with --port 8770.\n")
    print(f"GeoV2V preview is already running: {url}", flush=True)
    if not args.no_open:
        webbrowser.open(url)
    raise SystemExit(0)
with server:
    print(f"GeoV2V local preview: {url}", flush=True)
    if not args.no_open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
