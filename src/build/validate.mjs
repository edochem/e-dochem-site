// validate.mjs — site-spec §5.8 构建期校验契约（V01–V43 阻断 + W01–W16 警告）
// 全部规则收集后统一输出，不遇错即停。
import {
  LANGS, INDUSTRY_SLUGS, INDUSTRY_ICONS, NAV_KEYS, LOCALE_TOP_KEYS,
  DICT_OBJECT_KEYS, DICT_STRING_KEYS, ATTRIBUTE_KEYS, TABLE_KEYS, DOCUMENTS_KEYS,
  PRODUCT_DOCUMENTS_KEYS, CONTACT_FORM_KEYS, FACTS_KEYS, FORM_FIELD_NAMES,
  NON_TRANSLATED_FIELDS, DOC_TYPES, DOC_STATUSES, SLUG_RE, SNAKE_RE, UPDATED_RE,
  SEO_TITLE_MAX, SEO_DESC_MAX, TBD, SUB_MAP, SUP_MAP, SUBSUP_RANGE, codePoint,
  NUMERIC_VALUE_RE,
} from './contract.mjs';

const UPPER_TOKEN_RE = /\{\{[A-Z][A-Z0-9_]*\}\}/g;
const SITE_TOKEN_RE = /\{\{site\.([A-Za-z0-9_.]+)\}\}/g;
const LINK_TOKEN_RE = /\{\{link:([a-z0-9_]+)\}\}/g;
const CTX_TOKEN_RE = /\{\{(count|product|industry)\}\}/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_RE = /(\+?\d[\d\s().-]{7,}\d)/;

const isPlaceholder = (v) => typeof v === 'string' && /^\{\{[A-Z][A-Z0-9_]*\}\}$/.test(v);
const hasOwn = (o, k) => o != null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
/** 点分路径取值；语言包含字面量扁平键（如 `product.<slug>`），需在每个点号位置尝试切分 */
const getPath = (o, p) => {
  if (hasOwn(o, p)) return o[p];
  if (o == null || typeof o !== 'object') return undefined;
  for (let i = p.indexOf('.'); i !== -1; i = p.indexOf('.', i + 1)) {
    const head = p.slice(0, i);
    if (hasOwn(o, head)) {
      const v = getPath(o[head], p.slice(i + 1));
      if (v !== undefined) return v;
    }
  }
  return undefined;
};

function makeCtx() {
  return {
    errors: [],   // { rule, file, path, msg }
    warnings: [], // { rule, file, path, msg }
    tbd: [],      // { file, path, pages: [] }
  };
}

function err(ctx, rule, file, path, msg) {
  ctx.errors.push({ rule, file, path, msg });
}
function warn(ctx, rule, file, path, msg) {
  ctx.warnings.push({ rule, file, path, msg });
}

/** 遍历语言包全部字符串值 */
function walkStrings(obj, pathStr, cb) {
  if (typeof obj === 'string') {
    cb(obj, pathStr);
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => walkStrings(v, `${pathStr}[${i}]`, cb));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      walkStrings(v, pathStr ? `${pathStr}.${k}` : k, cb);
    }
  }
}

/** 收集文本中所有落在 U+2070–U+209F 区段的字符（含 Latin-1 上标） */
function scanSubSup(str) {
  const out = [];
  for (const ch of str) {
    if (SUBSUP_RANGE(ch.codePointAt(0))) out.push(ch);
  }
  return out;
}

