// contract.mjs — site-spec.md 冻结的白名单与常量（唯一事实来源，改动需先改规格卡）

/** 五语白名单（§5.1） */
export const LANGS = ['en', 'es', 'ar', 'ja', 'ko'];

/** §5.3 industries.json 的 slug ↔ icon 固定对应 */
export const INDUSTRY_SLUGS = [
  'feed-additives',
  'gold-refining-metallurgy',
  'leather-processing',
  'industrial-manufacturing',
  'agriculture',
  'water-treatment',
  'aluminum-industry',
  'oilfield-drilling',
];

export const INDUSTRY_ICONS = ['feed', 'metallurgy', 'leather', 'industrial', 'agriculture', 'water', 'aluminum', 'oilfield'];

/** §5.5.2 nav 键白名单（含 v2 正式扩展的 breadcrumb_collapse_label、v3 主导航无障碍名称 main_nav_label） */
export const NAV_KEYS = [
  'home', 'products', 'industries', 'about', 'quality', 'faq', 'guides', 'contact', 'privacy',
  'cta', 'lang_switch_label', 'menu_open', 'menu_close',
  'skip_to_content', 'breadcrumb_home', 'breadcrumb_collapse_label',
  'main_nav_label',
];

/** 主导航（页头 7 项，privacy 只进页脚 —— design-spec §7.9） */
export const HEADER_NAV_KEYS = ['home', 'products', 'industries', 'about', 'quality', 'faq', 'contact'];

/** §5.5.1 语言包顶层键白名单（含扁平 industry.* / product.* 前缀） */
export const LOCALE_TOP_KEYS = [
  'meta', 'nav', 'dict', 'home', 'products', 'industries',
  'about', 'quality', 'faq', 'guides', 'contact', 'privacy', 'notfound', 'footer', 'seo',
];

/** §5.5.3 dict 子对象白名单 */
export const DICT_OBJECT_KEYS = ['appearance', 'grade', 'spec_item', 'moq'];
export const DICT_STRING_KEYS = ['spec_unit_note', 'spec_col_item', 'spec_col_value', 'spec_col_method'];

/** §5.5.5 products.attributes 固定 10 键 */
export const ATTRIBUTE_KEYS = [
  'appearance', 'grade', 'cas', 'hs_code', 'formula',
  'molecular_weight', 'standard', 'moq', 'packaging', 'shelf_life',
];

/** §5.5.5 products.table 固定 8 键 */
export const TABLE_KEYS = ['product', 'cas', 'hs_code', 'appearance', 'grade', 'moq', 'packaging', 'action'];

/** §5.5.5 products.documents 固定 4 键 */
export const DOCUMENTS_KEYS = ['download', 'updated_label', 'status_template', 'count_template'];

/** §5.5.6 product.<slug>.documents 固定 5 键 */
export const PRODUCT_DOCUMENTS_KEYS = ['h2', 'coa', 'msds', 'tds', 'available_on_request'];

/** §5.5.8 contact.form 固定 57 键（第 31 批新增 19 个可选字段/提示/错误键，原 38 键一字不删） */
export const CONTACT_FORM_KEYS = [
  // 字段标签 11
  'name', 'company', 'country', 'email', 'phone_or_whatsapp', 'product', 'quantity',
  'grade_or_spec', 'message', 'consent', 'honeypot_label',
  // 占位符 4
  'product_placeholder', 'quantity_placeholder', 'grade_or_spec_placeholder', 'message_placeholder',
  // 辅助说明 2
  'quantity_hint', 'grade_or_spec_hint',
  // 按钮与状态 5
  'submit', 'submitting', 'required_mark', 'optional_mark', 'product_none',
  // 成功与通用错误 8
  'success', 'error_generic', 'error_network', 'error_validation', 'error_rejected',
  'error_rate_limit', 'error_honeypot', 'error_too_fast',
  // 字段级错误 7
  'error_name', 'error_company', 'error_country', 'error_email', 'error_phone',
  'error_message', 'error_consent',
  // 成功后操作 1
  'send_another',
  // 第 31 批：新增字段标签 7
  'grade', 'destination_port', 'incoterms', 'packaging_preference',
  'request_documents', 'request_sample', 'attachment',
  // 第 31 批：占位/提示 5
  'grade_placeholder', 'destination_port_placeholder', 'packaging_preference_placeholder',
  'attachment_hint', 'attachment_privacy',
  // 第 31 批：文档选项 3
  'option_coa', 'option_sds', 'option_tds',
  // 第 31 批：字段级错误 4
  'error_destination_port', 'error_attachment', 'error_attachment_type', 'error_attachment_size',
];

/** §5.2.1 facts 键白名单（9 个，不多不少；2026-12-24 移除 founded_year，全站不展示公司成立年份） */
export const FACTS_KEYS = [
  'export_countries', 'annual_capacity', 'employees', 'lead_time',
  'sample_policy', 'payment_terms', 'incoterms', 'main_ports', 'moq_default',
];

/** §5.6.1 表单字段名集合（18 个，含 honeypot；与 site.form.fields[] 一一对应） */
export const FORM_FIELD_NAMES = [
  'name', 'company', 'country', 'email', 'phone_or_whatsapp', 'product',
  'quantity', 'grade_or_spec', 'message', 'consent', 'website',
  // 第 31 批新增 7 个可选字段（全部 required:false）
  'grade', 'destination_port', 'incoterms', 'packaging_preference',
  'request_documents', 'request_sample', 'attachment',
];

