// blocks.mjs — 可复用区块：面包屑、CTA 条、要点列表、步骤条、FAQ、trust strip、行业卡片、产品卡片
import { esc, fmt } from '../build/render.mjs';
import { industryIcon, uiIcon, attrIcon, valuePropIcon } from '../build/icons.mjs';

/**
 * 面包屑（design-spec §7.11）
 * 窄屏折叠中间层级：被折叠项用 <span class="visually-hidden"> 保留在 DOM 中供读屏（不用 display:none）
 */
export function breadcrumb(P, items) {
  const { i18n } = P;
  const label = i18n.t('nav.breadcrumb_home');
  const parts = [];
  items.forEach((it, i) => {
    const isLast = i === items.length - 1;
    const collapsible = i > 0 && !isLast && items.length > 3;
    const cls = collapsible ? 'breadcrumb__item breadcrumb__item--collapsible' : 'breadcrumb__item';
    if (i > 0) parts.push('<span class="breadcrumb__sep" aria-hidden="true">/</span>');
    if (isLast) {
      parts.push(`<li class="${cls}"><span class="breadcrumb__current" aria-current="page">${fmt(it.name)}</span></li>`);
    } else {
      parts.push(`<li class="${cls}"><a class="breadcrumb__link" href="${esc(it.url)}">${fmt(it.name)}</a></li>`);
    }
  });
  // 折叠指示（仅窄屏可见）
  const collapseIdx = items.length > 3 ? 1 : -1;
  if (collapseIdx >= 0) {
    const hiddenNames = items.slice(1, -1).map((it) => fmt(it.name)).join(' / ');
    parts.splice(1, 0,
      `<li class="breadcrumb__collapse"><span class="breadcrumb__sep" aria-hidden="true">/</span>` +
      `<span class="visually-hidden">${hiddenNames}</span>` +
      `<span aria-hidden="true">…</span>` +
      `<span class="visually-hidden">${fmt(i18n.t('nav.breadcrumb_collapse_label'))}</span></li>`);
  }
  return `<nav class="breadcrumb" aria-label="${esc(label)}"><div class="container"><ol class="breadcrumb__list">${parts.join('')}</ol></div></nav>`;
}

/** CTA 条（§7.16，深底，反白按钮） */
export function ctaBar(P, cta, href) {
  return `<section class="cta-bar">
  <div class="container cta-bar__inner">
    <div>
      <h2>${fmt(cta.h2)}</h2>
      <p>${fmt(cta.text)}</p>
    </div>
    <div class="cta-bar__action">
      <a class="btn btn--on-brand" href="${esc(href)}">${fmt(cta.button)}</a>
    </div>
  </div>
</section>`;
}

/** 要点列表（能力 / 为什么选择我们 / 质量摘要） */
export function pointList(items) {
  return `<div class="point-list">${items.map((it) =>
    `<div class="point"><h3 class="point__title">${fmt(it.title)}</h3><p class="point__text">${fmt(it.text)}</p></div>`
  ).join('')}</div>`;
}

/** 步骤条（§7.23） */
export function steps(items) {
  return `<ol class="steps">${items.map((s, i) =>
    `<li class="steps__item"><span class="steps__num" aria-hidden="true">${i + 1}</span>` +
    `<div><h3 class="steps__title">${fmt(s.title)}</h3><p class="steps__text">${fmt(s.text)}</p></div></li>`
  ).join('')}</ol>`;
}

/** FAQ 手风琴（§7.15，原生 details，零 JS） */
export function faqList(items) {
  return `<div class="faq">${items.map((it) =>
    `<details class="faq__item"><summary class="faq__summary">` +
    `<span>${fmt(it.q)}</span>${uiIcon('chevron-down', 20).replace('class="icon"', 'class="icon faq__icon"')}` +
    `</summary><div class="faq__answer">${fmt(it.a)}</div></details>`
  ).join('')}</div>`;
}

