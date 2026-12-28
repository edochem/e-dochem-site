// build.mjs — 构建入口（site-spec §7.2 / §7.3）
// 命令：node src/build.mjs [--check] [--preview]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  loadAll, DIST_DIR, DIST_PREVIEW_DIR, REPORTS_DIR, LANGS, ROOT,
} from './build/load.mjs';
import { validate, formatErrors, formatWarnings } from './build/validate.mjs';
import { makeRoutes } from './build/routes.mjs';
import { makeI18n } from './build/i18n.mjs';
import { makeDict } from './build/dict.mjs';
import { renderDocument } from './build/layout.mjs';
import { buildAssets, buildOgPng, checkOgBrandName } from './build/assets.mjs';
import { buildSitemap, buildRobots, buildLlmsTxt } from './build/seo.mjs';
import { buildCsp } from './build/csp.mjs';
import { writeTbdReport, writeBuildSummary, writeLinkMap, writeWarningsReport, writeCspReport, langSummaryLines } from './build/report.mjs';
import { SUB_MAP, SUP_MAP, SUBSUP_RANGE, codePoint, TBD } from './build/contract.mjs';

import { homePage } from './build/pages/home.mjs';
import { productsPage } from './build/pages/products.mjs';
import { industriesPage } from './build/pages/industries.mjs';
import { industryDetailPage } from './build/pages/industry-detail.mjs';
import { productDetailPage } from './build/pages/product-detail.mjs';
import { aboutPage } from './build/pages/about.mjs';
import { qualityPage } from './build/pages/quality.mjs';
import { faqPage } from './build/pages/faq.mjs';
import { guidesPage } from './build/pages/guides.mjs';
import { contactPage } from './build/pages/contact.mjs';
import { privacyPage } from './build/pages/privacy.mjs';
import { notfoundPage } from './build/pages/notfound.mjs';

const args = new Set(process.argv.slice(2));
const CHECK_ONLY = args.has('--check');
const PREVIEW = args.has('--preview');

const t0 = Date.now();
const now = new Date();
const isoDate = now.toISOString().slice(0, 10);

function log(s = '') { process.stdout.write(s + '\n'); }

// ---------------------------------------------------------------------------
// 1. 载入
// ---------------------------------------------------------------------------
let data;
try {
  data = loadAll();
} catch (e) {
  log(`\n✗ 构建失败 —— ${e.message}\n`);
  process.exit(1);
}

const { site, industries, products, locales } = data;
const formal = site.flags.show_tbd_placeholder === false;

// ---------------------------------------------------------------------------
// 2. 校验（收集全部错误后统一输出，不遇错即停）
// ---------------------------------------------------------------------------
const ctx = validate(data, { formal, preview: PREVIEW });

// W17：og:image 品牌名绘制隐患（占位状态不触发；只发警告，不改绘制行为）
for (const w of checkOgBrandName(site)) ctx.warnings.push(w);

// CSP（§7.7）：从 site.form.endpoint 推导，占位状态下记 W-CSP 警告。
// **必须在校验摘要打印之前入列**：早先这段在渲染之后（见下方 buildCsp 调用处）才 push，
// 于是同一次构建的控制台会先打印「⚠ 警告 142 条」再在末尾打印「警告：143 条」，
// 两个数字对不上，读者无法判断哪个是准的（2026-12-17 修正）。
// buildCsp 只读 site.form.endpoint，与渲染产物无关，提前调用不改变任何行为。
const csp = buildCsp(site);
if (csp.placeholder) {
  ctx.warnings.push({
    rule: 'W-CSP', file: 'content/site.json', path: 'form.endpoint',
    msg: csp.notes[0],
  });
}

log('');
log('══ 构建期校验（site-spec §5.8）══');
log(`模式：${formal ? '正式' : '占位'}${PREVIEW ? ' · 预览（阻断降级为警告）' : ''}`);
log(`产品：${products.length} 条 · 行业：${industries.length} 个 · 语言：${LANGS.join(' / ')}`);
log('');

