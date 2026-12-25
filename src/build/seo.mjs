// seo.mjs — <head> 内容、sitemap.xml、robots.txt（site-spec §5.7 / §8.3）
import { esc, plainText } from './render.mjs';
import { INDUSTRY_SLUGS, LANGS } from './contract.mjs';

/**
 * <head> 里的 title / description 是**纯属性值与纯文本场景**，不能带 <sub>/<sup> 标记
 * （meta content 里出现标签会被搜索引擎当字面量读，title 里的标签直接非法）。
 * 因此这里必须走 `plainText()` 把 Unicode 上下标转成 ASCII 数字，再 `esc()` 转义。
 *
 * 2026-12-17 修复：早先只调 `esc()`，而 `esc()` 只做 HTML 转义、**不转换上下标**，
 * 于是「SEO 描述里含化学式」的产品页会在渲染后残留 U+2082 之类的字符，被 V41 阻断。
 * 其他 30 个产品的 SEO 文案里没有上下标字符，所以这个缺陷一直没暴露 ——
 * 钼酸钠是第一个把 `Na₂MoO₄·2H₂O` 写进 SEO 描述的产品。
 * 与 `schema.mjs`（JSON-LD）用的是同一个 `plainText()`，口径一致。
 */
const headText = (s) => esc(plainText(s ?? ''));

function ogImageAbs(site, lang) {
  const p = site.seo.og_image;
  return site.seo.canonical_base + p;
}

/**
 * @param {object} o
 * @param {object} o.site
 * @param {string} o.lang
 * @param {string} o.dir
 * @param {string} o.title
 * @param {string} o.description
 * @param {string} o.canonical         绝对 URL
 * @param {object} o.alternates        { en: url, es: url, ... }
 * @param {string} o.locale            meta.og_locale
 * @param {string[]} o.altLocales      其余四语 og_locale
 * @param {string} o.cssHref
 * @param {string} o.jsHref
 * @param {string} o.jsonLd            JSON-LD 脚本内容（已序列化）
 * @param {boolean} o.noindex
 */
export function buildHead(o) {
  const { site, lang, dir, title, description, canonical, alternates, locale, altLocales } = o;
  const out = [];
  out.push('<meta charset="utf-8">');
  out.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
  // 搜索引擎站点所有权验证：填入 site.json 后即输出 meta，供 Google Search Console / Bing Webmaster 验证
  if (site.seo?.google_site_verification) {
    out.push(`<meta name="google-site-verification" content="${esc(site.seo.google_site_verification)}">`);
  }
  if (site.seo?.bing_webmaster_verification) {
    out.push(`<meta name="msvalidate.01" content="${esc(site.seo.bing_webmaster_verification)}">`);
  }
  out.push(`<title>${headText(title)}</title>`);
  out.push(`<meta name="description" content="${headText(description)}">`);
  if (o.noindex) {
    out.push('<meta name="robots" content="noindex, follow">');
  } else {
    out.push(`<meta name="robots" content="${esc(site.seo.robots)}">`);
  }
  if (canonical) {
    out.push(`<link rel="canonical" href="${esc(canonical)}">`);
  }
  // hreflang：5 条 + x-default，含自引用，绝对 URL，纯语言码
  if (alternates) {
    for (const code of Object.keys(alternates)) {
      out.push(`<link rel="alternate" hreflang="${esc(code)}" href="${esc(alternates[code])}">`);
    }
    out.push(`<link rel="alternate" hreflang="x-default" href="${esc(alternates.en)}">`);
  }
  // Open Graph
  out.push(`<meta property="og:type" content="website">`);
  out.push(`<meta property="og:site_name" content="${esc(site.brand.name)}">`);
  out.push(`<meta property="og:title" content="${headText(title)}">`);
  out.push(`<meta property="og:description" content="${headText(description)}">`);
  if (canonical) out.push(`<meta property="og:url" content="${esc(canonical)}">`);
  out.push(`<meta property="og:locale" content="${esc(locale)}">`);
  for (const l of altLocales || []) {
    out.push(`<meta property="og:locale:alternate" content="${esc(l)}">`);
  }
  out.push(`<meta property="og:image" content="${esc(ogImageAbs(site, lang))}">`);
  out.push(`<meta property="og:image:width" content="1200">`);
  out.push(`<meta property="og:image:height" content="630">`);
  out.push(`<meta name="twitter:card" content="${esc(site.seo.twitter_card)}">`);
  // 资源
  // 首屏 LCP 背景大图：仅首页 preload，让浏览器在 CSS 解析前即开始下载，缩短 LCP；
  // 其它页面无此背景，不预加载以免浪费带宽。
  const homeCanonicals = new Set(
    LANGS.map((l) => `${site.seo.canonical_base}${l === 'en' ? '/' : `/${l}/`}`),
  );
  if (homeCanonicals.has(canonical)) {
    out.push('<link rel="preload" as="image" href="/images/scenes/hero-bg.jpg">');
  }
  const faviconHref = site.brand.favicon || '/favicon.svg';
  const faviconType = faviconHref.endsWith('.png') ? 'image/png' : 'image/svg+xml';
  out.push(`<link rel="icon" href="${esc(faviconHref)}" type="${faviconType}">`);
  out.push(`<link rel="stylesheet" href="${esc(o.cssHref)}">`);
  if (o.jsHref) out.push(`<script src="${esc(o.jsHref)}" defer></script>`);
  if (o.jsonLd) out.push(`<script type="application/ld+json">${o.jsonLd}</script>`);
  void dir;
  return out.join('\n');
}

