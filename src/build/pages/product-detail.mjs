// product-detail.mjs — 产品详情页（site-spec §3.3；第 31 批采购转化 v21 §4–§5）
import { esc, fmt } from '../render.mjs';
import { ctaBar, steps, breadcrumb, productCard } from '../../components/blocks.mjs';
import { specTable, specDisplay, attrLabel, industryChips } from '../../components/spec.mjs';
import { docIcon, uiIcon } from '../icons.mjs';
import { DOC_STATUSES, TBD } from '../contract.mjs';
import * as S from '../schema.mjs';

/**
 * 抽象类别示意 SVG（design-spec §11 的 M1 晶格 / M2 颗粒 / M3 六边形母题）。
 * 只用品牌色描边与中性钢灰，不填充实物色、不表达产品颜色、不暗示实拍；
 * aria-hidden + focusable=false，语义由 `.product-hero__visual-note` 文本承载。
 */
function abstractVisual(slug) {
  const sum = [...slug].reduce((a, c) => a + c.charCodeAt(0), 0);
  const motif = sum % 3;
  const hex = (cx, cy, r) => {
    const pts = [0, 1, 2, 3, 4, 5].map((i) => {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
    return `<polygon points="${pts}" />`;
  };
  let inner;
  if (motif === 0) {
    // M1：晶格斜切
    inner = `<g class="product-hero__motif-accent">` +
      `<path d="M80 180L160 60L240 180L160 240Z" />` +
      `<path d="M120 120L200 120M100 160L220 160M120 200L200 200" />` +
      `</g><g class="product-hero__motif-line">` +
      `<path d="M160 60V240M80 180L240 180" />` + hex(160, 150, 44) + `</g>`;
  } else if (motif === 1) {
    // M2：颗粒簇
    inner = `<g class="product-hero__motif-accent">` + hex(160, 140, 96) + `</g>` +
      `<g class="product-hero__motif-line">` +
      `<circle cx="128" cy="112" r="14" /><circle cx="184" cy="104" r="10" />` +
      `<circle cx="160" cy="152" r="18" /><circle cx="116" cy="174" r="9" />` +
      `<circle cx="204" cy="164" r="13" /><circle cx="164" cy="204" r="8" />` +
      `</g>`;
  } else {
    // M3：六边形阵列
    inner = `<g class="product-hero__motif-line">` +
      hex(160, 130, 52) + hex(106, 176, 32) + hex(214, 176, 32) + `</g>` +
      `<g class="product-hero__motif-accent">` +
      `<path d="M160 78V182M114 104L206 156M206 104L114 156" />` + `</g>`;
  }
  return `<svg class="product-hero__svg" width="320" height="240" viewBox="0 0 320 240" ` +
    `fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" ` +
    `stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
}

/** 文档卡片（§5.4.8 渲染规则）。当前 46 条 documents[] 全为空数组，此区块为形态 B。 */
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
  const grades = product.grades || [product.grade];

  // 首屏双栏（v21 §4）：左侧抽象类别示意 + 真实照片可索取说明；右侧仅展示已确认事实 + 三个预填 CTA
  const fact = (attrKey, valueHtml) =>
    `<div class="product-hero__fact"><dt class="product-hero__fact-label">${fmt(attrLabel(P, product.slug, attrKey))}</dt>` +
    `<dd class="product-hero__fact-value">${valueHtml}</dd></div>`;
  const gradeFact = dict.html('grade', grades[0]) +
    (grades.length > 1
      ? `<span class="grades">${grades.slice(1).map((g) => `<span class="chip">${dict.html('grade', g)}</span>`).join('')}</span>`
      : '');

  const productHero = `<section class="section product-hero">
  <div class="container product-hero__grid">
    <div class="product-hero__visual">
      <div class="product-hero__figure">${abstractVisual(product.slug)}</div>
      <p class="product-hero__visual-note">${fmt(i18n.t(`${key}.image_alt`))}</p>
    </div>
    <div class="product-hero__body">
      ${industryChips(P, product)}
      <h1 class="product-hero__title">${fmt(i18n.t(`${key}.name`))}</h1>
      <p class="lead">${fmt(i18n.t(`${key}.summary`))}</p>
      <dl class="product-hero__facts">
        ${fact('cas', product.cas === TBD ? dict.html('moq', 'to_be_confirmed') : `<span class="mono bidi-ltr" dir="ltr">${fmt(product.cas)}</span>`)}
        ${fact('grade', gradeFact)}
        ${fact('appearance', dict.html('appearance', product.appearance))}
        ${fact('moq', dict.html('moq', product.moq))}
        ${fact('packaging', fmt(i18n.t(`${key}.packaging`)))}
      </dl>
      <div class="btn-group product-hero__actions" data-product-actions>
        <a class="btn btn--primary" href="${esc(contactHref)}" data-cta-base="${esc(contactHref)}">${fmt(PR.hero_quote)}</a>
        <a class="btn btn--secondary" href="${esc(contactHref)}&docs=COA,SDS,TDS" data-cta-base="${esc(contactHref)}&docs=COA,SDS,TDS">${fmt(PR.hero_coasds)}</a>
        <a class="btn btn--secondary" href="${esc(contactHref)}&sample=1" data-cta-base="${esc(contactHref)}&sample=1">${fmt(PR.hero_sample)}</a>
      </div>
    </div>
  </div>
</section>`;

  // 等级切换：内容侧每个产品只有一套已确认 specs[]，因此仅主等级有规格限值，
  // 其他等级不虚构数值，只以 Confirm on request 提示并预填 RFQ 的 grade 参数。
  const gradeTabs = grades.map((g, i) =>
    `<li><button type="button" class="chip grade-tabs__btn" aria-pressed="${i === 0 ? 'true' : 'false'}"` +
    ` data-grade="${esc(g)}">${dict.html('grade', g)}</button></li>`).join('');
  const specs = (product.specs || []).length
    ? `<section class="section section--surface product-specs">
  <div class="container">
    <div class="section__head">
      <h2>${fmt(i18n.t('products.core_specs'))}</h2>
      <p>${fmt(i18n.t(`${key}.grade_note`))}</p>
    </div>
    <ul class="grade-tabs" role="list" data-grade-tabs>${gradeTabs}</ul>
    <p class="grade-tabs__on-request" data-grade-on-request hidden>
      <span class="is-on-request">${fmt(i18n.t(`${key}.confirm_on_request`))}</span>
    </p>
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

  const packagingStorage = `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(attrLabel(P, product.slug, 'packaging'))}</h2></div>
    <p>${fmt(i18n.t(`${key}.packaging_storage`))}</p>
    <dl class="detail-facts">
      <div class="detail-facts__item"><dt>${fmt(attrLabel(P, product.slug, 'packaging'))}</dt>` +
        `<dd>${fmt(i18n.t(`${key}.packaging_detail`))}</dd></div>
      <div class="detail-facts__item"><dt>${fmt(attrLabel(P, product.slug, 'shelf_life'))}</dt>` +
        `<dd>${fmt(i18n.t(`${key}.shelf_life`))}</dd></div>
    </dl>
  </div>
</section>`;

  const deliveryTerms = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('contact.form.incoterms'))}</h2></div>
    <p>${fmt(i18n.t(`${key}.delivery_terms`))}</p>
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
${productHero}
${specs}
${applications}
${packagingStorage}
${documentsBlock(P, product)}
${deliveryTerms}
${order}
${relatedBlock}
${ctaBar(P, PR.cta, contactHref)}`;

  const primaryIndustry = product.industries[0];
  // JSON-LD 的 additionalProperty 与页面显示值保持一致（本地化覆盖同样生效）
  const specsForLd = (product.specs || []).filter(s => s.value !== TBD).map((s) => ({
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
