// spec.mjs — 规格表（§7.7 三列）与属性速览（§7.20 九项 + HS 条件项）
import { esc, fmt, valueType } from '../build/render.mjs';
import { attrIcon, uiIcon } from '../build/icons.mjs';
import { NUMERIC_VALUE_RE, ATTRIBUTE_KEYS, TBD } from '../build/contract.mjs';

/**
 * 规格限值的**显示值**（site-spec §5.5 `product.<slug>.spec_value`，主理人 2026-12 指令）：
 *
 *     显示值 = product.<slug>.spec_value[item] ?? specs[].value      ← **逐项**回退
 *
 * - `spec_value` 的键是 `specs[].item` 枚举，值是该语言的本地化文本；只覆盖**含文字的限值**
 *   （`Conforms to grade` / `Passes test` / 外观描述等），数值型限值必须保持 `specs[].value` 原样。
 * - 空字符串覆盖视为未覆盖（否则会渲染出空单元格 = 数据丢失）。
 * - 返回 `localized`：本地化文本按**页面方向**排版；未覆盖的原值按 design-spec §7.7.4
 *   走 `dir="ltr"` + `unicode-bidi: isolate`（§7.7.4 的「文本型限值同样 isolate」是在
 *   限值全为英文原文的前提下写的，本地化覆盖后强行 dir="ltr" 会把阿语散文排成 LTR 段落）。
 */
export function specDisplay(P, product, spec) {
  const ov = P.i18n.opt(`product.${product.slug}.spec_value`);
  const o = ov && typeof ov === 'object' && !Array.isArray(ov) ? ov[spec.item] : undefined;
  const localized = typeof o === 'string' && o.trim() !== '';
  return { value: localized ? o : spec.value, localized };
}

/**
 * 规格表：一张平表三列（检验项目 / 规格限值 / 检验方法），不做行分组。
 * 限值列由构建期按 §7.7.2 的正则打 data-value-type；方法列必须写 data-label。
 *
 * **条件式隐藏方法列**（主理人 2026-12 指令）：
 * 当某个产品的 `specs[]` **全部** `method` 为空（`undefined` / `''` / 缺失）时，
 * 该产品页的规格表**不输出方法列** —— `<col class="col-method">`、表头 `<th scope="col">`、
 * 每行 `<td class="col-method">` 三处同时省略（不能只省其中一处，否则
 * `role="row"` 的子元素数与 `role="columnheader"` 数不匹配，屏幕阅读器会报表格结构错误）。
 *
 * 判定口径**必须与校验层（`src/build/validate.mjs` 的 V32）完全一致，统一为 `trim()`**
 * （纯空白算空）。契约 §5.4.7「判定口径一致性」条款：校验层用 `s.method.trim() === ''`，
 * 渲染层若用 `Boolean(s.method)`，则「12 条 method 全是 `'   '`」这类数据会让 V32 放行
 * （视为全空）而渲染层保留三列（视为有值），出现**「列在但内容全空」**的错配。
 * 口径不一致本身就是漏洞，与具体阈值无关 —— 本文件的实现注释若与该条款冲突，以条款为准。
 *
 * 因此「隐藏整列」⟺「每一行的方法单元格都渲染为空」，不会出现错配。
 * 只要**有一条**有 method 就保留整列（其余行渲染空单元格，与改动前逐字节一致）。
 * `specs` 为空数组时不做 vacuous-truth 隐藏，保持现有三列表头。
 */

/** 方法单元格是否有内容 —— 渲染层与校验层 V32 共用同一口径：纯空白算空 */
function hasMethod(s) {
  return typeof s.method === 'string' && s.method.trim() !== '';
}

export function specTable(P, product) {
  const { i18n, dict } = P;
  const colItem = i18n.t('dict.spec_col_item');
  const colValue = i18n.t('dict.spec_col_value');
  const colMethod = i18n.t('dict.spec_col_method');
  const note = i18n.t('dict.spec_unit_note');

  const specs = product.specs || [];
  const showMethod = specs.length === 0 || specs.some(hasMethod);

  const rows = specs.map((s) => {
    const labelHtml = dict.html('spec_item', s.item);
    const d = specDisplay(P, product, s);
    // data-value-type 只由 §7.7.2 的正则对**显示值**判定，与 spec_value 是否存在无关
    const type = valueType(d.value, NUMERIC_VALUE_RE);
    const valueHtml = d.value === TBD
      ? dict.html('moq', 'to_be_confirmed')
      : d.localized
        ? fmt(d.value)
        : `<span class="bidi-ltr" dir="ltr">${fmt(d.value)}</span>`;
    const methodHtml = hasMethod(s)
      ? `<span class="method-text" dir="ltr">${fmt(s.method)}</span>`
      : '';
    const methodCell = showMethod
      ? `<td class="col-method" role="cell" data-label="${esc(colMethod)}">${methodHtml}</td>`
      : '';
    return `<tr role="row">` +
      `<th scope="row" role="rowheader">${labelHtml}</th>` +
      `<td class="col-value" role="cell" data-value-type="${type}">${valueHtml}</td>` +
      methodCell +
      `</tr>`;
  }).join('');

  // 三处同步省略；showMethod 为真时拼出的字符串与改动前逐字节相同
  const colMethodCol = showMethod ? '<col class="col-method">' : '';
  const thMethod = showMethod
    ? `\n      <th scope="col" role="columnheader">${fmt(colMethod)}</th>`
    : '';

  return `<div class="spec-table-wrap">
  <table class="spec-table" role="table">
    <colgroup><col class="col-item"><col class="col-value">${colMethodCol}</colgroup>
    <thead><tr role="row">
      <th scope="col" role="columnheader">${fmt(colItem)}</th>
      <th scope="col" role="columnheader">${fmt(colValue)}</th>${thMethod}
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>
</div>
<p class="spec-note">${uiIcon('info-circle', 16).replace('class="icon"', 'class="icon spec-note__icon"')}<span>${fmt(note)}</span></p>`;
}

