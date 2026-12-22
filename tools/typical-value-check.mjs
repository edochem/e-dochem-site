// typical-value-check.mjs — 「典型值不得录入」全量比对工具（site-spec §5.4.7）
//
// ⚠ 独立工具，**不属于构建**：E09 规定构建不得读取 content/source/。
// 用法：npm run check:typical
//
// 判定逻辑（§5.4.7）：
//   1. 解析源文档：按 `### 1.N` 切分产品节，定位 `| Test item | Specification | Typical result | Test method |` 表
//      （个别产品有 2 张表 —— 多变体产品已拆分为独立条目）。
//   2. 建立映射：用节标题行的 CAS 号（正则 \d{2,7}-\d{2}-\d）与 products.json 的 cas 做包含匹配。
//   3. 正向校验（典型值未泄漏）：遍历该节全部 Typical result 值，在该产品的**全部字段**
//      （products.json 条目 + 语言包 product.<slug> 子树 + dict 标签）中做**全等匹配**。
//      命中且该字符串**不在** Specification 列 → 不合规；命中但同时能在 Specification 列逐字找到 → 合法
//      （源文档中限值与典型值可能恰好相同，判定依据是「能否在 Specification 列逐字找到」）。
//   4. 反向校验（录入保真）：每个 specs[].value 必须能在该节 Specification 列逐字找到。
//   5. 行数校验：该节 Test item 表行数之和 vs 映射产品 specs[] 行数之和。
//   6. 输出 reports/typical-value-check.txt。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_MD = path.join(ROOT, 'content', 'source', 'product-technical-documentation-en.md');
const PRODUCTS = path.join(ROOT, 'content', 'products.json');
const LOCALES_DIR = path.join(ROOT, 'content', 'locales');
const OUT = path.join(ROOT, 'reports', 'typical-value-check.txt');

const CAS_RE = /\d{2,7}-\d{2}-\d/g;
const TABLE_HEAD = /^\|\s*Test item\s*\|\s*Specification\s*\|\s*Typical result\s*\|\s*Test method\s*\|/;
const SECTION_RE = /^###\s+(\d+)\.(\d+)\s+(.*)$/;

// --------------------------------------------------------------------------- 解析源文档
const md = fs.readFileSync(SRC_MD, 'utf8');
const lines = md.split('\n');

/** @type {{sec:string,name:string,header:string,cas:string[],rows:{item:string,spec:string,typical:string,method:string}[]}[]} */
const sections = [];
let cur = null;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const m = line.match(SECTION_RE);
  if (m) {
    cur = { sec: `${m[1]}.${m[2]}`, name: m[3].trim(), header: '', cas: [], rows: [], fieldValues: [] };
    sections.push(cur);
    for (let j = i + 1; j < Math.min(i + 8, lines.length); j++) {
      if (lines[j].trim() !== '') { cur.header = lines[j].trim(); break; }
    }
    cur.cas = [...new Set(cur.header.match(CAS_RE) || [])];
    continue;
  }
  if (!cur) continue;
  // Field 表（Appearance / Specification standard / Chemical formula / CAS No. / Molecular weight）
  // —— 这些值同样是源文档的合法来源（§5.4.7 录入规范表），典型值恰好与之相同时不判为泄漏。
  if (/^\|\s*Field\s*\|\s*Value\s*\|/.test(line)) {
    let j = i + 1;
    if (lines[j] && /^\|\s*---/.test(lines[j])) j++;
    for (; j < lines.length; j++) {
      const row = lines[j];
      if (!row.trim().startsWith('|')) break;
      const cells = row.split('|').slice(1, -1).map((c) => c.trim());
      if (cells.length >= 2) cur.fieldValues.push(cells[1]);
    }
    i = j - 1;
    continue;
  }
  if (TABLE_HEAD.test(line)) {
    // 跳过表头与分隔行，读取数据行
    let j = i + 1;
    if (lines[j] && /^\|\s*---/.test(lines[j])) j++;
    for (; j < lines.length; j++) {
      const row = lines[j];
      if (!row.trim().startsWith('|')) break;
      const cells = row.split('|').slice(1, -1).map((c) => c.trim());
      if (cells.length < 4) continue;
      cur.rows.push({ item: cells[0], spec: cells[1], typical: cells[2], method: cells[3] });
    }
    i = j - 1;
  }
}

const productSections = sections.filter((s) => s.sec.startsWith('1.') && s.sec !== '1.0' && s.rows.length);
// --------------------------------------------------------------------------- 载入数据
const productsJson = JSON.parse(fs.readFileSync(PRODUCTS, 'utf8'));
const products = productsJson.products || productsJson;
const locales = {};
for (const f of fs.readdirSync(LOCALES_DIR)) {
  if (!f.endsWith('.json')) continue;
  locales[f.replace(/\.json$/, '')] = JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, f), 'utf8'));
}

