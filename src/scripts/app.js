/* ==========================================================================
   app.js — 导航 / 语言切换 / 询盘表单（零依赖，原生 JS）
   约束：不得使用 style 属性；样式切换一律走 class / hidden 属性 / CSSOM。
   页面主体不依赖 JS 即可完整阅读（SEO 与无障碍要求）。
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  root.classList.add('js');

  /* ------------------------------------------------------------------ */
  /* 1. 移动端导航面板（design-spec §6.4）                               */
  /* ------------------------------------------------------------------ */
  function initMobileNav() {
    var toggle = doc.querySelector('[data-nav-toggle]');
    var panel = doc.getElementById('mobile-nav');
    if (!toggle || !panel) return;

    var openLabel = toggle.getAttribute('data-label-open') || '';
    var closeLabel = toggle.getAttribute('data-label-close') || '';

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? closeLabel : openLabel);
      panel.classList.toggle('is-open', open);
      root.classList.toggle('nav-open', open);
      doc.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        var first = panel.querySelector('a, button');
        if (first) first.focus();
      } else {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    panel.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && toggle.getAttribute('aria-expanded') === 'true') {
        // 跳转即关闭（不还焦，避免打断导航）
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', openLabel);
        panel.classList.remove('is-open');
        root.classList.remove('nav-open');
        doc.body.style.overflow = '';
      }
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (toggle.getAttribute('aria-expanded') === 'true') {
        e.preventDefault();
        setOpen(false);
      }
    });

    // 焦点 trap：面板打开期间 Tab 循环
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      var focusables = Array.prototype.slice.call(
        panel.querySelectorAll('a[href], button:not([disabled])')
      ).filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && doc.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && doc.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // 视口放大到 ≥1024px 自动关闭
    var mq = window.matchMedia('(min-width: 1024px)');
    var onChange = function (ev) {
      if (ev.matches && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', openLabel);
        panel.classList.remove('is-open');
        root.classList.remove('nav-open');
        doc.body.style.overflow = '';
      }
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  /* ------------------------------------------------------------------ */
  /* 2. 语言切换器下拉（design-spec §7.10）                              */
  /* ------------------------------------------------------------------ */
  function initLangSwitcher() {
    var wrap = doc.querySelector('[data-lang-switcher]');
    if (!wrap) return;
    var btn = wrap.querySelector('[data-lang-btn]');
    var panel = wrap.querySelector('[data-lang-panel]');
    if (!btn || !panel) return;

    function setOpen(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        panel.removeAttribute('hidden');
        var cur = panel.querySelector('[aria-current="true"]') || panel.querySelector('a');
        if (cur) cur.focus();
      } else {
        panel.setAttribute('hidden', '');
      }
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });

    doc.addEventListener('click', function (e) {
      if (btn.getAttribute('aria-expanded') !== 'true') return;
      if (!wrap.contains(e.target)) setOpen(false);
    });

    doc.addEventListener('keydown', function (e) {
      if (btn.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        btn.focus();
        return;
      }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var items = Array.prototype.slice.call(panel.querySelectorAll('a'));
      var idx = items.indexOf(doc.activeElement);
      if (idx === -1) return;
      e.preventDefault();
      var next = e.key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
      items[next].focus();
    });

    // 焦点 trap
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var items = Array.prototype.slice.call(panel.querySelectorAll('a'));
      if (!items.length) return;
      if (e.shiftKey && doc.activeElement === items[0]) {
        e.preventDefault();
        items[items.length - 1].focus();
      } else if (!e.shiftKey && doc.activeElement === items[items.length - 1]) {
        e.preventDefault();
        items[0].focus();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. 询盘表单（site-spec §5.6）                                       */
  /* ------------------------------------------------------------------ */
  function initForm() {
    var form = doc.getElementById('inquiry-form');
    if (!form) return;

    var cfg = {
      endpoint: form.getAttribute('data-endpoint') || '',
      minTime: parseInt(form.getAttribute('data-min-time') || '2000', 10),
      rateLimit: parseInt(form.getAttribute('data-rate-limit') || '60000', 10),
      timeout: parseInt(form.getAttribute('data-timeout') || '10000', 10),
      loadedAt: Date.now(),
    };

    var msg = {};
    Array.prototype.forEach.call(form.attributes, function (a) {
      if (a.name.indexOf('data-msg-') === 0) msg[a.name.slice(10)] = a.value;
    });

    var alertBox = doc.getElementById('form-alert');
    var alertText = doc.getElementById('form-alert-text');
    var alertList = doc.getElementById('form-alert-list');
    var alertIcon = doc.getElementById('form-alert-icon');
    var contextBox = doc.getElementById('form-context');
    var successPanel = doc.getElementById('form-success');
    var submitBtn = form.querySelector('[data-submit]');
    var submitLabel = submitBtn ? submitBtn.querySelector('[data-submit-label]') : null;
    var sourceIndustry = form.querySelector('input[name="_source_industry"]');
    var sourcePage = form.querySelector('input[name="_source_page"]');
    var subjectField = form.querySelector('input[name="_subject"]');
    var loadedAtField = form.querySelector('input[name="form_loaded_at"]');
    var nextField = form.querySelector('input[name="_next"]');
    var productSelect = form.querySelector('select[name="product"]');

    if (loadedAtField) loadedAtField.value = String(cfg.loadedAt);
    if (nextField && !nextField.value) {
      nextField.value = window.location.origin + window.location.pathname + '?sent=1';
    }

    /* ---- URL 参数预填（白名单匹配，不直接拼 DOM，§5.6.7） ---- */
    function prefill() {
      var params = new URLSearchParams(window.location.search);
      var out = [];

      var productParam = params.get('product');
      if (productParam && productSelect) {
        var matched = false;
        for (var i = 0; i < productSelect.options.length; i++) {
          if (productSelect.options[i].value === productParam) { matched = true; break; }
        }
        if (matched) {
          productSelect.value = productParam;
          var pt = form.getAttribute('data-msg-context-product');
          var pname = productSelect.options[productSelect.selectedIndex].getAttribute('data-name') || '';
          if (pt && contextBox) {
            out.push(pt.replace('%PRODUCT%', pname));
          }
        }
      }

      var industryParam = params.get('industry');
      if (industryParam && sourceIndustry) {
        var allowed = (form.getAttribute('data-industries') || '').split(',');
        if (allowed.indexOf(industryParam) !== -1) {
          sourceIndustry.value = industryParam;
          var it = form.getAttribute('data-msg-context-industry');
          var iname = form.getAttribute('data-industry-name-' + industryParam) || '';
          if (it && contextBox) {
            out.push(it.replace('%INDUSTRY%', iname));
          }
        }
      }

      if (contextBox) {
        if (out.length) {
          contextBox.innerHTML = '';
          out.forEach(function (line) {
            var p = doc.createElement('p');
            p.textContent = line;
            contextBox.appendChild(p);
          });
          contextBox.removeAttribute('hidden');
        } else {
          contextBox.setAttribute('hidden', '');
        }
      }

      return { product: productParam, industry: industryParam };
    }

    var prefillResult = prefill();

    /* ---- 无 JS 兜底回跳：?sent=1 ---- */
    function showSuccess(focusIt) {
      form.setAttribute('hidden', '');
      if (alertBox) alertBox.setAttribute('hidden', '');
      if (successPanel) {
        successPanel.removeAttribute('hidden');
        if (focusIt) successPanel.focus();
      }
    }

    if (new URLSearchParams(window.location.search).get('sent') === '1') {
      showSuccess(true);
    }

    var sendAnother = doc.getElementById('form-send-another');
    if (sendAnother) {
      sendAnother.addEventListener('click', function () {
        form.reset();
        if (loadedAtField) loadedAtField.value = String(Date.now());
        cfg.loadedAt = Date.now();
        if (contextBox) contextBox.setAttribute('hidden', '');
        if (successPanel) successPanel.setAttribute('hidden', '');
        form.removeAttribute('hidden');
        clearErrors();
        var first = form.querySelector('input[name="name"]');
        if (first) first.focus();
      });
    }

    /* ---- 字段级校验 ---- */
    function fieldWrap(el) { return el.closest('.field, .checkbox-field'); }

    function setFieldError(el, text) {
      var wrap = fieldWrap(el);
      if (!wrap) return;
      wrap.classList.add('field--invalid');
      el.setAttribute('aria-invalid', 'true');
      var errEl = wrap.querySelector('.field__error');
      if (errEl) {
        var span = errEl.querySelector('[data-error-text]');
        if (span) span.textContent = text;
        errEl.removeAttribute('hidden');
        el.setAttribute('aria-describedby', errEl.id);
      }
    }

    function clearFieldError(el) {
      var wrap = fieldWrap(el);
      if (!wrap) return;
      wrap.classList.remove('field--invalid');
      el.removeAttribute('aria-invalid');
      var errEl = wrap.querySelector('.field__error');
      if (errEl) errEl.setAttribute('hidden', '');
    }

    function clearErrors() {
      Array.prototype.forEach.call(form.querySelectorAll('.field__control, input[type="checkbox"]'), clearFieldError);
      if (alertBox) alertBox.setAttribute('hidden', '');
    }

    function validateField(el) {
      var name = el.getAttribute('name');
      var value = (el.value || '').trim();
      var required = el.hasAttribute('required');
      var min = parseInt(el.getAttribute('data-min') || '0', 10);
      var max = parseInt(el.getAttribute('data-max') || '0', 10);
      var pattern = el.getAttribute('data-pattern');
      var errKey = el.getAttribute('data-error-key') || ('error_' + name);
      var errText = msg[errKey] || msg.error_validation || '';

      if (el.type === 'checkbox') {
        if (required && !el.checked) { setFieldError(el, errText); return errText; }
        clearFieldError(el); return null;
      }
      if (required && value === '') { setFieldError(el, errText); return errText; }
      if (value !== '') {
        if (min && value.length < min) { setFieldError(el, errText); return errText; }
        if (max && value.length > max) { setFieldError(el, errText); return errText; }
        if (pattern && !(new RegExp(pattern).test(value))) { setFieldError(el, errText); return errText; }
      }
      clearFieldError(el);
      return null;
    }

    function validateAll() {
      var errors = [];
      var fields = form.querySelectorAll('.field__control, input[type="checkbox"]');
      Array.prototype.forEach.call(fields, function (el) {
        if (el.getAttribute('name') === 'website') return; // honeypot 不参与校验
        var r = validateField(el);
        if (r) errors.push({ el: el, text: r });
      });
      return errors;
    }

    function showAlert(variant, text, list) {
      if (!alertBox || !alertText) return;
      alertBox.className = 'alert alert--form alert--' + variant;
      if (alertIcon) alertIcon.setAttribute('data-icon', variant);
      alertText.textContent = text;
      if (alertList) {
        alertList.innerHTML = '';
        if (list && list.length) {
          list.forEach(function (item) {
            var li = doc.createElement('li');
            var a = doc.createElement('a');
            a.href = '#' + item.el.id;
            a.textContent = item.el.getAttribute('data-label') || item.el.getAttribute('name');
            a.addEventListener('click', function (e) {
              e.preventDefault();
              item.el.focus();
            });
            li.appendChild(a);
            alertList.appendChild(li);
          });
          alertList.removeAttribute('hidden');
        } else {
          alertList.setAttribute('hidden', '');
        }
      }
      alertBox.removeAttribute('hidden');
      alertBox.focus();
    }

    function setBusy(busy) {
      if (!submitBtn) return;
      submitBtn.disabled = busy;
      submitBtn.setAttribute('aria-busy', busy ? 'true' : 'false');
      if (submitLabel) submitLabel.textContent = busy ? (msg.submitting || '') : (msg.submit || '');
      Array.prototype.forEach.call(form.querySelectorAll('.field__control'), function (el) {
        if (busy) el.setAttribute('readonly', '');
        else el.removeAttribute('readonly');
      });
    }

    function buildPayload() {
      var data = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.disabled) return;
        if (el.type === 'checkbox') data[el.name] = el.checked;
        else data[el.name] = el.value;
      });
      var company = data.company || '';
      var country = data.country || '';
      var prodName = '';
      if (productSelect && productSelect.selectedIndex >= 0) {
        var opt = productSelect.options[productSelect.selectedIndex];
        prodName = opt ? (opt.getAttribute('data-name') || '') : '';
      }
      var industryName = '';
      if (data._source_industry) {
        industryName = form.getAttribute('data-industry-name-' + data._source_industry) || data._source_industry;
      }
      data._subject = (form.getAttribute('data-subject-template') || 'Inquiry')
        .replace('%COMPANY%', company)
        .replace('%COUNTRY%', country)
        .replace('%PRODUCT_OR_INDUSTRY%', prodName || industryName || '');
      data._source_page = window.location.pathname + window.location.search;
      data.form_loaded_at = String(cfg.loadedAt);
      return data;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // 第 1 层：honeypot（非空即拦截，对外显示为成功，不暴露机制）
      var hp = form.querySelector('input[name="website"]');
      if (hp && hp.value !== '') {
        showSuccess(true);
        return;
      }
      // 第 2 层：时效（< 2 秒）
      if (Date.now() - cfg.loadedAt < cfg.minTime) {
        showAlert('warning', msg.error_too_fast || '', null);
        if (submitBtn) submitBtn.focus();
        return;
      }
      // 第 3 层：频率（60 秒内重复提交）
      var last = 0;
      try { last = parseInt(window.localStorage.getItem('inquiry_last_sent') || '0', 10); } catch (err) { last = 0; }
      if (last && Date.now() - last < cfg.rateLimit) {
        showAlert('warning', msg.error_rate_limit || '', null);
        if (submitBtn) submitBtn.focus();
        return;
      }

      var errors = validateAll();
      if (errors.length) {
        showAlert('danger', msg.error_validation || '', errors);
        errors[0].el.focus();
        return;
      }

      if (subjectField) {
        var payloadPreview = buildPayload();
        subjectField.value = payloadPreview._subject;
      }
      if (sourcePage) sourcePage.value = window.location.pathname + window.location.search;

      setBusy(true);

      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = window.setTimeout(function () {
        if (controller) controller.abort();
      }, cfg.timeout);

      fetch(cfg.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(buildPayload()),
        signal: controller ? controller.signal : undefined,
      })
        .then(function (res) {
          window.clearTimeout(timer);
          setBusy(false);
          if (res.status === 200 || res.status === 201) {
            try { window.localStorage.setItem('inquiry_last_sent', String(Date.now())); } catch (err) { /* ignore */ }
            showSuccess(true);
            return null;
          }
          if (res.status === 403) { showAlert('danger', msg.error_rejected || '', null); return null; }
          if (res.status === 429) { showAlert('warning', msg.error_rate_limit || '', null); return null; }
          if (res.status === 400 || res.status === 422) {
            return res.json().then(function (body) { return body; }).catch(function () { return null; });
          }
          showAlert('danger', msg.error_generic || '', null);
          return null;
        })
        .then(function (body) {
          if (!body) return;
          var fieldErrors = [];
          var errs = (body && body.errors) || [];
          if (Array.isArray(errs) && errs.length) {
            errs.forEach(function (er) {
              var el = form.querySelector('[name="' + er.field + '"]');
              if (el) {
                setFieldError(el, msg['error_' + er.field] || er.message || msg.error_validation || '');
                fieldErrors.push({ el: el, text: msg['error_' + er.field] || '' });
              }
            });
          }
          showAlert('danger', fieldErrors.length ? (msg.error_validation || '') : (msg.error_validation || ''), fieldErrors);
          if (fieldErrors.length) fieldErrors[0].el.focus();
        })
        .catch(function (err) {
          window.clearTimeout(timer);
          setBusy(false);
          var text = (err && err.name === 'AbortError') ? (msg.error_network || '') : (msg.error_network || '');
          showAlert('danger', text, null);
          var fallback = doc.getElementById('form-alert-fallback');
          if (fallback) fallback.removeAttribute('hidden');
        });

      void prefillResult;
    });

    // 失焦即校验（不播报，只在已有错误时纠正）
    Array.prototype.forEach.call(form.querySelectorAll('.field__control'), function (el) {
      el.addEventListener('blur', function () {
        if (el.getAttribute('name') === 'website') return;
        validateField(el);
      });
    });
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', function () {
      initMobileNav();
      initLangSwitcher();
      initForm();
    });
  } else {
    initMobileNav();
    initLangSwitcher();
    initForm();
  }
})();