// ---------------------------------------------------------------------------
// 主入口
// ---------------------------------------------------------------------------
export function validate(data, opts = {}) {
  const ctx = makeCtx();
  const { site, industries, products, locales } = data;
  const formal = opts.formal === true;
  const preview = opts.preview === true;

  validateSite(ctx, site, formal);
  validateIndustries(ctx, industries);
  validateProducts(ctx, products, industries);
  validateLocales(ctx, locales, site, products, industries);
  validateEnums(ctx, products, locales);
  validateCrossSite(ctx, site, locales, formal);

  if (preview) {
    // 预览模式：阻断降级为警告（仅用于本地预览，不产出正式 dist）
    for (const e of ctx.errors) ctx.warnings.push({ ...e, rule: e.rule + '(preview)' });
    ctx.errors = [];
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// site.json
// ---------------------------------------------------------------------------
function validateSite(ctx, site, formal) {
  const F = 'content/site.json';

  // V20 locales[].default 唯一
  const defaults = (site.locales || []).filter((l) => l.default === true);
  if (defaults.length !== 1) {
    err(ctx, 'V20', F, 'locales[]',
      `default=true 的条目必须恰好 1 条，实际 ${defaults.length} 条。全部条目：` +
      JSON.stringify((site.locales || []).map((l) => ({ code: l.code, default: l.default }))));
  }

  // V21 facts 键白名单
  const facts = site.facts || {};
  const missingFacts = FACTS_KEYS.filter((k) => !(k in facts));
  const extraFacts = Object.keys(facts).filter((k) => !FACTS_KEYS.includes(k));
  if (missingFacts.length || extraFacts.length) {
    err(ctx, 'V21', F, 'facts',
      `facts 键集合必须恰好为 §5.2.1 的 ${FACTS_KEYS.length} 个键。缺失：${JSON.stringify(missingFacts)}；多余：${JSON.stringify(extraFacts)}`);
  }

  // V22 certifications[].code 重复
  const codes = (site.certifications || []).map((c) => c.code);
  const dupCodes = codes.filter((c, i) => codes.indexOf(c) !== i);
  if (dupCodes.length) {
    err(ctx, 'V22', F, 'certifications[]', `code 重复：${JSON.stringify([...new Set(dupCodes)])}`);
  }

  // V23 contact.website === seo.canonical_base
  if (site.contact?.website !== site.seo?.canonical_base) {
    err(ctx, 'V23', F, 'contact.website / seo.canonical_base',
      `两处值不一致：contact.website="${site.contact?.website}" vs seo.canonical_base="${site.seo?.canonical_base}"`);
  }

  // V24 canonical_base 形态（占位符状态跳过：占位不是畸形 URL，见 §0.2）
  const base = site.seo?.canonical_base;
  if (isPlaceholder(base)) {
    warn(ctx, 'W01', F, 'seo.canonical_base',
      `canonical_base 仍为用户回填占位 ${base}；canonical / hreflang / sitemap 目前使用占位域名，SEO 未生效（V24 形态校验在回填后生效）`);
  } else if (typeof base !== 'string' || !base.startsWith('https://') || base.endsWith('/')) {
    err(ctx, 'V24', F, 'seo.canonical_base',
      `必须以 https:// 开头且不以 / 结尾，实际值："${base}"`);
  }

  // V19 nav[].key 白名单 + href === routes[key]
  (site.nav || []).forEach((n, i) => {
    if (!NAV_KEYS.includes(n.key)) {
      err(ctx, 'V19', F, `nav[${i}].key`,
        `key="${n.key}" 不在 nav 键白名单内。允许值：${JSON.stringify(NAV_KEYS)}`);
    }
    const route = site.routes?.[n.key];
    if (route !== undefined && n.href !== route) {
      err(ctx, 'V19', F, `nav[${i}].href`,
        `href="${n.href}" 与 routes.${n.key}="${route}" 不一致`);
    }
  });

  // V25 form.fields[] 字段名集合
  const names = (site.form?.fields || []).map((f) => f.name);
  const missNames = FORM_FIELD_NAMES.filter((n) => !names.includes(n));
  const extraNames = names.filter((n) => !FORM_FIELD_NAMES.includes(n));
  if (missNames.length || extraNames.length) {
    err(ctx, 'V25', F, 'form.fields[]',
      `字段名集合必须恰好为 §5.6.1 的 11 个。缺失：${JSON.stringify(missNames)}；多余：${JSON.stringify(extraNames)}`);
  }

  // V30 analytics
  const prov = site.analytics?.provider || '';
  const sid = site.analytics?.site_id || '';
  if ((prov && !sid) || (!prov && sid)) {
    err(ctx, 'V30', F, 'analytics',
      `provider 与 site_id 必须同时为空或同时非空。实际 provider="${prov}" site_id="${sid}"`);
  }

  // V29 flags 组合
  const showTbd = site.flags?.show_tbd_placeholder;
  const sample = site.flags?.sample_product_list;
  if (showTbd === false && sample === true) {
    err(ctx, 'V29', F, 'flags',
      `show_tbd_placeholder=false 但 sample_product_list=true —— 示例产品不得进入正式构建。` +
      `实际 show_tbd_placeholder=${showTbd} sample_product_list=${sample}`);
  }

  // V28 正式模式下 email / endpoint 占位
  if (formal) {
    if (isPlaceholder(site.contact?.email)) {
      err(ctx, 'V28', F, 'contact.email',
        `正式模式下 contact.email 仍为占位 ${site.contact.email}`);
    }
    if (isPlaceholder(site.form?.endpoint)) {
      err(ctx, 'V28', F, 'form.endpoint',
        `正式模式下 form.endpoint 仍为占位 ${site.form.endpoint}`);
    }
  }

  // W02 sample_product_list
  if (sample === true) {
    warn(ctx, 'W02', F, 'flags.sample_product_list',
      'sample_product_list=true —— 声明 products.json 为示例产品清单，上线检查表判定为不可上线');
  }
  // W09 certifications 空
  if (Array.isArray(site.certifications) && site.certifications.length === 0) {
    warn(ctx, 'W09', F, 'certifications[]',
      'certifications 为空数组 —— 质量页认证区块将整块不渲染（不留空壳）');
  }

  // W01 收集 site.json 中的 [TBD] / {{UPPER_SNAKE}}
  walkStrings(site, '', (s, p) => {
    if (s === TBD || isPlaceholder(s) || s.includes(TBD) || /\{\{[A-Z][A-Z0-9_]*\}\}/.test(s)) {
      ctx.tbd.push({ file: F, path: p, value: s, pages: ['*'] });
    }
  });
}

// ---------------------------------------------------------------------------
// industries.json
// ---------------------------------------------------------------------------
function validateIndustries(ctx, industries) {
  const F = 'content/industries.json';
  if (!Array.isArray(industries) || industries.length !== INDUSTRY_SLUGS.length) {
    err(ctx, 'V02', F, '<root>',
      `顶层数组长度必须为 ${INDUSTRY_SLUGS.length}，实际 ${Array.isArray(industries) ? industries.length : typeof industries}`);
    return;
  }
  const seenSlug = new Set();
  const seenOrder = new Set();
  industries.forEach((ind, i) => {
    if (!INDUSTRY_SLUGS.includes(ind.slug)) {
      err(ctx, 'V02', F, `[${i}].slug`,
        `slug="${ind.slug}" 不在白名单内。允许值：${JSON.stringify(INDUSTRY_SLUGS)}`);
    }
    if (seenSlug.has(ind.slug)) {
      err(ctx, 'V02', F, `[${i}].slug`, `slug="${ind.slug}" 重复`);
    }
    seenSlug.add(ind.slug);
    if (!Number.isInteger(ind.order) || ind.order < 1 || ind.order > INDUSTRY_SLUGS.length) {
      err(ctx, 'V02', F, `[${i}].order`, `order="${ind.order}" 必须是 1–${INDUSTRY_SLUGS.length} 的正整数`);
    }
    if (seenOrder.has(ind.order)) {
      err(ctx, 'V02', F, `[${i}].order`, `order=${ind.order} 重复`);
    }
    seenOrder.add(ind.order);
    if (!INDUSTRY_ICONS.includes(ind.icon)) {
      err(ctx, 'V02', F, `[${i}].icon`,
        `icon="${ind.icon}" 不在白名单内。允许值：${JSON.stringify(INDUSTRY_ICONS)}`);
    }
    const expectedIcon = INDUSTRY_ICONS[INDUSTRY_SLUGS.indexOf(ind.slug)];
    if (expectedIcon && ind.icon !== expectedIcon) {
      err(ctx, 'V02', F, `[${i}].icon`,
        `slug="${ind.slug}" 的 icon 必须为 "${expectedIcon}"（固定对应关系），实际 "${ind.icon}"`);
    }
  });
}

// ---------------------------------------------------------------------------
// products.json
// ---------------------------------------------------------------------------
function validateProducts(ctx, products, industries) {
  const F = 'content/products.json';
  if (!Array.isArray(products)) {
    err(ctx, 'V03', F, '<root>', '顶层必须是数组');
    return;
  }
  const indSlugs = new Set((industries || []).map((i) => i.slug));
  const seenSlug = new Set();
  const seenOrder = new Map();
  const featured = [];

  products.forEach((p, i) => {
    const at = `[${i}]${p.slug ? ` (${p.slug})` : ''}`;

    // V03 slug
    if (typeof p.slug !== 'string' || !SLUG_RE.test(p.slug) || p.slug.length < 3 || p.slug.length > 80) {
      err(ctx, 'V03', F, `${at}.slug`,
        `slug="${p.slug}" 不符合正则 ^[a-z0-9]+(-[a-z0-9]+)*$ 或长度不在 3–80`);
    }
    if (seenSlug.has(p.slug)) {
      err(ctx, 'V03', F, `${at}.slug`, `slug="${p.slug}" 重复`);
    }
    seenSlug.add(p.slug);

    // V04 industries[]
    const inds = p.industries;
    if (!Array.isArray(inds) || inds.length === 0 || inds.length > 3) {
      err(ctx, 'V04', F, `${at}.industries`,
        `必须为 1–3 个行业 slug 的数组，实际 ${JSON.stringify(inds)}`);
    } else {
      if (new Set(inds).size !== inds.length) {
        err(ctx, 'V04', F, `${at}.industries`, `含重复值：${JSON.stringify(inds)}`);
      }
      const bad = inds.filter((s) => !indSlugs.has(s));
      if (bad.length) {
        err(ctx, 'V04', F, `${at}.industries`,
          `含 industries.json 中不存在的 slug：${JSON.stringify(bad)}。允许值：${JSON.stringify([...indSlugs])}`);
      }
    }

    // V05 order
    if (!Number.isInteger(p.order) || p.order < 1) {
      err(ctx, 'V05', F, `${at}.order`, `order="${p.order}" 必须是正整数`);
    } else if (seenOrder.has(p.order)) {
      err(ctx, 'V05', F, `${at}.order`,
        `order=${p.order} 与产品 ${seenOrder.get(p.order)} 重复`);
    } else {
      seenOrder.set(p.order, p.slug);
    }

    // V06 featured
    if (p.featured === true) featured.push(p.slug);

    // V07 枚举 snake_case
    const enumFields = [['appearance', p.appearance], ['grade', p.grade], ['moq', p.moq]];
    (p.grades || []).forEach((g, gi) => enumFields.push([`grades[${gi}]`, g]));
    (p.specs || []).forEach((s, si) => enumFields.push([`specs[${si}].item`, s.item]));
    for (const [f, v] of enumFields) {
      if (typeof v !== 'string' || !SNAKE_RE.test(v)) {
        err(ctx, 'V07', F, `${at}.${f}`,
          `枚举值 "${v}" 不符合 snake_case 正则 ^[a-z0-9]+(_[a-z0-9]+)*$`);
      }
    }

    // V08 同一产品内 specs[].item 不重复
    const items = (p.specs || []).map((s) => s.item);
    const dup = items.filter((it, k) => items.indexOf(it) !== k);
    if (dup.length) {
      err(ctx, 'V08', F, `${at}.specs[]`,
        `同一产品内 specs[].item 重复：${JSON.stringify([...new Set(dup)])}`);
    }

    // V31 grade === grades[0]
    const grades = p.grades;
    if (!Array.isArray(grades) || grades.length === 0 || grades.length > 4) {
      err(ctx, 'V31', F, `${at}.grades`,
        `grades 必须为 1–4 个等级的数组，实际 ${JSON.stringify(grades)}`);
    } else {
      if (new Set(grades).size !== grades.length) {
        err(ctx, 'V31', F, `${at}.grades`, `grades 含重复值：${JSON.stringify(grades)}`);
      }
      if (p.grade !== grades[0]) {
        err(ctx, 'V31', F, `${at}.grade`,
          `grade="${p.grade}" 必须等于 grades[0]="${grades[0]}"`);
      }
    }

    // V32 非空字段
    for (const f of ['formula', 'molecular_weight', 'standard']) {
      if (typeof p[f] !== 'string' || p[f].trim() === '') {
        err(ctx, 'V32', F, `${at}.${f}`, `${f} 为空或缺失（实际 ${JSON.stringify(p[f])}）`);
      }
    }
    // V32 specs[].method —— **整产品全空放行、部分空阻断**（2026-12-17 主理人裁决，第九批契约 §5.4.7）
    //
    // 语义收窄为「全有或全无」：某些产品的 COA 本身不提供检验方法列（如钼酸钠，12 条规格全部无 method），
    // 这类数据合法 —— 渲染层 `src/components/spec.mjs` 会**整列隐藏**方法列。
    // 但「一部分有、一部分没有」说明数据录漏了，必须阻断，否则页面会出现半列空白。
    //
    // 判定口径统一为 `trim()`（纯空白算空），与 spec.mjs 的 `hasMethod()` 完全一致。
    // 契约 §5.4.7 判定口径一致性条款：校验层与渲染层口径不一致本身就是漏洞
    // （校验层 trim 判空、渲染层 Boolean 判有值 → 「列在但内容全空」的错配）。
    const specs = p.specs || [];
    // 类型错误不受「全空放行」豁免：非字符串的 method 一律阻断（否则会被静默当成空而丢数据）
    specs.forEach((s, si) => {
      if (s.method !== undefined && s.method !== null && typeof s.method !== 'string') {
        err(ctx, 'V32', F, `${at}.specs[${si}].method`,
          `specs[${si}].method 类型错误：必须是字符串，实际 ${JSON.stringify(s.method)}（item=${s.item}）`);
      }
    });
    const methodEmpty = (s) => typeof s.method !== 'string' || s.method.trim() === '';
    const allMethodEmpty = specs.length > 0 && specs.every(methodEmpty);
    if (!allMethodEmpty) {
      specs.forEach((s, si) => {
        if (methodEmpty(s)) {
          err(ctx, 'V32', F, `${at}.specs[${si}].method`,
            `specs[${si}].method 为空或缺失（item=${s.item}）—— 本产品其他规格有检验方法，` +
            `方法列必须「全有或全无」；若整产品都无检验方法，请把本产品所有 specs[].method 一并留空`);
        }
      });
    }
    specs.forEach((s, si) => {
      if (typeof s.value !== 'string' || s.value.trim() === '') {
        err(ctx, 'V32', F, `${at}.specs[${si}].value`,
          `specs[${si}].value 为空或缺失（item=${s.item}）`);
      }
    });

    // V36 废弃字段迁移守卫
    for (const f of ['industry', 'packaging']) {
      if (f in p) {
        err(ctx, 'V36', F, `${at}.${f}`,
          `出现已废弃字段 "${f}"（v2 已删除，被 ${f === 'industry' ? 'industries[]' : '语言包 product.<slug>.packaging'} 取代）`);
      }
    }

    // V43 specs[].variant 迁移守卫
    (p.specs || []).forEach((s, si) => {
      if ('variant' in s) {
        err(ctx, 'V43', F, `${at}.specs[${si}].variant`,
          `specs[${si}] 出现已废弃字段 variant（实际值 ${JSON.stringify(s.variant)}）——` +
          `方案 B 下变体已拆成独立产品，specs[] 不得有 variant`);
      }
    });

    // V39 / V37 documents[]
    (p.documents || []).forEach((d, di) => {
      const dp = `${at}.documents[${di}]`;
      if (!DOC_TYPES.includes(d.type)) {
        err(ctx, 'V39', F, `${dp}.type`,
          `type="${d.type}" 不在白名单内。允许值：${JSON.stringify(DOC_TYPES)}`);
      }
      if (!LANGS.includes(d.lang)) {
        err(ctx, 'V39', F, `${dp}.lang`,
          `lang="${d.lang}" 不在五语白名单内。允许值：${JSON.stringify(LANGS)}`);
      }
      if (d.status !== undefined && !DOC_STATUSES.includes(d.status)) {
        err(ctx, 'V39', F, `${dp}.status`,
          `status="${d.status}" 不在白名单内。允许值：${JSON.stringify(DOC_STATUSES)}`);
      }
      if (d.updated !== undefined && !UPDATED_RE.test(d.updated)) {
        err(ctx, 'V39', F, `${dp}.updated`,
          `updated="${d.updated}" 不符合 ^\\d{4}-\\d{2}$`);
      }
      // V37 SDS 模板不得上线
      if (d.type === 'msds' && (d.status === undefined || d.status === 'template')) {
        err(ctx, 'V37', F, dp,
          `type="msds" 且 status=${JSON.stringify(d.status)} —— SDS 参考模板不得上线（§5.4.8），` +
          `只有经合格安全专业人员审核签字的 status:"final" 允许。url=${JSON.stringify(d.url)}`);
      }
      // W16
      const badUrl = !d.url || d.url.includes('{{') || !d.url.startsWith('/');
      if (badUrl) {
        warn(ctx, 'W16', F, dp,
          `url=${JSON.stringify(d.url)} 为空 / 含占位 / 非根绝对路径 → 该条整条不渲染（不计入计数）`);
      } else if ((d.type === 'coa' || d.type === 'tds') && (d.status === undefined || d.status === 'template')) {
        warn(ctx, 'W16', F, dp,
          `${d.type} 的 status=${JSON.stringify(d.status)}（按 template 渲染）—— ` +
          `请人工核对该文件内容不含 Typical result 典型值（构建无法自动识别数值来源）。url=${d.url}`);
      }
    });

    // 警告类
    if (Array.isArray(p.specs) && p.specs.length === 0) {
      warn(ctx, 'W05', F, `${at}.specs[]`, 'specs[] 为空数组 —— 详情页将不渲染规格表区块');
    }
    if (p.cas === TBD) warn(ctx, 'W06', F, `${at}.cas`, 'cas 为 [TBD]');
    if (p.hs_code === TBD) warn(ctx, 'W06', F, `${at}.hs_code`, 'hs_code 为 [TBD]');
    if (Array.isArray(p.documents) && p.documents.length === 0) {
      warn(ctx, 'W07', F, `${at}.documents[]`, 'documents[] 为空 —— 产品页文档区块维持「按需提供」形态');
    }
    if ((p.specs || []).some((s) => s.item === 'appearance')) {
      warn(ctx, 'W15', F, `${at}.specs[]`,
        'specs[] 中存在 item:"appearance" 条目（与产品级 appearance 字段并存，属预期）——请人工确认 dict.spec_item.appearance 标签');
    }

    // W11 非翻译技术字段中的叙述性英文短语
    // 判定范围：只查 standard / molecular_weight —— 这两项是 site-spec §5.4.5 第 3 条举例的
    // 「Enterprise standard (export specification)」「Polymer — not applicable」类问题。
    // cas / hs_code / formula 是编号与化学式（拉丁字母是内容本身，不是残留英文）；
    // specs[].method 是源文档 Test method 列原文，英文散文是设计预期（design-spec §7.7 实测 269 条 / 75 个不同值）。
    const w11Fields = [['standard', p.standard], ['molecular_weight', p.molecular_weight]];
    for (const [f, v] of w11Fields) {
      if (typeof v !== 'string') continue;
      const words = (v.match(/[A-Za-z]{4,}/g) || []).filter((w) => !STD_WORDS.has(w.toLowerCase()));
      if (words.length) {
        warn(ctx, 'W11', F, `${at}.${f}`,
          `非翻译技术字段含叙述性英文短语：${JSON.stringify(words.slice(0, 6))}（值：${JSON.stringify(v)}）—— ` +
          `请内容侧优先使用标准号本身，或确认接受该处英文残留`);
      }
    }

    // 主理人追加：CAS 最长不可断片段 ≤ 11 字符（design-spec §6.3 的 13% 列宽只有 4px 余量）
    if (typeof p.cas === 'string') {
      const segs = p.cas.split(/\s+\/\s+|\s+(?=\()/).map((s) => s.trim()).filter(Boolean);
      const longest = segs.reduce((a, b) => (b.length > a.length ? b : a), '');
      if (longest.length > 11) {
        warn(ctx, 'W-CAS', F, `${at}.cas`,
          `CAS 最长不可断片段 ${longest.length} 字符（"${longest}"）> 11 —— ` +
          `design-spec §6.3 的 13% 列宽（1024px 下内容宽 103px）仅够 11 字符，会在数字中间断开`);
      }
    }

    // V40 输出文本中的未映射上下标
    const stringsToScan = [
      ['cas', p.cas], ['hs_code', p.hs_code], ['formula', p.formula],
      ['molecular_weight', p.molecular_weight], ['standard', p.standard],
      ['appearance', p.appearance], ['grade', p.grade],
      ['shelf_life', p.shelf_life], ['moq', p.moq],
    ];
    (p.specs || []).forEach((s, si) => {
      stringsToScan.push([`specs[${si}].value`, s.value]);
      stringsToScan.push([`specs[${si}].method`, s.method]);
    });
    for (const [f, v] of stringsToScan) {
      if (typeof v !== 'string') continue;
      for (const ch of scanSubSup(v)) {
        if (!(ch in SUB_MAP) && !(ch in SUP_MAP)) {
          err(ctx, 'V40', F, `${at}.${f}`,
            `出现映射表之外的 Unicode 上下标字符 "${ch}"（${codePoint(ch)}）—— ` +
            `建议映射：若为下标请补进 §5.8.4 映射表并转 <sub>，若为上标请转 <sup>`);
        }
      }
    }

    // W01 TBD 收集
    for (const [f, v] of [['cas', p.cas], ['hs_code', p.hs_code], ['moq', p.moq]]) {
      if (v === TBD) ctx.tbd.push({ file: F, path: `${at}.${f}`, value: v, pages: [`/products/${p.slug}/`] });
    }
  });

  // V06 featured ≤ 6
  if (featured.length > 6) {
    err(ctx, 'V06', F, 'featured',
      `featured=true 的产品数 ${featured.length} > 6。命中：${JSON.stringify(featured)}`);
  }

  // W12 HS 列全局隐藏
  const published = products.filter((p) => p.status !== 'draft');
  const hsVisible = published.some((p) => p.hs_code !== TBD);
  if (!hsVisible && published.length) {
    warn(ctx, 'W12', F, 'hs_code',
      `全部 ${published.length} 个 published 产品的 hs_code 均为 [TBD] —— ` +
      `HS 列按 §5.4.4 整列隐藏（<col>/<th>/<td> 均不输出），受影响页面：产品中心、${industries.length} 个行业详情页、${published.length} 个产品详情页`);
  }

  // W13 行业产品数为 0（§5.8.2 v2 新增）
  // 口径与 W12 完全一致：只看 published（status !== 'draft'）；行业归属读 v2 的 industries[] 数组，
  // 不读已废弃的 industry 字符串。行业清单来自 content/industries.json。
  for (const ind of industries || []) {
    const slug = ind.slug;
    if (!slug) continue;
    const count = published.filter((p) => (p.industries || []).includes(slug)).length;
    if (count === 0) {
      warn(ctx, 'W13', F, `industries.${slug}`,
        `行业 "${slug}" 的 published 产品数为 0 —— 该行业页将渲染空态、产品中心将整组跳过（§3.2）；` +
        `请确认 products.json 的 industries[] 行业归属是否需要补回`);
    }
  }
}

/** W11 判定用的单位 / 缩写白名单 */
const STD_WORDS = new Set([
  'gb', 'iso', 'astm', 'hgt', 'nominal', 'polymer', 'polymeric', 'applicable',
  'grade', 'feed', 'food', 'industrial', 'battery', 'refined', 'type',
]);

// ---------------------------------------------------------------------------
// locales/*.json
// ---------------------------------------------------------------------------

/**
 * 语言包 TBD 的「受影响页」（W01，2026-12-17 修正）。
 *
 * 早先一律写 `pages: ['*']`（报告里显示「全部页面」），两个问题：
 *   1. **语言没分开**：content/locales/ar.json 里的占位只可能出现在阿语页面，
 *      不可能影响英文页 —— 五个语言包各报一次「全部页面」，影响面被放大 5 倍；
 *   2. **页面没分开**：绝大多数语言包键是**页面独占**的（如 contact.* 只进联系页）。
 *
 * 现在的口径（**宁可高估，不可低估**）：
 *   - 页面独占命名空间 → 给出该语言的具体页面 URL；
 *   - 其余命名空间 → 保守记为「该语言全部页面」（`['*']` + `lang` 字段，报告按语言限定）。
 *
 * 依据是 2026-12-17 对 `src/build/pages/*.mjs` 与 `src/components/*.mjs` 的 i18n 键引用扫描：
 * nav / footer / meta / dict / seo / product.<slug> / industry.<slug> / products / industries
 * 都会被共享组件（header / footer / blocks / product-table / spec）在多个页面读取，
 * 所以**不收窄**；只有下表这些命名空间是页面独占的。
 */
const PAGE_SCOPED_NS = {
  home: ['home'],
  about: ['about'],
  quality: ['quality'],
  privacy: ['privacy'],
  contact: ['contact'],      // form.mjs 只被联系页引用
  faq: ['faq', 'home'],      // 首页也渲染 FAQ 区块
  notfound: ['notfound'],    // 根 404 只有英文一份
};

function localeTbdPages(pathStr, lang, site) {
  const ns = String(pathStr).split('.')[0];
  const routeKeys = PAGE_SCOPED_NS[ns];
  if (!routeKeys) return ['*'];
  const loc = (site.locales || []).find((l) => l.code === lang);
  const prefix = loc ? (loc.prefix || '') : '';
  const out = [];
  for (const rk of routeKeys) {
    if (rk === 'notfound') {
      // build.mjs 渲染 /404.html 时固定 lang = 'en'，其他语言的 notfound 不会被任何页面渲染
      if (lang === 'en') out.push('/404.html');
      continue;
    }
    const tpl = site.routes?.[rk];
    if (!tpl) return ['*'];           // 路由模板缺失时退回保守口径
    out.push(prefix + tpl);
  }
  return out;
}

function validateLocales(ctx, locales, site, products, industries) {
  const productSlugs = new Set((products || []).map((p) => p.slug));
  const industrySlugs = new Set((industries || []).map((i) => i.slug));
  const enKeys = new Set(Object.keys(locales.en || {}));

  // 期望的 page-key 集合（§5.5.7）
  const expectedSeoKeys = new Set([
    'home', 'products', 'industries', 'about', 'quality', 'faq', 'guides', 'contact', 'privacy', '404',
    ...[...industrySlugs].map((s) => `industry.${s}`),
    ...[...productSlugs].map((s) => `product.${s}`),
  ]);

  const localeDirMap = Object.fromEntries((site.locales || []).map((l) => [l.code, l.dir]));

  for (const lang of LANGS) {
    const L = locales[lang];
    const F = `content/locales/${lang}.json`;
    if (!L) { err(ctx, 'V01', F, '<root>', '语言包文件缺失'); continue; }

    // V09 顶层键白名单
    const allowedTop = new Set([...LOCALE_TOP_KEYS]);
    for (const k of Object.keys(L)) {
      if (allowedTop.has(k)) continue;
      if (k.startsWith('industry.') || k.startsWith('product.')) continue;
      err(ctx, 'V09', F, k,
        `顶层键 "${k}" 不在白名单内。允许值：${JSON.stringify(LOCALE_TOP_KEYS)} + industry.<slug> + product.<slug>`);
    }
    // 扁平键守卫：不得写成嵌套对象
    for (const k of ['industry', 'product']) {
      if (k in L) {
        err(ctx, 'V09', F, k,
          `"${k}" 必须是字面量扁平键（如 "product.<slug>"），不得作为嵌套对象出现`);
      }
    }

    // V10 五语键集合一致（以 en 为基准）
    if (lang !== 'en') {
      const keys = new Set(Object.keys(L));
      const missing = [...enKeys].filter((k) => !keys.has(k));
      const extra = [...keys].filter((k) => !enKeys.has(k));
      if (missing.length) {
        err(ctx, 'V10', F, '<root>',
          `相对 en.json 缺失顶层键：${JSON.stringify(missing)}`);
      }
      if (extra.length) {
        err(ctx, 'V10', F, '<root>',
          `相对 en.json 多余顶层键：${JSON.stringify(extra)}`);
      }
    }

    // V10 slug 集合一致
    const keys = Object.keys(L);
    const pk = keys.filter((k) => k.startsWith('product.'));
    const ik = keys.filter((k) => k.startsWith('industry.'));
    const extraP = pk.filter((k) => !productSlugs.has(k.slice('product.'.length)));
    const missP = [...productSlugs].filter((s) => !pk.includes(`product.${s}`));
    if (extraP.length) {
      err(ctx, 'V10', F, '<root>',
        `语言包存在 products.json 中没有的 product.<slug> 键：${JSON.stringify(extraP)}`);
    }
    if (missP.length) {
      err(ctx, 'V10', F, '<root>',
        `语言包缺失 product.<slug> 键：${JSON.stringify(missP.map((s) => `product.${s}`))}`);
    }
    const extraI = ik.filter((k) => !industrySlugs.has(k.slice('industry.'.length)));
    const missI = [...industrySlugs].filter((s) => !ik.includes(`industry.${s}`));
    if (extraI.length) {
      err(ctx, 'V10', F, '<root>',
        `语言包存在 industries.json 中没有的 industry.<slug> 键：${JSON.stringify(extraI)}`);
    }
    if (missI.length) {
      err(ctx, 'V10', F, '<root>',
        `语言包缺失 industry.<slug> 键：${JSON.stringify(missI.map((s) => `industry.${s}`))}`);
    }

    // V11 meta.lang / meta.dir
    if (L.meta?.lang !== lang) {
      err(ctx, 'V11', F, 'meta.lang',
        `meta.lang="${L.meta?.lang}" 必须等于文件名 "${lang}"`);
    }
    if (L.meta?.dir !== localeDirMap[lang]) {
      err(ctx, 'V11', F, 'meta.dir',
        `meta.dir="${L.meta?.dir}" 必须等于 site.json locales[].dir="${localeDirMap[lang]}"`);
    }

    // V12 seo page-key 齐全 + 非空
    const seo = L.seo || {};
    const missSeo = [...expectedSeoKeys].filter((k) => !(k in seo));
    if (missSeo.length) {
      err(ctx, 'V12', F, 'seo',
        `seo 缺 page-key：${JSON.stringify(missSeo)}`);
    }
    const extraSeo = Object.keys(seo).filter((k) => !expectedSeoKeys.has(k));
    if (extraSeo.length) {
      err(ctx, 'V12', F, 'seo',
        `seo 存在未知 page-key：${JSON.stringify(extraSeo)}`);
    }
    for (const [k, v] of Object.entries(seo)) {
      if (!v || typeof v.title !== 'string' || v.title.trim() === '') {
        err(ctx, 'V12', F, `seo.${k}.title`, `title 为空或缺失（实际 ${JSON.stringify(v?.title)}）`);
      }
      if (!v || typeof v.description !== 'string' || v.description.trim() === '') {
        err(ctx, 'V12', F, `seo.${k}.description`, `description 为空或缺失（实际 ${JSON.stringify(v?.description)}）`);
      }
      // V13 禁止 [TBD] / {{
      for (const f of ['title', 'description']) {
        const s = v?.[f];
        if (typeof s !== 'string') continue;
        if (s.includes(TBD)) {
          err(ctx, 'V13', F, `seo.${k}.${f}`, `含 [TBD]："${s}"`);
        }
        if (s.includes('{{')) {
          err(ctx, 'V13', F, `seo.${k}.${f}`, `含未解析令牌："${s}"`);
        }
      }
      // W04 长度
      if (typeof v?.title === 'string') {
        const len = [...v.title].length;
        if (len > SEO_TITLE_MAX[lang]) {
          warn(ctx, 'W04', F, `seo.${k}.title`,
            `title 长度 ${len} > ${SEO_TITLE_MAX[lang]} 上限（${lang}）`);
        }
      }
      if (typeof v?.description === 'string') {
        const len = [...v.description].length;
        if (len > SEO_DESC_MAX[lang]) {
          warn(ctx, 'W04', F, `seo.${k}.description`,
            `description 长度 ${len} > ${SEO_DESC_MAX[lang]} 上限（${lang}）`);
        }
      }
    }

    // V33 dict.packaging 已删除
    if (L.dict && 'packaging' in L.dict) {
      err(ctx, 'V33', F, 'dict.packaging',
        'dict.packaging 已删除（v2）—— 包装改为语言包 product.<slug>.packaging + packaging_detail');
    }
    // V42 products.spec_table 已删除
    if (L.products && 'spec_table' in L.products) {
      err(ctx, 'V42', F, 'products.spec_table',
        'products.spec_table 子对象已删除（v3）—— 表头改由 dict.spec_col_item / dict.spec_col_value / dict.spec_col_method 承担');
    }

    // V38 必备键
    const miss38 = [];
    for (const k of ATTRIBUTE_KEYS) {
      if (!L.products?.attributes || !(k in L.products.attributes)) miss38.push(`products.attributes.${k}`);
    }
    for (const k of DICT_STRING_KEYS) {
      if (!L.dict || !(k in L.dict)) miss38.push(`dict.${k}`);
    }
    for (const k of DOCUMENTS_KEYS) {
      if (!L.products?.documents || !(k in L.products.documents)) miss38.push(`products.documents.${k}`);
    }
    for (const k of ['product_template', 'industry_template']) {
      if (!L.contact?.context || !(k in L.contact.context)) miss38.push(`contact.context.${k}`);
    }
    if (!L.contact?.form || !('send_another' in L.contact.form)) miss38.push('contact.form.send_another');
    if (!L.nav || !('breadcrumb_collapse_label' in L.nav)) miss38.push('nav.breadcrumb_collapse_label');
    if (!L.products || !('empty_state' in L.products)) miss38.push('products.empty_state');
    for (const k of TABLE_KEYS) {
      if (!L.products?.table || !(k in L.products.table)) miss38.push(`products.table.${k}`);
    }
    if (miss38.length) {
      err(ctx, 'V38', F, '<root>', `缺少必备键：${JSON.stringify(miss38)}`);
    }

    // nav 键白名单（语言包侧）
    for (const k of Object.keys(L.nav || {})) {
      if (!NAV_KEYS.includes(k)) {
        err(ctx, 'V09', F, `nav.${k}`, `nav 键 "${k}" 不在白名单内。允许值：${JSON.stringify(NAV_KEYS)}`);
      }
    }

    // contact.form 57 键（第 31 批扩展）
    const formKeys = Object.keys(L.contact?.form || {});
    const missForm = CONTACT_FORM_KEYS.filter((k) => !formKeys.includes(k));
    if (missForm.length) {
      err(ctx, 'V38', F, 'contact.form', `contact.form 缺少键：${JSON.stringify(missForm)}`);
    }

    // V34 packaging / packaging_detail
    for (const p of products || []) {
      const o = L[`product.${p.slug}`];
      if (!o) continue;
      if (typeof o.packaging !== 'string' || o.packaging.trim() === '') {
        err(ctx, 'V34', F, `product.${p.slug}.packaging`, 'packaging 缺失或为空');
      } else {
        const len = [...o.packaging].length;
        if (len > 40) {
          err(ctx, 'V34', F, `product.${p.slug}.packaging`,
            `packaging 长度 ${len} > 40 字符上限（实际值 "${o.packaging}"）`);
        }
      }
      if (typeof o.packaging_detail !== 'string' || o.packaging_detail.trim() === '') {
        err(ctx, 'V34', F, `product.${p.slug}.packaging_detail`, 'packaging_detail 缺失或为空');
      }
      // product.<slug>.documents 5 键
      for (const k of PRODUCT_DOCUMENTS_KEYS) {
        if (!o.documents || !(k in o.documents)) {
          err(ctx, 'V38', F, `product.${p.slug}.documents.${k}`, '缺少键');
        }
      }
      // per-product attributes 覆盖键必须是 10 键子集
      for (const k of Object.keys(o.attributes || {})) {
        if (!ATTRIBUTE_KEYS.includes(k)) {
          warn(ctx, 'W-ATTR', F, `product.${p.slug}.attributes.${k}`,
            `per-product 属性覆盖键 "${k}" 不在 products.attributes 的 10 键内（拼写错误会静默失效）`);
        }
      }
      // product.<slug>.spec_value（§5.5，可选）：**逐项**覆盖，键必须是该产品 specs[].item
      const sv = o.spec_value;
      if (sv !== undefined) {
        if (typeof sv !== 'object' || sv === null || Array.isArray(sv)) {
          err(ctx, 'V10', F, `product.${p.slug}.spec_value`,
            `spec_value 必须是对象（item 枚举 → 覆盖值），实际 ${Array.isArray(sv) ? 'array' : typeof sv}`);
        } else {
          const itemSet = new Set((p.specs || []).map((s) => s.item));
          for (const [item, val] of Object.entries(sv)) {
            if (!itemSet.has(item)) {
              warn(ctx, 'W-SPECV', F, `product.${p.slug}.spec_value.${item}`,
                `覆盖键 "${item}" 不是该产品 specs[].item 的枚举值，覆盖会静默失效`);
              continue;
            }
            if (typeof val !== 'string' || val.trim() === '') {
              warn(ctx, 'W-SPECV', F, `product.${p.slug}.spec_value.${item}`,
                `覆盖值必须是非空字符串，实际 ${JSON.stringify(val)}（渲染按未覆盖处理）`);
              continue;
            }
            const orig = (p.specs || []).find((s) => s.item === item).value;
            if (NUMERIC_VALUE_RE.test(String(orig).trim())) {
              warn(ctx, 'W-SPECV', F, `product.${p.slug}.spec_value.${item}`,
                `原值 "${orig}" 是数值型限值；spec_value 只应覆盖含文字的限值，数值型必须保持 specs[].value 原样`);
            }
          }
        }
      }
    }

    // spec_value 覆盖项集合必须与 en 一致（缺项会让该语言静默回退英文原文）
    for (const p of products || []) {
      const enSv = locales.en?.[`product.${p.slug}`]?.spec_value;
      if (!enSv || typeof enSv !== 'object' || Array.isArray(enSv)) continue;
      const sv = L[`product.${p.slug}`]?.spec_value;
      const enSet = new Set(Object.keys(enSv));
      const set = new Set(sv && typeof sv === 'object' && !Array.isArray(sv) ? Object.keys(sv) : []);
      const miss = [...enSet].filter((k) => !set.has(k));
      const extra = [...set].filter((k) => !enSet.has(k));
      if (miss.length || extra.length) {
        warn(ctx, 'W-SPECV', F, `product.${p.slug}.spec_value`,
          `覆盖项集合与 en.json 不一致：缺 ${JSON.stringify(miss)}，多 ${JSON.stringify(extra)}`);
      }
    }

    // V14 / V15 / V16 / V17 / V40：遍历全部字符串
    walkStrings(L, '', (s, p) => {
      // V14 {{UPPER_SNAKE}}
      for (const m of s.matchAll(UPPER_TOKEN_RE)) {
        err(ctx, 'V14', F, p, `语言包禁止出现 {{UPPER_SNAKE}}：命中 ${m[0]}`);
      }
      // V16 {{site.x}} 指向不存在的路径
      for (const m of s.matchAll(SITE_TOKEN_RE)) {
        if (getPath(site, m[1]) === undefined) {
          err(ctx, 'V16', F, p, `令牌 ${m[0]} 指向 site.json 中不存在的路径 "site.${m[1]}"`);
        }
      }
      // V17 {{link:x}}
      for (const m of s.matchAll(LINK_TOKEN_RE)) {
        if (!['home', 'products', 'industries', 'about', 'quality', 'faq', 'contact', 'privacy'].includes(m[1])) {
          err(ctx, 'V17', F, p, `令牌 ${m[0]} 的 key 不在 nav 键白名单内`);
        }
      }
      // 上下文占位符只允许三个
      for (const m of s.matchAll(/\{\{([a-z][a-z0-9_]*)\}\}/g)) {
        if (!['count', 'product', 'industry'].includes(m[1])) {
          err(ctx, 'V17', F, p,
            `未知上下文占位符 ${m[0]}。允许值：{{count}} {{product}} {{industry}}`);
        }
      }
      // V15 硬编码邮箱 / 电话
      const em = EMAIL_RE.exec(s);
      if (em) {
        err(ctx, 'V15', F, p, `硬编码邮箱：命中 "${em[0]}"（必须用 {{site.contact.email}} 令牌）`);
      }
      if (/(phone|whatsapp|tel)/i.test(p)) {
        const ph = PHONE_RE.exec(s);
        if (ph) {
          err(ctx, 'V15', F, p, `硬编码电话：命中 "${ph[0]}"（必须用 {{site.contact.phone}} 令牌）`);
        }
      }
      // V40 未映射上下标
      for (const ch of scanSubSup(s)) {
        if (!(ch in SUB_MAP) && !(ch in SUP_MAP)) {
          err(ctx, 'V40', F, p,
            `出现映射表之外的 Unicode 上下标字符 "${ch}"（${codePoint(ch)}）—— 建议补进 §5.8.4 映射表`);
        }
      }
    });

    // W01 TBD 收集（语言包）
    walkStrings(L, '', (s, p) => {
      if (s.includes(TBD)) ctx.tbd.push({ file: F, path: p, value: s, lang, pages: localeTbdPages(p, lang, site) });
    });

    // W03 非英文 product.<slug>.name 与英文相同
    if (lang !== 'en') {
      for (const p of products || []) {
        const a = locales.en?.[`product.${p.slug}`]?.name;
        const b = L[`product.${p.slug}`]?.name;
        if (a && b && a === b) {
          warn(ctx, 'W03', F, `product.${p.slug}.name`, `与英文完全相同（疑似漏译）："${a}"`);
        }
      }
    }

    // W10 notfound 缺失
    if (!L.notfound) {
      warn(ctx, 'W10', F, 'notfound', 'notfound 缺失（仅 en 必填；其他语言可省略）');
    }

    // W08 行业 FAQ 缺失
    for (const s of industrySlugs) {
      const ind = L[`industry.${s}`];
      if (!ind?.faq?.items) {
        warn(ctx, 'W08', F, `industry.${s}.faq.items`, '行业 FAQ 缺省 —— 该区块整块不渲染');
      }
    }
  }
}

// ---------------------------------------------------------------------------
// V18 枚举覆盖 + W14 死键
// ---------------------------------------------------------------------------
function validateEnums(ctx, products, locales) {
  const used = { appearance: new Set(), grade: new Set(), spec_item: new Set(), moq: new Set() };
  for (const p of products || []) {
    used.appearance.add(p.appearance);
    used.moq.add(p.moq);
    for (const g of p.grades || []) used.grade.add(g);
    for (const s of p.specs || []) used.spec_item.add(s.item);
  }
  for (const lang of LANGS) {
    const L = locales[lang];
    const F = `content/locales/${lang}.json`;
    if (!L?.dict) continue;
    for (const type of DICT_OBJECT_KEYS) {
      const dict = L.dict[type] || {};
      const miss = [...used[type]].filter((v) => !(v in dict));
      if (miss.length) {
        err(ctx, 'V18', F, `dict.${type}`,
          `products.json 实际使用的枚举值在 ${lang} 的 dict.${type} 中缺失：${JSON.stringify(miss.sort())}`);
      }
      const dead = Object.keys(dict).filter((k) => !used[type].has(k));
      if (dead.length) {
        warn(ctx, 'W14', F, `dict.${type}`,
          `dict.${type} 存在 products.json 未使用的死键：${JSON.stringify(dead.sort())}`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 跨文件一致性
// ---------------------------------------------------------------------------
function validateCrossSite(ctx, site, locales, formal) {
  const F = 'content/site.json';
  // V26 form.fields[].label_key / placeholder_key / hint_key / error_key 必须在五语都存在
  for (const [i, f] of (site.form?.fields || []).entries()) {
    for (const kf of ['label_key', 'placeholder_key', 'hint_key', 'error_key']) {
      const key = f[kf];
      if (!key) continue;
      for (const lang of LANGS) {
        if (getPath(locales[lang], key) === undefined) {
          err(ctx, 'V26', F, `form.fields[${i}].${kf}`,
            `字段 "${f.name}" 的 ${kf}="${key}" 在 ${lang}.json 中不存在`);
        }
      }
    }
  }
  // business_hours_key
  const bhk = site.contact?.business_hours_key;
  if (bhk) {
    for (const lang of LANGS) {
      if (getPath(locales[lang], bhk) === undefined) {
        err(ctx, 'V26', F, 'contact.business_hours_key',
          `business_hours_key="${bhk}" 在 ${lang}.json 中不存在`);
      }
    }
  }
  // locales[] 与语言包文件一一对应
  const siteLangs = (site.locales || []).map((l) => l.code);
  for (const l of LANGS) {
    if (!siteLangs.includes(l)) {
      err(ctx, 'V20', F, 'locales[]', `content/locales/${l}.json 存在但 site.locales[] 中没有 ${l}`);
    }
  }
  for (const l of siteLangs) {
    if (!LANGS.includes(l)) {
      err(ctx, 'V20', F, 'locales[]', `site.locales[] 中的 ${l} 没有对应语言包文件`);
    }
  }
  void formal;
}

// ---------------------------------------------------------------------------
// 报告格式化
// ---------------------------------------------------------------------------
export function formatErrors(errors) {
  return errors.map((e) =>
    `  [${e.rule}] ${e.file}${e.path ? ` · ${e.path}` : ''}\n        ${e.msg}`);
}
export function formatWarnings(warnings) {
  return warnings.map((w) =>
    `  [${w.rule}] ${w.file}${w.path ? ` · ${w.path}` : ''}\n        ${w.msg}`);
}
