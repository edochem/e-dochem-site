// home.mjs — 首页（site-spec §3.1）
import { esc, fmt } from '../render.mjs';
import { ctaBar, pointList, steps, faqList, trustStrip, industryCard, productCard, statsBar, valueProps, markets } from '../../components/blocks.mjs';
import * as S from '../schema.mjs';

export function homePage(P) {
  const { i18n, routes, lang, data } = P;
  const H = i18n.get('home');
  const contactHref = routes.navPath('contact', lang);
  const productsHref = routes.navPath('products', lang);

  const hero = `<section class="hero">
  <div class="container hero__inner">
    <div>
      <h1 class="hero__title">${fmt(i18n.t('home.h1'))}</h1>
      <p class="lead hero__sub">${fmt(i18n.t('home.hero.sub'))}</p>
      <div class="btn-group btn-group--split hero__actions">
        <a class="btn btn--primary" href="${esc(contactHref)}">${fmt(i18n.t('home.hero.cta_primary'))}</a>
        <a class="btn btn--secondary" href="${esc(productsHref)}">${fmt(i18n.t('home.hero.cta_secondary'))}</a>
      </div>
      ${trustStrip(H.hero.trust_strip.map((it, i) => ({
        label: H.hero.trust_strip[i].label,
        value: P.resolveTokens(it.value, `home.hero.trust_strip[${i}].value`),
      })))}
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

  const quality = `<section class="section section--surface">
  <div class="container">
    <div class="section__head">
      <h2>${fmt(i18n.t('home.quality.h2'))}</h2>
      <p>${fmt(i18n.t('home.quality.intro'))}</p>
    </div>
    ${pointList(H.quality.points)}
    <p class="faq__more"><a href="${esc(routes.navPath('quality', lang))}">${fmt(i18n.t('home.quality.cta'))}</a></p>
  </div>
</section>`;

  const process = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('home.process.h2'))}</h2></div>
    ${steps(H.process.steps)}
  </div>
</section>`;

  const faqItems = i18n.get('faq.items').slice(0, 3);
  const faq = `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('home.faq.h2'))}</h2></div>
    ${faqList(faqItems.map((it, i) => ({
      q: it.q,
      a: P.resolveTokens(it.a, `faq.items[${i}].a`),
    })))}
    <p class="faq__more"><a href="${esc(routes.navPath('faq', lang))}">${fmt(i18n.t('home.faq.cta'))}</a></p>
  </div>
</section>`;

  const cta = ctaBar(P, H.cta, contactHref);

  const body = hero + statsBar(P, H.stats) + industries + products +
    valueProps(P, H.value_props) + quality + process + markets(P, H.markets, contactHref) + faq + cta;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    Organization: () => S.organization(P.site, P),
    WebSite: () => S.website(P.site, lang, P.alternates),
  }));

  return { body, jsonLd };
}
