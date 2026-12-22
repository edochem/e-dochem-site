// dict.mjs — 枚举值 → 各语言显示文本的查表；缺项报错（V18）
import { fmt } from './render.mjs';

const TYPE_KEY = {
  appearance: 'dict.appearance',
  grade: 'dict.grade',
  spec_item: 'dict.spec_item',
  moq: 'dict.moq',
};

/**
 * @param {object} o
 * @param {string} o.lang
 * @param {object} o.locale
 */
export function makeDict({ lang, locale }) {
  function lookup(type, code) {
    const base = TYPE_KEY[type];
    if (!base) throw new Error(`未知枚举类型 ${type}`);
    const v = locale[base.split('.')[0]][base.split('.')[1]]?.[code];
    if (v === undefined) {
      const e = new Error(`[V18] ${lang} 的 ${base} 缺枚举值 "${code}"`);
      e.rule = 'V18';
      e.lang = lang;
      throw e;
    }
    return v;
  }

  /** 返回已转义 + 格式化（含化学式片段包裹与上下标转换）的 HTML */
  function html(type, code) {
    return fmt(lookup(type, code));
  }

  /** 返回纯文本（未转义） */
  function text(type, code) {
    return lookup(type, code);
  }

  return { lookup, html, text };
}
