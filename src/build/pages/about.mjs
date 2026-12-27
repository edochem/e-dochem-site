// about.mjs — 关于我们（site-spec §3.1）
import { fmt } from '../render.mjs';
import { ctaBar, pointList, factsGrid, breadcrumb } from '../../components/blocks.mjs';
import * as S from '../schema.mjs';

export function aboutPage(P) {
  const { i18n, routes, lang } = P;
  const A = i18n.get('about');
  const contactHref = routes.navPath('contact', lang);

  const story = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('about.story.h2'))}</h2></div>
    <div class="prose">${A.story.paragraphs.map((p, i) =>
      `<p>${fmt(P.resolveTokens(p, `about.story.paragraphs[${i}]`))}</p>`).join('')}</div>
  </div>
</section>`;

  const founder = A.founder ? `<section class="section about-founder">
  <div class="container">
    <div class="founder-profile">
      <div class="founder-profile__head">
        ${A.founder.eyebrow ? `<p class="founder-profile__eyebrow">${fmt(A.founder.eyebrow)}</p>` : ''}
        <h2>${fmt(i18n.t('about.founder.h2'))}</h2>
        ${A.founder.quote ? `<blockquote class="founder-profile__quote">${fmt(A.founder.quote)}</blockquote>` : ''}
      </div>
      <div class="prose founder-profile__prose">${A.founder.paragraphs.map((p, i) =>
        `<p>${fmt(P.resolveTokens(p, `about.founder.paragraphs[${i}]`))}</p>`).join('')}</div>
      ${Array.isArray(A.founder.principles) && A.founder.principles.length
        ? `<ul class="founder-profile__principles">${A.founder.principles.map((s) => `<li>${fmt(s)}</li>`).join('')}</ul>` : ''}
      ${A.founder.signature ? `<p class="founder-profile__signature">${fmt(A.founder.signature)}</p>` : ''}
    </div>
  </div>
</section>` : '';

  const facts = `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('about.facts.h2'))}</h2></div>
    ${factsGrid(A.facts.items.map((it, i) => ({
      label: it.label,
      value: P.resolveTokens(it.value, `about.facts.items[${i}].value`),
    })))}
  </div>
</section>`;

  const capabilities = `<section class="section">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('about.capabilities.h2'))}</h2></div>
    ${pointList(A.capabilities.items)}
  </div>
</section>`;

  const markets = `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('about.markets.h2'))}</h2></div>
    <div class="market-list">${A.markets.items.map((it) =>
      `<div class="market"><h3 class="market__region">${fmt(it.region)}</h3>` +
      (Array.isArray(it.countries) && it.countries.length
        ? `<p class="market__countries">${it.countries.map((c) => fmt(c)).join(' · ')}</p>` : '') +
      `<p class="market__text">${fmt(P.resolveTokens(it.text, 'about.markets.items'))}</p></div>`
    ).join('')}</div>
  </div>
</section>`;

  const body = `${breadcrumb(P, P.breadcrumbItems)}
<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t('about.h1'))}</h1>
  <p class="lead">${fmt(i18n.t('about.intro'))}</p>
</div></div>
${story}
${founder}
${facts}
${capabilities}
${markets}
${ctaBar(P, A.cta, contactHref)}`;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    AboutPage: () => S.aboutPage(i18n.t('about.h1'), P.canonical, lang, i18n.t('about.intro')),
    BreadcrumbList: () => S.breadcrumb(P.breadcrumbItems),
  }));

  return { body, jsonLd };
}
