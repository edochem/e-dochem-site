// report.mjs — reports/ 下三份报告（site-spec §5.8.3）
import fs from 'node:fs';
import path from 'node:path';
import { REPORTS_DIR, DIST_DIR, DIST_PREVIEW_DIR } from './load.mjs';

function ensure() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

/**
 * 递归统计一个目录下**全部文件**的个数与字节总和（不含目录本身）。
 *
 * 用途：build-summary 里的「dist/ 总大小」必须是这个口径。
 * 早先的 `o.totalBytes` 只累加了 `rendered[].html` 的字节数（build.mjs 写入循环里顺手加的），
 * 漏掉 CSS / JS / PNG / SVG / sitemap.xml / robots.txt，引用「dist 总体积」时会低估约 4%
 * （2026-12-17 部署侧审计发现：6,748,118 B vs 实际 236 个文件 / 7,033,505 B）。
 */
export function dirStats(dir) {
  let files = 0;
  let bytes = 0;
  const walk = (d) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.isFile()) { files += 1; bytes += fs.statSync(p).size; }
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  return { files, bytes };
}

/** 写出目录：build.mjs 未传 outDir 时按 mode 里的「预览」标记推断（预览构建写的是 dist-preview/） */
function resolveOutDir(o) {
  if (o.outDir) return o.outDir;
  return String(o.mode || '').includes('预览') ? DIST_PREVIEW_DIR : DIST_DIR;
}

/** reports/tbd-report.txt —— W01 全部条目，按「来源文件 → 字段路径 → 受影响页面 URL」分组，末尾给总数 */
export function writeTbdReport(ctx, meta) {
  ensure();
  const lines = [];
  lines.push('reports/tbd-report.txt');
  lines.push('='.repeat(72));
  lines.push(`生成时间：${meta.date}`);
  lines.push(`模式：${meta.formal ? '正式（show_tbd_placeholder=false）' : '占位（show_tbd_placeholder=true）'}`);
  lines.push(`flags.sample_product_list = ${meta.site.flags.sample_product_list}`);
  lines.push('');
  lines.push('本报告列出每一处 [TBD] 与 {{UPPER_SNAKE}} 的来源文件、字段路径与受影响页面 URL。');
  lines.push('上线前必须清零：把 flags.show_tbd_placeholder 改为 false 后重新构建，任何残留都会阻断构建（V27 / V28）。');
  lines.push('');
  lines.push('「受影响页」口径（2026-12-17 修正，早先一律写「全部页面」，影响面被高估）：');
  lines.push('  · 语言包条目按语言收窄：content/locales/<lang>.json 的占位只影响该语言的页面；');
  lines.push('  · 页面独占命名空间（home / about / quality / privacy / contact / faq / notfound）给出具体页面 URL；');
  lines.push('  · 其余命名空间（nav / footer / meta / dict / seo / product.<slug> / industry.<slug> / products / industries）');
  lines.push('    会被共享组件在多个页面读取，保守记为「该语言全部页面」—— 宁可高估，不可低估；');
  lines.push('  · 「—」表示该键当前不会被任何页面渲染（如非英文的 notfound：根 404 只有英文一份）；');
  lines.push('  · 条件渲染的键在值为 [TBD] 时整行不输出（如 contact.channels.hours_value），页面上可能看不到占位符，');
  lines.push('    但内容缺口仍在，上线前仍须清零。');
  lines.push('');

  const byFile = new Map();
  for (const e of ctx.tbd) {
    if (!byFile.has(e.file)) byFile.set(e.file, []);
    byFile.get(e.file).push(e);
  }

  let total = 0;
  for (const [file, entries] of [...byFile.entries()].sort()) {
    lines.push('-'.repeat(72));
    lines.push(`来源文件：${file}（${entries.length} 处）`);
    lines.push('-'.repeat(72));
    for (const e of entries) {
      total += 1;
      let pages;
      if (!e.pages || !e.pages.length) {
        pages = '—';
      } else if (e.pages[0] === '*') {
        // 语言包条目带 lang：只影响该语言；site.json / products.json 的 '*' 才是真的全站
        pages = e.lang ? `全部页面（仅 ${e.lang} 语言）` : '全部页面';
      } else {
        pages = e.pages.join(', ');
      }
      lines.push(`  字段路径：${e.path}`);
      lines.push(`  当前值  ：${JSON.stringify(e.value)}`);
      lines.push(`  受影响页：${pages}`);
      lines.push('');
    }
  }

  lines.push('='.repeat(72));
  lines.push(`占位标记总数：${total}`);
  lines.push('');
  fs.writeFileSync(path.join(REPORTS_DIR, 'tbd-report.txt'), lines.join('\n'));
  return total;
}

