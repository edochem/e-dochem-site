// faq.mjs — 常见问题（site-spec §3.1）
import { fmt } from '../render.mjs';
import { ctaBar, faqList, breadcrumb } from '../../components/blocks.mjs';
import * as S from '../schema.mjs';

export function faqPage(P) {
  const { i18n, routes, lang } = P;
  const F = i18n.get('faq');
  const contactHref = routes.navPath('contact', lang);

  const items = F.items.map((it, i) => ({
    q: it.q,
    a: P.resolveTokens(it.a, `faq.items[${i}].a`),
  }));

  const body = `${breadcrumb(P, P.breadcrumbItems)}
<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t('faq.h1'))}</h1>
  <p class="lead">${fmt(i18n.t('faq.intro'))}</p>
</div></div>
<section class="section"><div class="container">
  ${faqList(items)}
</div></section>
${ctaBar(P, F.cta, contactHref)}`;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    FAQPage: () => S.faqPage(P.canonical, lang, items),
    BreadcrumbList: () => S.breadcrumb(P.breadcrumbItems),
  }));

  return { body, jsonLd };
}
