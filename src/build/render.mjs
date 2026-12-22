// render.mjs — HTML 转义、属性序列化、文本格式化、上下标转换、is-tbd 包裹
import { SUB_MAP, SUP_MAP, STD_NO_RE } from './contract.mjs';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** HTML 转义（文本与属性值通用） */
export function esc(s) {
  if (s == null) return '';
  return String(s).replace(/[&<>"']/g, (c) => ESC[c]);
}

/** 属性值转义（与 esc 相同，语义化别名） */
export const attr = esc;

/** 字符串字面量转义（用于内联 JSON / data 属性） */
export function jsStr(s) {
  return JSON.stringify(String(s ?? ''));
}

/** 只对 HTML 标签之外的文本片段应用 fn */
function applyToText(html, fn) {
  return html.split(/(<[^>]*>)/).map((p) => (p.startsWith('<') ? p : fn(p))).join('');
}

// --- 化学式片段判定 -------------------------------------------------------
// 从任一上下标字符向两侧扩展，直到遇到空白或非化学式字符为止（site-spec §5.8.4 第 3 条）
const CHEM_CHAR = /[\p{L}\p{N}\u2080-\u208E\u2090-\u209C\u2070-\u207E\u00B2\u00B3\u00B9()[\]·.+\-=/]/u;
const isSubSup = (ch) => (ch in SUB_MAP) || (ch in SUP_MAP);

function wrapFormulaFragments(text) {
  const chars = [...text];
  const marks = chars.map((c) => isSubSup(c));
  if (!marks.some(Boolean)) return text;
  const ranges = [];
  for (let i = 0; i < chars.length; i++) {
    if (!marks[i]) continue;
    let s = i;
    let e = i;
    while (s > 0 && CHEM_CHAR.test(chars[s - 1]) && !/\s/.test(chars[s - 1])) s--;
    while (e < chars.length - 1 && CHEM_CHAR.test(chars[e + 1]) && !/\s/.test(chars[e + 1])) e++;
    ranges.push([s, e]);
    i = e;
  }
  // 合并重叠区间
  ranges.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  let out = '';
  let pos = 0;
  for (const [s, e] of merged) {
    out += chars.slice(pos, s).join('');
    out += `<span class="bidi-ltr" dir="ltr">${chars.slice(s, e + 1).join('')}</span>`;
    pos = e + 1;
  }
  out += chars.slice(pos).join('');
  return out;
}

/** Unicode 下标/上标 → <sub>/<sup>（§5.8.4，数字下标一并转换，不依赖字体） */
function convertSubSup(text) {
  let out = '';
  let buf = '';
  let mode = null;
  const flush = () => {
    if (!buf) return;
    out += mode === 'sub' ? `<sub>${buf}</sub>` : `<sup>${buf}</sup>`;
    buf = '';
    mode = null;
  };
  for (const ch of text) {
    if (ch in SUB_MAP) {
      if (mode !== 'sub') flush();
      mode = 'sub';
      buf += SUB_MAP[ch];
    } else if (ch in SUP_MAP) {
      if (mode !== 'sup') flush();
      mode = 'sup';
      buf += SUP_MAP[ch];
    } else {
      flush();
      out += ch;
    }
  }
  flush();
  return out;
}

/** 标准号包裹（design-spec §7.7.5）：dir="ltr" + isolate + nowrap，不换等宽字体 */
function wrapStdNo(text) {
  STD_NO_RE.lastIndex = 0;
  return text.replace(STD_NO_RE, (m) => `<span class="std-no" dir="ltr">${m}</span>`);
}

/** [TBD] → is-tbd chip（只加在包裹文本的 <span> 上，不加在父容器） */
function wrapTbd(text) {
  return text.replace(/\[TBD\]/g, '<span class="is-tbd">[TBD]</span>');
}

/**
 * 全站输出文本的统一格式化管线。
 * 顺序：转义 → 标准号包裹 → 化学式片段包裹 → 上下标转换 → [TBD] 包裹 → \n → <br>
 * 每一步只作用于标签之外的文本片段，避免破坏已生成的标记。
 */
export function fmt(raw, opts = {}) {
  if (raw == null) return '';
  let html = esc(String(raw));
  if (!opts.plain) {
    html = applyToText(html, wrapStdNo);
    if (opts.noFormulaWrap !== true) html = applyToText(html, wrapFormulaFragments);
    html = applyToText(html, convertSubSup);
    html = applyToText(html, wrapTbd);
    if (opts.br !== false) html = applyToText(html, (t) => t.replace(/\n/g, '<br>'));
  }
  return html;
}

/** 纯属性值 / data-* / JSON 场景：只转义 + 上下标转 ASCII（不做标记） */
export function plainText(raw) {
  if (raw == null) return '';
  let s = String(raw);
  s = s.replace(/[\u2080-\u208E\u2090-\u209C]/g, (c) => SUB_MAP[c] ?? c);
  s = s.replace(/[\u2070-\u207E\u00B2\u00B3\u00B9]/g, (c) => SUP_MAP[c] ?? c);
  return s;
}

/** 非翻译技术字段整体包裹（§5.4.5）：dir="ltr" + unicode-bidi: isolate */
export function tech(raw, cls = '') {
  const c = cls ? `bidi-ltr ${cls}` : 'bidi-ltr';
  return `<span class="${c}" dir="ltr">${fmt(raw)}</span>`;
}

/** 数值 / 文本型限值判定（design-spec §7.7.2，构建期打标） */
export function valueType(value, NUMERIC_RE) {
  return NUMERIC_RE.test(String(value).trim()) ? 'numeric' : 'text';
}

/** 多值 CAS 判定（design-spec §6.3，构建期打 cas--multi） */
export function isMultiCas(cas) {
  return String(cas).includes(' / ');
}

/** 拼接 class */
export function cls(...parts) {
  return parts.filter(Boolean).join(' ');
}

/** 空白压缩（用于生成紧凑 HTML） */
export function compact(html) {
  return html
    .replace(/\n\s+/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}
