// routes.mjs — 路由解析与 URL 构造（语言前缀 + 路由模板 + 尾斜杠）

/**
 * @param {object} site site.json
 */
export function makeRoutes(site) {
  const locales = site.locales;
  const defaultLang = locales.find((l) => l.default).code;
  const prefixOf = Object.fromEntries(locales.map((l) => [l.code, l.prefix || '']));
  const dirOf = Object.fromEntries(locales.map((l) => [l.code, l.dir]));
  const codes = locales.map((l) => l.code);
  const base = site.seo.canonical_base; // 可能为占位符，构建期原样输出

  /** 语言内相对路径（根绝对路径，带尾斜杠） */
  function path(routeKey, params = {}, lang = defaultLang) {
    let tpl = site.routes[routeKey];
    if (!tpl) throw new Error(`routes.${routeKey} 不存在`);
    for (const [k, v] of Object.entries(params)) {
      tpl = tpl.replace(`{${k}}`, v);
    }
    const p = prefixOf[lang] || '';
    if (tpl === '/') return p === '' ? '/' : `${p}/`;
    return `${p}${tpl}`;
  }

  /** 绝对 URL（canonical / hreflang / sitemap） */
  function abs(routeKey, params = {}, lang = defaultLang) {
    const p = path(routeKey, params, lang);
    return base + (p === '/' ? '/' : p);
  }

  /** 当前语言下某个 nav key 对应的路径 */
  function navPath(navKey, lang) {
    return path(navKey, {}, lang);
  }

  /** 五语 URL 映射表（同一 routeKey + params 的五种语言版本） */
  function alternates(routeKey, params = {}) {
    const out = {};
    for (const c of codes) out[c] = abs(routeKey, params, c);
    return out;
  }

  /** 同一页面的五语相对路径（语言切换器用，保持在同一页面） */
  function switchPaths(routeKey, params = {}) {
    const out = {};
    for (const c of codes) out[c] = path(routeKey, params, c);
    return out;
  }

  return {
    base, codes, defaultLang, prefixOf, dirOf, path, abs, navPath, alternates, switchPaths,
  };
}