/**
 * trust strip（§7.17）：value 固定最小高度，真实值回填后布局不跳动。
 *
 * 双向文本（§9.3）：value 来自 site.facts，约定只填数字 / 专有名词 / 国际通用缩写，
 * 但「中性符 + 数字」的组合在 RTL 段落里会被重排（`15–20` → `20–15`、`40+` → `+40`、
 * `One 20GP container` → `container 20GP One`）。
 * 这里把值包进 `<span class="bidi-ltr" dir="ltr">`（与 product-card 的 CAS、spec 值同一做法）：
 *   · 只隔离「值」这一段，dd 本身仍是 RTL，flex 主轴起点不变 → 阿语页的值仍然右对齐；
 *   · 若把 dir="ltr" / direction:ltr 直接加在 dd 上，dd 是 display:flex，
 *     主轴起点会翻到左侧，值会从右对齐变成左对齐（实测见回报）。
 */
export function trustStrip(items) {
  return `<dl class="trust-strip"><div class="trust-strip__list">${items.map((it) =>
    `<div class="trust-strip__item"><dt class="trust-strip__label">${fmt(it.label)}</dt>` +
    `<dd class="trust-strip__value"><span class="bidi-ltr" dir="ltr">${fmt(it.value)}</span></dd></div>`
  ).join('')}</div></dl>`;
}

/** 关于页 facts 网格（复用 trust strip 规格，3×2）；value 的双向文本处理同 trustStrip */
export function factsGrid(items) {
  return `<dl class="facts-grid">${items.map((it) =>
    `<div class="facts-grid__item"><dt class="facts-grid__label">${fmt(it.label)}</dt>` +
    `<dd class="facts-grid__value"><span class="bidi-ltr" dir="ltr">${fmt(it.value)}</span></dd></div>`
  ).join('')}</dl>`;
}

/** 行业卡片（§7.8） */
/**
 * 行业卡片。
 * @param {number} level 卡片标题的标题层级。默认 3（首页：卡片位于 section 的 h2 之下）；
 *   `/industries/` 总览页的卡片组紧跟 h1，中间没有 h2，必须传 2，否则 h1 → h3 跳级（§8.2）。
 */
export function industryCard(P, ind, count, level = 3) {
  const { i18n, routes, lang } = P;
  const name = i18n.t(`industry.${ind.slug}.name`);
  const href = routes.path('industry_detail', { slug: ind.slug }, lang);
  const intro = i18n.opt(`industry.${ind.slug}.intro`) || '';
  const countHtml = count > 0
    ? `<p class="card__count">${fmt(i18n.t('industries.product_count_template', { count }))}</p>`
    : '';
  return `<article class="card">
  <span class="card__icon">${industryIcon(ind.icon, 48)}</span>
  <h${level} class="card__title"><a href="${esc(href)}">${fmt(name)}</a></h${level}>
  <p class="card__text">${fmt(intro)}</p>
  <div class="card__meta">
    ${countHtml}
    <span class="card__cta">${fmt(i18n.t('industries.card_cta'))}${uiIcon('arrow-right', 16)}</span>
  </div>
</article>`;
}

/**
 * 首页行业场景卡（第 20 批）：场景图 + 行业名 + 一句极简描述。
 * 图片为原创统一风格的行业场景示意图，非自有工厂/产品实拍，alt 留空由标题承载语义。
 */
export function industrySceneCard(P, ind) {
  const { i18n, routes, lang } = P;
  const name = i18n.t(`industry.${ind.slug}.name`);
  const caption = i18n.opt(`home.industries.captions.${ind.slug}`) || '';
  const href = routes.path('industry_detail', { slug: ind.slug }, lang);
  return `<article class="scene-card">
  <a class="scene-card__link" href="${esc(href)}">
    <img class="scene-card__img" src="/images/scenes/${esc(ind.slug)}.jpg" alt="" loading="lazy" decoding="async" width="880" height="504">
    <div class="scene-card__body">
      <h3 class="scene-card__title">${fmt(name)}</h3>
      ${caption ? `<p class="scene-card__caption">${fmt(caption)}</p>` : ''}
    </div>
  </a>
</article>`;
}

/**
 * 首页四步规格确认流程（第 28 批）：替代原「Checked against your specification」整栏。
 * 读取 `home.inspection = { h2, text, steps: [{ title, text } × 4], cta }`，
 * 编号 01–04 自动生成，CTA 指向联系页。
 */
