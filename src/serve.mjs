// serve.mjs — 零依赖本地静态服务器（仅用于预览 dist/，不参与构建）
// 用法：npm run serve [-- --port 4173] [--dir dist]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCsp } from './build/csp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const argOf = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i !== -1 && argv[i + 1] ? argv[i + 1] : fallback;
};

const PORT = Number(argOf('port', process.env.PORT || 4173));
const DIR = path.resolve(ROOT, argOf('dir', 'dist'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

/** 预览用响应头：CSP 与 reports/csp-headers.txt 同源（由 site.json 推导），便于本地验证 CSP 不报错 */
const siteJsonPath = path.join(ROOT, 'content', 'site.json');
const siteForCsp = fs.existsSync(siteJsonPath) ? JSON.parse(fs.readFileSync(siteJsonPath, 'utf8')) : {};
const csp = buildCsp(siteForCsp);

const HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': csp.header,
};

if (!fs.existsSync(DIR)) {
  process.stderr.write(`✗ 产物目录不存在：${DIR}\n  请先运行 npm run build\n`);
  process.exit(1);
}

function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const abs = path.resolve(DIR, '.' + p);
  // 目录穿越防护
  if (abs !== DIR && !abs.startsWith(DIR + path.sep)) return null;
  if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) {
    const idx = path.join(abs, 'index.html');
    return fs.existsSync(idx) ? idx : null;
  }
  return fs.existsSync(abs) ? abs : null;
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...HEADERS, Allow: 'GET, HEAD' });
    res.end();
    return;
  }
  let file = resolveFile(req.url || '/');
  let status = 200;
  if (!file) {
    const notFound = path.join(DIR, '404.html');
    if (fs.existsSync(notFound)) { file = notFound; status = 404; }
    else {
      res.writeHead(404, { ...HEADERS, 'Content-Type': MIME['.html'] });
      res.end('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>404</title></head><body><h1>404</h1></body></html>');
      return;
    }
  }
  const ext = path.extname(file).toLowerCase();
  const body = fs.readFileSync(file);
  res.writeHead(status, {
    ...HEADERS,
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': body.length,
    'Cache-Control': 'no-cache',
  });
  res.end(req.method === 'HEAD' ? undefined : body);
});

server.listen(PORT, '127.0.0.1', () => {
  process.stdout.write(`▸ 预览服务已启动：http://127.0.0.1:${PORT}/\n  产物目录：${DIR}\n  按 Ctrl+C 停止\n`);
});
