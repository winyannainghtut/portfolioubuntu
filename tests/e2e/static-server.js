// Serves the exported site (out/) the way GitHub Pages does, for the Playwright tests
const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.join(__dirname, '..', '..', 'out');
const port = Number(process.env.PORT) || 4317;

const TYPES = {
    '.css': 'text/css',
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.pdf': 'application/pdf',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.txt': 'text/plain; charset=utf-8',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.xml': 'application/xml',
};

if (!fs.existsSync(path.join(root, 'index.html'))) {
    console.error('out/index.html not found: run `npm run build` first');
    process.exit(1);
}

http.createServer((request, response) => {
    const { pathname, search } = new URL(request.url, 'http://localhost');
    let file = path.join(root, decodeURIComponent(pathname));
    if (!file.startsWith(root)) {
        response.writeHead(403).end();
        return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        // Relative asset URLs depend on the trailing slash
        if (!pathname.endsWith('/')) {
            response.writeHead(301, { Location: `${pathname}/${search}` }).end();
            return;
        }
        file = path.join(file, 'index.html');
    }
    let status = 200;
    if (!fs.existsSync(file)) {
        status = 404;
        file = path.join(root, '404.html');
    }
    response.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
}).listen(port);
