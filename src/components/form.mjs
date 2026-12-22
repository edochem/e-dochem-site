// form.mjs — 询盘表单（site-spec §5.6 / design-spec §7.4）
import { esc, fmt } from '../build/render.mjs';
import { uiIcon } from '../build/icons.mjs';
import { FIELD_RULES } from '../build/contract.mjs';

const isPlaceholder = (v) => typeof v === 'string' && /\{\{[A-Z][A-Z0-9_]*\}\}$/.test(v);

export function inquiryForm(P) {
  const { i18n, site, lang, routes, data } = P;
  const F = site.form;
  const form = i18n.get('contact.form');
  const t = (k) => i18n.t(`contact.form.${k}`);
  const contactHref = routes.navPath('contact', lang);
  const successRedirect = routes.path('contact', {}, lang) + '?sent=1';

  // ---- 产品下拉：按主行业分组，跨行业产品只出现一次（§5.6.1 第 6 条） ----
  const indByOrder = [...data.industries].sort((a, b) => a.order - b.order);
  const groups = new Map();
  for (const ind of indByOrder) groups.set(ind.slug, []);
  for (const p of data.publishedProducts) {
    const primary = p.industries[0];
    if (!groups.has(primary)) groups.set(primary, []);
    groups.get(primary).push(p);
  }
  const optgroups = [...groups.entries()]
    .filter(([, list]) => list.length > 0)
    .map(([slug, list]) => {
      const label = i18n.t(`industry.${slug}.name`);
      const opts = list.map((p) => {
        const name = i18n.t(`product.${p.slug}.name`);
        return `<option value="${esc(p.slug)}" data-name="${esc(name)}">${esc(name)}</option>`;
      }).join('');
      return `<optgroup label="${esc(label)}">${opts}</optgroup>`;
    }).join('');

  // ---- 字段 ----
  const fieldByName = Object.fromEntries(F.fields.map((f) => [f.name, f]));
  // data-* 属性里的纯文本：{{site.*}} 与 {{link:*}} 都要在构建期解析掉，否则产物会残留
  // {{ }}（V35）。{{link:x}} 在纯文本语境下退化为该 nav 的标签文案。
  const plain = (str, sourceKey) => {
    let s = String(str);
    s = s.replace(/\{\{site\.([A-Za-z0-9_.]+)\}\}/g, (m, p) => {
      const v = p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), site);
      if (v === undefined) throw new Error(`[V16] ${sourceKey} 的令牌 ${m} 指向 site.json 中不存在的路径`);
      return String(v);
    });
    s = s.replace(/\{\{link:([a-z0-9_]+)\}\}/g, (m, k) => i18n.t(`nav.${k}`));
    return s;
  };
  const msgAttrs = Object.keys(form)
    .map((k) => ` data-msg-${k}="${esc(plain(form[k], `contact.form.${k}`))}"`)
    .join('');
  // 上下文模板只在 data 属性里作为「JS 模板」使用：构建期把 {{product}} / {{industry}}
  // 换成 %PRODUCT% / %INDUSTRY% 哨兵，产物中不残留 {{ }}（V35），由 app.js 在预填时替换。
  const ctxTpl = (key, sentinel) =>
    esc(String(i18n.raw(key)).replace(/\{\{(product|industry)\}\}/g, sentinel));

  const indNames = data.industries
    .map((i) => ` data-industry-name-${esc(i.slug)}="${esc(i18n.t(`industry.${i.slug}.name`))}"`)
    .join('');

  function fieldWrap(name, inner, full) {
    const f = fieldByName[name];
    const rule = FIELD_RULES[name] || {};
    const id = `f-${name}`;
    const labelText = i18n.t(f.label_key);
    const req = f.required
      ? `<span class="field__req" aria-hidden="true">${esc(t('required_mark'))}</span>`
      : `<span class="field__opt">${esc(t('optional_mark'))}</span>`;
    const errKey = f.error_key ? f.error_key.split('.').pop() : `error_${name}`;
    const errId = `${id}-error`;
    return `<div class="field${full ? ' field--full' : ''}">
  <label class="field__label" for="${esc(id)}">${fmt(labelText)}${req}</label>
  ${inner}
  <p class="field__error" id="${esc(errId)}" hidden>${uiIcon('alert-circle', 16)}<span data-error-text></span></p>
</div>`;
  }

  function controlAttrs(name) {
    const f = fieldByName[name];
    const rule = FIELD_RULES[name] || {};
    const id = `f-${name}`;
    const a = [`id="${esc(id)}"`, `name="${esc(name)}"`];
    if (f.autocomplete) a.push(`autocomplete="${esc(f.autocomplete)}"`);
    if (f.required) { a.push('required'); a.push('aria-required="true"'); }
    if (rule.min) a.push(`data-min="${rule.min}"`);
    if (rule.max) a.push(`data-max="${rule.max}"`);
    if (rule.pattern) a.push(`data-pattern="${esc(rule.pattern)}"`);
    const errKey = f.error_key ? f.error_key.split('.').pop() : `error_${name}`;
    a.push(`data-error-key="${esc(errKey)}"`);
    a.push(`data-label="${esc(plain(i18n.raw(f.label_key), f.label_key))}"`);
    return a.join(' ');
  }

  function placeholder(name) {
    const f = fieldByName[name];
    if (!f.placeholder_key) return '';
    return ` placeholder="${esc(i18n.t(f.placeholder_key))}"`;
  }

  function hint(name) {
    const f = fieldByName[name];
    if (!f.hint_key) return '';
    return `<p class="field__hint">${fmt(i18n.t(f.hint_key))}</p>`;
  }

  const textField = (name) => {
    const f = fieldByName[name];
    const dir = name === 'email' || name === 'phone_or_whatsapp' ? ' dir="ltr"' : '';
    return fieldWrap(name,
      `<input class="field__control" type="${esc(f.type)}"${dir} ${controlAttrs(name)}${placeholder(name)}>` +
      hint(name));
  };

  const selectField = () => fieldWrap('product',
    `<div class="select-wrap"><select class="field__control" ${controlAttrs('product')}${placeholder('product')}>` +
    `<option value="">${esc(t('product_none'))}</option>${optgroups}</select></div>`);

  const textareaField = () => fieldWrap('message',
    `<textarea class="field__control" rows="4" ${controlAttrs('message')}${placeholder('message')}></textarea>`, true);

  const consentField = () => {
    const f = fieldByName.consent;
    const id = 'f-consent';
    return `<div class="checkbox-field field">
  <label class="checkbox-label" for="${esc(id)}">
    <input type="checkbox" ${controlAttrs('consent')}>
    <span>${i18n.tHtml(f.label_key)}<span class="field__req" aria-hidden="true">${esc(t('required_mark'))}</span></span>
  </label>
  <p class="field__error" id="f-consent-error" hidden>${uiIcon('alert-circle', 16)}<span data-error-text></span></p>
</div>`;
  };

  const hpName = F.honeypot || 'website';
  const honeypot = `<div class="hp" aria-hidden="true">
  <label for="f-${esc(hpName)}">${esc(t('honeypot_label'))}</label>
  <input type="text" id="f-${esc(hpName)}" name="${esc(hpName)}" tabindex="-1" autocomplete="off">
</div>`;

  const endpoint = F.endpoint;
  const subjectTpl = (F.subject_template || 'Inquiry — {{company}} ({{country}}) — {{product_or_industry}}')
    // site.json 的 subject_template 是第四类占位（§5.6.2），同样换成哨兵，产物不残留 {{ }}
    .replace(/\{\{company\}\}/g, '%COMPANY%')
    .replace(/\{\{country\}\}/g, '%COUNTRY%')
    .replace(/\{\{product_or_industry\}\}/g, '%PRODUCT_OR_INDUSTRY%');

  const emailFallback = isPlaceholder(site.contact?.email)
    ? ''
    : `<p id="form-alert-fallback" hidden><a class="bidi-ltr" dir="ltr" href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></p>`;

  const nextSteps = i18n.get('contact.next_steps');

  return `<div class="form-context" id="form-context" aria-live="polite" hidden></div>
<div class="alert alert--form alert--danger" id="form-alert" role="alert" aria-live="assertive" tabindex="-1" hidden>
  <span class="alert__icon" id="form-alert-icon">${uiIcon('alert-circle', 20)}</span>
  <div class="alert__body">
    <p id="form-alert-text"></p>
    <ul class="alert__list" id="form-alert-list" hidden></ul>
    ${emailFallback}
  </div>
</div>
<form class="inquiry-form" id="inquiry-form" method="post" action="${esc(endpoint)}" enctype="application/x-www-form-urlencoded" novalidate
  data-endpoint="${esc(endpoint)}" data-min-time="2000" data-rate-limit="60000" data-timeout="10000"
  data-subject-template="${esc(subjectTpl)}"
  data-industries="${esc(data.industries.map((i) => i.slug).join(','))}"
  data-msg-context-product="${ctxTpl('contact.context.product_template', '%PRODUCT%')}"
  data-msg-context-industry="${ctxTpl('contact.context.industry_template', '%INDUSTRY%')}"
  ${indNames}${msgAttrs}>
  <input type="hidden" name="_subject" value="">
  <input type="hidden" name="_next" value="${esc(successRedirect)}">
  <input type="hidden" name="_lang" value="${esc(lang)}">
  <input type="hidden" name="_source_page" value="${esc(contactHref)}">
  <input type="hidden" name="_source_industry" value="">
  <input type="hidden" name="form_loaded_at" value="">
  ${honeypot}
  ${textField('name')}
  ${textField('company')}
  ${textField('country')}
  ${textField('email')}
  ${textField('phone_or_whatsapp')}
  ${selectField()}
  ${textField('quantity')}
  ${textField('grade_or_spec')}
  ${textareaField()}
  ${consentField()}
  <div class="form-actions">
    <button type="submit" class="btn btn--primary" data-submit aria-busy="false">
      <span class="btn-spinner" aria-hidden="true"></span>
      <span data-submit-label>${esc(t('submit'))}</span>
    </button>
  </div>
</form>
<div class="success-panel" id="form-success" tabindex="-1" hidden>
  <span class="success-panel__icon">${uiIcon('check', 32)}</span>
  <p class="success-panel__text">${fmt(t('success'))}</p>
  <div class="success-panel__steps">
    <p class="success-panel__title">${fmt(nextSteps.h2)}</p>
    <ol>${nextSteps.items.map((it) => `<li><strong>${fmt(it.title)}</strong> — ${fmt(it.text)}</li>`).join('')}</ol>
  </div>
  <div class="success-panel__actions">
    <button type="button" class="btn btn--secondary btn--md" id="form-send-another">${fmt(t('send_another'))}</button>
  </div>
</div>`;
}
