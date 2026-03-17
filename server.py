from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


HOST = "127.0.0.1"
PORT = 8010


def main() -> None:
    app_dir = Path(__file__).resolve().parent
    url = f"http://{HOST}:{PORT}/index.html"
    handler = partial(SimpleHTTPRequestHandler, directory=str(app_dir))

    with ThreadingHTTPServer((HOST, PORT), handler) as server:
        print("Wareki/Seireki app started.")
        print(f"Open: {url}")
        print("Press Ctrl + C to stop.")

        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")


if __name__ == "__main__":
    main()