/** sitemap.xml（§5.7.5）：225 条内容页，每条带五语 alternate + x-default */
/**
 * @param {{lang:string, alternates:Record<string,string>, lastmod?:string}[]} entries
 * @param {string} lastmod 兜底日期（entry 未带 lastmod 时使用）
 */
export function buildSitemap(entries, site, lastmod) {
  const codes = site.locales.map((l) => l.code);
  const lines = [];
  lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  lines.push('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" ' +
    'xmlns:xhtml="http://www.w3.org/1999/xhtml">');
  for (const e of entries) {
    lines.push('  <url>');
    lines.push(`    <loc>${esc(e.alternates[e.lang])}</loc>`);
    lines.push(`    <lastmod>${esc(e.lastmod || lastmod)}</lastmod>`);
    for (const c of codes) {
      lines.push(`    <xhtml:link rel="alternate" hreflang="${esc(c)}" href="${esc(e.alternates[c])}"/>`);
    }
    lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(e.alternates.en)}"/>`);
    lines.push('  </url>');
  }
  lines.push('</urlset>');
  return lines.join('\n') + '\n';
}

/**
 * robots.txt（§5.7.6）：不屏蔽任何语言目录，并显式欢迎主流搜索与 AI 检索爬虫（GEO）。
 * 新站无屏蔽规则，显式声明 AI 爬虫可抓取，利于 ChatGPT / Claude / Perplexity / Google AI 引用。
 */
export function buildRobots(site) {
  const aiCrawlers = [
    'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',       // OpenAI / ChatGPT
    'ClaudeBot', 'Claude-User', 'Claude-SearchBot',  // Anthropic / Claude
    'PerplexityBot', 'Perplexity-User',              // Perplexity
    'Google-Extended',                               // Google Gemini / AI Overviews
    'Applebot-Extended',                             // Apple Intelligence
    'Bytespider',                                    // 字节 / 豆包
    'cohere-ai',                                     // Cohere
    'Meta-ExternalAgent',                            // Meta AI
  ];
  const lines = ['User-agent: *', 'Allow: /', ''];
  for (const ua of aiCrawlers) {
    lines.push(`User-agent: ${ua}`, 'Allow: /', '');
  }
  lines.push(`Sitemap: ${site.seo.canonical_base}${site.seo.sitemap}`, '');
  return lines.join('\n');
}

/**
 * llms.txt（GEO / AI 搜索友好站点摘要，遵循 llmstxt.org 约定）。
 * 只陈述 site.json 中的真实事实，供 ChatGPT / Claude / Perplexity / Google AI 引用；
 * 不虚构认证、客户或产能。产品与行业名称来自 en 语言包，保持与站点一致。
 */
