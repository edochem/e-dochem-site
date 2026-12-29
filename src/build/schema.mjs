// schema.mjs — JSON-LD（site-spec §8.3）
// 硬规则：Product 不输出 offers / 价格；CAS 为占位时省略 sku；JSON-LD 内无 [TBD]。
import { plainText } from './render.mjs';
import { TBD } from './contract.mjs';

const clean = (s) => plainText(s ?? '');
const notTbd = (s) => typeof s === 'string' && s !== TBD && !s.includes(TBD);

/** 序列化为可安全嵌入 <script type="application/ld+json"> 的字符串 */
export function serialize(graph) {
  const json = JSON.stringify(graph);
  // 防止 </script> 与 <!-- 提前结束脚本块
  return json.replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

export function organization(site, ctx) {
  const node = {
    '@type': 'Organization',
    '@id': site.seo.canonical_base + '/#organization',
    name: clean(site.brand.legal_name),
    alternateName: clean(site.brand.name),
    url: site.seo.canonical_base + '/',
    logo: site.seo.canonical_base + site.brand.logo,
    description: 'Exporter and supplier of powder and crystalline basic chemicals for animal feed, gold refining and metallurgy, leather, industrial manufacturing, agriculture, water treatment, aluminium and oilfield drilling, supplying to buyer specification with COA, MSDS and TDS. A trading supplier, not a manufacturer.',
  };
  if (notTbd(site.contact?.email)) node.email = clean(site.contact.email);
  if (site.contact?.phone && !site.contact.phone.includes('{{')) node.telephone = clean(site.contact.phone);
  if (site.contact?.address && !site.contact.address.includes('{{')) {
    node.address = { '@type': 'PostalAddress', streetAddress: clean(site.contact.address) };
  }
  // contactPoint：销售/询盘联络点 + 五语服务语言，帮助 Google / AI 建立实体联络信息
  const cp = { '@type': 'ContactPoint', contactType: 'sales', availableLanguage: ['English', 'Spanish', 'Arabic', 'Japanese', 'Korean'] };
  if (notTbd(site.contact?.email)) cp.email = clean(site.contact.email);
  if (site.contact?.phone && !site.contact.phone.includes('{{')) cp.telephone = clean(site.contact.phone);
  node.contactPoint = cp;
  // areaServed：从 facts.export_countries 派生真实服务大区（逗号分隔），不虚构具体客户
  const regions = String(site.facts?.export_countries || '')
    .split(',').map((s) => s.trim()).filter(Boolean);
  if (regions.length) node.areaServed = regions.map((name) => ({ '@type': 'Place', name }));
  // knowsAbout：向搜索引擎与 AI 声明实体专业领域（仅真实应用行业与代表产品，不虚构认证）
  node.knowsAbout = [
    'Basic chemicals export', 'Feed additives', 'Gold refining and metallurgy', 'Leather processing chemicals',
    'Industrial chemicals', 'Agricultural chemicals', 'Water treatment chemicals',
    'Aluminium industry chemicals', 'Oilfield drilling chemicals', 'Calcium formate', 'Sodium formate',
    'Sodium molybdate', 'Polyacrylamide', 'Polyaluminium chloride', 'Manganese sulfate',
  ].filter((v, i, a) => a.indexOf(v) === i);
  // sameAs：仅收录真实社交链接（占位 {{...}} 跳过）
  const sameAs = (site.social || [])
    .map((s) => s?.href || '')
    .filter((h) => h && !h.includes('{{'));
  if (sameAs.length) node.sameAs = sameAs;
  void ctx;
  return node;
}

export function website(site, lang, alternates) {
  return {
    '@type': 'WebSite',
    '@id': site.seo.canonical_base + '/#website',
    name: clean(site.brand.name),
    url: alternates[lang],
    inLanguage: lang,
    publisher: { '@id': site.seo.canonical_base + '/#organization' },
  };
}

/**
 * BreadcrumbList。schema.org 建议 ListItem.item 用绝对 URL；
 * items 由 build.mjs 注入 absUrl（canonical_base + 相对路径），缺省时回退相对路径。
 */
export function breadcrumb(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: clean(it.name),
      item: it.absUrl || it.url,
    })),
  };
}

export function collectionPage(name, url, lang, description) {
  const node = {
    '@type': 'CollectionPage',
    name: clean(name),
    url,
    inLanguage: lang,
  };
  if (description) node.description = clean(description);
  return node;
}

export function itemList(name, entries) {
  return {
    '@type': 'ItemList',
    name: clean(name),
    numberOfItems: entries.length,
    itemListElement: entries.map((e, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: clean(e.name),
      url: e.url,
    })),
  };
}

/**
 * Product 节点。
 * - 不输出 offers / 价格（站点不报价，输出价格必然是假数据）
 * - sku 用 CAS；CAS 为 [TBD] 时省略该字段
 * - additionalProperty 用 dict.spec_item 标签 + specs[].value；值为 [TBD] 的项整项省略
 */
export function product(o) {
  const node = {
    '@type': 'Product',
    name: clean(o.name),
    description: clean(o.summary),
    category: clean(o.category),
    url: o.url,
    inLanguage: o.lang,
  };
  if (notTbd(o.cas)) node.sku = clean(o.cas);
  if (notTbd(o.standard)) node.standard = clean(o.standard);
  const props = [];
  for (const s of o.specs || []) {
    if (!notTbd(s.value)) continue;
    props.push({
      '@type': 'PropertyValue',
      name: clean(s.label),
      value: clean(s.value),
    });
  }
  if (props.length) node.additionalProperty = props;
  return node;
}

export function aboutPage(name, url, lang, description) {
  const node = { '@type': 'AboutPage', name: clean(name), url, inLanguage: lang };
  if (description) node.description = clean(description);
  return node;
}

export function webPage(name, url, lang, description) {
  const node = { '@type': 'WebPage', name: clean(name), url, inLanguage: lang };
  if (description) node.description = clean(description);
  return node;
}

export function faqPage(url, lang, items) {
  return {
    '@type': 'FAQPage',
    url,
    inLanguage: lang,
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: clean(it.q),
      acceptedAnswer: { '@type': 'Answer', text: clean(it.a) },
    })),
  };
}

export function contactPage(name, url, lang, description, site) {
  const node = { '@type': 'ContactPage', name: clean(name), url, inLanguage: lang };
  if (description) node.description = clean(description);
  if (notTbd(site.contact?.email)) {
    node.mainEntity = {
      '@type': 'Organization',
      name: clean(site.brand.legal_name),
      email: clean(site.contact.email),
    };
  }
  return node;
}

/** 按 site.schema.pages 的类型列表组装 @graph */
export function buildGraph(types, builders) {
  const graph = [];
  for (const t of types) {
    const fn = builders[t];
    if (!fn) continue;
    const node = fn();
    if (node) graph.push(node);
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
