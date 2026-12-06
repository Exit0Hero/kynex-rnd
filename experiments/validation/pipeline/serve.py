"""Local-only static server for the headless pose runners (run.html, vrun.html).
POST /save?name=<file>[&dir=<folder>] writes the request body to out/<file>, or to <folder>/<file>
when a folder is given (used by vrun.html to store decoded video frames). Both names are reduced
to a single safe path component, so nothing can be written outside this directory.
   python serve.py [port]"""
import http.server, os, re, sys
from urllib.parse import urlparse, parse_qs

ROOT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
SAFE = re.compile(r"[^A-Za-z0-9._-]")


def safe(part):
    part = SAFE.sub("_", os.path.basename(part or ""))
    if part in ("", ".", ".."):
        raise ValueError("bad name")
    return part


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def do_POST(self):
        q = parse_qs(urlparse(self.path).query)
        try:
            name = safe(q["name"][0])
            folder = safe(q["dir"][0]) if "dir" in q else "out"
        except (KeyError, ValueError):
            self.send_response(400); self.end_headers(); return
        os.makedirs(os.path.join(ROOT, folder), exist_ok=True)
        body = self.rfile.read(int(self.headers["Content-Length"]))
        with open(os.path.join(ROOT, folder, name), "wb") as fh:
            fh.write(body)
        self.send_response(200); self.end_headers(); self.wfile.write(b"ok")


http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8765), H).serve_forever()
