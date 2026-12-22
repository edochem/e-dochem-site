// privacy.mjs — 隐私政策（site-spec §3.1，纯合规页，不设 CTA）
import { fmt } from '../render.mjs';
import { breadcrumb } from '../../components/blocks.mjs';
import * as S from '../schema.mjs';

export function privacyPage(P) {
  const { i18n, lang } = P;
  const PR = i18n.get('privacy');

  const sections = PR.sections.map((s, i) =>
    `<section class="legal-section"><h2>${fmt(s.h2)}</h2>` +
    s.paragraphs.map((p, j) =>
      `<p>${fmt(P.resolveTokens(p, `privacy.sections[${i}].paragraphs[${j}]`))}</p>`).join('') +
    `</section>`
  ).join('');

  const body = `${breadcrumb(P, P.breadcrumbItems)}
<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t('privacy.h1'))}</h1>
  <p class="lead">${fmt(i18n.t('privacy.intro'))}</p>
</div></div>
<section class="section"><div class="container">
  <div class="legal-sections">${sections}</div>
  <div class="legal-controller">
    <p class="legal-controller__label">${fmt(i18n.t('privacy.controller_label'))}</p>
    <p class="legal-controller__note">${fmt(P.resolveTokens(i18n.raw('privacy.controller_note'), 'privacy.controller_note'))}</p>
  </div>
</div></section>`;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    WebPage: () => S.webPage(i18n.t('privacy.h1'), P.canonical, lang, i18n.t('privacy.intro')),
  }));

  return { body, jsonLd };
}
