const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
    // Enable CORS for simple usage
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.method === 'POST' && req.url === '/calcular') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const { a, b, op } = data;
                
                let resultado = [];
                
                if (op === 'suma') {
                    for (let r = 0; r < a.length; r++) {
                        let fila = [];
                        for (let c = 0; c < a[0].length; c++) {
                            fila.push(a[r][c] + b[r][c]);
                        }
                        resultado.push(fila);
                    }
                } else if (op === 'multiplicacion') {
                    for (let r = 0; r < a.length; r++) {
                        let fila = [];
                        for (let c = 0; c < b[0].length; c++) {
                            let sum = 0;
                            for (let k = 0; k < a[0].length; k++) {
                                sum += a[r][k] * b[k][c];
                            }
                            fila.push(sum);
                        }
                        resultado.push(fila);
                    }
                } else {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Operación no válida' }));
                    return;
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ resultado }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Data invalida' }));
            }
        });
        return;
    }

    // Server static files (HTML, CSS, JS)
    let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
    let extname = path.extname(filePath);
    let contentType = 'text/html';
    switch (extname) {
        case '.js': contentType = 'text/javascript'; break;
        case '.css': contentType = 'text/css'; break;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(404);
            res.end('Archivo no encontrado');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });

});

server.listen(PORT, () => {
    console.log(`Servidor NodeJS corriendo en http://localhost:${PORT}`);
});
