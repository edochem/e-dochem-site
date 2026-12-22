// i18n.mjs — 语言包索引、令牌解析、缺失键报错
import { fmt, esc } from './render.mjs';

const SITE_TOKEN_RE = /\{\{site\.([A-Za-z0-9_.]+)\}\}/g;
const LINK_TOKEN_RE = /\{\{link:([a-z0-9_]+)\}\}/g;
const CTX_TOKEN_RE = /\{\{(count|product|industry)\}\}/g;

const has = (o, k) => o != null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);

/**
 * 点分路径取值。语言包存在「字面量扁平键」（如 `product.calcium-formate`、
 * `industry.feed-additives`，键名本身含点号），因此必须在每个点号位置尝试切分，
 * 不能简单按 `.` 一次性 split。
 */
function getPath(o, p) {
  if (has(o, p)) return o[p];
  if (o == null || typeof o !== 'object') return undefined;
  for (let i = p.indexOf('.'); i !== -1; i = p.indexOf('.', i + 1)) {
    const head = p.slice(0, i);
    if (has(o, head)) {
      const v = getPath(o[head], p.slice(i + 1));
      if (v !== undefined) return v;
    }
  }
  return undefined;
}

/**
 * @param {object} o
 * @param {string} o.lang
 * @param {object} o.locale  该语言的语言包
 * @param {object} o.site    site.json
 * @param {(navKey:string)=>string} o.hrefFor 当前语言下 nav key 的 URL
 * @param {object} o.used    已解析令牌的统计（供报告）
 */
export function makeI18n({ lang, locale, site, hrefFor }) {
  /** 取原始值（不解析令牌）。缺失即抛错 —— 不静默回退到英文（§7.4 第 3 条） */
  function raw(key) {
    const v = getPath(locale, key);
    if (v === undefined || v === null) {
      const e = new Error(`[t] 语言包缺键：${lang} · "${key}"`);
      e.rule = 'V10';
      e.lang = lang;
      e.key = key;
      throw e;
    }
    return v;
  }

  function resolveTokens(str, vars, sourceKey) {
    let s = str;
    s = s.replace(SITE_TOKEN_RE, (m, p) => {
      const v = getPath(site, p);
      if (v === undefined) {
        const e = new Error(`[V16] 令牌 ${m} 指向 site.json 中不存在的路径（来源 ${lang} · ${sourceKey}）`);
        e.rule = 'V16';
        throw e;
      }
      return String(v);
    });
    s = s.replace(CTX_TOKEN_RE, (m, name) => {
      if (vars && vars[name] !== undefined) return String(vars[name]);
      const e = new Error(
        `[V35] 上下文占位符 ${m} 在渲染 ${lang} · ${sourceKey} 时没有对应数据（vars=${JSON.stringify(vars || {})}）`);
      e.rule = 'V35';
      throw e;
    });
    return s;
  }

  /** 纯文本取值（令牌已解析，未转义） */
  function t(key, vars) {
    const v = raw(key);
    if (typeof v !== 'string') {
      const e = new Error(`[t] 语言包键 ${lang} · "${key}" 不是字符串（实际 ${typeof v}）`);
      e.rule = 'V10';
      throw e;
    }
    return resolveTokens(v, vars, key);
  }

  /** 对任意字符串做令牌解析（用于数组元素等没有独立键路径的场合） */
  function resolve(str, sourceKey = '<inline>', vars) {
    return resolveTokens(String(str), vars, sourceKey);
  }

  /** HTML 取值：site.* 与上下文占位符解析后转义并格式化；{{link:x}} 渲染为 <a> */
  function tHtml(key, vars) {
    const v = raw(key);
    if (typeof v !== 'string') {
      const e = new Error(`[t] 语言包键 ${lang} · "${key}" 不是字符串（实际 ${typeof v}）`);
      e.rule = 'V10';
      throw e;
    }
    // 先处理 link 令牌，切成文本段与链接段
    const parts = [];
    let last = 0;
    LINK_TOKEN_RE.lastIndex = 0;
    for (const m of v.matchAll(LINK_TOKEN_RE)) {
      parts.push({ type: 'text', s: v.slice(last, m.index) });
      parts.push({ type: 'link', navKey: m[1] });
      last = m.index + m[0].length;
    }
    parts.push({ type: 'text', s: v.slice(last) });

    return parts.map((p) => {
      if (p.type === 'text') {
        if (!p.s) return '';
        return fmt(resolveTokens(p.s, vars, key));
      }
      const href = hrefFor(p.navKey);
      const label = t(`nav.${p.navKey}`);
      return `<a href="${esc(href)}">${fmt(label)}</a>`;
    }).join('');
  }

  /** 取数组 / 对象（结构化内容） */
  function get(key) {
    return raw(key);
  }

  /** 取数组，长度必须匹配 */
  function arr(key, expectedLen) {
    const v = raw(key);
    if (!Array.isArray(v)) {
      const e = new Error(`[t] 语言包键 ${lang} · "${key}" 必须是数组`);
      e.rule = 'V10';
      throw e;
    }
    if (expectedLen !== undefined && v.length !== expectedLen) {
      const e = new Error(`[t] 语言包键 ${lang} · "${key}" 长度必须为 ${expectedLen}，实际 ${v.length}`);
      e.rule = 'V10';
      throw e;
    }
    return v;
  }

  /** 可选键：缺省返回 undefined，不抛错 */
  function opt(key) {
    return getPath(locale, key);
  }

  return { lang, locale, raw, t, tHtml, get, arr, opt, resolve };
}