/**
 * 「按语言 / 类型」那几行的文案（reports/build-summary.txt 与控制台共用）。
 *
 * 口径说明（只改文案，不改统计逻辑）：
 *   根 404（/404.html）只出一份英文版，渲染时 lang = 'en'、type = 'notfound'，
 *   所以它**已经计入 en 那一行的 total**（46 = 固定 7 + 行业 7 + 产品 30 + 隐私 1 + 根 404 1），
 *   下面单独再列一行「根 404：1 页」只是标注它的存在，**不额外增加总数**。
 *   为免审计时把两行相加误读成 227，en 行在括号内注明「含根 404」，并在末尾给一行合计。
 */
export function langSummaryLines(perLang, htmlCount) {
  const lines = [];
  let sum = 0;
  for (const lang of Object.keys(perLang)) {
    const t = perLang[lang];
    sum += t.total;
    const listed = t.fixed + t.industry + t.product + t.privacy;
    const extra = t.total - listed;              // 括号内未列出的页面数（当前只有 en 的根 404）
    const note = extra > 0 ? ` / 根 404 ${extra}` : '';
    lines.push(`  ${lang}：${t.total} 页（固定 ${t.fixed} / 行业 ${t.industry} / 产品 ${t.product} / 隐私 ${t.privacy}${note}）`);
  }
  lines.push('  根 404：1 页（仅英文一份，已计入上面 en 那一行，不重复计数）');
  lines.push(`  各语言行合计：${sum} 页${htmlCount !== undefined && htmlCount !== sum ? `（注意：与 HTML 文件总数 ${htmlCount} 不一致）` : '（与「HTML 文件总数」一致）'}`);
  return lines;
}

/** reports/build-summary.txt */
export function writeBuildSummary(o) {
  ensure();
  const lines = [];
  lines.push('reports/build-summary.txt');
  lines.push('='.repeat(72));
  lines.push(`生成时间：${o.date}`);
  lines.push(`耗时：${o.durationMs} ms`);
  lines.push(`模式：${o.mode}`);
  lines.push('');
  lines.push('产物');
  lines.push('-'.repeat(72));
  lines.push(`HTML 文件总数：${o.htmlCount}`);
  lines.push(`sitemap.xml 条目：${o.sitemapCount}`);
  lines.push(`CSS：${o.assets.css}（${o.assets.cssBytes} bytes）`);
  lines.push(`JS ：${o.assets.js}（${o.assets.jsBytes} bytes）`);
  // 口径（2026-12-17 修正）：o.totalBytes 只是 HTML 字节数，**不是** dist 总体积。
  // 这里把两个口径分开写，避免再有人把 HTML 字节数当「dist 总大小」引用。
  const all = dirStats(resolveOutDir(o));
  lines.push(`HTML 总字节：${o.totalBytes} bytes（${o.htmlCount} 个 HTML 文件，不含 CSS/JS/图片/XML/TXT）`);
  lines.push(`dist/ 全部文件：${all.files} 个文件 / ${all.bytes} bytes（含 CSS / JS / PNG / SVG / sitemap.xml / robots.txt）`);
  lines.push('');
  lines.push('按语言 / 类型');
  lines.push('-'.repeat(72));
  for (const l of langSummaryLines(o.perLang, o.htmlCount)) lines.push(l);
  lines.push('');
  lines.push(`警告计数：${o.warningCount}`);
  lines.push(`阻断错误计数：${o.errorCount}`);
  lines.push('');
  fs.writeFileSync(path.join(REPORTS_DIR, 'build-summary.txt'), lines.join('\n'));
}

