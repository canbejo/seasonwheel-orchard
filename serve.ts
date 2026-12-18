// Local static HTTP server for playtesting and screenshot capture (Node 22+ stdlib).
// Usage: node serve.ts  (or PORT=4173 node serve.ts)

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = dirname(fileURLToPath(import.meta.url));
const GAME_DIR = resolve(ROOT_DIR, 'game');
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number.parseInt(process.env.PORT || '4173', 10);

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

const server = createServer((req, res) => {
  let relPath: string;
  try {
    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    relPath = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }
  if (relPath.includes('\0')) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }
  if (relPath === '/' || relPath === '') relPath = '/index.html';

  const absPath = resolve(GAME_DIR, `.${relPath}`);
  // Separator-aware prefix check: a sibling like game-evil/ must not pass.
  if (absPath !== GAME_DIR && !absPath.startsWith(GAME_DIR + sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let isFile = false;
  try {
    isFile = existsSync(absPath) && statSync(absPath).isFile();
  } catch {
    isFile = false;
  }
  if (!isFile) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  const ext = extname(absPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const body = readFileSync(absPath);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  });
  res.end(body);
});

server.listen(PORT, HOST, () => {
  console.log(`SEASONWHEEL ORCHARD serving game/ at http://${HOST}:${PORT}/`);
});
