// notfound.mjs — 全站 404（site-spec §3.4 / §5.7.8，仅英文一份）
// 不输出 canonical / hreflang / JSON-LD。
import { esc, fmt } from '../render.mjs';

export function notfoundPage(P) {
  const { i18n, routes, site } = P;
  const N = i18n.get('notfound');

  const langLinks = site.locales.map((l) => {
    const href = routes.navPath('home', l.code);
    return `<li><a class="notfound__lang-link" href="${esc(href)}" lang="${esc(l.code)}" hreflang="${esc(l.code)}">` +
      `${esc(P.localeLabels[l.code])}</a></li>`;
  }).join('');

  const body = `<section class="notfound"><div class="container"><div class="notfound__inner">
  <figure class="notfound__figure">
    <img src="/images/abstract/empty-void.svg" width="480" height="320" alt="" aria-hidden="true" loading="lazy">
  </figure>
  <h1>${fmt(N.h1)}</h1>
  <p class="lead notfound__text">${fmt(N.text)}</p>
  <p class="notfound__action"><a class="btn btn--primary" href="/">${fmt(N.back_home)}</a></p>
  <nav class="notfound__langs" aria-labelledby="notfound-lang-title">
    <p class="notfound__langs-title" id="notfound-lang-title">${fmt(N.lang_links_label)}</p>
    <ul class="notfound__lang-list">${langLinks}</ul>
  </nav>
</div></div></section>`;

  return { body, jsonLd: '' };
}
