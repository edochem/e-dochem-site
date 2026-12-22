// quality.mjs — 质量与认证（site-spec §3.1）
import { esc, fmt } from '../render.mjs';
import { ctaBar, pointList, breadcrumb } from '../../components/blocks.mjs';
import { docIcon } from '../icons.mjs';
import * as S from '../schema.mjs';

export function qualityPage(P) {
  const { i18n, routes, lang, site } = P;
  const Q = i18n.get('quality');
  const contactHref = routes.navPath('contact', lang);

  // 认证清单：数组为空 → 整块不渲染（不留空壳、不写「暂无认证」）
  const certs = site.certifications || [];
  const certBlock = certs.length
    ? `<section class="section">
  <div class="container">
    <div class="section__head">
      <h2>${fmt(i18n.t('quality.certifications.h2'))}</h2>
      <p>${fmt(i18n.t('quality.certifications.intro'))}</p>
    </div>
    <div class="cert-list">${certs.map((c) => {
      // 注：语言包没有认证字段标签键（nav 白名单外），此处只输出值，标签由内容侧补键后接入
      const rows = [c.number, c.issuer, c.valid_until, c.scope].filter((v) => typeof v === 'string' && v !== '');
      return `<article class="cert-card"><h3 class="cert-card__name">${esc(c.name)}</h3>` +
        `<ul class="cert-card__dl">${rows.map((v) => `<li class="cert-card__dd">${fmt(v)}</li>`).join('')}</ul>` +
        `${c.document ? `<p class="card__meta"><a class="btn btn--secondary btn--md" href="${esc(c.document)}">${fmt(i18n.t('products.documents.download'))}</a></p>` : ''}` +
        `</article>`;
    }).join('')}</div>
  </div>
</section>`
    : '';

  const testing = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('quality.testing.h2'))}</h2></div>
    ${pointList(Q.testing.items)}
  </div>
</section>`;

  const documents = `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('quality.documents.h2'))}</h2></div>
    <div class="grid grid--3">${Q.documents.items.map((it, i) => {
      const iconKey = ['coa', 'msds', 'tds'][i] || 'coa';
      return `<article class="card"><span class="card__icon">${docIcon(iconKey, 32)}</span>` +
        `<h3 class="card__title">${fmt(it.title)}</h3>` +
        `<p class="card__text">${fmt(it.text)}</p></article>`;
    }).join('')}</div>
  </div>
</section>`;

  const traceability = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('quality.traceability.h2'))}</h2></div>
    <div class="prose"><p>${fmt(i18n.t('quality.traceability.text'))}</p></div>
  </div>
</section>`;

  const body = `${breadcrumb(P, P.breadcrumbItems)}
<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t('quality.h1'))}</h1>
  <p class="lead">${fmt(i18n.t('quality.intro'))}</p>
</div></div>
${certBlock}
${testing}
${documents}
${traceability}
${ctaBar(P, Q.cta, contactHref)}`;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    WebPage: () => S.webPage(i18n.t('quality.h1'), P.canonical, lang, i18n.t('quality.intro')),
    BreadcrumbList: () => S.breadcrumb(P.breadcrumbItems),
  }));

  return { body, jsonLd };
}
