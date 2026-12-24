// guides.mjs — 选型与应用指南（SEO / GEO 长尾内容页，五语）
import { esc, fmt } from '../render.mjs';
import { ctaBar, pointList, breadcrumb, faqList } from '../../components/blocks.mjs';
import * as S from '../schema.mjs';

/**
 * 指南中心页：3 篇可被引用的选型/出口指南 + 组合型 FAQ。
 * 全部事实来自 site.json 与语言包，不虚构认证 / 客户 / 产能。
 */
export function guidesPage(P) {
  const { i18n, routes, lang } = P;
  const G = i18n.get('guides');
  const contactHref = routes.navPath('contact', lang);

  const articles = (G.articles || []).map((a, i) =>
    `<article class="guide-article" id="guide-${esc(a.slug)}">` +
    `<h2 class="guide-article__title">${fmt(a.title)}</h2>` +
    `<p class="guide-article__intro">${fmt(a.intro)}</p>` +
    `<div class="point-list">${pointList(a.points)}</div>` +
    `</article>`
  ).join('');

  const body = `${breadcrumb(P, P.breadcrumbItems)}
<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t('guides.h1'))}</h1>
  <p class="lead">${fmt(i18n.t('guides.intro'))}</p>
</div></div>
<section class="section"><div class="container">
  <nav class="guide-toc" aria-label="${esc(i18n.t('guides.toc_label'))}">
    <p class="guide-toc__title">${fmt(i18n.t('guides.toc_label'))}</p>
    <ol class="guide-toc__list">${(G.articles || []).map((a) =>
      `<li><a href="#guide-${esc(a.slug)}">${fmt(a.title)}</a></li>`).join('')}</ol>
  </nav>
  ${articles}
</div></section>
<section class="section section--surface"><div class="container">
  <div class="section__head"><h2>${fmt(i18n.t('guides.faq_h2'))}</h2></div>
  ${faqList(G.faq || [])}
</div></section>
${ctaBar(P, G.cta, contactHref)}`;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    WebPage: () => S.webPage(i18n.t('guides.h1'), P.canonical, lang, i18n.t('guides.intro')),
    FAQPage: () => S.faqPage(P.canonical, lang, G.faq || []),
    BreadcrumbList: () => S.breadcrumb(P.breadcrumbItems),
  }));

  return { body, jsonLd };
}
