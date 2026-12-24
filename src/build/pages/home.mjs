// home.mjs — 首页（site-spec §3.1）
import { esc, fmt } from '../render.mjs';
import { ctaBar, industryCard, productCard, statsBar, valueProps } from '../../components/blocks.mjs';
import * as S from '../schema.mjs';

export function homePage(P) {
  const { i18n, routes, lang, data } = P;
  const H = i18n.get('home');
  const contactHref = routes.navPath('contact', lang);
  const productsHref = routes.navPath('products', lang);
  const waRaw = String(P.site.contact?.whatsapp || '');
  const waDigits = waRaw.replace(/[^\d]/g, '');
  const waHref = waDigits ? `https://wa.me/${waDigits}` : contactHref;

  const hero = `<section class="hero">
  <div class="container hero__inner">
    <div>
      <h1 class="hero__title">${fmt(i18n.t('home.h1'))}</h1>
      <p class="lead hero__sub">${fmt(i18n.t('home.hero.sub'))}</p>
      <div class="btn-group btn-group--split hero__actions">
        <a class="btn btn--primary" href="${esc(contactHref)}">${fmt(i18n.t('home.hero.cta_primary'))}</a>
        <a class="btn btn--whatsapp" href="${esc(waHref)}" target="_blank" rel="noopener noreferrer">${fmt(i18n.t('home.hero.cta_whatsapp'))}</a>
        <a class="btn btn--secondary" href="${esc(productsHref)}">${fmt(i18n.t('home.hero.cta_secondary'))}</a>
      </div>
    </div>
    <figure class="hero__figure">
      <img src="/images/abstract/hero-lattice.svg" width="460" height="400" alt="" aria-hidden="true" fetchpriority="high">
    </figure>
  </div>
</section>`;

  const industries = `<section class="section section--surface">
  <div class="container">
    <div class="section__head">
      <h2>${fmt(i18n.t('home.industries.h2'))}</h2>
      <p>${fmt(i18n.t('home.industries.intro'))}</p>
    </div>
    <div class="grid grid--4">
      ${data.industriesByOrder.map((ind) => industryCard(P, ind, data.industryCounts[ind.slug] || 0)).join('')}
    </div>
    <p class="faq__more"><a href="${esc(routes.navPath('industries', lang))}">${fmt(i18n.t('home.industries.cta'))}</a></p>
  </div>
</section>`;

  const featured = data.featuredProducts.slice(0, 6);
  const products = `<section class="section">
  <div class="container">
    <div class="section__head">
      <h2>${fmt(i18n.t('home.products.h2'))}</h2>
      <p>${fmt(i18n.t('home.products.intro'))}</p>
    </div>
    <div class="grid grid--3">
      ${featured.map((p) => productCard(P, p)).join('')}
    </div>
    <p class="faq__more"><a href="${esc(productsHref)}">${fmt(i18n.t('home.products.cta'))}</a></p>
  </div>
</section>`;

  const cta = ctaBar(P, H.cta, contactHref);

  // 精简首页：仅保留 6 个区块（首屏 → 数字 → 行业 → 主推产品 → 卖点 → CTA）。
  // 单据细则、询盘流程、市场覆盖、FAQ 由各自内页承接，避免首页信息重复、文字过载。
  const body = hero + statsBar(P, H.stats) + industries + products + valueProps(P, H.value_props) + cta;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    Organization: () => S.organization(P.site, P),
    WebSite: () => S.website(P.site, lang, P.alternates),
  }));

  return { body, jsonLd };
}
