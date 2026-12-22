// csp.mjs — 由 site.json 推导 CSP 响应头（site-spec §7.7）
// 规范原文：`default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; form-action <表单 endpoint 域名>; frame-ancestors 'self'`
// 「构建时从 site.form.endpoint 提取域名写入 CSP（占位状态下写占位域名并报警告）」。

const PLACEHOLDER_RE = /^\{\{[A-Z][A-Z0-9_]*\}\}$/;

/**
 * @param {object} site site.json
 * @returns {{ header: string, formAction: string, connectSrc: string, placeholder: boolean, notes: string[] }}
 */
export function buildCsp(site) {
  const endpoint = String(site?.form?.endpoint ?? '').trim();
  const notes = [];
  let origin = '';
  let placeholder = false;

  if (!endpoint) {
    placeholder = true;
    origin = "'self'";
    notes.push('site.form.endpoint 为空 —— form-action 退化为 \'self\'，无 JS 兜底提交会被浏览器拦截');
  } else if (PLACEHOLDER_RE.test(endpoint)) {
    placeholder = true;
    origin = endpoint; // 占位域名原样写入，上线前必须替换
    notes.push(`site.form.endpoint 仍是占位符 ${endpoint} —— CSP 的 form-action / connect-src 写的是占位值，上线前必须替换为真实表单服务域名`);
  } else if (endpoint.startsWith('/')) {
    // 同域相对路径（2026-12-17 第十二批：端点从第三方表单服务改为 EdgeOne Pages 自建函数）。
    // 早先没有这个分支，`new URL('/api/inquiry')` 会抛异常落进下方 catch，
    // 于是 origin 被写成原始字符串，CSP 里出现 `form-action 'self' /api/inquiry` 这种**语法无效**的值。
    //
    // 同域端点不需要放行任何域名：浏览器只与本站通信，函数在服务端调用邮件服务（Resend），
    // 浏览器侧完全不接触第三方域名 —— CSP 攻击面比第三方表单服务方案更小。
    origin = "'self'";
    notes.push(`site.form.endpoint 为同域相对路径 ${endpoint} —— form-action / connect-src 均为 'self'，无需放行任何第三方域名`);
  } else {
    try {
      const u = new URL(endpoint);
      origin = u.origin;
    } catch {
      placeholder = true;
      origin = endpoint;
      notes.push(`site.form.endpoint 不是合法绝对 URL："${endpoint}" —— 请改为 https:// 完整地址`);
    }
  }

  // connect-src：站点用 fetch 提交表单（§5.6.5），fetch 受 connect-src 管辖；
  // 规范 §7.7 早期版本的指令串没有 connect-src，会回退到 default-src 'self' 从而拦截第三方表单服务。
  // 主理人已批准补入 connect-src（与 form-action 同源），架构侧会把该指令正式写进 site-spec 的 CSP 指令串。
  const connectSrc = origin === "'self'" ? "'self'" : `'self' ${origin}`;
  notes.push('connect-src 已按主理人裁决补入（fetch 提交第三方表单服务需要，与 form-action 同源）');

  const formAction = origin === "'self'" ? "'self'" : `'self' ${origin}`;
  const header = [
    "default-src 'self'",
    "img-src 'self' data:",
    "style-src 'self'",
    "script-src 'self'",
    `connect-src ${connectSrc}`,
    `form-action ${formAction}`,
    "frame-ancestors 'self'",
  ].join('; ');

  return { header, formAction, connectSrc, placeholder, notes, endpoint };
}
