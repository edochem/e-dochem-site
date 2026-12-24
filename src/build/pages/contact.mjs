// contact.mjs — 联系与询盘（site-spec §3.1，全站唯一转化终点）
import { esc, fmt } from '../render.mjs';
import { breadcrumb } from '../../components/blocks.mjs';
import { inquiryForm } from '../../components/form.mjs';
import * as S from '../schema.mjs';

const isPlaceholder = (v) => typeof v === 'string' && /\{\{[A-Z][A-Z0-9_]*\}\}$/.test(v);

export function contactPage(P) {
  const { i18n, routes, lang, site } = P;
  const C = i18n.get('contact');

  const channels = [];
  const email = site.contact?.email || '';
  if (email) {
    channels.push({
      label: i18n.t('contact.channels.email_label'),
      value: isPlaceholder(email)
        ? `<span class="bidi-ltr" dir="ltr">${esc(email)}</span>`
        : `<a class="bidi-ltr" dir="ltr" href="mailto:${esc(email)}">${esc(email)}</a>`,
    });
  }
  const phone = site.contact?.phone || '';
  if (phone && !isPlaceholder(phone)) {
    channels.push({
      label: i18n.t('contact.channels.phone_label'),
      value: `<a class="bidi-ltr" dir="ltr" href="tel:${esc(phone.replace(/[^\d+]/g, ''))}">${esc(phone)}</a>`,
    });
  }
  const wa = site.contact?.whatsapp || '';
  if (wa && !isPlaceholder(wa)) {
    channels.push({
      label: i18n.t('contact.channels.whatsapp_label'),
      value: `<a class="bidi-ltr" dir="ltr" href="https://wa.me/${esc(wa.replace(/[^\d]/g, ''))}">${esc(wa)}</a>`,
    });
  }
  const wechat = site.contact?.wechat || '';
  if (wechat && !isPlaceholder(wechat)) {
    channels.push({
      label: i18n.t('contact.channels.wechat_label'),
      value: `<span class="bidi-ltr" dir="ltr">${esc(wechat)}</span>`,
    });
  }
  const address = site.contact?.address || '';
  if (address) {
    channels.push({
      label: i18n.t('contact.channels.address_label'),
      value: `<span class="bidi-ltr" dir="ltr">${esc(address)}</span>`,
    });
  }
  const hoursKey = site.contact?.business_hours_key || 'contact.channels.hours_value';
  const hours = i18n.t(hoursKey);
  if (hours && hours !== '[TBD]') {
    channels.push({ label: i18n.t('contact.channels.hours_label'), value: fmt(hours) });
  }

  const channelsHtml = '';

  const nextSteps = `<section class="section section--surface">
  <div class="container">
    <div class="section__head"><h2>${fmt(i18n.t('contact.next_steps.h2'))}</h2></div>
    <div class="next-steps">${C.next_steps.items.map((it) =>
      `<div class="next-steps__item"><h3 class="next-steps__title">${fmt(it.title)}</h3>` +
      `<p class="next-steps__text">${fmt(it.text)}</p></div>`).join('')}</div>
    <p class="spec-note">${fmt(i18n.t('contact.channels.response_note'))}</p>
  </div>
</section>`;

  const body = `${breadcrumb(P, P.breadcrumbItems)}
<div class="page-head"><div class="container">
  <h1>${fmt(i18n.t('contact.h1'))}</h1>
  <p class="lead">${fmt(i18n.t('contact.intro'))}</p>
</div></div>
<section class="section"><div class="container">
  <div class="contact-layout">
    <div class="contact-layout__main">
      ${inquiryForm(P)}
    </div>
    <aside class="contact-layout__aside">
      <h2>${fmt(i18n.t('contact.channels.h2'))}</h2>
      <div class="channels">${channels.map((c) =>
        `<div class="channel"><p class="channel__label">${fmt(c.label)}</p>` +
        `<p class="channel__value">${c.value}</p></div>`).join('')}</div>
      <p class="spec-note">${fmt(i18n.t('contact.channels.response_note'))}</p>
    </aside>
  </div>
</div></section>
${nextSteps}
${channelsHtml}`;

  const jsonLd = S.serialize(S.buildGraph(P.schemaTypes, {
    ContactPage: () => S.contactPage(i18n.t('contact.h1'), P.canonical, lang, i18n.t('contact.intro'), site),
    BreadcrumbList: () => S.breadcrumb(P.breadcrumbItems),
  }));

  void routes;
  return { body, jsonLd };
}
