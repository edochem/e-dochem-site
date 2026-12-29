// cloud-functions/api/inquiry.js — 询盘表单端点（路由 /api/inquiry）
//
// 运行时：EdgeOne Pages Cloud Functions（Node.js v20.x）。
//   目录名经官方文档核实（edgeone.ai/zh/document/187318055541846016）：
//   Cloud Functions 的项目根目录是 ./cloud-functions/，文件即路由——
//   ./cloud-functions/api/inquiry.js → /api/inquiry。导出 onRequest(context) 符合官方 Handler 规范。
// 依赖：**零 npm 依赖**，只用 Web 标准 fetch / Request / Response / URLSearchParams。
//       根 package.json 的 dependencies / devDependencies 保持空对象 —— 既有技术选型不变。
//
// 方案（2026-12-17 第十二批，用户拍板）：
//   表单端点从第三方表单服务改为本站自建函数；邮件通过 **Resend HTTP API** 发送。
//   早先考虑过用 nodemailer 直连企业邮箱 SMTP，但边缘运行时不支持裸 TCP socket（无法连 25/465/587），
//   故改为 HTTP API —— 同时保住了零依赖。
//
// 环境变量（在 EdgeOne 控制台配置，**不要写进代码**）：
//   RESEND_API_KEY     Resend 后台生成的密钥（re_ 开头，建议权限选 Sending access）
//   INQUIRY_TO_EMAIL   收询盘的邮箱，例如 info@e-dochem.com
//   INQUIRY_FROM_EMAIL 发信地址，必须是 Resend 已验证域名下的地址，例如 info@e-dochem.com
//
// 状态码与前端 src/scripts/app.js 的处理逻辑严格对齐：
//   200 / 201  → 前端显示成功面板
//   400 / 422  → 前端读 body.errors[]（每项 { field, message }）做字段级报错
//   403        → 前端显示「被拒」
//   429        → 前端显示「频率限制」
//   其他        → 前端显示通用错误

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

// 单字段长度上限（防止超长内容撑爆邮件，也防止被当作存储型滥用）
const MAX_LEN = {
  default: 500,
  message: 10000,
  // 第 31 批新增可选字段
  grade: 120,
  destination_port: 80,
  incoterms: 20,
  packaging_preference: 160,
  request_documents: 40,
  request_sample: 8,
};
// 请求体总上限：远超正常询盘（1–3 KB），但远低于平台 6 MB 上限
const MAX_BODY_BYTES = 64 * 1024;

/** 必填字段：与 content/site.json 的 form.fields[] 保持一致 */
const REQUIRED = ['name', 'company', 'country', 'email', 'message', 'consent'];

/** honeypot 字段名：非空即判定为机器人 */
const HONEYPOT = 'website';

/**
 * 邮件里展示的字段顺序与标签（内部通知邮件，标签用英文即可）。
 * 第 31 批新增 6 个可选字段；**`attachment` 故意不在此列** ——
 * 附件仅在浏览器本地做格式/体积校验，不上传、不存储、不进邮件。
 */
const MAIL_FIELDS = [
  ['name', 'Contact name'],
  ['company', 'Company'],
  ['country', 'Country / region'],
  ['email', 'Email'],
  ['phone_or_whatsapp', 'Phone / WhatsApp'],
  ['product', 'Product'],
  ['quantity', 'Quantity'],
  ['grade_or_spec', 'Grade / specification'],
  ['message', 'Message'],
  ['grade', 'Grade'],
  ['destination_port', 'Destination port'],
  ['incoterms', 'Incoterms'],
  ['packaging_preference', 'Packaging preference'],
  ['request_documents', 'Documents requested'],
  ['request_sample', 'Request a sample'],
  ['_lang', 'Page language'],
  ['_source_page', 'Source page'],
  ['_source_industry', 'Source industry'],
  ['form_loaded_at', 'Form loaded at'],
];

// ---------------------------------------------------------------------------
// 工具函数
// ---------------------------------------------------------------------------

/**
 * HTML 转义 —— 询盘内容是外部输入，直接拼进 HTML 邮件模板会导致注入。
 * 五个字符全转义（& < > " '）。
 */