if (ctx.warnings.length) {
  log(`⚠ 警告 ${ctx.warnings.length} 条（完整清单见 reports/warnings.txt）：`);
  const byRule = new Map();
  for (const w of ctx.warnings) {
    if (!byRule.has(w.rule)) byRule.set(w.rule, []);
    byRule.get(w.rule).push(w);
  }
  for (const [rule, list] of [...byRule.entries()].sort()) {
    log(`  · ${rule}：${list.length} 条`);
    for (const w of list.slice(0, 2)) {
      log(`      ${w.file}${w.path ? ` · ${w.path}` : ''}`);
      log(`        ${w.msg}`);
    }
    if (list.length > 2) log(`      … 其余 ${list.length - 2} 条见报告`);
  }
  log('');
}

if (ctx.errors.length) {
  log(`✗ 阻断错误 ${ctx.errors.length} 条：`);
  log(formatErrors(ctx.errors).join('\n'));
  log('');
  const rules = [...new Set(ctx.errors.map((e) => e.rule))].sort();
  log(`触发的阻断规则：${rules.join(' / ')}`);
  log('');
  log('✗ 构建失败，未产出 dist/。');
  process.exit(1);
}

log('✓ 校验通过（无阻断错误）');
log('');

if (CHECK_ONLY) {
  log('--check 模式：只跑校验，不产出文件。');
  writeTbdReport(ctx, { date: isoDate, formal, site });
  log(`已写出 reports/tbd-report.txt`);
  process.exit(0);
}

// ---------------------------------------------------------------------------
// 3. 数据模型
// ---------------------------------------------------------------------------
const routes = makeRoutes(site);
const sortProducts = (a, b) => (a.order - b.order) || a.slug.localeCompare(b.slug);
const publishedProducts = products.filter((p) => p.status !== 'draft').sort(sortProducts);
const industriesByOrder = [...industries].sort((a, b) => (a.order - b.order) || a.slug.localeCompare(b.slug));

const productsByIndustry = {};
for (const ind of industriesByOrder) productsByIndustry[ind.slug] = [];
for (const p of publishedProducts) {
  for (const s of p.industries) {
    if (productsByIndustry[s]) productsByIndustry[s].push(p);
  }
}
const industryCounts = Object.fromEntries(
  industriesByOrder.map((i) => [i.slug, productsByIndustry[i.slug].length]));

// HS 列全局条件渲染（§5.4.4）
const hsColumnVisible = publishedProducts.some((p) => p.hs_code !== TBD);

const featuredProducts = publishedProducts.filter((p) => p.featured === true);

function relatedProducts(product) {
  const mine = new Set(product.industries);
  return publishedProducts
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({ p, shared: p.industries.filter((s) => mine.has(s)).length }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => (b.shared - a.shared) || (a.p.order - b.p.order))
    .map((x) => x.p);
}

const model = {
  industries, industriesByOrder, products, publishedProducts,
  productsByIndustry, industryCounts, hsColumnVisible, featuredProducts,
  relatedProducts,
};

const localeLabels = Object.fromEntries(LANGS.map((l) => [l, locales[l].meta.label]));
const localeOgLocales = Object.fromEntries(LANGS.map((l) => [l, locales[l].meta.og_locale]));

// ---------------------------------------------------------------------------
// 4. 资源
// ---------------------------------------------------------------------------
const outDir = PREVIEW ? DIST_PREVIEW_DIR : DIST_DIR;
// 默认**不删除**产物目录（就地覆盖写），避免误删与批量删除权限问题；
// 需要清空时显式加 --clean。构建结束会检测并报告上次遗留的陈旧文件。
const CLEAN = args.has('--clean');
const KEEP_STALE = args.has('--keep-stale');
if (CLEAN) {
  fs.rmSync(outDir, { recursive: true, force: true });
}
fs.mkdirSync(outDir, { recursive: true });

/** 本次构建写出的全部文件（相对 outDir，posix 分隔） */
const written = new Set();
const assets = buildAssets(outDir);
for (const f of assets.files || []) written.add(f);