/** 递归收集对象内全部字符串值（带路径，便于报告定位） */
function collectWithPath(obj, base = '', out = []) {
  if (typeof obj === 'string') out.push({ path: base, value: obj });
  else if (Array.isArray(obj)) obj.forEach((v, i) => collectWithPath(v, `${base}[${i}]`, out));
  else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) collectWithPath(v, base ? `${base}.${k}` : k, out);
  }
  return out;
}

/** 该产品在语言包中的全部字符串（product.<slug> 子树） */
function localeStringsFor(slug) {
  const out = [];
  for (const [lang, L] of Object.entries(locales)) {
    const node = L[`product.${slug}`];
    if (node) for (const e of collectWithPath(node, `product.${slug}`)) out.push({ path: `[${lang}] ${e.path}`, value: e.value });
  }
  return out;
}

/**
 * 该产品**实际使用**的 dict 标签（appearance / grade / spec_item）。
 * 只查用到的键，避免把别的产品的外观标签误判成本产品的典型值泄漏。
 */
function dictStringsFor(product) {
  const out = [];
  const keys = [];
  if (product.appearance) keys.push(['appearance', product.appearance]);
  for (const g of product.grades || (product.grade ? [product.grade] : [])) keys.push(['grade', g]);
  for (const sp of product.specs || []) keys.push(['spec_item', sp.item]);
  for (const [lang, L] of Object.entries(locales)) {
    for (const [group, key] of keys) {
      const v = L.dict?.[group]?.[key];
      if (typeof v === 'string') out.push({ path: `[${lang}] dict.${group}.${key}`, value: v });
    }
  }
  return out;
}

// --------------------------------------------------------------------------- 映射
const bySection = new Map();
const unmappedSections = [];
for (const sec of productSections) {
  const matched = products.filter((p) => sec.cas.some((c) => String(p.cas || '').includes(c)));
  if (!matched.length) unmappedSections.push(sec);
  else bySection.set(sec, matched);
}
const mappedSlugs = new Set();
for (const list of bySection.values()) list.forEach((p) => mappedSlugs.add(p.slug));
const unmappedProducts = products.filter((p) => !mappedSlugs.has(p.slug));

// --------------------------------------------------------------------------- 校验
const report = [];
const violations = [];
let totalTypical = 0;
let totalForwardHits = 0;
let totalReverseMiss = 0;
let totalRowMismatch = 0;

report.push('reports/typical-value-check.txt');
report.push('='.repeat(78));
report.push('「典型值不得录入」全量比对报告（site-spec §5.4.7 / §5.4.6）');
report.push(`生成时间：${new Date().toISOString()}`);
report.push(`源文档：content/source/product-technical-documentation-en.md`);
report.push(`比对范围：全量（${productSections.length} 个源文档产品节 / ${products.length} 条产品）`);
report.push('');
report.push('判定口径');
report.push('-'.repeat(78));
report.push('  正向（典型值未泄漏）：Typical result 值在产品任意字段 / 语言包 / dict 标签中**全等命中**即记录；');
report.push('      若该字符串同时能在本节 Specification 列 / Field 表 / 标题行逐字找到 → 判定「合法」');
report.push('      （源文档中限值与典型值可能恰好相同，判定依据是「能否在源文档合法来源中逐字找到」）；');
report.push('      否则判定「不合规」。');
report.push('  反向（录入保真）：每个 specs[].value 必须能在本节 Specification 列逐字找到。');
report.push('  行数：本节 Test item 表行数之和 vs 映射产品 specs[] 行数之和。');
report.push('');