function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/** 读取环境变量：Cloud Functions 用 process.env，Edge Functions 用 context.env，两边都兜住 */
function readEnv(context) {
  const fromProcess = (typeof process !== 'undefined' && process.env) ? process.env : {};
  const fromContext = (context && context.env) ? context.env : {};
  const pick = (k) => {
    const v = fromContext[k] ?? fromProcess[k];
    return typeof v === 'string' ? v.trim() : '';
  };
  return {
    apiKey: pick('RESEND_API_KEY'),
    toEmail: pick('INQUIRY_TO_EMAIL'),
    fromEmail: pick('INQUIRY_FROM_EMAIL'),
  };
}

/** 判断请求体类型：返回 'json' | 'urlencoded' | null */
function bodyKind(request) {
  const ct = (request.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('application/json')) return 'json';
  if (ct.includes('application/x-www-form-urlencoded')) return 'urlencoded';
  return null;
}

/**
 * 校验 `_next` / `_source_page` 是否为站内相对路径。
 * **这两个值来自客户端**，若直接拿去做重定向会构成开放重定向漏洞（攻击者可用
 * /api/inquiry 把访客跳到钓鱼站）。因此只接受以 `/` 开头、且不以 `//` 开头的路径。
 */
function safePath(v, fallback) {
  const s = String(v ?? '').trim();
  if (!s.startsWith('/') || s.startsWith('//') || s.includes('\\')) return fallback;
  return s;
}

/** 字段值规范化：转字符串、裁剪长度、去掉首尾空白 */
function norm(data, key) {
  const raw = data[key];
  const s = typeof raw === 'string' ? raw : (raw == null ? '' : String(raw));
  const limit = MAX_LEN[key] || MAX_LEN.default;
  return s.trim().slice(0, limit);
}

/**
 * consent 的真值判定。
 * JSON 路径可能是布尔 true 或字符串；urlencoded 路径的 checkbox 通常是 "on" / "true" / "1"。
 */
function isConsentTruthy(v) {
  if (v === true) return true;
  const s = String(v ?? '').trim().toLowerCase();
  return s === 'on' || s === 'true' || s === '1' || s === 'yes';
}

// ---------------------------------------------------------------------------
// 校验
// ---------------------------------------------------------------------------

/** 返回 { errors, data }；errors 为空数组表示通过 */
function validate(raw) {
  const data = {};
  for (const [key] of MAIL_FIELDS) data[key] = norm(raw, key);
  data.consent = raw.consent;
  data[HONEYPOT] = norm(raw, HONEYPOT);
  data._subject = norm(raw, '_subject');
  data._next = norm(raw, '_next');

  const errors = [];
  const push = (field, message) => errors.push({ field, message });

  for (const f of REQUIRED) {
    if (f === 'consent') continue;
    if (!data[f]) push(f, 'This field is required.');
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    push('email', 'Please enter a valid email address.');
  }
  if (!isConsentTruthy(data.consent)) {
    push('consent', 'Please confirm you agree to our privacy policy.');
  }
  return { errors, data };
}

// ---------------------------------------------------------------------------
// 邮件组装
// ---------------------------------------------------------------------------

function buildMail(data, env) {
  const rows = MAIL_FIELDS.filter(([key]) => data[key]);
  const subject = data._subject || 'New inquiry';

  const htmlRows = rows.map(([key, label]) => {
    const v = escHtml(data[key]);
    const cell = key === 'message'
      ? `<td style="padding:8px 12px;border:1px solid #e3e6ea;white-space:pre-wrap;vertical-align:top">${v}</td>`
      : `<td style="padding:8px 12px;border:1px solid #e3e6ea;vertical-align:top">${v}</td>`;
    return `<tr>
      <th style="padding:8px 12px;border:1px solid #e3e6ea;background:#f6f8f9;text-align:left;white-space:nowrap;vertical-align:top">${escHtml(label)}</th>
      ${cell}
    </tr>`;
  }).join('\n');

  const html = `<div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1c2126">
  <h2 style="margin:0 0 12px;font-size:18px">New inquiry from the website</h2>
  <table style="border-collapse:collapse;font-size:14px;line-height:1.5">
${htmlRows}
  </table>
  <p style="margin:16px 0 0;font-size:12px;color:#6b7480">Sent by the inquiry form endpoint.</p>
</div>`;

  const text = rows.map(([key, label]) => `${label}: ${data[key]}`).join('\n');

  const payload = {
    from: env.fromEmail,
    to: [env.toEmail],
    subject,
    html,
    text,
  };
  // reply_to 让用户直接回复邮件就能回到客户邮箱，比手动复制地址方便
  if (data.email) payload.reply_to = data.email;
  return payload;
}