// og:image —— 真实 PNG（1200×630）
const ogRel = site.seo.og_image.replace(/^\//, '');
const ogAbs = path.join(outDir, ogRel);
fs.mkdirSync(path.dirname(ogAbs), { recursive: true });
fs.writeFileSync(ogAbs, buildOgPng(site));
written.add(ogRel);

// ---------------------------------------------------------------------------
// 5. 渲染
// ---------------------------------------------------------------------------
const rendered = [];   // { url, relPath, html }
const sitemapEntries = [];
const links = [];
const postErrors = [];

function filePathFor(relUrl) {
  // relUrl 形如 / 或 /products/x/
  const p = relUrl.replace(/^\//, '');
  return p === '' ? 'index.html' : path.join(p, 'index.html');
}

function makeContext(lang, page) {
  const locale = locales[lang];
  const i18n = makeI18n({
    lang,
    locale,
    site,
    hrefFor: (navKey) => routes.navPath(navKey, lang),
  });
  const dict = makeDict({ lang, locale });
  return {
    lang,
    dir: routes.dirOf[lang],
    site,
    routes,
    i18n,
    dict,
    locale,
    data: model,
    assets,
    localeLabels,
    localeOgLocales,
    resolveTokens: (str, key) => i18n.resolve(str, key),
    ...page,
  };
}

// ---------------------------------------------------------------------------
// sitemap lastmod：取该页面所依赖的内容文件的 mtime 最大值（§5.7.5）
// 不再用「构建日期」——内容没变时 lastmod 保持不变，全站同值会削弱信号可信度。
// ---------------------------------------------------------------------------
const mtimeOf = (rel) => {
  try { return fs.statSync(path.join(ROOT, rel)).mtime.getTime(); } catch { return 0; }
};
const SRC_MTIME = {
  site: mtimeOf('content/site.json'),
  industries: mtimeOf('content/industries.json'),
  products: mtimeOf('content/products.json'),
  locale: Object.fromEntries(LANGS.map((l) => [l, mtimeOf(`content/locales/${l}.json`)])),
};
const USES_PRODUCTS = new Set(['home', 'products', 'industry_detail', 'product_detail']);
const USES_INDUSTRIES = new Set(['home', 'industries', 'industry_detail']);

function lastmodFor(lang, routeKey) {
  const deps = [SRC_MTIME.site, SRC_MTIME.locale[lang] || 0];
  if (USES_PRODUCTS.has(routeKey)) deps.push(SRC_MTIME.products);
  if (USES_INDUSTRIES.has(routeKey)) deps.push(SRC_MTIME.industries);
  const ms = Math.max(...deps);
  return new Date(ms).toISOString().slice(0, 10);
}

function buildPage(lang, spec) {
  const P = makeContext(lang, {
    canonical: routes.abs(spec.routeKey, spec.params, lang),
    alternates: routes.alternates(spec.routeKey, spec.params),
    switchPaths: routes.switchPaths(spec.routeKey, spec.params),
    navCurrentKey: spec.navKey,
    schemaTypes: site.schema.pages[spec.schemaKey] || [],
    // 面包屑：HTML 用相对路径；JSON-LD 的 ListItem.item 用绝对 URL（schema.org 建议）
    breadcrumbItems: (spec.breadcrumbs ? spec.breadcrumbs(lang) : [])
      .map((it) => ({ ...it, absUrl: routes.base + it.url })),
  });
  const out = spec.render(P);
  const seoKey = spec.seoKey;
  const title = P.i18n.t(`seo.${seoKey}.title`);
  const description = P.i18n.t(`seo.${seoKey}.description`);
  const html = renderDocument(P, {
    title,
    description,
    body: out.body,
    jsonLd: out.jsonLd,
  });
  const relUrl = routes.path(spec.routeKey, spec.params, lang);
  rendered.push({ url: relUrl, relPath: filePathFor(relUrl), html, lang, type: spec.type });
  if (!spec.noSitemap) {
    sitemapEntries.push({
      lang,
      alternates: routes.alternates(spec.routeKey, spec.params),
      lastmod: lastmodFor(lang, spec.routeKey),
    });
  }
}

// ---- 固定页 ----
const FIXED = [
  { routeKey: 'home', seoKey: 'home', navKey: 'home', schemaKey: 'home', type: 'fixed', render: homePage },
  { routeKey: 'products', seoKey: 'products', navKey: 'products', schemaKey: 'products', type: 'fixed', render: productsPage },
  { routeKey: 'industries', seoKey: 'industries', navKey: 'industries', schemaKey: 'industries', type: 'fixed', render: industriesPage },
  { routeKey: 'about', seoKey: 'about', navKey: 'about', schemaKey: 'about', type: 'fixed', render: aboutPage },
  { routeKey: 'quality', seoKey: 'quality', navKey: 'quality', schemaKey: 'quality', type: 'fixed', render: qualityPage },
  { routeKey: 'faq', seoKey: 'faq', navKey: 'faq', schemaKey: 'faq', type: 'fixed', render: faqPage },
  { routeKey: 'guides', seoKey: 'guides', navKey: 'guides', schemaKey: 'guides', type: 'fixed', render: guidesPage },
  { routeKey: 'contact', seoKey: 'contact', navKey: 'contact', schemaKey: 'contact', type: 'fixed', render: contactPage },
];

for (const lang of LANGS) {
  const crumb = (key) => (l) => [
    { name: locales[l].nav.home, url: routes.navPath('home', l) },
    { name: locales[l].nav[key], url: routes.navPath(key, l) },
  ];
  for (const f of FIXED) {
    const isHome = f.routeKey === 'home';
    buildPage(lang, {
      ...f,
      breadcrumbs: isHome ? null : crumb(f.routeKey),
    });
  }

  // ---- 行业详情 ----
  for (const ind of industriesByOrder) {
    buildPage(lang, {
      routeKey: 'industry_detail',
      params: { slug: ind.slug },
      seoKey: `industry.${ind.slug}`,
      navKey: 'industries',
      schemaKey: 'industry_detail',
      type: 'industry',
      render: (P) => industryDetailPage(P, ind),
      breadcrumbs: (l) => [
        { name: locales[l].nav.home, url: routes.navPath('home', l) },
        { name: locales[l].nav.industries, url: routes.navPath('industries', l) },
        { name: locales[l][`industry.${ind.slug}`].name, url: routes.path('industry_detail', { slug: ind.slug }, l) },
      ],
    });
  }

  // ---- 产品详情 ----
  for (const p of publishedProducts) {
    buildPage(lang, {
      routeKey: 'product_detail',
      params: { slug: p.slug },
      seoKey: `product.${p.slug}`,
      navKey: 'products',
      schemaKey: 'product_detail',
      type: 'product',
      render: (P) => productDetailPage(P, p),
      breadcrumbs: (l) => [
        { name: locales[l].nav.home, url: routes.navPath('home', l) },
        { name: locales[l].nav.products, url: routes.navPath('products', l) },
        {
          name: locales[l][`industry.${p.industries[0]}`].name,
          url: routes.path('industry_detail', { slug: p.industries[0] }, l),
        },
        { name: locales[l][`product.${p.slug}`].name, url: routes.path('product_detail', { slug: p.slug }, l) },
      ],
    });
  }

  // ---- 隐私政策（决策 1） ----
  if (site.legal?.privacy_page) {
    buildPage(lang, {
      routeKey: 'privacy',
      seoKey: 'privacy',
      navKey: null,
      schemaKey: 'privacy',
      type: 'privacy',
      render: privacyPage,
      breadcrumbs: crumb('privacy'),
    });
  }
}

// ---- 404（仅英文一份） ----
{
  const lang = 'en';
  const P = makeContext(lang, {
    canonical: null,
    alternates: null,
    switchPaths: routes.switchPaths('home'),
    navCurrentKey: null,
    schemaTypes: [],
    breadcrumbItems: [],
  });
  const out = notfoundPage(P);
  const html = renderDocument(P, {
    title: locales.en.seo['404'].title,
    description: locales.en.seo['404'].description,
    body: out.body,
    jsonLd: '',
    noCanonical: true,
    noAlternates: true,
    noindex: true,
  });
  rendered.push({ url: '/404.html', relPath: '404.html', html, lang: 'en', type: 'notfound' });
}

// ---------------------------------------------------------------------------
// 6. 渲染后校验：V35 / V41 / V27 + CSP 自校验（style= / <style>）
// ---------------------------------------------------------------------------
const RESIDUAL_TOKEN_RE = /\{\{(?![A-Z][A-Z0-9_]*\}\})[^}]{0,80}\}\}/;
const STYLE_ATTR_RE = /<[^>]*\sstyle\s*=/i;
const STYLE_EL_RE = /<style[\s>]/i;

