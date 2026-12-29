// products.mjs — 产品中心（site-spec §3.1；第 31 批实时搜索与筛选 v21 §3.2）
import { esc, fmt } from '../render.mjs';
import { ctaBar } from '../../components/blocks.mjs';
import { productTable } from '../../components/product-table.mjs';
import * as S from '../schema.mjs';

export function productsPage(P) {
  const { i18n, routes, lang, data, dict } = P;
  const contactHref = routes.navPath('contact', lang);
  const productsHref = routes.navPath('products', lang);

  // 只含产品数 > 0 的行业（零 JS 可用）；产品数为 0 的行业整组不渲染，锚点同步移除
  const groups = data.industriesByOrder
    .map((ind) => ({ ind, rows: data.productsByIndustry[ind.slug] || [] }))
    .filter((g) => g.rows.length > 0);

  const industryOpts = groups.map((g) =>
    `<option value="${esc(g.ind.slug)}">${esc(i18n.t(`industry.${g.ind.slug}.name`))}</option>`).join('');

  const grades = [];
  const seen = new Set();
  for (const p of data.publishedProducts) {
    for (const g of p.grades || [p.grade]) {
      if (seen.has(g)) continue;
      seen.add(g);
      grades.push(`<option value="${esc(g)}">${esc(dict.text('grade', g))}</option>`);
    }
  }

  const filterBar = `<form class="filter-bar" role="search" aria-label="${esc(i18n.t('products.search_label'))}"
  method="get" action="${esc(productsHref)}" data-filter-bar
  data-msg-results-count="${esc(String(i18n.raw('products.results_count')).replace(/\{\{count\}\}/g, '%COUNT%'))}"
  data-msg-no-results="${esc(i18n.t('products.no_results'))}">
  <div class="field filter-bar__search">
    <label class="field__label" for="pf-q">${fmt(i18n.t('products.search_label'))}</label>
    <input class="field__control" id="pf-q" type="search" name="q" placeholder="${esc(i18n.t('products.search_placeholder'))}">
    <p class="field__hint">${fmt(i18n.t('products.search_hint'))}</p>
  </div>
  <div class="field filter-bar__select">
    <label class="field__label" for="pf-industry">${fmt(i18n.t('products.filter_industry'))}</label>
    <div class="select-wrap"><select class="field__control" id="pf-industry" name="industry">
      <option value="">${esc(i18n.t('products.filter_all'))}</option>${industryOpts}
    </select></div>
  </div>
  <div class="field filter-bar__select">
    <label class="field__label" for="pf-grade">${fmt(i18n.t('products.filter_grade'))}</label>
    <div class="select-wrap"><select class="field__control" id="pf-grade" name="grade">
      <option value="">${esc(i18n.t('products.filter_all'))}</option>${grades.join('')}
    </select></div>
  </div>
  <button type="button" class="btn btn--secondary filter-bar__reset" data-filter-reset>${fmt(i18n.t('products.filter_reset'))}</button>
  <p class="filter-bar__count" aria-live="polite" data-filter-count>${fmt(i18n.t('products.results_count', { count: data.publishedProducts.length }))}</p>
  <p class="filter-bar__no-results" data-filter-empty hidden>${fmt(i18n.t('products.no_results'))}</p>
</form>`;

  const nav = `<nav class="industry-nav" aria-labelledby="industry-nav-title">
  <p class="industry-nav__title" id="industry-nav-title">${fmt(i18n.t('products.industry_nav_label'))}</p>
  <ul class="industry-nav__list">${groups.map((g) => {
    const name = i18n.t(`industry.${g.ind.slug}.name`);
    return `<li data-industry-link="${esc(g.ind.slug)}"><a class="industry-nav__link" href="#industry-${esc(g.ind.slug)}">${fmt(name)}` +
      `<span class="industry-nav__count">${g.rows.length}</span></a></li>`;
  }).join('')}</ul>
</nav>`;

  const tables = groups.map((g) => {
    const name = i18n.t(`industry.${g.ind.slug}.name`);
    const count = i18n.t('products.count_template', { count: g.rows.length });
    return `<section class="product-group" data-product-group="${esc(g.ind.slug)}">
  <h2 class="product-group__head product-group__title" id="industry-${esc(g.ind.slug)}">${fmt(name)}` +
      `<span class="product-group__count">${fmt(count)}</span></h2>
  ${productTable(P, g.rows, data.hsColumnVisible, true)}
</section>`;
  }).join('');

  const body = `<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t('products.h1'))}</h1>
  <p class="lead">${fmt(i18n.t('products.intro'))}</p>
</div></div>
<section class="section"><div class="container">
  ${filterBar}
  ${nav}
  ${tables}
</div></section>
${ctaBar(P, i18n.get('products.cta'), contactHref)}`;

  const items = data.publishedProducts.map((p) => ({
    name: i18n.t(`product.${p.slug}.name`),
    url: routes.abs('product_detail', { slug: p.slug }, lang),
  }));

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    CollectionPage: () => S.collectionPage(
      i18n.t('products.h1'), P.canonical, lang, i18n.t('products.intro')),
    ItemList: () => S.itemList(i18n.t('products.h1'), items),
    BreadcrumbList: () => S.breadcrumb(P.breadcrumbItems),
  }));

  return { body, jsonLd };
}
