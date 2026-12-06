// Local preview server that mimics vercel.json ("cleanUrls": true): /map serves map.html.
//   node serve.mjs [root] [port]   (defaults: site root, 4242)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const port = Number(process.argv[3] || 4242);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.md': 'text/plain' };

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const base = path.join(root, path.normalize(url).replace(/^(\.\.[/\\])+/, ''));
  if (!base.startsWith(root)) { res.writeHead(403).end(); return; }
  const candidates = [base, base + '.html', path.join(base, 'index.html')];
  const file = candidates.find(f => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file) { res.writeHead(404, { 'content-type': 'text/plain' }).end('404'); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`));
