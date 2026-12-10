import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from jobfeed.feed import load, search


class JobsHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path != "/jobs":
            self.send_error(404)
            return

        params = parse_qs(parsed.query)
        city = params.get("city", [None])[0]
        query = params.get("q", [None])[0]
        fresher_only = params.get("fresher_only", ["true"])[0].lower() not in {"0", "false", "no"}

        jobs = search(load(), city=city, role_contains=query, fresher_only=fresher_only)
        body = json.dumps(jobs).encode("utf-8")

        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", 8000), JobsHandler).serve_forever()
