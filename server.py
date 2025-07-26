import http.server
import socketserver

ADDRESS = "0.0.0.0"
PORT = 8000

Handler = http.server.SimpleHTTPRequestHandler

if __name__ == "__main__":
    with socketserver.TCPServer((ADDRESS, PORT), Handler) as httpd:
        print(f"Serving at http://{ADDRESS}:{PORT}")
        httpd.serve_forever()
