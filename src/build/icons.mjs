// icons.mjs — design-spec §11.5 全部手写 SVG（A 行业 ×7 / B 文档 ×3 / C 属性 ×10 / D UI ×11 / E 社交 ×2
//             + F 品牌 ×3 + G 装饰 ×2）
// 硬规则：只用 presentation attributes；禁止 style= 属性、<style> 元素、id（CSP style-src 'self'）。
// 颜色一律 currentColor（品牌图形与装饰图形除外，见 §11.1 v3 颜色约束）。

/** 48×48 行业图标底座：M3 正六边形，circumradius 20，安全区 4px */
const HEX48 = 'M24 4L41.32 14V34L24 44L6.68 34V14Z';
/** 16×16 属性图标底座：正六边形，circumradius 6，安全区 2..14 */
const HEX16 = 'M8 2L13.2 5V11L8 14L2.8 11V5Z';
/** 32×32 logo：M3 单晶，circumradius 14 */
const HEX32 = 'M16 2L28.12 9V23L16 30L3.88 23V9Z';

const S2 = 'stroke-width="2"';
const S15 = 'stroke-width="1.5"';
const S125 = 'stroke-width="1.25"';
const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

/** 内联 SVG 根：aria-hidden + focusable=false（§11.4） */
const svg = (viewBox, size, inner, extra = '') =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="${viewBox}" fill="none" ` +
  `stroke="currentColor" ${ROUND} aria-hidden="true" focusable="false"${extra}>${inner}</svg>`;

// ---------------------------------------------------------------------------
// A. 行业图标 ×8（48×48，描边 2）
// ---------------------------------------------------------------------------
const INDUSTRY = {
  // 六边形 + 内部 3 个小颗粒呈三角形排列（饲料颗粒）
  feed: `<path d="${HEX48}" ${S2}/>` +
    `<circle cx="24" cy="17" r="2.6" ${S2}/><circle cx="17.5" cy="28.5" r="2.6" ${S2}/>` +
    `<circle cx="30.5" cy="28.5" r="2.6" ${S2}/>`,
  // 六边形 + 内部一条 45° 斜切的晶面线（结晶）
  metallurgy: `<path d="${HEX48}" ${S2}/><path d="M13 29L17 20H31L35 29Z M17 20L21 16H27L31 20" ${S2}/>`,
  // 六边形 + 内部 3 条平行波浪线（皮革纹理）
  leather: `<path d="${HEX48}" ${S2}/>` +
    `<path d="M15 18.5c2.25-2 4.5-2 6.75 0s4.5 2 6.75 0 4.5-2 5 0" ${S2}/>` +
    `<path d="M15 24c2.25-2 4.5-2 6.75 0s4.5 2 6.75 0 4.5-2 5 0" ${S2}/>` +
    `<path d="M15 29.5c2.25-2 4.5-2 6.75 0s4.5 2 6.75 0 4.5-2 5 0" ${S2}/>`,
  // 六边形 + 内部一个齿轮的 6 个齿（与六边形边对齐）
  industrial: `<path d="${HEX48}" ${S2}/>` +
    `<path d="M24 15.5L31.36 19.75V28.25L24 32.5L16.64 28.25V19.75Z" ${S2}/>` +
    `<path d="M24 15.5V11M31.36 19.75L35.2 17.5M31.36 28.25L35.2 30.5M24 32.5V37M16.64 28.25L12.8 30.5M16.64 19.75L12.8 17.5" ${S2}/>`,
  // 六边形 + 内部一条叶脉（主脉 + 2 条侧脉）
  agriculture: `<path d="${HEX48}" ${S2}/>` +
    `<path d="M24 35V13" ${S2}/>` +
    `<path d="M24 29L18.5 24.5M24 25L29.5 20.5M24 21L19.5 17" ${S2}/>`,
  // 六边形 + 内部 2 条水平波浪线（水波）
  water: `<path d="${HEX48}" ${S2}/>` +
    `<path d="M15 20.5c2.25-2 4.5-2 6.75 0s4.5 2 6.75 0 4.5-2 5 0" ${S2}/>` +
    `<path d="M15 27.5c2.25-2 4.5-2 6.75 0s4.5 2 6.75 0 4.5-2 5 0" ${S2}/>`,
  // 六边形 + 内部一个同心六边形（电解槽 / 晶格嵌套）
  aluminum: `<path d="${HEX48}" ${S2}/><path d="M24 14L32.66 19V29L24 34L15.34 29V19Z" ${S2}/>`,
  // 六边形 + 内部井架三角、横梁与入地钻杆（油田钻井）
  oilfield: `<path d="${HEX48}" ${S2}/>` +
    `<path d="M18 32L24 16L30 32" ${S2}/>` +
    `<path d="M20.5 26H27.5" ${S2}/>` +
    `<path d="M24 32V36" ${S2}/>` +
    `<path d="M16 36H32" ${S2}/>`,
};

// ---------------------------------------------------------------------------
// B. 文档图标 ×3（32×32，描边 1.5）
// ---------------------------------------------------------------------------
const DOC = 'M8 4H20L26 10V28H8Z M20 4V10H26';
const DOC_ICONS = {
  coa: `<path d="${DOC}" ${S15}/>` +
    `<path d="M11 14H23M11 18H18M11 22H17" ${S15}/>` +
    `<path d="M19.5 21.5l2 2 3.5-4.2" ${S15}/>`,
  msds: `<path d="${DOC}" ${S15}/><path d="M17 13l6 7-6 7-6-7Z" ${S15}/>`,
  tds: `<path d="${DOC}" ${S15}/><path d="M11.5 23.5l4-5 3.5 2.5 4.5-6" ${S15}/>`,
};

// ---------------------------------------------------------------------------
// C. 属性图标 ×10（16×16，描边 1.25）
// ---------------------------------------------------------------------------
const ATTR = {
  // 3 个散落小圆点（粉末）
  appearance: `<circle cx="5" cy="6" r="1.3" ${S125}/><circle cx="10.4" cy="4.6" r="1.3" ${S125}/>` +
    `<circle cx="8" cy="10.8" r="1.3" ${S125}/>`,
  // 3 级阶梯（由低到高）
  grade: `<path d="M3 13H6V10H9V7H12V4" ${S125}/>`,
  // # 字符形的简化
  cas: `<path d="M4 6H12M4 10H12M6.6 3.2V12.8M9.4 3.2V12.8" ${S125}/>`,
  // 2×2 的 4 个小方格（编码）
  hs_code: `<rect x="3" y="3" width="4" height="4" ${S125}/><rect x="9" y="3" width="4" height="4" ${S125}/>` +
    `<rect x="3" y="9" width="4" height="4" ${S125}/><rect x="9" y="9" width="4" height="4" ${S125}/>`,
  // 六边形轮廓 + 内部一条 45° 短斜线 + 斜线末端一个圆点（键角示意，不画具体原子）
  formula: `<path d="${HEX16}" ${S125}/><path d="M5.4 10.6L8.9 7.1" ${S125}/>` +
    `<circle cx="10.3" cy="5.7" r="0.8" fill="currentColor" stroke="none"/>`,
  // 天平：横梁 + 中心支点三角 + 两侧浅弧托盘
  molecular_weight: `<path d="M4 5H12" ${S125}/><path d="M8 5L6.4 8.4H9.6Z" ${S125}/>` +
    `<path d="M4 5V7.6M12 5V7.6" ${S125}/>` +
    `<path d="M2.5 7.6a1.5 1.5 0 0 0 3 0M10.5 7.6a1.5 1.5 0 0 0 3 0" ${S125}/>` +
    `<path d="M8 8.4V12.8M5.6 12.8H10.4" ${S125}/>`,
  // 文档轮廓（右上折角）+ 内部一条粗横线（编号行）
  standard: `<path d="M4 2.5H9.5L12.5 5.5V13.5H4Z M9.5 2.5V5.5H12.5" ${S125}/>` +
    `<path d="M6.2 8.8H10.2" stroke-width="2"/>`,
  // 一个箱子轮廓 + 底部一条基线
  moq: `<path d="M3.5 5.5H12.5V11.5H3.5Z M3.5 5.5L8 3L12.5 5.5" ${S125}/><path d="M2.2 13.6H13.8" ${S125}/>`,
  // 袋子轮廓（顶部收口 + 底部平直）
  packaging: `<path d="M5 4.5C5 4.5 6.2 6.2 8 6.2S11 4.5 11 4.5L12.5 13.5H3.5Z" ${S125}/>`,
  // 圆环 + 内部一个 12 点方向的指针（时钟）
  shelf_life: `<circle cx="8" cy="8" r="5.5" ${S125}/><path d="M8 8V4.6" ${S125}/>`,
};

// ---------------------------------------------------------------------------
// D. UI 图标 ×11（24×24，描边 1.5）
// ---------------------------------------------------------------------------
const UI = {
  'arrow-right': `<path d="M4 12H20M14 6l6 6-6 6" ${S15}/>`,
  'chevron-down': `<path d="M6 9l6 6 6-6" ${S15}/>`,
  menu: `<path d="M4 7H20M4 12H20M4 17H20" ${S15}/>`,
  close: `<path d="M6 6l12 12M18 6L6 18" ${S15}/>`,
  globe: `<circle cx="12" cy="12" r="9" ${S15}/><ellipse cx="12" cy="12" rx="3.8" ry="9" ${S15}/>` +
    `<path d="M3 12H21" ${S15}/>`,
  download: `<path d="M12 3V15M7 10l5 5 5-5M4 20H20" ${S15}/>`,
  external: `<path d="M14 4H20V10M20 4L11 13M18 14V20H4V6H10" ${S15}/>`,
  check: `<path d="M5 12.5l5 5 9-10.5" ${S15}/>`,
  'alert-circle': `<circle cx="12" cy="12" r="9" ${S15}/><path d="M12 7V13" ${S15}/>` +
    `<circle cx="12" cy="16.6" r="1" fill="currentColor" stroke="none"/>`,
  'alert-triangle': `<path d="M12 3.5L21.5 20H2.5Z" ${S15}/><path d="M12 10V14.4" ${S15}/>` +
    `<circle cx="12" cy="17.2" r="0.9" fill="currentColor" stroke="none"/>`,
  'info-circle': `<circle cx="12" cy="12" r="9" ${S15}/><path d="M12 11V16.5" ${S15}/>` +
    `<circle cx="12" cy="7.8" r="1" fill="currentColor" stroke="none"/>`,
  // 页脚联系清单图标（24×24，描边 1.5，currentColor）
  phone: `<path d="M6.5 3.5H9l1.4 3.8-2 1.5a13 13 0 0 0 5.8 5.8l1.5-2 3.8 1.4V17a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z" ${S15}/>`,
  mail: `<rect x="3.5" y="5.5" width="17" height="13" rx="2" ${S15}/>` +
    `<path d="M4.5 7.5L12 13l7.5-5.5" ${S15}/>`,
  pin: `<path d="M12 21s6-5.2 6-10.5A6 6 0 0 0 6 10.5C6 15.8 12 21 12 21Z" ${S15}/>` +
    `<circle cx="12" cy="10.5" r="2.2" ${S15}/>`,
  clock: `<circle cx="12" cy="12" r="8.5" ${S15}/><path d="M12 7.5V12l3 2" ${S15}/>`,
};

// ---------------------------------------------------------------------------
// E. 社交图标 ×2（24×24，描边 1.5）
// ---------------------------------------------------------------------------
const SOCIAL = {
  linkedin: `<rect x="3" y="3" width="18" height="18" rx="3" ${S15}/>` +
    `<path d="M7.6 11V17" ${S15}/><circle cx="7.6" cy="7.8" r="1.1" fill="currentColor" stroke="none"/>` +
    `<path d="M11.4 17V13.2a2.3 2.3 0 0 1 4.6 0V17" ${S15}/>`,
  // 圆 + 内部一个对话气泡轮廓（不画品牌 logo 的精确形状，避免商标问题）
  whatsapp: `<circle cx="12" cy="12" r="9" ${S15}/>` +
    `<path d="M8 9.4h8v5.2h-4.4L9 16.8v-2.2H8Z" ${S15}/>`,
  // 微信：两个叠加对话气泡（通用聊天图标，不画品牌 logo 精确形状）
  wechat: `<path d="M9 7.5a5 5 0 0 1 5-5 5 5 0 0 1 0 10 4.7 4.7 0 0 1-1.6-.3L9.5 13.5l.4-1.8A5 5 0 0 1 9 7.5Z" ${S15}/>` +
    `<path d="M17.5 13.5a4.5 4.5 0 0 1-4.5 4.5 4.2 4.2 0 0 1-1.4-.25l-2.3 1.05.35-1.55A4.5 4.5 0 1 1 17.5 13.5Z" ${S15}/>`,
};

// ---------------------------------------------------------------------------
// E2. 首页卖点图标 ×3（32×32，描边 1.5，currentColor）
// ---------------------------------------------------------------------------
const VALUE_ICONS = {
  // 文档轮廓（右上折角）+ 内部横线 + 对勾（单据与质检保障）
  documents: `<path d="${DOC}" ${S15}/>` +
    `<path d="M11 14H19M11 18H15" ${S15}/>` +
    `<path d="M14 23l2.5 2.5 5-6" ${S15}/>`,
  // 样品瓶：瓶盖 + 瓶身 + 内部 3 个颗粒点（免费样品检测）
  samples: `<path d="M12 5H20M13 5V9H19V5" ${S15}/>` +
    `<path d="M13 9L10 14V25a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V14L19 9" ${S15}/>` +
    `<circle cx="14" cy="19" r="1" fill="currentColor" stroke="none"/>` +
    `<circle cx="18" cy="21" r="1.2" fill="currentColor" stroke="none"/>` +
    `<circle cx="16.5" cy="16.5" r="0.9" fill="currentColor" stroke="none"/>`,
  // 货箱 + 向外箭头（灵活 MOQ 与发运）
  supply: `<path d="M3 13H20V24H3Z M3 13L11.5 8L20 13" ${S15}/>` +
    `<path d="M23 18H29M26 15l3 3-3 3" ${S15}/>`,
};

/** 方向性图标清单（design-spec §9.4，RTL 下 scaleX(-1)） */
const DIRECTIONAL = new Set(['arrow-right', 'external']);

function icon(name, size) {
  const cls = DIRECTIONAL.has(name) ? ' class="icon icon--directional"' : ' class="icon"';
  if (INDUSTRY[name]) {
    return svg('0 0 48 48', size ?? 48, INDUSTRY[name]).replace('class="icon"', cls);
  }
  if (DOC_ICONS[name]) {
    return svg('0 0 32 32', size ?? 32, DOC_ICONS[name]).replace('class="icon"', cls);
  }
  if (VALUE_ICONS[name]) {
    return svg('0 0 32 32', size ?? 32, VALUE_ICONS[name]).replace('class="icon"', cls);
  }
  if (ATTR[name]) {
    return svg('0 0 16 16', size ?? 16, ATTR[name]).replace('class="icon"', cls);
  }
  if (UI[name]) {
    return svg('0 0 24 24', size ?? 24, UI[name]).replace('class="icon"', cls);
  }
  if (SOCIAL[name]) {
    return svg('0 0 24 24', size ?? 24, SOCIAL[name]).replace('class="icon"', cls);
  }
  throw new Error(`未知图标 "${name}"（design-spec §11.5 清单内无此项）`);
}

export const industryIcon = (name, size) => icon(name, size);
export const docIcon = (name, size) => icon(name, size);
export const valuePropIcon = (name, size) => icon(name, size ?? 32);
export const attrIcon = (name, size) => icon(name, size ?? 16);
export const uiIcon = (name, size) => icon(name, size ?? 20);
export const socialIcon = (name, size) => icon(name, size ?? 20);

/** 品牌图形标（M3 单晶，无文字；currentColor 以便深底页脚自动反白） */
export const brandMark = (size = 32) =>
  `<svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" ` +
  `stroke="currentColor" stroke-width="2" ${ROUND} aria-hidden="true" focusable="false">` +
  `<path d="${HEX32}"/><path d="M10.5 21.5L18 14"/>` +
  `<circle cx="20.6" cy="11.4" r="1.5" fill="currentColor" stroke="none"/></svg>`;

