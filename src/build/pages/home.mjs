// home.mjs — 首页（site-spec §3.1；第 31 批采购转化 v21）
import { esc, fmt } from '../render.mjs';
import {
  ctaBar, industrySceneCard, productCard, quickSearch, qualityDocsBand, valueProps,
} from '../../components/blocks.mjs';
import { uiIcon } from '../icons.mjs';
import * as S from '../schema.mjs';

export function homePage(P) {
  const { i18n, routes, lang, data } = P;
  const H = i18n.get('home');
  const contactHref = routes.navPath('contact', lang);
  const productsHref = routes.navPath('products', lang);
  const qualityHref = routes.navPath('quality', lang);
  const waRaw = String(P.site.contact?.whatsapp || '');
  const waDigits = waRaw.replace(/[^\d]/g, '');
  const waHref = waDigits ? `https://wa.me/${waDigits}` : contactHref;

  // 首屏（v21 §2）：缩短高度，eyebrow + 双主 CTA（Find Products / Request a Quote），WhatsApp 降级为辅助文字入口
  const hero = `<section class="hero hero--visual hero--compact">
  <div class="hero__bg" aria-hidden="true"></div>
  <div class="container hero__inner">
    <div class="hero__content">
      <p class="hero__eyebrow">${fmt(i18n.t('home.hero.tagline'))}</p>
      <h1 class="hero__title">${fmt(i18n.t('home.h1'))}</h1>
      <p class="lead hero__sub">${fmt(i18n.t('home.hero.sub'))}</p>
      <div class="btn-group hero__actions">
        <a class="btn btn--on-brand" href="${esc(productsHref)}">${fmt(i18n.t('home.hero.cta_primary'))}</a>
        <a class="btn btn--hero-ghost" href="${esc(contactHref)}">${fmt(i18n.t('home.hero.cta_secondary'))}</a>
      </div>
      <a class="hero__wa-link" href="${esc(waHref)}"${waDigits ? ' target="_blank" rel="noopener noreferrer"' : ''}>` +
        `${uiIcon('whatsapp', 20).replace('class="icon"', 'class="icon hero__wa-icon"')}` +
        `<span>${fmt(i18n.t('home.hero.cta_whatsapp'))}</span></a>
    </div>
  </div>
</section>`;

  const industries = `<section class="section section--surface">
  <div class="container">
    <div class="section__head">
      <h2>${fmt(i18n.t('home.industries.h2'))}</h2>
      <p>${fmt(i18n.t('home.industries.intro'))}</p>
    </div>
    <div class="grid grid--4">
      ${data.industriesByOrder.map((ind) => industrySceneCard(P, ind)).join('')}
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

  // 第 31 批首页顺序（7 区块）：Hero → 产品搜索带 → 精选产品 → 行业应用 → 质量文件 → 供应优势 → 询价区。
  // statsBar / specFlowBand 保留导出供回滚，本页不再调用。
  const body = hero + quickSearch(P) + products + industries +
    qualityDocsBand(P, qualityHref) + valueProps(P, H.value_props) + cta;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    Organization: () => S.organization(P.site, P),
    WebSite: () => S.website(P.site, lang, P.alternates),
  }));

  return { body, jsonLd };
}