/** reports/warnings.txt —— 全部警告的完整清单（控制台只打印按规则分组的前若干条） */
export function writeWarningsReport(ctx, meta) {
  ensure();
  const lines = [];
  lines.push('reports/warnings.txt');
  lines.push('='.repeat(72));
  lines.push(`生成时间：${meta.date}`);
  lines.push(`警告总数：${ctx.warnings.length}`);
  lines.push('');
  const byRule = new Map();
  for (const w of ctx.warnings) {
    if (!byRule.has(w.rule)) byRule.set(w.rule, []);
    byRule.get(w.rule).push(w);
  }
  lines.push('按规则汇总');
  lines.push('-'.repeat(72));
  for (const [rule, list] of [...byRule.entries()].sort()) {
    lines.push(`  ${rule}：${list.length} 条`);
  }
  lines.push('');
  for (const [rule, list] of [...byRule.entries()].sort()) {
    lines.push('='.repeat(72));
    lines.push(`${rule}（${list.length} 条）`);
    lines.push('='.repeat(72));
    for (const w of list) {
      lines.push(`  ${w.file}${w.path ? ` · ${w.path}` : ''}`);
      lines.push(`        ${w.msg}`);
      lines.push('');
    }
  }
  fs.writeFileSync(path.join(REPORTS_DIR, 'warnings.txt'), lines.join('\n'));
  return byRule;
}

/** reports/csp-headers.txt —— 由 site.json 推导的 CSP 响应头（site-spec §7.7），供 deploy-seo-engineer 落 deploy/headers */
export function writeCspReport(csp, meta) {
  ensure();
  const lines = [];
  lines.push('reports/csp-headers.txt');
  lines.push('='.repeat(72));
  lines.push(`生成时间：${meta.date}`);
  lines.push('');
  lines.push('本文件由构建期从 content/site.json 推导，供部署侧写入 deploy/headers（EdgeOne / Nginx / CDN）。');
  lines.push('构建产物本身不含任何 style= / <style> / 内联脚本，style-src 与 script-src 可以安全收紧为 \'self\'。');
  lines.push('');
  lines.push('Content-Security-Policy:');
  lines.push(`  ${csp.header}`);
  lines.push('');
  lines.push('推导来源');
  lines.push('-'.repeat(72));
  lines.push(`  site.form.endpoint = ${JSON.stringify(csp.endpoint)}`);
  lines.push(`  form-action        = ${csp.formAction}`);
  lines.push(`  connect-src        = ${csp.connectSrc}`);
  lines.push(`  占位状态          = ${csp.placeholder ? '是（上线前必须替换）' : '否'}`);
  lines.push('');
  lines.push('备注');
  lines.push('-'.repeat(72));
  for (const n of csp.notes) lines.push(`  · ${n}`);
  lines.push('');
  fs.writeFileSync(path.join(REPORTS_DIR, 'csp-headers.txt'), lines.join('\n'));
}

/** reports/link-map.txt —— 全站内部链接清单（上线前死链检查） */
export function writeLinkMap(links) {  ensure();
  const lines = [];
  lines.push('reports/link-map.txt');
  lines.push('='.repeat(72));
  lines.push(`内部链接总数：${links.length}`);
  lines.push('');
  const bySource = new Map();
  for (const l of links) {
    if (!bySource.has(l.from)) bySource.set(l.from, []);
    bySource.get(l.from).push(l.to);
  }
  for (const [from, tos] of [...bySource.entries()].sort()) {
    lines.push(from);
    for (const to of [...new Set(tos)].sort()) lines.push(`    ${to}`);
    lines.push('');
  }
  fs.writeFileSync(path.join(REPORTS_DIR, 'link-map.txt'), lines.join('\n'));
}
