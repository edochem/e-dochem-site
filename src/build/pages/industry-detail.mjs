// industry-detail.mjs — 行业详情页（site-spec §3.2）
import { esc, fmt } from '../render.mjs';
import { ctaBar, pointList, faqList, breadcrumb, emptyState } from '../../components/blocks.mjs';
import { productTable } from '../../components/product-table.mjs';
import * as S from '../schema.mjs';

export function industryDetailPage(P, ind) {
  const { i18n, routes, lang, data } = P;
  const key = `industry.${ind.slug}`;
  const I = i18n.get(key);
  const rows = [...(data.productsByIndustry[ind.slug] || [])];
  if (ind.slug === 'gold-refining-metallurgy') {
    const rank = ['gold-leaching-agent', 'activated-carbon-coconut-shell', 'borax-decahydrate', 'potassium-carbonate', 'sodium-carbonate', 'polyacrylamide-anionic', 'polyacrylamide-cationic', 'polyaluminium-chloride', 'magnesium-oxide'];
    const position = p => rank.includes(p.slug) ? rank.indexOf(p.slug) : rank.length;
    rows.sort((a, b) => position(a) - position(b));
  }
  const contactHref = `${routes.navPath('contact', lang)}?industry=${encodeURIComponent(ind.slug)}`;

  const applications = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t(`${key}.applications.h2`))}</h2></div>
    ${pointList(I.applications.items)}
  </div>
</section>`;

  const productsBlock = `<section class="section section--surface">
  <div class="container">
    <div class="section__head">
      <h2>${fmt(i18n.t(`${key}.products.h2`))}</h2>
      <p>${fmt(i18n.t(`${key}.products.intro`))}</p>
    </div>
    ${rows.length ? productTable(P, rows, data.hsColumnVisible) : emptyState(P)}
  </div>
</section>`;

  const whyUs = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t(`${key}.why_us.h2`))}</h2></div>
    ${pointList(I.why_us.points)}
  </div>
</section>`;

  const faqItems = I.faq?.items;
  const faq = faqItems && faqItems.length
    ? `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t(`${key}.faq.h2`))}</h2></div>
    ${faqList(faqItems.map((it, i) => ({
      q: it.q,
      a: P.resolveTokens(it.a, `${key}.faq.items[${i}].a`),
    })))}
  </div>
</section>`
    : '';

  const body = `${breadcrumb(P, P.breadcrumbItems)}
<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t(`${key}.h1`))}</h1>
  <p class="lead">${fmt(i18n.t(`${key}.intro`))}</p>
</div></div>
${applications}
${productsBlock}
${whyUs}
${faq}
${ctaBar(P, I.cta, contactHref)}`;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    CollectionPage: () => S.collectionPage(
      i18n.t(`${key}.h1`), P.canonical, lang, i18n.t(`${key}.intro`)),
    BreadcrumbList: () => S.breadcrumb(P.breadcrumbItems),
  }));

  void esc;
  return { body, jsonLd };
}