/**
 * 属性标签取值链（§7.20.0，**逐键**回退）：
 *   product.<slug>.attributes.<key> → products.attributes.<key> → 构建失败
 * 30 条产品的 per-product attributes 都只有 7 键，formula / molecular_weight / standard
 * 必须回退到 products.attributes，否则会渲染出裸键名。
 */
export function attrLabel(P, slug, key) {
  const { i18n } = P;
  const perProduct = i18n.opt(`product.${slug}.attributes.${key}`);
  if (typeof perProduct === 'string' && perProduct !== '') return perProduct;
  const global = i18n.opt(`products.attributes.${key}`);
  if (typeof global === 'string' && global !== '') return global;
  const e = new Error(
    `[V38] 属性标签取不到值：product.${slug}.attributes.${key} 与 products.attributes.${key} 均不存在（${P.lang}）`);
  e.rule = 'V38';
  throw e;
}

/**
 * 属性速览。渲染顺序固定：外观 → 等级 → CAS → HS（条件）→ 化学式 → 分子量 → 依据标准 → MOQ → 包装 → 保质期。
 * HS 隐藏时不留空位（网格自动回流）。
 */
export function attrGrid(P, product, hsVisible) {
  const { i18n, dict } = P;
  const slug = product.slug;
  const items = [];

  const add = (key, valueHtml) => {
    items.push({
      key,
      label: attrLabel(P, slug, key),
      icon: attrIcon(key, 16),
      value: valueHtml,
    });
  };

  // 外观
  add('appearance', dict.html('appearance', product.appearance));
  // 等级：主等级在前，其余作为 chip 追加
  const grades = product.grades || [product.grade];
  const main = dict.html('grade', grades[0]);
  const rest = grades.slice(1).map((g) => `<span class="chip">${dict.html('grade', g)}</span>`).join('');
  add('grade', main + (rest ? `<span class="grades">${rest}</span>` : ''));
  // CAS
  add('cas', `<span class="mono cas" dir="ltr">${product.cas === TBD ? dict.html('moq', 'to_be_confirmed') : fmt(product.cas)}</span>`);
  // HS（条件渲染）
  if (hsVisible) {
    add('hs_code', `<span class="mono" dir="ltr">${product.hs_code === TBD ? dict.html('moq', 'to_be_confirmed') : fmt(product.hs_code)}</span>`);
  }
  // 化学式（整体 dir="ltr" + isolate，含 <sub>）
  add('formula', `<span class="mono" dir="ltr">${product.formula === TBD ? dict.html('moq', 'to_be_confirmed') : fmt(product.formula)}</span>`);
  // 分子量
  add('molecular_weight', `<span class="mono" dir="ltr">${product.molecular_weight === TBD ? dict.html('moq', 'to_be_confirmed') : fmt(product.molecular_weight)}</span>`);
  // 依据标准：14px 非等宽，允许换行
  add('standard', `<span class="standard" dir="ltr">${product.standard === TBD ? dict.html('moq', 'to_be_confirmed') : fmt(product.standard)}</span>`);
  // MOQ
  add('moq', dict.html('moq', product.moq));
  // 包装：详情页用完整描述 packaging_detail
  add('packaging', fmt(i18n.t(`product.${slug}.packaging_detail`)));
  // 保质期：语言包本地化覆盖 → 缺省回退 products.json 原值
  const shelf = i18n.opt(`product.${slug}.shelf_life`);
  add('shelf_life', fmt(typeof shelf === 'string' && shelf !== '' ? shelf : product.shelf_life));

  const html = items.map((it) =>
    `<div class="attr-item">` +
    `<p class="attr-item__label">${it.icon}<span>${fmt(it.label)}</span></p>` +
    `<p class="attr-item__value">${it.value}</p>` +
    `</div>`
  ).join('');

  return `<div class="attr-grid">${html}</div>`;
}

/** 所属行业 chip 组（§7.24）：主行业在首位并带 aria-current="true" */
export function industryChips(P, product) {
  const { i18n, routes, lang } = P;
  const items = product.industries.map((slug, i) => {
    const name = i18n.t(`industry.${slug}.name`);
    const href = routes.path('industry_detail', { slug }, lang);
    const current = i === 0;
    return `<li><a class="chip chip--link${current ? ' is-current' : ''}" href="${esc(href)}"` +
      `${current ? ' aria-current="true"' : ''}>${fmt(name)}</a></li>`;
  }).join('');
  return `<nav class="industry-chips" aria-label="${esc(i18n.t('nav.industries'))}"><ul class="industry-chips__list">${items}</ul></nav>`;
}

export { ATTRIBUTE_KEYS };
