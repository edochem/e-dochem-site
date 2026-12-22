// load.mjs — 读取 content/ 下全部 JSON；解析失败给出文件路径与位置（V01）
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
export const CONTENT_DIR = path.join(ROOT, 'content');
export const DIST_DIR = path.join(ROOT, 'dist');
export const DIST_PREVIEW_DIR = path.join(ROOT, 'dist-preview');
export const REPORTS_DIR = path.join(ROOT, 'reports');
export const SRC_DIR = path.join(ROOT, 'src');

export const LANGS = ['en', 'es', 'ar', 'ja', 'ko'];

/**
 * 读取并解析一个 JSON 文件。失败时抛出带「文件路径 + 行列位置」的错误。
 */
export function readJson(relPath) {
  const abs = path.join(CONTENT_DIR, relPath);
  let raw;
  try {
    raw = fs.readFileSync(abs, 'utf8');
  } catch (e) {
    const err = new Error(`[V01] 无法读取文件：content/${relPath} —— ${e.code || e.message}`);
    err.rule = 'V01';
    err.file = `content/${relPath}`;
    throw err;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    // JSON.parse 的 message 形如 "Unexpected token } in JSON at position 123"（Node 22 还会给出行列）
    const m = /position\s+(\d+)/i.exec(e.message);
    let loc = '';
    if (m) {
      const pos = Number(m[1]);
      const before = raw.slice(0, pos);
      const line = before.split('\n').length;
      const col = pos - before.lastIndexOf('\n');
      loc = `（第 ${line} 行，第 ${col} 列，字节偏移 ${pos}）`;
    }
    const err = new Error(`[V01] JSON 语法错误：content/${relPath}${loc} —— ${e.message}`);
    err.rule = 'V01';
    err.file = `content/${relPath}`;
    throw err;
  }
}

/**
 * 读取全部内容文件。返回 { site, industries, products, locales }。
 * 任一文件缺失 / 语法错误 → 抛出（由 build.mjs 汇总为 V01 阻断）。
 */
export function loadAll() {
  const site = readJson('site.json');
  const industries = readJson('industries.json');
  const products = readJson('products.json');
  const locales = {};
  for (const lang of LANGS) {
    locales[lang] = readJson(`locales/${lang}.json`);
  }
  return { site, industries, products, locales };
}
