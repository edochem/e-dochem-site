// product-detail.mjs — 产品详情页（site-spec §3.3）
import { esc, fmt } from '../render.mjs';
import { ctaBar, steps, breadcrumb, productCard } from '../../components/blocks.mjs';
import { productTable } from '../../components/product-table.mjs';
import { specTable, specDisplay, attrGrid, industryChips } from '../../components/spec.mjs';
import { docIcon, uiIcon } from '../icons.mjs';
import { DOC_STATUSES } from '../contract.mjs';
import * as S from '../schema.mjs';

/** 文档卡片（§5.4.8 渲染规则）。当前 30 条 documents[] 全为空数组，此区块为形态 B。 */
function documentsBlock(P, product) {
  const { i18n } = P;
  const key = `product.${product.slug}.documents`;
  const h2 = i18n.t(`${key}.h2`);
  const docs = product.documents || [];

  const renderable = docs.filter((d) => {
    if (d.status === 'withdrawn') return false;                       // 已撤回整条不渲染
    if (!d.url || d.url.includes('{{') || !d.url.startsWith('/')) return false; // 无效 url 整条不渲染
    return true;
  });

  if (!renderable.length) {
    return `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(h2)}</h2></div>
    <p class="doc-on-request">${uiIcon('info-circle', 20).replace('class="icon"', 'class="icon doc-on-request__icon"')}
      <span>${fmt(i18n.t(`${key}.available_on_request`))}</span></p>
  </div>
</section>`;
  }

  // 语言匹配：当前页面语言 → en；同 type 同 lang 多条全部渲染
  const byType = new Map();
  for (const d of renderable) {
    if (!byType.has(d.type)) byType.set(d.type, []);
    byType.get(d.type).push(d);
  }
  const chosen = [];
  for (const [type, list] of byType.entries()) {
    const langMatch = list.filter((d) => d.lang === P.lang);
    const enMatch = list.filter((d) => d.lang === 'en');
    const pick = langMatch.length ? langMatch : enMatch;
    for (const d of pick) chosen.push(d);
  }
  if (!chosen.length) {
    return `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(h2)}</h2></div>
    <p class="doc-on-request">${uiIcon('info-circle', 20).replace('class="icon"', 'class="icon doc-on-request__icon"')}
      <span>${fmt(i18n.t(`${key}.available_on_request`))}</span></p>
  </div>
</section>`;
  }

  const count = i18n.t('products.documents.count_template', { count: chosen.length });
  const cards = chosen.map((d) => {
    const status = DOC_STATUSES.includes(d.status) ? d.status : 'template';
    const typeName = i18n.t(`${key}.${d.type}`);
    const filename = d.filename || d.url.split('/').pop();
    const ariaLabel = `${i18n.t('products.documents.download')} ${typeName}, ${filename}` +
      `${d.filesize ? `, ${d.filesize}` : ''}`;
    return `<article class="doc-card${status === 'template' ? ' doc-card--template' : ''}">
  <span class="doc-card__icon">${docIcon(d.type, 32)}</span>
  <h3 class="doc-card__type">${fmt(typeName)}</h3>
  <p class="doc-card__filename">${esc(filename)}</p>
  <p class="doc-card__meta">
    <span class="chip">${esc((d.url.split('.').pop() || '').toUpperCase())}</span>
    <span class="chip">${esc(String(d.lang).toUpperCase())}</span>
    ${d.filesize ? `<span class="doc-card__size">${esc(d.filesize)}</span>` : ''}
  </p>
  ${d.updated ? `<p class="doc-card__updated">${fmt(i18n.t('products.documents.updated_label'))} ${esc(d.updated)}</p>` : ''}
  ${status === 'template'
    ? `<p class="doc-card__status"><span class="chip chip--warning">${uiIcon('alert-triangle', 16)} ${fmt(i18n.t('products.documents.status_template'))}</span></p>`
    : ''}
  <div class="doc-card__download">
    <a class="btn btn--secondary btn--md btn--block" href="${esc(d.url)}" download="${esc(filename)}" aria-label="${esc(ariaLabel)}">
      ${uiIcon('download', 16)}<span>${fmt(i18n.t('products.documents.download'))}</span>
    </a>
  </div>
</article>`;
  }).join('');

  return `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(h2)}</h2></div>
    <p class="doc-count">${fmt(count)}</p>
    <div class="doc-list">${cards}</div>
  </div>
</section>`;
}

export function productDetailPage(P, product) {
  const { i18n, routes, lang, data, dict } = P;
  const key = `product.${product.slug}`;
  const PR = i18n.get(key);
  const contactHref = `${routes.navPath('contact', lang)}?product=${encodeURIComponent(product.slug)}`;

  const attrSection = `<section class="section">
  <div class="container">
    ${attrGrid(P, product, data.hsColumnVisible)}
  </div>
</section>`;

  const specs = (product.specs || []).length
    ? `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t(`${key}.specs.h2`))}</h2></div>
    ${specTable(P, product)}
  </div>
</section>`
    : '';

  const applications = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t(`${key}.applications.h2`))}</h2></div>
    <ul class="app-list">${PR.applications.items.map((it) =>
      `<li class="app-list__item">${uiIcon('arrow-right', 16).replace('class="icon"', 'class="icon app-list__marker"')}<span>${fmt(it)}</span></li>`
    ).join('')}</ul>
  </div>
</section>`;

  const order = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t(`${key}.order.h2`))}</h2></div>
    ${steps(PR.order.steps)}
  </div>
</section>`;

  const related = data.relatedProducts(product).slice(0, 4);
  const relatedBlock = related.length
    ? `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t(`${key}.related.h2`))}</h2></div>
    <div class="grid grid--4">${related.map((p) => productCard(P, p)).join('')}</div>
  </div>
</section>`
    : '';

  const body = `${breadcrumb(P, P.breadcrumbItems)}
<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t(`${key}.name`))}</h1>
  <p class="lead">${fmt(i18n.t(`${key}.summary`))}</p>
  ${industryChips(P, product)}
</div></div>
${attrSection}
${specs}
${applications}
${documentsBlock(P, product)}
${order}
${relatedBlock}
${ctaBar(P, PR.cta, contactHref)}`;

  const primaryIndustry = product.industries[0];
  // JSON-LD 的 additionalProperty 与页面显示值保持一致（本地化覆盖同样生效）
  const specsForLd = (product.specs || []).map((s) => ({
    label: dict.text('spec_item', s.item),
    value: specDisplay(P, product, s).value,
  }));

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    Product: () => S.product({
      name: i18n.t(`${key}.name`),
      summary: i18n.t(`${key}.summary`),
      category: i18n.t(`industry.${primaryIndustry}.name`),
      url: P.canonical,
      lang,
      cas: product.cas,
      standard: product.standard,
      specs: specsForLd,
    }),
    BreadcrumbList: () => S.breadcrumb(P.breadcrumbItems),
  }));

  return { body, jsonLd };
}
