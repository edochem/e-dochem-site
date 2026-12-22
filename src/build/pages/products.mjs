// products.mjs — 产品中心（site-spec §3.1）
import { esc, fmt } from '../render.mjs';
import { ctaBar } from '../../components/blocks.mjs';
import { productTable } from '../../components/product-table.mjs';
import * as S from '../schema.mjs';

export function productsPage(P) {
  const { i18n, routes, lang, data } = P;
  const contactHref = routes.navPath('contact', lang);

  // 只含产品数 > 0 的行业（零 JS 可用）；产品数为 0 的行业整组不渲染，锚点同步移除
  const groups = data.industriesByOrder
    .map((ind) => ({ ind, rows: data.productsByIndustry[ind.slug] || [] }))
    .filter((g) => g.rows.length > 0);

  const nav = `<nav class="industry-nav" aria-labelledby="industry-nav-title">
  <p class="industry-nav__title" id="industry-nav-title">${fmt(i18n.t('products.industry_nav_label'))}</p>
  <ul class="industry-nav__list">${groups.map((g) => {
    const name = i18n.t(`industry.${g.ind.slug}.name`);
    return `<li><a class="industry-nav__link" href="#industry-${esc(g.ind.slug)}">${fmt(name)}` +
      `<span class="industry-nav__count">${g.rows.length}</span></a></li>`;
  }).join('')}</ul>
</nav>`;

  const tables = groups.map((g) => {
    const name = i18n.t(`industry.${g.ind.slug}.name`);
    const count = i18n.t('products.count_template', { count: g.rows.length });
    return `<section class="product-group">
  <h2 class="product-group__head product-group__title" id="industry-${esc(g.ind.slug)}">${fmt(name)}` +
      `<span class="product-group__count">${fmt(count)}</span></h2>
  ${productTable(P, g.rows, data.hsColumnVisible)}
</section>`;
  }).join('');

  const body = `<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t('products.h1'))}</h1>
  <p class="lead">${fmt(i18n.t('products.intro'))}</p>
</div></div>
<section class="section"><div class="container">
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
