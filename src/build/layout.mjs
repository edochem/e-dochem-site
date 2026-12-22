// layout.mjs — 全站骨架：<head>（TDK / canonical / hreflang / og / JSON-LD）、页头、页脚、skip link
import { buildHead } from './seo.mjs';
import { header } from '../components/header.mjs';
import { footer } from '../components/footer.mjs';

/**
 * @param {object} P 页面上下文
 * @param {object} o
 * @param {string} o.title
 * @param {string} o.description
 * @param {string} o.body            <main> 内容
 * @param {string} [o.jsonLd]        已序列化的 JSON-LD
 * @param {boolean} [o.noindex]
 * @param {boolean} [o.noCanonical]  404 页使用
 * @param {boolean} [o.noAlternates] 404 页使用
 * @param {string} [o.mainClass]
 */
export function renderDocument(P, o) {
  const { lang, dir, site } = P;
  const head = buildHead({
    site,
    lang,
    dir,
    title: o.title,
    description: o.description,
    canonical: o.noCanonical ? null : P.canonical,
    alternates: o.noAlternates ? null : P.alternates,
    locale: P.locale.meta.og_locale,
    altLocales: site.locales
      .filter((l) => l.code !== lang)
      .map((l) => P.localeOgLocales[l.code]),
    cssHref: P.assets.css,
    jsHref: P.assets.js,
    jsonLd: o.jsonLd || '',
    noindex: o.noindex === true,
  });

  const mainClass = o.mainClass ? ` class="${o.mainClass}"` : '';

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
${head}
</head>
<body>
${header(P)}
<main id="main"${mainClass}>
${o.body}
</main>
${footer(P)}
</body>
</html>
`;
}
