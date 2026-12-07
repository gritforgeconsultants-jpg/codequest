"""Run python launch.py to play on this computer."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import webbrowser
with ThreadingHTTPServer(('127.0.0.1', 8765), partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent))) as server:
    print('CodeQuest is running at http://127.0.0.1:8765/ — press Ctrl+C to stop.')
    webbrowser.open('http://127.0.0.1:8765/')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