for (const sec of productSections) {
  const matched = bySection.get(sec);
  report.push('='.repeat(78));
  report.push(`源文档 §${sec.sec} ${sec.name}`);
  report.push(`  标题行 CAS：${sec.cas.join(' / ') || '（无）'}`);
  if (!matched) {
    report.push('  映射状态：✗ 未映射到任何 products.json 条目 —— 需人工确认');
    report.push('  结论：待人工确认');
    report.push('');
    continue;
  }
  report.push(`  映射状态：✓ → ${matched.map((p) => p.slug).join(', ')}`);

  const specCol = new Set(sec.rows.map((r) => r.spec));
  // 合法来源：Specification 列 + Field 表值 + 标题行（M.W. / 等级描述）
  const legitSources = new Set([...specCol, ...(sec.fieldValues || [])]);
  const legitOf = (v) => (specCol.has(v) ? 'Specification 列' : (sec.fieldValues || []).includes(v) ? 'Field 表' : sec.header.includes(v) ? '标题行' : null);
  const typicals = sec.rows.map((r) => r.typical).filter((t) => t && t !== '—' && t !== '-');
  totalTypical += typicals.length;

  // 正向：典型值泄漏（只查该产品自己的字段 + 该产品用到的 dict 标签）
  let forwardHits = 0;
  const forwardLines = [];
  for (const p of matched) {
    const all = [
      ...collectWithPath(p, 'products.json'),
      ...localeStringsFor(p.slug),
      ...dictStringsFor(p),
    ];
    for (const t of typicals) {
      for (const hit of all) {
        if (hit.value !== t) continue;
        forwardHits++;
        const src = legitOf(t);
        const legal = src !== null;
        forwardLines.push(`      · "${t}" 出现在 ${hit.path}（${p.slug}）→ ` +
          (legal ? `合法：同时存在于源文档${src}` : '✗ 不合规：源文档 Specification 列 / Field 表 / 标题行中均不存在该值'));
        if (!legal) violations.push({ sec: sec.sec, slug: p.slug, value: t, kind: `典型值泄漏（${hit.path}）` });
      }
    }
  }
  totalForwardHits += forwardHits;
  report.push(`  典型值命中数：${forwardHits}（本节 Typical result 共 ${typicals.length} 条）`);
  for (const l of forwardLines) report.push(l);

  // 反向：录入保真
  let reverseMiss = 0;
  const reverseLines = [];
  for (const p of matched) {
    for (const s of p.specs || []) {
      if (!specCol.has(s.value)) {
        reverseMiss++;
        reverseLines.push(`      · ✗ ${p.slug} · ${s.item} = "${s.value}" 在 Specification 列中找不到`);
        violations.push({ sec: sec.sec, slug: p.slug, value: s.value, kind: '限值未在源文档 Specification 列找到' });
      }
    }
  }
  totalReverseMiss += reverseMiss;
  report.push(`  限值缺失数（反向校验）：${reverseMiss}`);
  for (const l of reverseLines) report.push(l);

  // 行数
  const srcRows = sec.rows.length;
  const jsonRows = matched.reduce((n, p) => n + (p.specs || []).length, 0);
  const rowOk = srcRows === jsonRows;
  if (!rowOk) totalRowMismatch++;
  report.push(`  行数比对：源文档 ${srcRows} 行 / products.json ${jsonRows} 行 ${rowOk ? '✓' : '✗ 不一致'}` +
    (matched.length > 1 ? `（本节映射 ${matched.length} 个拆分产品，按合并计）` : ''));
  if (!rowOk) violations.push({ sec: sec.sec, slug: matched.map((p) => p.slug).join(','), value: `${srcRows} vs ${jsonRows}`, kind: '行数不一致' });

  const bad = forwardLines.some((l) => l.includes('不合规')) || reverseMiss > 0 || !rowOk;
  report.push(`  结论：${bad ? '✗ 不合规，需回退重录' : '✓ 合规'}`);
  report.push('');
}

// --------------------------------------------------------------------------- 汇总
report.push('='.repeat(78));
report.push('汇总');
report.push('-'.repeat(78));
report.push(`  源文档产品节：${productSections.length}（含 Test item 表）`);
report.push(`  已映射节：${bySection.size} · 未映射节：${unmappedSections.length}`);
report.push(`  未映射产品：${unmappedProducts.length}${unmappedProducts.length ? ' → ' + unmappedProducts.map((p) => p.slug).join(', ') : ''}`);
report.push(`  Typical result 值总数：${totalTypical}`);
report.push(`  正向命中：${totalForwardHits}（其中不合规 ${violations.filter((v) => v.kind === '典型值泄漏').length}）`);
report.push(`  反向缺失：${totalReverseMiss}`);
report.push(`  行数不一致节数：${totalRowMismatch}`);
report.push('');
if (violations.length) {
  report.push('不合规明细');
  report.push('-'.repeat(78));
  for (const v of violations) report.push(`  ✗ §${v.sec} · ${v.slug} · ${v.kind} · "${v.value}"`);
  report.push('');
} else {
  report.push('未发现典型值泄漏、限值录入失真或行数不一致。');
  report.push('');
}
report.push('注：本报告由 tools/typical-value-check.mjs 生成，属独立于构建的人工核对辅助工具；');
report.push('    构建通过不等于典型值合规，本文件必须随上线检查表一并提交（site-spec §5.4.7）。');
report.push('');

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, report.join('\n'));

process.stdout.write(`✓ 已写出 ${path.relative(ROOT, OUT)}\n`);
process.stdout.write(`  源文档产品节 ${productSections.length} · 已映射 ${bySection.size} · 未映射节 ${unmappedSections.length} · 未映射产品 ${unmappedProducts.length}\n`);
process.stdout.write(`  典型值 ${totalTypical} 条 · 正向命中 ${totalForwardHits} · 反向缺失 ${totalReverseMiss} · 行数不一致 ${totalRowMismatch}\n`);
if (violations.length) {
  process.stdout.write(`✗ 发现 ${violations.length} 处不合规，详见报告\n`);
  process.exit(1);
}
process.stdout.write('✓ 未发现不合规项\n');
