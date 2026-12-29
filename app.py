"""Local web server for the Prim teaching app.

Run:  python app.py      (python3 on Debian), then use the browser tab.

GET  /...        files from the static/ folder
POST /api/run    {"n": 3, "edges": [[0,1,4], ...], "start": 0}
                 -> {"steps": [...], "code": [...], "lines": {step: [line numbers]}}
"""
import inspect
import json
import re
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from learner import pick
from prim import prim

HOST, PORT = "127.0.0.1", 8000     # only reachable from this computer
STATIC = Path(__file__).parent / "static"
MAX_VERTICES = 200                 # app only; test mode (prim.py) has no limit
MAX_EDGES = 2000                   # each step stores a full snapshot


def code_info():
    """Return the source of prim() and the lines belonging to each step."""
    code = [line.rstrip("\n") for line in inspect.getsourcelines(prim)[0]]
    lines = {"start": [], "stale": [], "add": [], "update": []}
    for number, line in enumerate(code):       # numbers are indexes into code
        comment = line.partition("#")[2]
        for tag in re.findall(r"\[(\w+)\]", comment):
            if tag in lines:
                lines[tag].append(number)
    return code, lines


def read_request(data):
    """Check the graph and start vertex; return (n, adj, start)."""
    n, edges, start = data["n"], data["edges"], data.get("start", 0)

    if type(n) is not int or not 1 <= n <= MAX_VERTICES:
        raise ValueError(f"n must be between 1 and {MAX_VERTICES}")
    if type(start) is not int or not 0 <= start < n:
        raise ValueError("start is not a vertex")
    if len(edges) > MAX_EDGES:
        raise ValueError("too many edges")

    adj = [[] for _ in range(n)]
    for u, v, w in edges:
        if not all(type(x) is int for x in (u, v, w)):
            raise ValueError("edges must contain whole numbers")
        if not (0 <= u < n and 0 <= v < n):
            raise ValueError("edge uses an unknown vertex")
        adj[u].append((v, w))
        adj[v].append((u, w))
    return n, adj, start


def run_prim(data):
    """Run prim() and return everything the step-by-step mode needs."""
    n, adj, start = read_request(data)
    steps = []
    prim(n, adj, first=start, steps=steps)
    code, lines = code_info()
    return {"steps": steps, "code": code, "lines": lines}


def run_pick(data):
    """Check one choice in the learner-driven mode."""
    n, adj, start = read_request(data)
    picks, choice = data.get("picks") or [start], data.get("choice")
    numbers = picks + ([] if choice is None else list(choice))
    if not all(type(v) is int and 0 <= v < n for v in numbers):
        raise ValueError("unknown vertex")
    if picks[0] != start or len(set(picks)) != len(picks):
        raise ValueError("invalid list of picks")
    if choice is not None and (len(choice) != 2 or
                               choice[1] not in [b for b, _ in adj[choice[0]]]):
        raise ValueError("no such edge")
    return pick(n, adj, picks, choice)


class Handler(SimpleHTTPRequestHandler):
    # Set explicitly: some Windows setups report a wrong type for .js files.
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".css": "text/css"}

    def end_headers(self):
        # Make the browser check for new files after we change the app.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        handlers = {"/api/run": run_prim, "/api/pick": run_pick}
        if self.path not in handlers:
            self.send_error(404)
            return
        try:
            length = int(self.headers["Content-Length"])
            result, status = handlers[self.path](json.loads(self.rfile.read(length))), 200
        except (KeyError, TypeError, ValueError) as error:
            result, status = {"error": str(error)}, 400

        body = json.dumps(result).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main():
    handler = partial(Handler, directory=str(STATIC))
    server = ThreadingHTTPServer((HOST, PORT), handler)
    url = f"http://{HOST}:{PORT}/learn.html"
    print(f"Open {url}  (Ctrl+C to stop)")
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()


if __name__ == "__main__":
    main()
