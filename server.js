const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8000;

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf'
};

const server = http.createServer((req, res) => {
    // Normalizar a URL para evitar navegação fora da raiz
    let safeUrl = path.normalize(req.url.split('?')[0]).replace(/^(\.\.[\/\\])+/, '');
    if (safeUrl === '/' || safeUrl === '\\') {
        safeUrl = '/index.html';
    }

    let filePath = path.join(__dirname, safeUrl);
    let extname = path.extname(filePath).toLowerCase();

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            // Se for rota não encontrada, tenta index.html ou 404
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end('<h1>404 — Página não encontrada</h1><p><a href="/">Voltar para o MrGlass</a></p>');
            return;
        }

        res.writeHead(200, {
            'Content-Type': MIME_TYPES[extname] || 'application/octet-stream',
            'Cache-Control': 'public, max-age=3600'
        });

        fs.createReadStream(filePath).pipe(res);
    });
});

server.listen(PORT, () => {
    console.log(`🚀 Mr. Glass E-Commerce rodando na porta ${PORT}`);
});