/**
 * 第 31 批新增可选字段中会被提交到 /api/inquiry 的 6 个。
 * 渲染顺序按 v21 §6 放在「必填字段之后」的独立分组，不插队、不改提交按钮位置。
 * `attachment` 故意不在此列 —— 仅本地校验，不上传、不进 payload、不进邮件。
 */
export const OPTIONAL_FORM_FIELDS = [
  'grade', 'destination_port', 'incoterms', 'packaging_preference',
  'request_documents', 'request_sample',
];

/** 附件仅本地校验：格式白名单与 5 MB 上限（不上传服务器） */
export const ATTACHMENT_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];
export const ATTACHMENT_MAX_BYTES = 5 * 1024 * 1024;

/** §5.4.5 非翻译技术字段（RTL 下必须 dir="ltr" + isolate） */
export const NON_TRANSLATED_FIELDS = ['cas', 'hs_code', 'formula', 'molecular_weight', 'standard'];

/** §5.4.8 documents[] 元素白名单 */
export const DOC_TYPES = ['coa', 'msds', 'tds'];
export const DOC_STATUSES = ['final', 'template', 'withdrawn'];

/** slug 正则（§5.1） */
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** snake_case 枚举正则（§5.4.3） */
export const SNAKE_RE = /^[a-z0-9]+(_[a-z0-9]+)*$/;
/** §5.4.8 documents[].updated */
export const UPDATED_RE = /^\d{4}-\d{2}$/;

/** §5.5.7 seo title / description 长度上限（按语言） */
export const SEO_TITLE_MAX = { en: 60, es: 60, ar: 60, ja: 35, ko: 40 };
export const SEO_DESC_MAX = { en: 160, es: 160, ar: 160, ja: 120, ko: 140 };

/** §5.2.2 flags */
export const TBD = '[TBD]';

/** §5.8.4 上下标映射表（必须覆盖五类） */
export const SUB_MAP = {
  // 数字下标 U+2080–U+2089
  '\u2080': '0', '\u2081': '1', '\u2082': '2', '\u2083': '3', '\u2084': '4',
  '\u2085': '5', '\u2086': '6', '\u2087': '7', '\u2088': '8', '\u2089': '9',
  // 下标符号 U+208A–U+208E
  '\u208A': '+', '\u208B': '-', '\u208C': '=', '\u208D': '(', '\u208E': ')',
  // 下标字母 U+2090–U+209C（实际使用项）
  '\u2090': 'a', '\u2091': 'e', '\u2092': 'o', '\u2093': 'x', '\u2094': 'h',
  '\u2095': 'k', '\u2096': 'l', '\u2097': 'm', '\u2098': 'n', '\u2099': 'p',
  '\u209A': 's', '\u209B': 't',
};
export const SUP_MAP = {
  // 数字上标 U+2070–U+2079
  '\u2070': '0', '\u00B9': '1', '\u00B2': '2', '\u00B3': '3', '\u2074': '4',
  '\u2075': '5', '\u2076': '6', '\u2077': '7', '\u2078': '8', '\u2079': '9',
  // 上标符号 U+207A–U+207E
  '\u207A': '+', '\u207B': '-', '\u207C': '=', '\u207D': '(', '\u207E': ')',
};

/** V40 判定区段：U+2070–U+209F（含 U+00B2 / U+00B3 / U+00B9 这三个 Latin-1 上标） */
export const SUBSUP_RANGE = (cp) =>
  (cp >= 0x2070 && cp <= 0x209F) || cp === 0x00B2 || cp === 0x00B3 || cp === 0x00B9;

export function codePoint(ch) {
  return 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
}

/** design-spec §7.7.2 数值型限值判定正则（构建期打 data-value-type） */
export const NUMERIC_VALUE_RE =
  /^[≤≥<>±]?\s*\d[\d.,]*(\s*[–\-~]\s*\d[\d.,]*)?\s*(%|mg\/kg|g\/L|g\/100g|ppm|mL|°C|meq\/g|mg\/L)?$/i;

/** design-spec §7.7.5 标准号识别正则 */
export const STD_NO_RE =
  /(GB\/T|GB|HG\/T|HG|YS\/T|YS|JB\/T|T\/[A-Z]{2,}|ISO|ASTM|EN)\s?\d[\d.]*(?:—\d{4})?/g;

/** §5.6.1 字段校验规则（构建期注入到 JS 的 data-* 与前端校验共用） */
export const FIELD_RULES = {
  name: { required: true, min: 2, max: 80 },
  company: { required: true, min: 2, max: 120 },
  country: { required: true, min: 2, max: 60 },
  email: { required: true, max: 120, pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$' },
  phone_or_whatsapp: { required: false, pattern: '^[+0-9()\\-\\s]{6,25}$' },
  product: { required: false },
  quantity: { required: false, max: 60 },
  grade_or_spec: { required: false, max: 120 },
  message: { required: true, min: 10, max: 2000 },
  consent: { required: true, type: 'checkbox' },
  // 第 31 批新增可选字段（全部 required:false）
  grade: { required: false, max: 120 },
  destination_port: { required: false, max: 80 },
  incoterms: { required: false, max: 20 },
  packaging_preference: { required: false, max: 160 },
  request_documents: { required: false, type: 'checkbox_group' },
  request_sample: { required: false, type: 'checkbox' },
  attachment: { required: false, type: 'file' },
};