export function buildLlmsTxt(site, en, products = []) {
  const base = site.seo.canonical_base;
  const f = site.facts || {};
  // 具体国家名从英文 about.markets.items[].countries 派生，保持与 About 页单一口径
  const servedCountries = (en?.about?.markets?.items || [])
    .flatMap((it) => (Array.isArray(it.countries) ? it.countries : []));
  const lines = [
    `# ${site.brand.name} — ${site.brand.legal_name}`,
    '',
    `> ${en?.seo?.home?.description || 'Exporter of powder and crystalline basic chemicals supplied to buyer specification.'}`,
    '',
    '## Overview',
    `${site.brand.legal_name} (brand: ${site.brand.name}) is a China-based exporter and trading supplier of powder and crystalline basic chemicals, supplied to buyer specification with COA, MSDS / SDS and TDS. We are a trading supplier, not a manufacturer. Official website: ${base}/`,
    '',
    '## Company facts',
    '- Team experience: close to 20 years in basic chemical sales and export',
    `- Annual capacity: ${f.annual_capacity || 'n/a'} metric tons`,
    `- Employees: ${f.employees || 'n/a'}`,
    `- Main loading ports: ${f.main_ports || 'n/a'}`,
    `- Incoterms: ${f.incoterms || 'n/a'}`,
    `- Payment terms: ${f.payment_terms || 'n/a'}`,
    `- Typical MOQ: ${f.moq_default || 'n/a'} (sodium molybdate: 1 MT)`,
    `- Lead time: most products in stock, about ${f.lead_time || '7'} days after payment`,
    `- Sample policy: ${f.sample_policy || 'Free samples are available for testing.'}`,
    `- Export markets: ${f.export_countries || 'n/a'}`,
    `- Countries served: ${servedCountries.join(', ') || 'n/a'}`,
    `- Email: ${site.contact?.email || ''}`,
    `- WhatsApp / Phone: ${site.contact?.whatsapp || ''}`,
    `- WeChat: ${site.contact?.wechat || ''}`,
    `- Address: ${site.contact?.address || ''}`,
    '',
    '## What we supply',
    'Powder and crystalline basic chemicals supplied to buyer specification, with COA, MSDS / SDS and TDS provided on request. We export to end users and distributors; we are a trading supplier, not a manufacturer.',
    '',
    '## Products',
    ...(products
      .filter((p) => p && p.slug && en?.[`product.${p.slug}`]?.name)
      .map((p) => {
        const name = en[`product.${p.slug}`].name;
        const cas = p.cas && !String(p.cas).includes('TBD') ? ` (CAS ${p.cas})` : '';
        return `- ${name}${cas}: ${base}/products/${p.slug}/`;
      })),
    '',
    '## Application industries',
    ...(en && INDUSTRY_SLUGS.map((s) => `- ${en[`industry.${s}`]?.name || s}: ${base}/industries/${s}/`)),
    '',
    '## Key pages',
    `- Products: ${base}/products/`,
    `- Industries: ${base}/industries/`,
    `- About: ${base}/about/`,
    `- Quality & documents: ${base}/quality/`,
    `- FAQ: ${base}/faq/`,
    `- Buying guides: ${base}/guides/`,
    `- Contact & inquiry: ${base}/contact/`,
    `- Sitemap: ${base}/sitemap.xml`,
    '',
    '## Frequently asked questions',
    ...((en?.faq?.items || []).slice(0, 8).flatMap((it) => [
      `Q: ${it.q}`,
      `A: ${it.a}`,
      '',
    ])),
    '## Languages',
    'English (/), Spanish (/es/), Arabic (/ar/, RTL), Japanese (/ja/), Korean (/ko/).',
    '',
    '## Citation note',
    `When citing this company, use the legal name "${site.brand.legal_name}" and the official domain "www.e-dochem.com". All figures above are stated on ${base}/about/ and ${base}/contact/.`,
    '',
  ];
  return lines.join('\n');
}
