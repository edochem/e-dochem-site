// header.mjs — 页头（skip link / 品牌 / 主导航 / 语言切换器 / 主 CTA / 移动端面板）
import { esc, fmt } from '../build/render.mjs';
import { uiIcon } from '../build/icons.mjs';
import { HEADER_NAV_KEYS } from '../build/contract.mjs';

/**
 * 单一 <nav> 地标同时承载桌面横向导航与移动端全屏面板（避免出现两个未区分的 nav 地标）。
 * 主 CTA 常驻页头，不收进汉堡菜单（site-spec §6.2「转化入口不能被折叠」）。
 */
export function header(P) {
  const { i18n, site, lang, routes, navCurrentKey } = P;
  const navByKey = Object.fromEntries(site.nav.map((n) => [n.key, n]));
  const ctaKey = site.nav_cta || 'contact';
  const homeHref = routes.navPath('home', lang);
  const ctaHref = routes.navPath(ctaKey, lang);

  const desktopItems = HEADER_NAV_KEYS.filter((k) => navByKey[k]).map((k) => {
    const href = routes.navPath(k, lang);
    const current = navCurrentKey === k ? ' aria-current="page"' : '';
    return `<li class="site-nav__item"><a class="site-nav__link" href="${esc(href)}"${current}>${fmt(i18n.t(`nav.${k}`))}</a></li>`;
  }).join('');

  const mobileNavItems = HEADER_NAV_KEYS.filter((k) => navByKey[k]).map((k) => {
    const href = routes.navPath(k, lang);
    const current = navCurrentKey === k ? ' aria-current="page"' : '';
    return `<li class="mobile-nav__item"><a class="mobile-nav__link" href="${esc(href)}"${current}>${fmt(i18n.t(`nav.${k}`))}</a></li>`;
  }).join('');

  const langItems = site.locales.map((l) => {
    const href = P.switchPaths[l.code];
    const current = l.code === lang ? ' aria-current="true"' : '';
    return `<a class="lang-switcher__item" href="${esc(href)}" lang="${esc(l.code)}" hreflang="${esc(l.code)}"${current}>` +
      `${esc(P.localeLabels[l.code])}<span class="lang-switcher__item-code">${esc(l.code.toUpperCase())}</span></a>`;
  }).join('');

  const mobileLangItems = site.locales.map((l) => {
    const href = P.switchPaths[l.code];
    const current = l.code === lang ? ' aria-current="true"' : '';
    return `<a class="mobile-nav__lang-link" href="${esc(href)}" lang="${esc(l.code)}" hreflang="${esc(l.code)}"${current}>` +
      `${esc(P.localeLabels[l.code])}<span class="mobile-nav__lang-code">${esc(l.code.toUpperCase())}</span></a>`;
  }).join('');

  const email = site.contact?.email || '';
  const emailIsPlaceholder = /^\{\{[A-Z][A-Z0-9_]*\}\}$/.test(email);

  return `<a class="skip-link" href="#main">${fmt(i18n.t('nav.skip_to_content'))}</a>
<header class="site-header">
  <nav class="header-nav" aria-label="${esc(i18n.t('nav.main_nav_label'))}">
    <div class="container site-header__inner">
      <a class="brand" href="${esc(homeHref)}" aria-label="${esc(site.brand.name)}">
        <img class="brand__logo" src="${esc(site.brand.logo)}" alt="${esc(site.brand.name)}" width="52" height="48" decoding="async">
      </a>
      <div class="site-nav">
        <ul class="site-nav__list">${desktopItems}</ul>
      </div>
      <div class="header-actions">
        <div class="lang-switcher" data-lang-switcher>
          <button type="button" class="lang-switcher__btn" data-lang-btn aria-haspopup="true" aria-expanded="false" aria-controls="lang-panel" aria-label="${esc(i18n.t('nav.lang_switch_label'))}">
            ${uiIcon('globe', 20)}
            <span class="lang-switcher__code">${esc(lang.toUpperCase())}</span>
            ${uiIcon('chevron-down', 16)}
          </button>
          <div class="lang-switcher__panel" id="lang-panel" data-lang-panel hidden>${langItems}</div>
        </div>
        <a class="btn btn--primary btn--md header-cta" href="${esc(ctaHref)}">${fmt(i18n.t('nav.cta'))}</a>
        <button type="button" class="nav-toggle" data-nav-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="${esc(i18n.t('nav.menu_open'))}" data-label-open="${esc(i18n.t('nav.menu_open'))}" data-label-close="${esc(i18n.t('nav.menu_close'))}">
          <span class="nav-toggle__code">${esc(lang.toUpperCase())}</span>
          <span class="nav-toggle__icon">${uiIcon('menu', 24)}</span>
        </button>
      </div>
    </div>
    <div class="mobile-nav" id="mobile-nav">
      <div class="container mobile-nav__inner">
        <div class="mobile-nav__cta">
          <a class="btn btn--primary btn--block" href="${esc(ctaHref)}">${fmt(i18n.t('nav.cta'))}</a>
        </div>
        <ul class="mobile-nav__list">${mobileNavItems}</ul>
        <div class="mobile-nav__langs">
          <p class="mobile-nav__langs-title">${fmt(i18n.t('nav.lang_switch_label'))}</p>
          ${mobileLangItems}
        </div>
        ${emailIsPlaceholder ? '' : `<p class="mobile-nav__email"><a class="bidi-ltr" dir="ltr" href="mailto:${esc(email)}">${esc(email)}</a></p>`}
      </div>
    </div>
  </nav>
</header>`;
}
