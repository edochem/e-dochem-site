// product-table.mjs — 产品表（design-spec §6.3）
// 关键约束：桌面表格与窄屏卡片是同一份 <table> DOM + CSS 变形（不复制 DOM、不用 JS）；
// 卡片化后必须显式补 role="table"/"row"/"cell"/"columnheader"；
// data-label 由构建期从 products.table.* 注入；HS 列全局条件渲染（整列不输出，不用 display:none）。
// 首列产品名、第二列 CAS、末列 CTA 的位置固定，样式用列位置选择器，避免每行重复语义 class。
// 每行只输出一条 CTA <a>，桌面文本链接与窄屏按钮由 CSS 切换，不复制 DOM。
import { esc, fmt } from '../build/render.mjs';
import { isMultiCas } from '../build/render.mjs';
import { TBD } from '../build/contract.mjs';
import { searchKeywords } from '../build/synonyms.mjs';

/**
 * @param {object} P 页面上下文
 * @param {object[]} rows 产品数组（已按 order 升序）
 * @param {boolean} hsVisible 全局 HS 列可见性
 * @param {boolean} showRfq 产品中心表格末列是否追加 Request a Quote（行业页保持原形态）
 */
export function productTable(P, rows, hsVisible, showRfq = false) {
  const { i18n, routes, lang, dict } = P;
  const T = (k) => i18n.t(`products.table.${k}`);
  const label = (k) => esc(T(k));

  const cols = ['col-name', 'col-cas'];
  if (hsVisible) cols.push('col-hs');
  cols.push('col-appear', 'col-grade', 'col-moq', 'col-pack', 'col-cta');

  const heads = [
    `<th scope="col" role="columnheader">${fmt(T('product'))}</th>`,
    `<th scope="col" role="columnheader">${fmt(T('cas'))}</th>`,
  ];
  if (hsVisible) heads.push(`<th scope="col" role="columnheader">${fmt(T('hs_code'))}</th>`);
  heads.push(
    `<th scope="col" role="columnheader">${fmt(T('appearance'))}</th>`,
    `<th scope="col" role="columnheader">${fmt(T('grade'))}</th>`,
    `<th scope="col" role="columnheader">${fmt(T('moq'))}</th>`,
    `<th scope="col" role="columnheader">${fmt(T('packaging'))}</th>`,
    `<th scope="col" role="columnheader">${fmt(T('action'))}</th>`,
  );

  const body = rows.map((p) => {
    const href = routes.path('product_detail', { slug: p.slug }, lang);
    const name = i18n.t(`product.${p.slug}.name`);
    const multi = isMultiCas(p.cas);
    const casCls = multi ? 'cas cas--multi' : 'cas';
    const rowCta = i18n.t('products.row_cta');

    const cells = [];
    cells.push(
      `<td role="cell"><a href="${esc(href)}">${fmt(name)}</a></td>`);
    cells.push(
      `<td role="cell" data-label="${label('cas')}">` +
      `<span class="${casCls}" dir="ltr">${p.cas === TBD ? dict.html('moq', 'to_be_confirmed') : fmt(p.cas)}</span></td>`);
    if (hsVisible) {
      cells.push(
        `<td class="cell-hs" role="cell" data-label="${label('hs_code')}">` +
        `<span class="hs" dir="ltr">${p.hs_code === TBD ? dict.html('moq', 'to_be_confirmed') : fmt(p.hs_code)}</span></td>`);
    }
    cells.push(
      `<td role="cell" data-label="${label('appearance')}">${dict.html('appearance', p.appearance)}</td>`);
    cells.push(
      `<td role="cell" data-label="${label('grade')}">${dict.html('grade', p.grade)}</td>`);
    cells.push(
      `<td role="cell" data-label="${label('moq')}">${dict.html('moq', p.moq)}</td>`);
    cells.push(
      `<td role="cell" data-label="${label('packaging')}">${fmt(i18n.t(`product.${p.slug}.packaging`))}</td>`);
    if (showRfq) {
      const rfqHref = `${routes.navPath('contact', lang)}?product=${encodeURIComponent(p.slug)}`;
      cells.push(
        `<td role="cell"><span class="product-table__ctas">` +
        `<a href="${esc(href)}">${fmt(rowCta)}</a>` +
        `<a class="product-table__rfq" href="${esc(rfqHref)}">${fmt(i18n.t('products.rfq'))}</a>` +
        `</span></td>`);
    } else {
      cells.push(
        `<td role="cell"><a href="${esc(href)}">${fmt(rowCta)}</a></td>`);
    }

    const attrs = `data-search="${esc(searchKeywords(p, i18n))}"` +
      ` data-industries="${esc(p.industries.join(','))}"` +
      ` data-grades="${esc((p.grades || [p.grade]).join(','))}"`;

    return `<tr role="row" ${attrs}>${cells.join('')}</tr>`;
  }).join('');

  return `<div class="product-table-wrap">
  <table class="product-table" role="table" data-hs="${hsVisible ? 'visible' : 'hidden'}">
    <colgroup>${cols.map((c) => `<col class="${c}">`).join('')}</colgroup>
    <thead><tr role="row">${heads.join('')}</tr></thead>
    <tbody>${body}</tbody>
  </table>
</div>`;
}
