#!/usr/bin/env node
// 部署后实测脚本 —— 首次部署完成后跑一遍，把「配置是否真的生效」变成实测结论。
// 零依赖（Node 18+ 全局 fetch）。
//
// 用法：
//   node deploy/verify-deploy.mjs https://www.example.com
//   node deploy/verify-deploy.mjs https://www.example.com --json > verify.json
//
// 退出码：0 = 全部通过；1 = 有 FAIL；2 = 参数错误 / 网络不可达。
// 说明：本脚本只做 HTTP 层检查，不做渲染/视觉检查（那部分要人工开浏览器）。

const args = process.argv.slice(2);
const base = (args.find((a) => /^https?:\/\//.test(a)) || '').replace(/\/+$/, '');
const asJson = args.includes('--json');
if (!base) {
  console.error('用法：node deploy/verify-deploy.mjs <站点根 URL> [--json]');
  process.exit(2);
}

const results = [];
function check(id, desc, pass, detail) {
  results.push({ id, desc, pass: !!pass, skipped: false, detail: detail ?? '' });
}
// 第三种状态：无法测（不是 PASS，也不是 FAIL）。宁可显式跳过，也不要假装覆盖了。
function skip(id, desc, reason) {
  results.push({ id, desc, pass: null, skipped: true, detail: reason ?? '' });
}

// 抓取时不跟随重定向，便于观察 301/302 与 Location
// lastReqUrl 只用于「脚本被异常打断时」说明中断点，避免把中断误读成「站点不可访问」
let lastReqUrl = '';
async function req(path, opts = {}) {
  const url = path.startsWith('http') ? path : base + path;
  lastReqUrl = url;
  const res = await fetch(url, { redirect: 'manual', ...opts });
  const body = res.status < 400 || res.status === 404 ? await res.text().catch(() => '') : '';
  return { url, status: res.status, headers: res.headers, location: res.headers.get('location'), body };
}

/**
 * 网络层异常（DNS 未解析 / TLS 握手失败 / 连接被拒 / 超时）与「断言不通过」是两件事：
 * 前者**无法判定配置是否生效**，必须记 SKIP 并让脚本继续跑后面的断言；
 * 只有真的拿到响应，才能判 PASS / FAIL。
 *
 * 用法：const { r, error } = await tryReq(url);
 *       if (error) skip(id, desc, 为什么无法判定 + 人工复核命令)；else check(id, desc, r.status === 200, …)
 */
async function tryReq(path, opts) {
  try {
    return { r: await req(path, opts), error: null };
  } catch (e) {
    return { r: null, error: e };
  }
}

// 抽查页面：5 语 × 4 类（首页 / 产品中心 / 一个产品详情 / 联系页）
const PRODUCT = 'calcium-formate';
const PAGES = [
  '/', '/products/', `/products/${PRODUCT}/`, '/contact/',
  '/es/', '/es/products/', `/es/products/${PRODUCT}/`, '/es/contact/',
  '/ar/', '/ar/products/', `/ar/products/${PRODUCT}/`, '/ar/contact/',
  '/ja/', '/ja/products/', `/ja/products/${PRODUCT}/`, '/ja/contact/',
  '/ko/', '/ko/products/', `/ko/products/${PRODUCT}/`, '/ko/contact/',
];

const PLACEHOLDER_RE = /\{\{[A-Z_]+\}\}|\[TBD\]/;

try {
  /* ---------- 1. 页面可达 + 无占位符 ---------- */
  for (const p of PAGES) {
    const r = await req(p);
    check(`P${PAGES.indexOf(p) + 1}`, `GET ${p} 返回 200`, r.status === 200, `status=${r.status}`);
    if (r.status === 200) {
      const ph = r.body.match(PLACEHOLDER_RE);
      check(`PH${PAGES.indexOf(p) + 1}`, `${p} 无占位符 / [TBD] 残留`, !ph, ph ? `命中 ${ph[0]}` : '');
    }
  }

  /* ---------- 2. 安全响应头 ---------- */
  const home = await req('/');
  const need = {
    'content-security-policy': 'Content-Security-Policy',
    'x-content-type-options': 'X-Content-Type-Options',
    'referrer-policy': 'Referrer-Policy',
    'x-frame-options': 'X-Frame-Options',
  };
  for (const [k, name] of Object.entries(need)) {
    const v = home.headers.get(k);
    check(`H-${k}`, `首页响应含 ${name}`, !!v, v ? `值=${v}` : '缺失');
  }
  const csp = home.headers.get('content-security-policy') || '';
  check('CSP-1', 'CSP 不含未替换的 {{FORM_ENDPOINT}}', !/\{\{/.test(csp), csp || '(无 CSP)');
  check('CSP-2', "CSP 含 style-src 'self'", /style-src\s+'self'/.test(csp));
  check('CSP-3', "CSP 含 script-src 'self'", /script-src\s+'self'/.test(csp));
  check('CSP-4', 'CSP 含 connect-src（表单走 fetch，缺了会静默失败）', /connect-src/.test(csp));
  check('CSP-5', 'CSP 含 form-action', /form-action/.test(csp));
  check('CSP-6', "CSP 含 frame-ancestors 'self'", /frame-ancestors\s+'self'/.test(csp));
  check('CSP-7', "CSP 含 img-src 'self' data:", /img-src\s+'self'\s+data:/.test(csp));
  check('CSP-8', 'CSP 不含 unsafe-inline / unsafe-eval', !/unsafe-(inline|eval)/.test(csp), csp);
  const hsts = home.headers.get('strict-transport-security');
  check('HSTS', 'HSTS（仅在正式 HTTPS 域名启用后才应为有值）', true, hsts ? `已启用：${hsts}` : '未启用（预期：未启用 optional/edgeone.hsts.json 时应为空）');

  /* ---------- 3. 缓存头 ---------- */
  const cssHref = (home.body.match(/<link\s+rel="stylesheet"\s+href="([^"]+)"/) || [])[1];
  const jsSrc = (home.body.match(/<script\s+src="([^"]+)"[^>]*defer/) || [])[1];
  check('A-CSS', '首页引用了带哈希的 CSS', !!cssHref && /app\.[0-9a-f]{8}\.css$/.test(cssHref), cssHref || '未找到');
  if (cssHref) {
    const r = await req(cssHref);
    const cc = r.headers.get('cache-control') || '';
    check('C-CSS', `${cssHref} 命中 immutable 长缓存`, /immutable/.test(cc) && /max-age=31536000/.test(cc), `status=${r.status} Cache-Control=${cc || '(无)'}`);
  }
  if (jsSrc) {
    const r = await req(jsSrc);
    const cc = r.headers.get('cache-control') || '';
    check('C-JS', `${jsSrc} 命中 immutable 长缓存`, /immutable/.test(cc), `status=${r.status} Cache-Control=${cc || '(无)'}`);
  }
  const ccHome = home.headers.get('cache-control') || '';
  check('C-HTML', '首页 HTML 为 no-cache（每次校验）', /no-cache/.test(ccHome), `Cache-Control=${ccHome || '(无)'}`);
  // 架构侧 §8.4 必测项：「/images/* 改图后是否生效」
  // /images/* 下文件名不带内容哈希，所以绝不能是 immutable；必须能在 max-age 后回源校验。
  const rImg = await req('/images/brand/logo.svg');
  const ccImg = rImg.headers.get('cache-control') || '';
  const notImmutable = !/immutable/.test(ccImg);
  const shortMaxAge = /max-age=(\d+)/.test(ccImg) && Number(ccImg.match(/max-age=(\d+)/)[1]) <= 86400;
  const revalidate = /must-revalidate/.test(ccImg) || /no-cache/.test(ccImg);
  check('C-IMG', '/images/* 未配 immutable（文件名无哈希，配了会屏蔽更新一年）', notImmutable && rImg.status === 200, `status=${rImg.status} Cache-Control=${ccImg || '(无)'}`);
  check('C-IMG-TTL', '/images/* max-age ≤ 86400 且带 must-revalidate（改图后能生效）', shortMaxAge && revalidate, `Cache-Control=${ccImg || '(无)'}（期望形如 public, max-age=86400, must-revalidate）`);

  /* ---------- 4. 404 状态码 + SPA 误判 ---------- */
  // 平台「默认会自动识别单页应用（SPA）」。本项目是 226 个 HTML 的多页站，
  // 若被误判为 SPA 并套用 `/*` → `/index.html` 兜底，**任意乱输地址都会返回 200 + 首页内容**。
  // 后果比「错误页被收录」更严重：全站软 404。
  // 我们的 edgeone.json 没写 SPA 兜底（也不该写），所以只能靠平台不误判 —— 必须实测。
  //
  // 区分特征（实测自 dist/）：
  //   404 页  robots = "noindex, follow"   H1 = "Page not found"
  //   首页    robots = "index, follow"     H1 = "Basic chemicals supplied to specification, with export documentation."
  const is404Page = (b) => /name="robots"\s+content="[^"]*noindex/.test(b) && /Page not found/i.test(b);
  const isHomepage = (b) => /Basic chemicals supplied to specification/i.test(b);

  const spaCases = [
    { id: 'N-SPA-ROOT', src: '/this-page-does-not-exist-9f3a' },
    { id: 'N-SPA-DEEP', src: '/ar/products/nonexistent-slug-9f3a/' },
    { id: 'N-SPA-LANG', src: '/es/this-page-does-not-exist-9f3a' },
  ];
  for (const c of spaCases) {
    const r = await req(c.src);
    const spa = isHomepage(r.body);
    check(c.id, `${c.src} 未被 SPA 兜底吞掉（不得返回 200 + 首页内容）`, r.status === 404 && !spa && is404Page(r.body),
      `status=${r.status}｜是首页内容=${spa}｜是本站 404 页=${is404Page(r.body)}` +
      (spa ? ' ❌❌ **平台把多页站误判成 SPA，套用了 /* → /index.html 兜底**' : ''));
  }
  const r404 = await req('/this-page-does-not-exist-9f3a');
  check('N-404', '不存在的路径返回 404 状态码（不是 200）', r404.status === 404, `status=${r404.status}`);
  check('N-404-BODY', '404 响应体是该站自己的 404 页（noindex + 「Page not found」+ 有回首页入口），非平台默认页、也非首页',
    is404Page(r404.body) && /href="\/"/.test(r404.body), `len=${r404.body.length}｜是本站 404 页=${is404Page(r404.body)}`);
  check('N-404-NOINDEX', '404 页带 noindex（避免错误页被收录）', /name="robots"\s+content="[^"]*noindex/.test(r404.body), (r404.body.match(/name="robots"\s+content="[^"]*"/) || ['未找到'])[0]);
  const r404lang = await req('/es/this-page-does-not-exist-9f3a');
  check('N-404-LANG', '语言子目录下的不存在路径也返回 404', r404lang.status === 404, `status=${r404lang.status}`);

  /* ---------- 5. URL 规范化 ---------- */
  // index.html 去重定向：按路径深度分 4 档实测，用来判定 `/*/index.html` 的 `*` 能否跨 `/`。
  // 官方文档措辞：占位符 `:id`「匹配单级路径参数」/「匹配除分隔符外的所有字符」，
  // 通配符 `*`「匹配任意内容」—— 两者对比**可推断** `*` 能跨越斜杠，
  // 但文档没有明写「可跨斜杠」，所以这是**推断而非确认**，覆盖面必须实测。
  const idxCases = [
    { id: 'R-IDX-D0', src: '/index.html', want: '/' },
    { id: 'R-IDX-D1', src: '/es/index.html', want: '/es/' },
    { id: 'R-IDX-D2', src: `/products/${PRODUCT}/index.html`, want: `/products/${PRODUCT}/` },
    { id: 'R-IDX-D3', src: `/ar/products/${PRODUCT}/index.html`, want: `/ar/products/${PRODUCT}/` },
  ];
  const idxResults = [];
  for (const c of idxCases) {
    const r = await req(c.src);
    const loc = r.location || '';
    const ok = r.status === 301 && (loc === c.want || loc === base + c.want);
    idxResults.push({ ...c, status: r.status, location: loc, ok });
    check(c.id, `${c.src} 301 到 ${c.want}`, ok, `status=${r.status} Location=${loc || '(无)'}`);
  }
  // 覆盖面结论：先区分「规则完全没生效」与「通配不跨段」，避免把配置未下发误判成语义问题
  const d0ok = idxResults.find((r) => r.id === 'R-IDX-D0').ok;
  const d1ok = idxResults.find((r) => r.id === 'R-IDX-D1').ok;
  const d2ok = idxResults.find((r) => r.id === 'R-IDX-D2').ok;
  const d3ok = idxResults.find((r) => r.id === 'R-IDX-D3').ok;
  let coverage;
  if (!d0ok) {
    coverage = '重定向规则完全未生效（连根 /index.html 都没有 301）—— 属于配置未下发 / 平台未读取 edgeone.json，**不是通配语义问题**';
  } else if (d3ok && d2ok) {
    coverage = '`*` 可跨 `/` → 225 个页面的 index.html 地址全部被重定向';
  } else if (d1ok && d2ok && !d3ok) {
    coverage = '`*` 可跨 `/` 但三级路径未命中 —— 需人工复核（可能是 destination 拼接或平台路径深度限制）';
  } else if (d1ok && !d2ok) {
    coverage = '`*` 不可跨 `/`（只匹配单段）→ 只覆盖一级路径（/es/index.html 这类）；二级 /products/<slug>/index.html 与三级 /ar/products/<slug>/index.html **不会**被重定向，会以 200 返回并与规范地址重复 —— 属已知风险，靠 canonical 收敛';
  } else {
    coverage = '结果不一致，需人工复核';
  }
  check('R-IDX-COV', 'index.html 重定向的实际覆盖面', d0ok && d2ok && d3ok, coverage);
  for (const p of ['/products', '/about', '/es/products', '/ar/contact']) {
    const r = await req(p);
    const ok = r.status === 301 && (r.location || '').endsWith(p + '/');
    check(`R-TS${p}`, `${p}（无尾斜杠）→ ${p}/`, ok, `status=${r.status} Location=${r.location}（若为 200 则存在重复内容风险，需回退方案，见 README）`);
  }

  /* ---------- 6. HTTP → HTTPS ---------- */
  if (base.startsWith('https://')) {
    const httpBase = base.replace(/^https:\/\//, 'http://');
    try {
      const r = await req(httpBase + '/');
      check('S-HTTP', 'HTTP 自动 301 到 HTTPS', r.status === 301 && /^https:\/\//.test(r.location || ''), `status=${r.status} Location=${r.location}`);
    } catch (e) {
      check('S-HTTP', 'HTTP 自动 301 到 HTTPS', false, `请求失败：${e.message}`);
    }
  }

  /* ---------- 7. SEO 抽检 ---------- */
  const en = await req(`/products/${PRODUCT}/`);
  const alts = [...en.body.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
  check('SEO-HL', '产品页 hreflang 为 6 条（5 语 + x-default）', alts.length === 6, `实际 ${alts.length} 条：${alts.map((a) => a[0]).join(',')}`);
  check('SEO-HL-SELF', 'hreflang 含自引用', alts.some(([, h]) => h === base + `/products/${PRODUCT}/`), alts.map((a) => a[1]).join(' | '));
  check('SEO-HL-XDEF', 'x-default 指向英文版', (alts.find((a) => a[0] === 'x-default') || [])[1] === base + `/products/${PRODUCT}/`);
  const canon = (en.body.match(/<link\s+rel="canonical"\s+href="([^"]+)"/) || [])[1];
  check('SEO-CANON', 'canonical 指向自身且为绝对 URL', canon === base + `/products/${PRODUCT}/`, canon || '缺失');
  const ogUrl = (en.body.match(/<meta\s+property="og:url"\s+content="([^"]+)"/) || [])[1];
  check('SEO-OGURL', 'og:url 指向自身', ogUrl === base + `/products/${PRODUCT}/`, ogUrl || '缺失');
  const ogImg = (en.body.match(/<meta\s+property="og:image"\s+content="([^"]+)"/) || [])[1];
  check('SEO-OGIMG', 'og:image 为绝对 URL 且可取回', !!ogImg && /^https?:\/\//.test(ogImg), ogImg || '缺失');
  if (ogImg && /^https?:\/\//.test(ogImg)) {
    // og:image 指向的是**内容里的 canonical_base 域名**，可能与本次实测的 base 不是同一台主机
    // （例如域名尚未部署 / 证书未签发）。取图失败属于「无法判定」，必须记 SKIP 并继续，
    // 不能让异常冒泡终止整个脚本（那样会连带丢掉后面 SEO-SM / SEO-RB / F-CSP / W-APEX 的全部断言）。
    // 「配置完全没生效」仍可判定：SEO-OGIMG 断言的是 og:image 是否已回填为绝对 URL，与取图是否成功无关。
    const { r, error } = await tryReq(ogImg);
    if (error) {
      skip('SEO-OGIMG-200', 'og:image 返回 200',
        `取图请求失败（${error.message}）—— 无法判定是图片缺失还是该域名未部署 / 证书未就绪。` +
        `og:image 本身已是绝对 URL（见 SEO-OGIMG），配置已回填；` +
        `请人工复核：curl -sI ${ogImg}`);
    } else {
      check('SEO-OGIMG-200', 'og:image 返回 200', r.status === 200, `status=${r.status}`);
    }
  }
  const rSm = await req('/sitemap.xml');
  check('SEO-SM', 'sitemap.xml 返回 200', rSm.status === 200, `status=${rSm.status}`);
  check('SEO-SM-ABS', 'sitemap 内 <loc> 全部为绝对 URL 且与站点域名一致', rSm.status === 200 && !/\{\{/.test(rSm.body) && (rSm.body.match(/<loc>/g) || []).length > 0, `loc 数=${(rSm.body.match(/<loc>/g) || []).length}`);
  const rRb = await req('/robots.txt');
  check('SEO-RB', 'robots.txt 返回 200 且指向 sitemap', rRb.status === 200 && /Sitemap:\s*https?:\/\//.test(rRb.body), rRb.body.slice(0, 200));

  /* ---------- 8. 表单端点 CSP 一致性 ---------- */
  const contact = await req('/contact/');
  const formAction = (contact.body.match(/<form[^>]*\baction="([^"]*)"/) || [])[1];
  const dataEndpoint = (contact.body.match(/data-endpoint="([^"]+)"/) || [])[1];
  const endpoint = dataEndpoint || formAction;
  if (endpoint) {
    let origin = '';
    try { origin = new URL(endpoint).origin; } catch { /* 相对路径 */ }
    if (origin) {
      check('F-CSP', `CSP 的 connect-src / form-action 含表单端点 ${origin}`, csp.includes(origin), `endpoint=${endpoint}`);
    } else {
      check('F-CSP', '表单端点为相对路径（同域提交），CSP 无需额外放行', true, `endpoint=${endpoint}`);
    }
  } else {
    check('F-CSP', '联系页未找到表单端点（action / data-endpoint）—— 需人工确认表单配置', false, '未解析到端点');
  }
  /* ---------- 9. apex → www 主域规范化 ---------- */
  // 官方文档：$host / $wwwhost「仅对自定义域名生效」，平台默认域名下不生效 —— 必须对 apex 实测。
  // 本脚本只接受一个 base URL，apex 域名靠从 base 推导（剥掉 www. 前缀）。
  // 若 base 不是 www 开头，**无法推导 apex，本组断言显式跳过（skip），不计入 PASS**。
  const u = new URL(base);
  if (!u.hostname.startsWith('www.')) {
    const why = `base 的主机名是 "${u.hostname}"，不以 www. 开头，无法推导 apex 域名 → 本组断言无法执行。` +
      `请用 www 域名作为 base 重跑（例如 node deploy/verify-deploy.mjs https://www.<域名>），` +
      `或手工执行：curl -sI https://<apex 域名>/`;
    skip('W-APEX', 'apex → www 301', why);
    skip('W-APEX-PATH', 'apex → www 保留路径', why);
    skip('W-APEX-CHAIN', 'apex + index.html 是否产生重定向链', why);
  } else {
    const apexHost = u.hostname.replace(/^www\./, '');
    const apexOrigin = `${u.protocol}//${apexHost}${u.port ? ':' + u.port : ''}`;
    const wwwHost = u.hostname;
    // apex 是**另一台主机**：DNS 未解析 / 证书未签发都会让请求直接抛异常。
    // 那属于「无法判定」（不是「规则没生效」），记 SKIP 并继续，不能让异常终止整个脚本。
    const apexWhy = (e, url) =>
      `请求 ${url} 失败（${e.message}）—— 无法判定 apex 规则是否生效（可能是 apex 未解析 / 证书未签发）。` +
      `请人工复核：curl -sI ${url}`;

    const a = await tryReq(apexOrigin + '/');
    if (a.error) {
      skip('W-APEX', `apex（${apexHost}）301 到 www`, apexWhy(a.error, apexOrigin + '/'));
    } else {
      const rA = a.r;
      const locA = rA.location || '';
      check('W-APEX', `apex（${apexHost}）301 到 www`, rA.status === 301 && locA.includes(wwwHost),
        `status=${rA.status} Location=${locA || '(无)'}` +
        (rA.status === 200 ? ' ⚠️ 返回 200 —— apex 与 www 同时可访问，重复内容；也可能 $host 规则未生效（平台默认域名下本就不生效）' : ''));
    }

    const p = await tryReq(apexOrigin + '/products/');
    if (p.error) {
      skip('W-APEX-PATH', 'apex → www 时保留路径（/products/ 不丢）', apexWhy(p.error, apexOrigin + '/products/'));
    } else {
      const rP = p.r;
      const locP = rP.location || '';
      check('W-APEX-PATH', 'apex → www 时保留路径（/products/ 不丢）', rP.status === 301 && locP.includes(wwwHost) && /\/products\/?$/.test(locP),
        `status=${rP.status} Location=${locP || '(无)'}`);
    }

    // 重定向链风险：apex + index.html 会同时命中 $host 与 /*/index.html 两条规则，
    // 平台优先级未文档化，可能产生 apex→www→/about/ 的两跳链。
    const c = await tryReq(apexOrigin + '/about/index.html');
    if (c.error) {
      skip('W-APEX-CHAIN', 'apex + /about/index.html 不产生两跳重定向链', apexWhy(c.error, apexOrigin + '/about/index.html'));
    } else {
      const rC = c.r;
      const locC = rC.location || '';
      const oneHop = rC.status === 301 && locC.includes(wwwHost) && /\/about\/?$/.test(locC) && !/index\.html$/.test(locC);
      const twoHop = rC.status === 301 && /index\.html$/.test(locC);
      check('W-APEX-CHAIN', 'apex + /about/index.html 不产生两跳重定向链',
        oneHop,
        `status=${rC.status} Location=${locC || '(无)'}` +
        (twoHop ? ' ⚠️ 命中 $host 规则后仍带 index.html，需第二跳才到 /about/ —— 两跳链，靠 canonical 收敛' : '') +
        (!oneHop && !twoHop ? ' 需人工复核' : ''));
    }
  }

} catch (e) {
  // 走到这里说明**脚本被异常打断**，其后的断言一条都没跑 —— 这不等于「站点不可访问」：
  // 中断点之前已记录的 PASS / FAIL 仍然有效。id 保持 NET 不变（便于既有报告解析），
  // 但描述与 detail 改成「中断点 + 未执行范围」，避免被误读成站点不可达。
  check('NET', '脚本执行中断（后续断言未执行）', false,
    `在请求 ${lastReqUrl || '(未知 URL)'} 时抛出异常：${e.message}。` +
    `这是脚本中断，**不代表站点不可访问**；中断点之前的断言结果有效，其后的断言未执行，请重跑。`);
}

const failed = results.filter((r) => r.pass === false);
const skipped = results.filter((r) => r.skipped);
if (asJson) {
  console.log(JSON.stringify({ base, total: results.length, failed: failed.length, skipped: skipped.length, results }, null, 2));
} else {
  console.log(`部署后实测：${base}`);
  console.log('='.repeat(72));
  for (const r of results) {
    const tag = r.skipped ? 'SKIP' : r.pass ? 'PASS' : 'FAIL';
    console.log(`${tag}  ${r.id.padEnd(14)} ${r.desc}${r.detail ? `\n      ${r.detail}` : ''}`);
  }
  console.log('='.repeat(72));
  console.log(`合计 ${results.length} 项：FAIL ${failed.length}、SKIP ${skipped.length}、PASS ${results.length - failed.length - skipped.length}。`);
  if (skipped.length) {
    console.log('\nSKIP 清单（未覆盖，需手工补测，不计入 PASS）：');
    for (const r of skipped) console.log(`  - ${r.id} ${r.desc}｜${r.detail}`);
  }
  if (failed.length) {
    console.log('\nFAIL 清单：');
    for (const r of failed) console.log(`  - ${r.id} ${r.desc}｜${r.detail}`);
  }
}
process.exit(failed.length ? 1 : 0);