let styleAttrHits = 0;
let styleElHits = 0;

for (const page of rendered) {
  const html = page.html;
  // 剥离 JSON-LD 后再扫描（V35 明确排除 JSON-LD）
  const noLd = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');

  // CSP：输出 HTML 中不得出现任何 style="..." 属性，也不得出现 <style> 元素
  if (STYLE_ATTR_RE.test(html)) {
    styleAttrHits += 1;
    const line = html.split('\n').findIndex((l) => STYLE_ATTR_RE.test(l)) + 1;
    postErrors.push({
      rule: 'CSP', file: page.relPath, path: `第 ${line} 行`,
      msg: '输出 HTML 中出现 style="..." 属性 —— CSP 为 style-src \'self\'，会被浏览器静默拦截',
    });
  }
  if (STYLE_EL_RE.test(html)) {
    styleElHits += 1;
    const line = html.split('\n').findIndex((l) => STYLE_EL_RE.test(l)) + 1;
    postErrors.push({
      rule: 'CSP', file: page.relPath, path: `第 ${line} 行`,
      msg: '输出 HTML 中出现 <style> 元素 —— CSP 为 style-src \'self\'，会被浏览器拦截',
    });
  }

  // V35 残留 {{ 或 }}
  const m = RESIDUAL_TOKEN_RE.exec(noLd);
  if (m) {
    postErrors.push({
      rule: 'V35', file: page.relPath, path: page.url,
      msg: `渲染后 HTML 残留未解析令牌：${JSON.stringify(m[0])}`,
    });
  }

  // V41 残留 Unicode 上下标
  for (const ch of noLd) {
    const cp = ch.codePointAt(0);
    if (!SUBSUP_RANGE(cp)) continue;
    if ((ch in SUB_MAP) || (ch in SUP_MAP)) {
      postErrors.push({
        rule: 'V41', file: page.relPath, path: page.url,
        msg: `渲染后 HTML 残留 Unicode 上下标字符 "${ch}"（${codePoint(ch)}）—— 转换遗漏或模板绕过`,
      });
      break;
    }
  }

  // V27 正式模式：可见文本或 JSON-LD 中存在 [TBD] / {{UPPER_SNAKE}}
  if (formal) {
    if (html.includes(TBD)) {
      postErrors.push({
        rule: 'V27', file: page.relPath, path: page.url,
        msg: '正式模式下页面中仍存在 [TBD]',
      });
    }
    const up = /\{\{[A-Z][A-Z0-9_]*\}\}/.exec(html);
    if (up) {
      postErrors.push({
        rule: 'V27', file: page.relPath, path: page.url,
        msg: `正式模式下页面中仍存在用户回填占位 ${up[0]}`,
      });
    }
  }

  // 收集内部链接（link-map）
  for (const mm of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    links.push({ from: page.url, to: mm[1] });
  }
}