// ---------------------------------------------------------------------------
// F / G. 独立 SVG 文件
// ---------------------------------------------------------------------------

/** /images/brand/logo.svg —— M3 单晶，描边 #123C63，无文字 */
export const logoSvg = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none" ` +
  `stroke="#123C63" stroke-width="2" ${ROUND} role="img" aria-label="Brand mark">` +
  `<path d="${HEX32}"/><path d="M10.5 21.5L18 14"/>` +
  `<circle cx="20.6" cy="11.4" r="1.5" fill="#123C63" stroke="none"/></svg>`;

/** /images/brand/logo-dark.svg —— 描边改 #FFFFFF（深底页脚用） */
export const logoDarkSvg = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none" ` +
  `stroke="#FFFFFF" stroke-width="2" ${ROUND} role="img" aria-label="Brand mark">` +
  `<path d="${HEX32}"/><path d="M10.5 21.5L18 14"/>` +
  `<circle cx="20.6" cy="11.4" r="1.5" fill="#FFFFFF" stroke="none"/></svg>`;

/** /favicon.svg —— 同 M3 单晶，单色 #123C63，描边加粗到 3（缩到 16px 仍可辨） */
export const faviconSvg = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none" ` +
  `stroke="#123C63" stroke-width="3" ${ROUND} role="img" aria-label="Brand mark">` +
  `<path d="${HEX32}"/><path d="M10.5 21.5L18 14"/></svg>`;

