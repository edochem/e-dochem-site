// industries.mjs — 应用行业总览（site-spec §3.1）
import { esc, fmt } from '../render.mjs';
import { ctaBar, industryCard } from '../../components/blocks.mjs';
import * as S from '../schema.mjs';

export function industriesPage(P) {
  const { i18n, routes, lang, data } = P;
  const contactHref = routes.navPath('contact', lang);

  // 本页卡片组紧跟 h1（无 h2），卡片标题用 h2，避免 h1 → h3 跳级（§8.2）
  const cards = data.industriesByOrder.map((ind) =>
    industryCard(P, ind, data.industryCounts[ind.slug] || 0, 2)).join('');

  const body = `<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t('industries.h1'))}</h1>
  <p class="lead">${fmt(i18n.t('industries.intro'))}</p>
</div></div>
<section class="section"><div class="container">
  <div class="grid grid--4">${cards}</div>
</div></section>
${ctaBar(P, i18n.get('industries.cta'), contactHref)}`;

  const items = data.industriesByOrder.map((ind) => ({
    name: i18n.t(`industry.${ind.slug}.name`),
    url: routes.abs('industry_detail', { slug: ind.slug }, lang),
  }));

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    CollectionPage: () => S.collectionPage(
      i18n.t('industries.h1'), P.canonical, lang, i18n.t('industries.intro')),
    ItemList: () => S.itemList(i18n.t('industries.h1'), items),
    BreadcrumbList: () => S.breadcrumb(P.breadcrumbItems),
  }));

  void esc;
  return { body, jsonLd };
}