export function specFlowBand(P, flow, contactHref) {
  const steps = (flow?.steps || []).map((s, i) =>
    `<li class="spec-flow__step">` +
    `<span class="spec-flow__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>` +
    `<h3 class="spec-flow__title">${fmt(s.title)}</h3>` +
    `<p class="spec-flow__text">${fmt(s.text)}</p>` +
    `</li>`
  ).join('');
  return `<section class="section section--surface spec-flow">
  <div class="container spec-flow__inner">
    <div class="section__head spec-flow__head">
      <h2>${fmt(flow.h2)}</h2>
      <p>${fmt(flow.text)}</p>
    </div>
    <ol class="spec-flow__list" role="list">${steps}</ol>
    <p class="faq__more spec-flow__cta"><a href="${esc(contactHref)}">${fmt(flow.cta)}</a></p>
  </div>
</section>`;
}

/**
 * 首页紧凑产品搜索带（第 31 批，design-spec v21 §3.1）：
 * 原生 GET 表单到产品中心，参数 q / industry / grade；零 JS 可提交、JS 下由产品中心即时筛选。
 * 键名全部来自冻结的 home.search.*，不再使用 opt() 兜底。
 */
export function quickSearch(P) {
  const { i18n, routes, lang, data, dict } = P;
  const S = (k) => i18n.t(`home.search.${k}`);
  const action = routes.navPath('products', lang);
  const industries = data.industriesByOrder.map((ind) =>
    `<option value="${esc(ind.slug)}">${esc(i18n.t(`industry.${ind.slug}.name`))}</option>`).join('');
  const grades = [];
  const seen = new Set();
  for (const p of data.publishedProducts) {
    for (const g of p.grades || [p.grade]) {
      if (seen.has(g)) continue;
      seen.add(g);
      grades.push(`<option value="${esc(g)}">${esc(dict.text('grade', g))}</option>`);
    }
  }
  return `<section class="section section--surface quick-search">
  <div class="container">
    <div class="section__head quick-search__head">
      <h2>${fmt(S('h2'))}</h2>
      <p>${fmt(S('intro'))}</p>
    </div>
    <form class="quick-search__form" method="get" action="${esc(action)}" role="search">
      <div class="field quick-search__field quick-search__field--keyword">
        <label class="field__label" for="qs-keyword">${fmt(S('q_label'))}</label>
        <input class="field__control" id="qs-keyword" type="search" name="q" placeholder="${esc(S('q_placeholder'))}">
      </div>
      <div class="field quick-search__field quick-search__field--industry">
        <label class="field__label" for="qs-industry">${fmt(S('industry_label'))}</label>
        <div class="select-wrap"><select class="field__control" id="qs-industry" name="industry">
          <option value="">${esc(i18n.t('products.filter_all'))}</option>${industries}
        </select></div>
      </div>
      <div class="field quick-search__field quick-search__field--grade">
        <label class="field__label" for="qs-grade">${fmt(S('grade_label'))}</label>
        <div class="select-wrap"><select class="field__control" id="qs-grade" name="grade">
          <option value="">${esc(i18n.t('products.filter_all'))}</option>${grades.join('')}
        </select></div>
      </div>
      <button class="btn btn--primary quick-search__submit" type="submit">${fmt(S('submit'))}</button>
    </form>
  </div>
</section>`;
}

/** 首页质量文件带（第 31 批）：读取 home.quality = { h2, intro, cta, points[×4] } */
export function qualityDocsBand(P, qualityHref) {
  const Q = P.i18n.get('home.quality');
  const points = (Q.points || []).map((it) =>
    `<article class="point quality-docs__point"><h3 class="point__title">${fmt(it.title)}</h3>` +
    `<p class="point__text">${fmt(it.text)}</p></article>`).join('');
  return `<section class="section section--surface quality-docs">
  <div class="container">
    <div class="section__head">
      <h2>${fmt(Q.h2)}</h2>
      <p>${fmt(Q.intro)}</p>
    </div>
    <div class="quality-docs__list">${points}</div>
    <p class="faq__more"><a href="${esc(qualityHref)}">${fmt(Q.cta)}</a></p>
  </div>
</section>`;
}

