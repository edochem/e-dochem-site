// footer.mjs — 页脚（design-spec §7.12，深底）
import { esc, fmt } from '../build/render.mjs';
import { socialIcon, uiIcon } from '../build/icons.mjs';

const isPlaceholder = (v) => typeof v === 'string' && /\{\{[A-Z][A-Z0-9_]*\}\}/.test(v);

export function footer(P) {
  const { i18n, site, lang, routes } = P;
  const navByKey = Object.fromEntries(site.nav.map((n) => [n.key, n]));
  const navKeys = ['home', 'products', 'industries', 'about', 'quality', 'guides', 'faq', 'contact', 'privacy'];

  const navLinks = navKeys.filter((k) => navByKey[k]).map((k) => {
    const href = routes.navPath(k, lang);
    return `<li><a class="site-footer__link" href="${esc(href)}">${fmt(i18n.t(`nav.${k}`))}</a></li>`;
  }).join('');

  const langLinks = site.locales.map((l) => {
    const href = P.switchPaths[l.code];
    const current = l.code === lang ? ' aria-current="true"' : '';
    return `<li><a class="site-footer__link" href="${esc(href)}" lang="${esc(l.code)}" hreflang="${esc(l.code)}"${current}>${esc(P.localeLabels[l.code])}</a></li>`;
  }).join('');

  // 联系栏升级（参考 CCC 页脚「图标 + 用途标签」层次）：
  // 邮箱带用途标签、电话/WhatsApp/地址/办公时间各带图标；占位符项不渲染
  const t = (k) => i18n.opt(k);
  const emailLabel = t('footer.contact_email_label') || '';
  const phoneLabel = t('footer.contact_phone_label') || '';
  const whatsappLabel = t('footer.contact_whatsapp_label') || '';
  const wechatLabel = t('footer.contact_wechat_label') || '';
  const addressLabel = t('footer.contact_address_label') || '';
  const hoursLabel = t('footer.contact_hours_label') || '';

  const contactItems = [];
  const email = site.contact?.email || '';
  if (email) {
    const href = isPlaceholder(email) ? null : `mailto:${email}`;
    contactItems.push(
      `<li class="site-footer__contact-item">${uiIcon('mail', 16)}<span class="site-footer__contact-text">` +
      `${emailLabel ? `<span class="site-footer__contact-label">${fmt(emailLabel)}</span>` : ''}` +
      (href
        ? `<a class="site-footer__link bidi-ltr" dir="ltr" href="${esc(href)}">${esc(email)}</a>`
        : `<span class="site-footer__link bidi-ltr" dir="ltr">${esc(email)}</span>`) +
      `</span></li>`);
  }
  const phone = site.contact?.phone || '';
  if (phone && !isPlaceholder(phone)) {
    const tel = phone.replace(/[^\d+]/g, '');
    contactItems.push(
      `<li class="site-footer__contact-item">${uiIcon('phone', 16)}<span class="site-footer__contact-text">` +
      `${phoneLabel ? `<span class="site-footer__contact-label">${fmt(phoneLabel)}</span>` : ''}` +
      `<a class="site-footer__link bidi-ltr" dir="ltr" href="tel:${esc(tel)}">${esc(phone)}</a></span></li>`);
  }
  const wa = site.contact?.whatsapp || '';
  if (wa && !isPlaceholder(wa)) {
    const num = wa.replace(/[^\d]/g, '');
    contactItems.push(
      `<li class="site-footer__contact-item">${socialIcon('whatsapp', 16)}<span class="site-footer__contact-text">` +
      `${whatsappLabel ? `<span class="site-footer__contact-label">${fmt(whatsappLabel)}</span>` : ''}` +
      `<a class="site-footer__link bidi-ltr" dir="ltr" href="https://wa.me/${esc(num)}">${esc(wa)}</a></span></li>`);
  }
  const wechat = site.contact?.wechat || '';
  if (wechat && !isPlaceholder(wechat)) {
    contactItems.push(
      `<li class="site-footer__contact-item">${socialIcon('wechat', 16)}<span class="site-footer__contact-text">` +
      `${wechatLabel ? `<span class="site-footer__contact-label">${fmt(wechatLabel)}</span>` : ''}` +
      `<span class="site-footer__contact-value bidi-ltr" dir="ltr">${esc(wechat)}</span></span></li>`);
  }
  const address = site.contact?.address || '';
  if (address) {
    contactItems.push(
      `<li class="site-footer__contact-item">${uiIcon('pin', 16)}<span class="site-footer__contact-text">` +
      `${addressLabel ? `<span class="site-footer__contact-label">${fmt(addressLabel)}</span>` : ''}` +
      `<span class="site-footer__contact-value bidi-ltr" dir="ltr">${esc(address)}</span></span></li>`);
  }
  const hours = site.contact?.business_hours_key ? t(site.contact.business_hours_key) : '';
  if (hours && !isPlaceholder(hours) && hours !== '[TBD]') {
    contactItems.push(
      `<li class="site-footer__contact-item">${uiIcon('clock', 16)}<span class="site-footer__contact-text">` +
      `${hoursLabel ? `<span class="site-footer__contact-label">${fmt(hoursLabel)}</span>` : ''}` +
      `<span class="site-footer__contact-value">${fmt(hours)}</span></span></li>`);
  }
  for (const s of site.social || []) {
    if (!s.href || isPlaceholder(s.href)) continue; // 占位 / 空串 → 该条不渲染
    contactItems.push(
      `<li class="site-footer__contact-item"><a class="site-footer__link" href="${esc(s.href)}" rel="noopener noreferrer">` +
      `${socialIcon(s.icon, 20)}<span>${esc(s.label)}</span></a></li>`);
  }

  const icp = site.legal?.icp || '';

  return `<footer class="site-footer">
  <div class="container">
    <div class="site-footer__grid">
      <div>
        <span class="site-footer__brand">
          <img class="site-footer__logo" src="${esc(site.brand.logo_dark || site.brand.logo)}" alt="${esc(site.brand.name)}" width="52" height="48" decoding="async">
        </span>
        <p class="site-footer__tagline">${fmt(i18n.t('footer.tagline'))}</p>
      </div>
      <nav aria-labelledby="footer-nav-title">
        <p class="site-footer__title" id="footer-nav-title">${fmt(i18n.t('footer.nav_title'))}</p>
        <ul>${navLinks}</ul>
      </nav>
      <div>
        <p class="site-footer__title">${fmt(i18n.t('footer.contact_title'))}</p>
        <ul>${contactItems.join('')}</ul>
      </div>
      <nav aria-labelledby="footer-lang-title">
        <p class="site-footer__title" id="footer-lang-title">${fmt(i18n.t('footer.lang_title'))}</p>
        <ul>${langLinks}</ul>
      </nav>
    </div>
    <div class="site-footer__bottom">
      <p class="site-footer__legal">${fmt(i18n.t('footer.copyright'))}</p>
      <p class="site-footer__legal">${fmt(i18n.t('footer.legal_note'))}</p>
      ${icp ? `<p class="site-footer__legal">${esc(icp)}</p>` : ''}
    </div>
  </div>
</footer>`;
}
