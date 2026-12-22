"""Local server for development: like `python3 -m http.server`, but tells the
browser not to cache anything, so a normal refresh always shows the latest files.
Usage: python3 scripts/serve.py [port]   (serves the folder it is run from)"""
import http.server
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
http.server.ThreadingHTTPServer(("127.0.0.1", port), NoCacheHandler).serve_forever()