if (postErrors.length) {
  log(`✗ 渲染后校验失败 ${postErrors.length} 条：`);
  log(formatErrors(postErrors).join('\n'));
  log('');
  const rules = [...new Set(postErrors.map((e) => e.rule))].sort();
  log(`触发的规则：${rules.join(' / ')}`);
  log('');
  log('✗ 构建失败，未产出 dist/。');
  process.exit(1);
}

log(`✓ 渲染后校验通过：V35 / V41 / V27 / CSP（style= 命中 ${styleAttrHits} 次，<style> 命中 ${styleElHits} 次）`);
log('');

// ---------------------------------------------------------------------------
// 7. 写入
// ---------------------------------------------------------------------------
let totalBytes = 0;
for (const page of rendered) {
  const abs = path.join(outDir, page.relPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, page.html);
  totalBytes += Buffer.byteLength(page.html);
  written.add(page.relPath.split(path.sep).join('/'));
}

fs.writeFileSync(path.join(outDir, 'sitemap.xml'),
  buildSitemap(sitemapEntries, site, isoDate));
fs.writeFileSync(path.join(outDir, 'robots.txt'), buildRobots(site));
fs.writeFileSync(path.join(outDir, 'llms.txt'), buildLlmsTxt(site, locales.en, publishedProducts));
written.add('sitemap.xml');
written.add('robots.txt');
written.add('llms.txt');