/** 固定种子伪随机（mulberry32），保证构建确定性（§11.1 M2） */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * /images/abstract/hero-lattice.svg —— M1 六边形晶格（边长 24px，描边 1）+ M2 颗粒点阵（固定种子约 90 个点）
 * 颜色：描边 #123C63 opacity 0.08；颗粒 fill #123C63 opacity 0.12。**不填充白色、不表达产品颜色**。
 *
 * 晶格用 <pattern> 平铺：手写 500+ 个六边形轮廓会超过 §11.2 的 6KB 预算；
 * 本文件是外部 <img>（id 作用域与页面隔离），pattern 不属于 §11.4 禁用的 defs 用途（渐变/裁剪/遮罩）。
 */
export const heroLatticeSvg = () => {
  const S = 24;                       // 六边形边长
  const W = +(Math.sqrt(3) * S).toFixed(3); // 平铺宽度
  const H = +(3 * S).toFixed(3);      // 平铺高度（两行）
  // 一个平铺单元内画两个六边形（错位排列），共享边只画一次
  const hx = (W / 2).toFixed(3);
  const sx = (W / 4).toFixed(3);
  const unit =
    `M0 ${S}L${sx} ${(S * 1.5).toFixed(3)}L0 ${(2 * S)}L${sx} ${(3 * S)}` +
    `M${hx} 0L${W} ${S}L${hx} ${(2 * S)}L0 ${S}` +
    `M${hx} ${(2 * S)}L${W} ${(3 * S)}` +
    `M${hx} 0V${S}M${hx} ${(2 * S)}V${(3 * S)}`;

  const r = rng(20261216);
  const dots = [];
  const N = 90;
  for (let i = 0; i < N; i++) {
    // 颗粒落在 M1 六边形的顶点上（视觉上像晶格上的原子，§11.1 组合规则）
    const col = Math.floor(r() * 30);
    const row = Math.floor(r() * 18);
    const radius = [1.5, 2.5, 4][Math.floor(r() * 3)];
    const cx = +(col * W + (row % 2 ? W / 2 : 0)).toFixed(1);
    const cy = +(row * 1.5 * S).toFixed(1);
    dots.push(`<circle cx="${cx}" cy="${cy}" r="${radius}"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" width="1200" height="600" ` +
    `preserveAspectRatio="xMidYMid slice" role="img" aria-label="">` +
    `<defs><pattern id="hx" width="${W}" height="${H}" patternUnits="userSpaceOnUse">` +
    `<path d="${unit}" fill="none" stroke="#123C63" stroke-width="1" opacity="0.08"/></pattern></defs>` +
    `<rect width="1200" height="600" fill="url(#hx)"/>` +
    `<g fill="#123C63" opacity="0.12">${dots.join('')}</g></svg>`;
};

/**
 * /images/abstract/empty-void.svg —— M5 空态：一个不完整的六边形（缺 1/3 边）+ 3 个散落颗粒。
 * 颜色：中性钢灰描边 #5A697A，不填充。
 */
export const emptyVoidSvg = () => {
  // 六边形 circumradius 96，中心 (240,150)，点顶朝上
  const cx = 240, cy = 150, R = 96;
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (-90 + 60 * i) * Math.PI / 180;
    pts.push([+(cx + R * Math.cos(a)).toFixed(1), +(cy + R * Math.sin(a)).toFixed(1)]);
  }
  // 只画 4 条边（缺 2 条 = 1/3）
  const order = [0, 1, 2, 3];
  let d = '';
  order.forEach((p, i) => {
    d += (i === 0 ? `M${pts[p][0]} ${pts[p][1]}` : `L${pts[p][0]} ${pts[p][1]}`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" width="480" height="320" ` +
    `fill="none" stroke="#5A697A" stroke-width="3" ${ROUND} role="img" aria-label="">` +
    `<path d="${d}"/>` +
    `<circle cx="150" cy="236" r="6"/><circle cx="238" cy="262" r="4"/><circle cx="330" cy="232" r="8"/></svg>`;
};

/** og:image 占位（SVG 形态，供 reports 与 docs 引用；实际产物为 PNG，见 assets.mjs） */
export const ogPlaceholderSvg = (label = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" ` +
  `aria-label="${label}"><rect width="1200" height="630" fill="#123C63"/>` +
  `<g fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.16">` +
  `<path d="M600 195L692 248V354L600 407L508 354V248Z"/></g>` +
  `<g fill="none" stroke="#FFFFFF" stroke-width="10" ${ROUND}>` +
  `<path d="M600 215L672 257V341L600 383L528 341V257Z"/><path d="M556 345L622 279"/></g>` +
  `<circle cx="648" cy="253" r="12" fill="#FFFFFF"/></svg>`;