/** 产品卡片（首页主推 / 相关产品） */
export function productCard(P, p) {
  const { i18n, routes, lang, dict } = P;
  const name = i18n.t(`product.${p.slug}.name`);
  const href = routes.path('product_detail', { slug: p.slug }, lang);
  const summary = i18n.t(`product.${p.slug}.summary`);
  const cas = p.cas === '[TBD]' ? dict.text('moq', 'to_be_confirmed') : p.cas;
  const pack = i18n.t(`product.${p.slug}.packaging`);
  return `<article class="card product-card">
  <h3 class="product-card__name"><a href="${esc(href)}">${fmt(name)}</a></h3>
  <p class="product-card__summary">${fmt(summary)}</p>
  <dl class="product-card__facts">
    <div class="product-card__fact"><dt class="product-card__fact-label">${fmt(i18n.t('products.table.cas'))}</dt>` +
    `<dd class="product-card__fact-value"><span class="bidi-ltr" dir="ltr">${fmt(cas)}</span></dd></div>
    <div class="product-card__fact"><dt class="product-card__fact-label">${fmt(i18n.t('products.table.grade'))}</dt>` +
    `<dd class="product-card__fact-value">${dict.html('grade', p.grade)}</dd></div>
    <div class="product-card__fact"><dt class="product-card__fact-label">${fmt(i18n.t('products.table.packaging'))}</dt>` +
    `<dd class="product-card__fact-value">${fmt(pack)}</dd></div>
  </dl>
</article>`;
}

/** 空态（§7.22） */
export function emptyState(P) {
  return `<p class="empty-state">${fmt(P.i18n.t('products.empty_state'))}</p>`;
}

/**
 * 数字实力条（首页 stats）：深底反白，4 项等宽栅格。
 * value 走 P.resolveTokens（与 trustStrip 同法，支持 {{site.facts.*}}），
 * 数字包进 .bidi-ltr dir="ltr" 以适配阿语 RTL 的重排。
 */
export function statsBar(P, stats) {
  const items = (stats?.items || []).map((it, i) =>
    `<div class="stats__item">` +
    `<dt class="stats__label">${fmt(it.label)}</dt>` +
    `<dd class="stats__value"><span class="bidi-ltr" dir="ltr">${fmt(P.resolveTokens(it.value, `home.stats.items[${i}].value`))}</span></dd>` +
    `</div>`
  ).join('');
  // 已按用户要求去掉 "EDO at a glance" 标题栏，数字条直接紧贴首屏呈现硬指标
  const title = stats?.h2 ? `<h2 class="stats-bar__title">${fmt(stats.h2)}</h2>` : '';
  return `<section class="section section--brand stats-bar">` +
    `<div class="container">` +
    `${title}` +
    `<dl class="stats"><div class="stats__list">${items}</div></dl>` +
    `</div></section>`;
}

/** 三大卖点栏（首页 value_props）：3 列卡片，每卡 32×32 图标 + h3 + 说明 */
export function valueProps(P, vp) {
  const items = (vp?.items || []).map((it) =>
    `<article class="value-prop">` +
    `<span class="value-prop__icon">${valuePropIcon(it.icon, 32)}</span>` +
    `<h3 class="value-prop__title">${fmt(it.title)}</h3>` +
    `<p class="value-prop__text">${fmt(it.text)}</p>` +
    `</article>`
  ).join('');
  return `<section class="section section--surface">` +
    `<div class="container">` +
    `<div class="section__head"><h2>${fmt(P.i18n.t('home.value_props.h2'))}</h2></div>` +
    `<div class="value-props__list">${items}</div>` +
    `</div></section>`;
}

/** 目标市场与装运港（首页 markets）：2 列标签墙，全真实区域/港口名 */
export function markets(P, m, contactHref) {
  const tag = (s) => `<li class="markets__tag">${fmt(s)}</li>`;
  return `<section class="section">` +
    `<div class="container">` +
    `<div class="section__head">` +
    `<h2>${fmt(P.i18n.t('home.markets.h2'))}</h2>` +
    `<p>${fmt(P.i18n.t('home.markets.intro'))}</p>` +
    `</div>` +
    `<div class="markets__grid">` +
    `<div class="markets__col"><h3>${fmt(P.i18n.t('home.markets.regions_h3'))}</h3>` +
    `<ul class="markets__tags">${(m?.regions || []).map(tag).join('')}</ul></div>` +
    `<div class="markets__col"><h3>${fmt(P.i18n.t('home.markets.ports_h3'))}</h3>` +
    `<ul class="markets__tags">${(m?.ports || []).map(tag).join('')}</ul></div>` +
    `</div>` +
    `<p class="faq__more"><a href="${esc(contactHref)}">${fmt(P.i18n.t('home.markets.cta'))}</a></p>` +
    `</div></section>`;
}

export { attrIcon };
