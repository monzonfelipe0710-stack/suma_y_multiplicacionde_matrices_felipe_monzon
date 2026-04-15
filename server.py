import json
from http.server import BaseHTTPRequestHandler, HTTPServer
import os

class MatrixHandler(BaseHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_POST(self):
        if self.path == '/calcular':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8')
            
            try:
                data = json.loads(body)
                a = data.get('a', [])
                b = data.get('b', [])
                op = data.get('op', '')

                resultado = []

                if op == 'suma':
                    resultado = [[a[r][c] + b[r][c] for c in range(len(a[0]))] for r in range(len(a))]
                elif op == 'multiplicacion':
                    # Multiplicación de matrices en Python sin numpy
                    # rowsA = len(a), colsB = len(b[0]), colsA = len(a[0])
                    resultado = [[sum(a[r][k] * b[k][c] for k in range(len(a[0]))) 
                                  for c in range(len(b[0]))] for r in range(len(a))]
                else:
                    self.send_response(400)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({'error': 'Operación no válida'}).encode('utf-8'))
                    return

                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'resultado': resultado}).encode('utf-8'))
            except Exception as e:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'Datos inválidos o error en el servidor'}).encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()

    def do_GET(self):
        root = os.path.dirname(os.path.abspath(__file__))
        path = self.path
        if path == '/':
            path = '/index.html'

        file_path = os.path.join(root, path.lstrip('/'))
        
        if os.path.exists(file_path) and os.path.isfile(file_path):
            self.send_response(200)
            
            if file_path.endswith('.html'):
                self.send_header('Content-Type', 'text/html')
            elif file_path.endswith('.css'):
                self.send_header('Content-Type', 'text/css')
            elif file_path.endswith('.js'):
                self.send_header('Content-Type', 'text/javascript')
            
            self.end_headers()
            
            with open(file_path, 'rb') as f:
                self.wfile.write(f.read())
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b"Archivo no encontrado")

def run(server_class=HTTPServer, handler_class=MatrixHandler, port=5000):
    server_address = ('', port)
    httpd = server_class(server_address, handler_class)
    print(f'Servidor Python corriendo en http://localhost:{port}')
    httpd.serve_forever()

if __name__ == '__main__':
    run()
