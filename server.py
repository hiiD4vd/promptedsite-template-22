"""Serve the production build locally: npm run build && python3 server.py."""
import argparse
import functools
import http.server
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8080)
args = parser.parse_args()
directory = Path(__file__).resolve().parent / 'dist'
if not (directory / 'index.html').exists():
    parser.error('Build the website first with: npm run build')
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=directory)
with http.server.ThreadingHTTPServer(('127.0.0.1', args.port), handler) as server:
    print(f'Monument Studio: http://127.0.0.1:{args.port}', flush=True)
    server.serve_forever()