// ---------------------------------------------------------------------------
// 响应构造
// ---------------------------------------------------------------------------

const jsonRes = (status, obj) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

/** urlencoded 兜底路径：不能给浏览器返回裸 JSON，一律 303 跳回页面 */
const redirectRes = (location) => new Response(null, {
  status: 303,
  headers: { Location: location, 'Cache-Control': 'no-store' },
});

// ---------------------------------------------------------------------------
// 入口
// ---------------------------------------------------------------------------

/**
 * 用 onRequest 而非 onRequestPost，是为了让非 POST 方法落到本函数里显式返回 405，
 * 而不是依赖平台的默认行为（不同文档站对「只导出 onRequestPost 时其他方法怎么办」说法不一）。
 */
export async function onRequest(context) {
  const { request } = context;

  if (request.method !== 'POST') {
    return jsonRes(405, { error: 'Method not allowed' });
  }

  const kind = bodyKind(request);
  if (!kind) {
    return jsonRes(415, { error: 'Unsupported content type. Expected application/json or application/x-www-form-urlencoded.' });
  }

  // 读取请求体（带大小上限）
  let rawText;
  try {
    rawText = await request.text();
  } catch {
    return jsonRes(400, { error: 'Could not read request body.' });
  }
  if (rawText.length > MAX_BODY_BYTES) {
    return jsonRes(413, { error: 'Request body too large.' });
  }

  let raw;
  try {
    raw = kind === 'json'
      ? JSON.parse(rawText || '{}')
      : Object.fromEntries(new URLSearchParams(rawText));
  } catch {
    return jsonRes(400, { error: 'Malformed request body.' });
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return jsonRes(400, { error: 'Malformed request body.' });
  }

  // 兜底路径的跳转目标：成功跳 _next，失败跳回来源页
  const successTarget = safePath(raw._next, '/contact/?sent=1');
  const failTarget = safePath(raw._source_page, '/contact/');

  // honeypot：非空即判定为机器人 —— **对外返回 200 成功，不发邮件，不暴露机制**
  if (norm(raw, HONEYPOT)) {
    return kind === 'json' ? jsonRes(200, { ok: true }) : redirectRes(successTarget);
  }

  const { errors, data } = validate(raw);
  if (errors.length) {
    if (kind === 'json') return jsonRes(422, { errors });
    // 兜底路径无法显示字段级报错，只能跳回来源页（用户会看到表单重新出现）
    return redirectRes(failTarget);
  }

  // 环境变量缺失属于部署配置问题：返回 500 并说明缺哪个，不要静默失败
  const env = readEnv(context);
  const missing = [
    !env.apiKey && 'RESEND_API_KEY',
    !env.toEmail && 'INQUIRY_TO_EMAIL',
    !env.fromEmail && 'INQUIRY_FROM_EMAIL',
  ].filter(Boolean);
  if (missing.length) {
    return jsonRes(500, { error: `Server misconfigured: missing environment variable(s) ${missing.join(', ')}.` });
  }

  // 调用 Resend
  let resendRes;
  try {
    resendRes = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(buildMail(data, env)),
    });
  } catch (err) {
    // 网络层失败（DNS / 超时 / 连接被拒）。**不返回任何包含 apiKey 的内容。**
    return jsonRes(502, { error: `Could not reach the mail service: ${String(err && err.message || err).slice(0, 200)}` });
  }

  if (!resendRes.ok) {
    let detail = '';
    try {
      const body = await resendRes.text();
      detail = body.slice(0, 300);
    } catch { /* 读不到响应体就算了 */ }
    return jsonRes(502, { error: `Mail service rejected the request (HTTP ${resendRes.status}).`, detail });
  }

  return kind === 'json' ? jsonRes(200, { ok: true }) : redirectRes(successTarget);
}