// 陈旧文件处理：dist 中存在但本次构建未写出的文件。
// 默认**移出**到系统临时目录（不删除任何数据，也不需要批量删除权限），
// 保证 dist/ 恒等于本次构建的产物；--keep-stale 可保留，--clean 为整目录清空。
function walkFiles(dir, base = '') {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${ent.name}` : ent.name;
    if (ent.isDirectory()) out.push(...walkFiles(path.join(dir, ent.name), rel));
    else out.push(rel);
  }
  return out;
}
const staleFiles = fs.existsSync(outDir)
  ? walkFiles(outDir).filter((f) => !written.has(f)).sort()
  : [];
let staleMovedTo = null;
if (staleFiles.length && !KEEP_STALE) {
  staleMovedTo = path.join(os.tmpdir(), `chem-export-stale-${Date.now()}`);
  for (const f of staleFiles) {
    const from = path.join(outDir, f);
    const to = path.join(staleMovedTo, f);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
  }
}
const staleLeft = KEEP_STALE ? staleFiles : [];

// ---------------------------------------------------------------------------
// 8. 报告
// ---------------------------------------------------------------------------
const perLang = {};
for (const lang of LANGS) {
  perLang[lang] = { total: 0, fixed: 0, industry: 0, product: 0, privacy: 0 };
}
for (const p of rendered) {
  if (!perLang[p.lang]) continue;
  perLang[p.lang].total += 1;
  if (perLang[p.lang][p.type] !== undefined) perLang[p.lang][p.type] += 1;
}

const durationMs = Date.now() - t0;
const tbdTotal = writeTbdReport(ctx, { date: isoDate, formal, site });

// CSP 报告：csp 已在校验阶段算好（见上方），这里只写报告，不再重复 push W-CSP
writeCspReport(csp, { date: isoDate });
writeWarningsReport(ctx, { date: isoDate });
writeBuildSummary({
  date: now.toISOString(),
  durationMs,
  mode: `${formal ? '正式' : '占位'}${PREVIEW ? ' · 预览' : ''}`,
  htmlCount: rendered.length,
  sitemapCount: sitemapEntries.length,
  assets,
  totalBytes,
  perLang,
  warningCount: ctx.warnings.length,
  errorCount: 0,
});
writeLinkMap(links);

// ---------------------------------------------------------------------------
// 9. 摘要
// ---------------------------------------------------------------------------
log('══ 构建完成 ══');
log(`产物目录：${path.relative(process.cwd(), outDir) || outDir}`);
log(`HTML 文件数：${rendered.length}`);
log(`sitemap.xml 条目：${sitemapEntries.length}`);
log(`CSS：${assets.css}（${assets.cssBytes} bytes） · JS：${assets.js}（${assets.jsBytes} bytes）`);
log(`dist/ 总大小：${totalBytes} bytes`);
log(`警告：${ctx.warnings.length} 条 · 占位标记：${tbdTotal} 处`);
log(`耗时：${durationMs} ms`);
log('');
for (const l of langSummaryLines(perLang, rendered.length)) log(l);
log('');
if (staleLeft.length) {
  log(`⚠ 产物目录中有 ${staleLeft.length} 个上次构建遗留的文件（--keep-stale 已保留）：`);
  for (const f of staleLeft.slice(0, 20)) log(`    ${f}`);
  if (staleLeft.length > 20) log(`    … 其余 ${staleLeft.length - 20} 个`);
  log('');
} else if (staleMovedTo) {
  log(`已把 ${staleFiles.length} 个陈旧文件移出产物目录 → ${staleMovedTo}`);
  log('');
} else {
  log('产物目录无陈旧遗留文件');
  log('');
}
log(`报告：reports/tbd-report.txt · reports/build-summary.txt · reports/link-map.txt · reports/csp-headers.txt`);
log(`CSP：${csp.header}`);
log('');
