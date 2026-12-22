# deploy/ —— 部署配置（EdgeOne Pages）

> **本次交付状态：只产出配置，未部署。** 用户已明确选择「先本地交付，暂不部署」。
> 因此**没有任何真实访问地址**，下面所有「部署步骤」都是待执行的操作说明，不是已完成的事实。
> 配置是否真的生效（尤其 404 状态码、尾斜杠规范化、响应头优先级）**必须在首次部署后用
> `deploy/verify-deploy.mjs` 实测**，不能凭配置推断。

---

## 1. 文件清单

| 文件 | 用途 | 生效平台 | 部署前要做什么 |
|---|---|---|---|
| `edgeone.json` | **主配置**：构建命令 / 产物目录 / Node 版本 / 响应头 / 重定向 | EdgeOne Pages | 复制到**项目根目录**（不是 `dist/`） |
| `headers` | 备用：Cloudflare Pages / Netlify 的 `_headers` | Cloudflare Pages、Netlify | 换平台时复制为 `dist/_headers` |
| `redirects` | 备用：Cloudflare Pages / Netlify 的 `_redirects` | Cloudflare Pages、Netlify | 换平台时复制为 `dist/_redirects` |
| `optional/edgeone.hsts.json` | 可选：HSTS 响应头 | EdgeOne Pages | 正式 HTTPS 域名验证通过后手工合并 |
| `optional/edgeone.www.json` | **已合并进 `edgeone.json`**（apex → www 301，仅作来源留存） | EdgeOne Pages | 已启用，无需再合并 |
| `verify-deploy.mjs` | **部署后实测脚本**（HTTP 层 79 项断言） | 任意 | 首次部署后跑一遍 |

> `verify-deploy.mjs` 已对本地预览服务（`node src/serve.mjs`）实跑验证：**79 项，41 PASS / 38 FAIL**，
> 38 项 FAIL 全部是预期（占位符未回填 / 本地服务不实现 EdgeOne 重定向 / 本地服务统一 `no-cache`）。
> 这只证明**脚本可用**，不证明**部署配置已生效**。

**关键点：`edgeone.json` 必须放在项目根目录**（与 `package.json` 同级），EdgeOne Pages 才会在构建时读取。
本次交付把它放在 `deploy/` 下（交付约束：只允许写 `deploy/`），**上线前需要复制一次**：

```bash
cp deploy/edgeone.json ./edgeone.json
```

`headers` / `redirects` 同理：`src/build.mjs` 目前**不会**把 `deploy/` 下的文件拷进 `dist/`，
换 Cloudflare/Netlify 时需要手工复制到 `dist/`，或请前端工程师在构建脚本里加一步拷贝
（本次未改 `src/`，见第 8 节「发现但未修的问题」）。

---

## 2. 构建与部署

| 项 | 值 |
|---|---|
| 平台 | EdgeOne Pages |
| 构建命令 | `npm run build` |
| 安装命令 | `npm install` |
| 产物目录 | `dist` |
| Node 版本 | `22.21.1` |
| 构建机器 | `standard`（4 核 6GB，免费版可用） |
| 环境变量 | **无**（项目零依赖、零密钥；表单端点写在 `content/site.json` 里，构建期烤进 HTML） |

**为什么 `installCommand` 是 `npm install`（已从 `echo "skip install: ..."` 改回）**：
本项目确实零依赖（`dependencies` / `devDependencies` 都是空对象，仓库里没有 `package-lock.json`、
`.npmrc`、`node_modules`），跑 `npm install` 不会拉任何包、不会失败，只会在构建工作区写一个
`package-lock.json`（不进 `dist/`，也不进仓库），耗时几秒。

我最初写成 `echo "skip install: ..."` 是为了省这几秒，**这个取舍是错的**：EdgeOne 官方文档把
`installCommand` 描述为「自定义构建过程使用的**包管理器**」，示例只有 `npm install`。
非包管理器命令是否被平台接受**未文档化**——省几秒不值得冒「部署直接失败」的风险。
`npm install` 是文档化示例，风险更低。

**为什么 `nodeVersion` 写 `22.21.1` 而不是本机的 `22.23.4`**：EdgeOne Pages 只接受平台预装版本
（`14.21.3` / `16.20.2` / `18.20.4` / `20.18.0` / `22.11.0` / `22.17.1` / `22.21.1` / `24.5.0` / `24.11.0`），
填其他版本号可能导致部署失败。`22.21.1` 在列表内，是 22.x 里可用的最高预装版本。
构建只用到 `node:crypto` / `fs` / `http` / `os` / `path` / `url` / `zlib`，全部是 22.x 稳定 API。

**关于条数上限（各文档版本表述不一致）**：`redirects` 上限在不同文档版本里分别是 **30 / 100 / 300**，
`headers` 上限 **30**。本配置是 **9 条 headers + 2 条 redirects**，**远低于任一版本的上限**，不受该不一致影响。

### 部署步骤（待执行）

```bash
# 1) 回填占位符（见第 3 节）后本地构建并自检
npm run build
npm run check:typical          # 典型值人工核对辅助，独立于构建

# 2) 把配置放到平台能读到的位置
cp deploy/edgeone.json ./edgeone.json

# 3) 部署（二选一）
#    a) 控制台：导入 Git 仓库 → 平台读取 edgeone.json → 部署
#    b) CLI：npm i -g edgeone && edgeone login && edgeone pages deploy dist

# 4) 绑定自定义域名（DNS 解析与实名认证必须由用户自己在域名服务商完成）

# 5) 实测
node deploy/verify-deploy.mjs https://<正式域名>
```

---

## 3. 占位符：上线前必须替换

配置里的 `{{FORM_ENDPOINT}}` 与产物里的其余占位符**同源**，都来自 `content/site.json`。
`npm run build` 会把占位值原样写进 226 个 HTML、`sitemap.xml`、`robots.txt`。

| 占位符 | 出现位置 | 改哪里 | 替换后要复检什么 |
|---|---|---|---|
| `{{FORM_ENDPOINT}}` | `deploy/edgeone.json` 的 CSP（`connect-src` + `form-action`，共 2 处）、`deploy/headers` 的 CSP（2 处）、5 个联系页的表单端点 | ① `content/site.json` → `form.endpoint` ② **手工**同步改 `deploy/edgeone.json` 与 `deploy/headers` | 浏览器实测提交一封询盘，确认 CSP 没有静默拦截 `fetch` |
| `{{WEBSITE}}` | 226 页的 canonical / hreflang / og:url / og:image、`sitemap.xml` 全部 225 条 `<loc>`、`robots.txt` 的 Sitemap 行 | `content/site.json` → `seo.canonical_base`（与 `contact.website` 保持一致） | 全站 SEO 生效与否取决于这一个值；改完重新构建后 `reports/warnings.txt` 的 W01 应消失 |
| `{{BRAND_NAME}}` | 226 页（页头 / 页脚 / `og:site_name` / 版权行） | `content/site.json` → `brand.name` / `brand.legal_name` / `brand.short_name` | **会触发 W17 警告**：og:image 用内置 5×7 位图字体绘制品牌名，中文/日文/韩文字符会被静默渲染成空白，超过 23 个字符会被裁掉右边界。见第 6 节 |
| `{{EMAIL}}` | 226 页页脚 + 联系页 | `content/site.json` → `contact.email`、`form.notify_email` | 表单通知邮箱与页脚邮箱是否同一个 |
| `{{ADDRESS}}` | 226 页页脚 + 联系页 | `content/site.json` → `contact.address` | — |
| `{{PHONE}}` / `{{WHATSAPP}}` | **当前产物里不渲染**（规格 F22：值为占位时不渲染，不留死链） | `content/site.json` → `contact.phone` / `contact.whatsapp` | 填真值后会**新增**页脚与联系页的 `tel:` / `https://wa.me/` 链接，需重新跑死链与渲染检查 |
| `{{LINKEDIN_URL}}` / `{{WHATSAPP_URL}}` | **当前产物里不渲染**（规格：`social[].href` 为占位时该条不渲染） | `content/site.json` → `social[].href` | 填真值后页脚会新增外链，需确认 `rel="noopener noreferrer"` |

**替换 CSP 里的 `{{FORM_ENDPOINT}}` 时注意**：`connect-src` 与 `form-action` 必须**同源同值**，
改一条必须同时改另一条。表单走 `fetch`（`src/scripts/app.js`），缺 `connect-src` 时提交会被 CSP
直接拦截，而且**页面上看不出任何错误**（无 JS 兜底路径不受影响）。

---

## 4. 响应头设计

| 路径 | 头 | 值 | 理由 |
|---|---|---|---|
| `/*` | `Content-Security-Policy` | 见下 | 主理人已裁决定稿，与 `reports/csp-headers.txt` 逐字一致 |
| `/*` | `X-Content-Type-Options` | `nosniff` | 禁止 MIME 嗅探 |
| `/*` | `Referrer-Policy` | `strict-origin-when-cross-origin` | 跨域只带 origin，不泄露完整 URL |
| `/*` | `X-Frame-Options` | `SAMEORIGIN` | 与 CSP `frame-ancestors 'self'` 双保险（老浏览器只认前者） |
| `/`、`/*/`、`/*.html`、`/sitemap.xml`、`/robots.txt` | `Cache-Control` | `no-cache` | HTML 每次校验，改文案后立刻生效 |
| `/assets/*` | `Cache-Control` | `public, max-age=31536000, immutable` | 只有 `app.<hash8>.css` / `app.<hash8>.js`，文件名带内容哈希，内容变更即换名 |
| `/images/*` | `Cache-Control` | `public, max-age=86400, must-revalidate` | **文件名不带哈希**，不能 immutable（见第 7 节） |
| `/favicon.svg` | `Cache-Control` | `public, max-age=604800` | 同上，无哈希，7 天足够 |

**CSP（定稿，原样使用）**：

```
default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self' {{FORM_ENDPOINT}}; form-action 'self' {{FORM_ENDPOINT}}; frame-ancestors 'self'
```

已实测：产物中 `style="..."` 与 `<style>` 命中 **0 处**、内联可执行脚本 **0 处**，
所以 `style-src 'self'` / `script-src 'self'` 可以安全收紧（`reports/csp-headers.txt` 同结论）。

**HSTS 默认不启用**（`optional/edgeone.hsts.json`）。原因：HSTS 一旦下发，浏览器会在
`max-age` 期内强制走 HTTPS，且 `includeSubDomains` 会连带影响所有子域。在正式域名绑定并验证
HTTPS 之前启用，可能把还在用 HTTP 的子域或其他环境锁死。

**启用条件与灰度顺序**（架构侧已写入 `docs/site-spec.md` §7.7 与 §8.4，不再是「规格未写的自行决定」）：

1. 正式域名已绑定且 HTTPS 验证通过；
2. 用户确认子域清单（`includeSubDomains` 会连带锁死所有子域）；
3. **先用 `max-age=300` 灰度一个发布周期，确认无误再升到 `max-age=31536000`**。

第 3 条是灰度建议：HSTS 一旦下发，在 `max-age` 期内**无法撤销**，只能等过期或让访客手动清缓存。
先跑 300 秒（5 分钟）能把误锁的影响面压到最小——如果发现某个子域还在用 HTTP，5 分钟就自动解除，
而不是锁一年。所以 `optional/edgeone.hsts.json` 里的 `31536000` 是**终态值，不是起始值**：
合并进 `edgeone.json` 时先把 `max-age` 改成 `300`，灰度一个周期后再改回 `31536000` 重新部署。

**响应头优先级未在官方文档中说明**：EdgeOne Pages 未明确「多条 `headers` 规则同时命中时谁生效」。
本配置刻意让 `Cache-Control` 的路径互不重叠（`/*` 上**不放** `Cache-Control`），
所以无论平台是「更具体者胜出」还是「合并」，结果都一致；只有「第一条胜出」这种实现才会
让 `/assets/*` 退化成 `no-cache`（安全但慢）。首次部署后用 `verify-deploy.mjs` 的 `C-CSS` / `C-JS` 项确认。

---

## 5. URL 规范化

| 规则 | 配置 | 状态 |
|---|---|---|
| `/index.html` → `/` | `redirects` 第 1 条，301 | 已配置 |
| `/*/index.html` → `/:splat/` | `redirects` 第 2 条，301 | 已配置，**覆盖面未文档化，必须实测**（见下） |
| 404 返回 404 状态码 | 依赖平台对 `dist/404.html` 的默认处理 | **未配置，必须实测**。`src/serve.mjs` 本地预览是正确返回 404 的，但平台行为未验证 |
| `/products` → `/products/`（尾斜杠补全） | **未配置** | 见下 |
| apex → www | `redirects` 第 1 条（`$host` → `$wwwhost`，301） | **已启用**（主域方向已定：www）。**必须实测**——官方文档说 `$host` 仅对自定义域名生效，平台默认域名下不生效（`W-APEX` / `W-APEX-PATH` / `W-APEX-CHAIN`） |
| HTTP → HTTPS | 平台自动 | **需实测** |

### `/*/index.html` 的实际覆盖面：**依文档措辞推断可跨段，部署后必须实测确认**

官方文档「URL 路径匹配规则」对两种通配的措辞**不一样**：

| 类型 | 示例 | 官方说明原文 |
|---|---|---|
| 精确路径 | `/api/hello` | 仅匹配指定路径 |
| 占位符 | `/articles/:id` | 「匹配**单级**路径参数」；另一份文档写「会匹配**除分隔符外**的所有字符」 |
| 通配符 | `/assets/*` | 「`*` 匹配**任意内容**」，可通过 `:splat` 引用 |
| 带后缀的通配符 | `/assets/*.png` | 匹配指定目录下的 PNG 路径 |

并明确写：「`*` 为 URL 路径通配符，**不是文件系统 Glob**；`source` 中最多包含一个 `*`。」

**结论：占位符 `:id` 被明确限定为「不含分隔符」，而通配符 `*` 的措辞是「匹配任意内容」——两者形成对比，可推断 `*` 能跨越斜杠**，即 `/*/index.html` 应能覆盖 `/ar/products/calcium-formate/index.html`（splat = `ar/products/calcium-formate`）。

**但措辞精度必须守住：文档没有明写「可跨斜杠」，这是从「占位符排除分隔符 / 通配符匹配任意内容」的对比推断出来的。所以不能写成「已确认覆盖 225 页」，只能写「依文档措辞推断可跨段，部署后必须实测确认」。**

`deploy/verify-deploy.mjs` 按路径深度分 4 档实测，并输出明确覆盖面结论（`R-IDX-D0` ~ `R-IDX-D3` + `R-IDX-COV`）：

| 档 | 测的地址 | 期望 |
|---|---|---|
| D0 | `/index.html` | 301 → `/` |
| D1 | `/es/index.html` | 301 → `/es/` |
| D2 | `/products/calcium-formate/index.html` | 301 → `/products/calcium-formate/` |
| D3 | `/ar/products/calcium-formate/index.html` | 301 → `/ar/products/calcium-formate/` |

`R-IDX-COV` 会给出三种结论之一：

- **D0/D2/D3 全通过** → `*` 可跨 `/`，225 个页面的 index.html 地址全部被重定向；
- **D1 通过、D2 不通过** → `*` 只匹配单段，**只覆盖一级路径**；二级与三级路径的 index.html 地址
  会以 200 返回并与规范地址重复 → **已知风险，靠 canonical 收敛**；
- **D0 就不通过** → 重定向规则**完全未生效**（配置未下发 / 平台没读 `edgeone.json`），
  这**不是**通配语义问题。

**如果实测是「只覆盖一级路径」，不要为了凑覆盖去写会打断静态资源的通配规则**（例如 `/*` → `/:splat/`，
它会把 `/assets/app.<hash8>.css` 重定向成带尾斜杠的地址，直接打断全部 CSS/JS/图片加载）。
正确做法是接受降级 + 靠 canonical 收敛 + 记为已知风险。

### 为什么没配尾斜杠补全

EdgeOne 的 `source` 最多含一个 `*`，且 `*` 是 URL 路径通配符、无法区分「目录」与「文件」：

- 写 `/*` → `/:splat/` 会把 `/assets/app.<hash8>.css` 重定向成 `/assets/app.<hash8>.css/`，
  **直接打断全部 CSS / JS / 图片加载**。（当前构建的哈希是 `app.fc94b5cd.css`，每次改样式都会换名，
  所以配置里一律用 `/assets/*` 通配，**不要把哈希写进配置**。）
- 精确枚举需要 45 个路由 × 5 语 = **225 条**规则，EdgeOne `redirects` 上限是 **100 条**。

> 补充一个**未验证**的可能性：官方文档在讲 SPA 兜底 rewrite 时说「静态资源与函数接口仍优先匹配，
> 仅在未命中任何路由时才返回」。如果**重定向**也遵循同样的优先级，一条 `/*` → `/:splat/` 或许不会打断
> 已存在的静态文件。**但这未文档化、且失败模式是「全站 CSS/JS/图片全挂」**，
> 收益（消除几个重复 URL）远小于风险，**不建议尝试**。要试也必须在预发域名上先跑
> `verify-deploy.mjs` 的 `C-CSS` / `C-JS` / `C-IMG` 三项。

所以只能依赖平台自带的目录索引规范化。**这不是「已确认没问题」，而是「未验证」**：
首次部署后 `verify-deploy.mjs` 会逐个测 `/products`、`/about`、`/es/products`、`/ar/contact`，
如果返回 200 而不是 301，就存在重复内容风险（同一页面两个可访问 URL）。
回退方案：把 `content/site.json` 里的路由保持现状，靠每页已有的 `canonical` 让搜索引擎只认带尾斜杠的版本
（`canonical` 已实测 225/225 全部指向自身语言版本），并向主理人报告该风险。

### 404 状态码与 SPA 误判风险（**部署后第一件事**）

官方文档说明平台「**默认会自动识别单页应用（SPA）**」，并提到「构建产物中包含多个 HTML 文件」时
可能被识别为非 SPA。本项目是 **226 个 HTML 的多页站**。

**如果平台误判为 SPA 并套用 `/*` → `/index.html` 兜底，所有不存在的地址都会返回 200 + 首页内容。**
这比「错误页被收录」严重得多——**全站任意乱输地址都会返回首页**（软 404，搜索引擎会把无限多个
URL 当成首页的重复内容）。

我们的 `edgeone.json` **没有**写 SPA 兜底规则（也不该写——写了等于主动制造这个问题），
所以**只能靠平台不误判**。因此：

> **部署后第一件事就是实测一个不存在的路径**（如 `/nonexistent-page-xyz`）是否返回 404。

`verify-deploy.mjs` 用 3 条 `N-SPA-*` 断言覆盖根路径 / 深层路径 / 语言子目录，
用 `noindex` + 「Page not found」判定「是本站 404 页」，用首页 hero 文案判定「是首页内容」，
并明确区分三种结果：404 页 / 平台默认页 / **首页（= SPA 误判）**。

这组断言已做**反向验证**：用一个「任何路径都返回 200 + 首页」的模拟服务器跑一遍，
3 条 `N-SPA-*` 全部 FAIL 并点明「平台把多页站误判成 SPA，套用了 `/*` → `/index.html` 兜底」。
同时暴露出我上一版 `N-404-BODY` 的缺陷——它只校验「有 `href="/"` 且长度 > 1000」，
**而首页同样满足这两个条件**，所以在 SPA 误判时会**误判为 PASS**。现已改为校验 `noindex` + 「Page not found」。

**如果实测发现被误判为 SPA**：回退方案是在 EdgeOne 控制台显式关闭 SPA 识别 / 配置自定义错误页面，
或用规则引擎让未命中路径返回 404。这需要在控制台操作，本次未做。

### 404 状态码如果平台不自动处理

如果实测发现不存在的路径返回 200 + `404.html` 内容（SEO 上是坏结果：搜索引擎会把错误页当正常页收录），
回退方案是在 EdgeOne 控制台用**规则引擎 → HTTP 应答**或**自定义错误页面**配置 4xx 响应，
把 `dist/404.html` 的内容作为 404 响应体。这需要在控制台操作，本次未做。

---

## 6. 品牌名回填后必须复检 og:image

`src/build/assets.mjs` 用**内置 5×7 位图字体**手写 PNG 编码器生成 1200×630 的 `dist/images/og/default-og.png`，
品牌名按 `brand.short_name || brand.name` 绘制。这个字体只收录了拉丁字母、数字、空格、`-`、`.`、`&`。

两个上线后才会暴露的问题（构建期只发 W17 警告，**不改变绘制行为**）：

1. **未收录字符被静默渲染成空白**——中文 / 日文 / 韩文品牌名会在图上完全消失，看不出任何报错；
2. **超宽被裁掉**——`总宽 = 字符数 × 48px`，超过 1120px（1200 画布左右各留 40px）时右侧被裁，
   即 `toUpperCase()` 后超过 **23 个字符**的品牌名会溢出。

当前占位状态（`{{BRAND_NAME}}`）**不触发** W17，所以 `reports/warnings.txt` 现在是 141 条、无 W17。
**回填品牌名后必须重新构建并检查 `reports/warnings.txt` 是否出现 W17**；如果出现，
要么把品牌名改成拉丁字母 / 数字 / 空格 / `-` `.` `&` 且不超过 23 字符，
要么用设计稿替换 `dist/images/og/default-og.png` 的生成逻辑。

已实测当前 og:image：`1200×630`、34,269 B（34 KB，规格要求 ≤200KB ✅），
`og:image:width` / `height` 声明 `1200` / `630` ✅，`twitter:card` = `summary_large_image` ✅。

---

## 7. 与 `docs/site-spec.md` 的对照

架构侧已把部署平台事实回写 `docs/site-spec.md`（第七批），**本配置与规格现已一致，无需改动**。

| 项 | 规格现状 | 本配置 | 结论 |
|---|---|---|---|
| 配置文件形态 | §7.7 已重写：`deploy/edgeone.json` 是**唯一生效配置**；`deploy/headers` + `deploy/redirects` 标注为 Cloudflare / Netlify 备用格式，写明「EdgeOne 部署时它们不参与生效」 | 主配置 `deploy/edgeone.json`；两份备用文件已按此标注 | ✅ **与规格一致**（原偏离已转正文） |
| `/images/*` 缓存 | §7.6 已采纳短缓存，不为图片加哈希。规格写明原则：「`immutable` 的前提是『内容变更即换名』，前提不成立时配 `immutable` 就是把用户的更新屏蔽一年」 | `public, max-age=86400, must-revalidate` | ✅ **与规格一致**（原偏离已转正文） |
| `/favicon.svg` 缓存 | §7.6 / §7.7 本批已补登 | `public, max-age=604800` | ✅ 一致 |
| 尾斜杠补全 | §2.1 规则 2 已从「必须 301」降级为「依赖平台目录索引规范化 + canonical 兜底」，并标注**这是「未验证」不是「已确认没问题」** | 未配置，README 第 5 节说明原因与回退 | ✅ 一致 |
| 404 状态码 | §7.7 / §8.3 已列为**硬性要求**：不存在的路径必须返回 404，不得返回 200 + `404.html` 内容 | 依赖平台默认行为，README 第 5 节给出控制台回退方案 | ✅ 一致 |
| HSTS | §7.7 / §8.4 已从「通用安全头」移出默认下发，改为默认不启用 + 三条启用条件（含 `max-age=300` 灰度） | 默认不启用，放 `optional/`；灰度顺序见第 4 节 | ✅ 一致 |
| `X-Frame-Options` | `SAMEORIGIN` | `SAMEORIGIN` | ✅ 一致 |
| CSP | 与 `reports/csp-headers.txt` 同源 | 逐字一致（177 字符） | ✅ 一致 |
| `nodeVersion` | 只能填平台预装版本 | `22.21.1`（本机 `v22.23.4` 不在列表内） | ✅ 一致 |
| `headers` / `redirects` 条数上限 | 30 / 100 | 9 / 2 | ✅ 在上限内 |

**规格侧新增的 6 条必测项**（§8.3 / §8.4）已全部落进 `deploy/verify-deploy.mjs`：

| 必测项 | 对应断言 |
|---|---|
| 响应头是否真的下发（`curl -I` 抽测） | `H-*` 4 项 + `CSP-1` ~ `CSP-8` |
| 无尾斜杠路径响应 | `R-TS/products`、`R-TS/about`、`R-TS/es/products`、`R-TS/ar/contact` |
| `/*/index.html` 通配是否跨 `/` | `R-IDX-D0` ~ `R-IDX-D3` + `R-IDX-COV`（输出明确覆盖面结论） |
| 404 状态码 | `N-404` / `N-404-BODY` / `N-404-NOINDEX` / `N-404-LANG` |
| HTTP → HTTPS | `S-HTTP` |
| `/images/*` 改图后是否生效 | `C-IMG`（未配 immutable）+ `C-IMG-TTL`（max-age ≤ 86400 且 must-revalidate） |

---

## 8. 回滚

| 场景 | 做法 |
|---|---|
| 部署后页面异常 | EdgeOne Pages 控制台 → 项目 → 部署记录 → 选上一个可用版本「回滚/重新部署」。回滚是**秒级**的（边缘节点切版本），不需要重新构建 |
| 配置改错（响应头 / 重定向） | 回滚到上一个部署版本；或改 `deploy/edgeone.json` 后重新部署 |
| 内容改错（文案 / 产品数据） | 改 `content/*.json` → `npm run build` → 重新部署。**注意：CSS / JS 文件名带内容哈希**，改样式或脚本会换文件名，旧文件不会残留在 `dist/`（构建会把陈旧文件移出） |
| 表单端点换服务商 | 同时改 `content/site.json` → `form.endpoint` **和** `deploy/edgeone.json` 的 CSP（`connect-src` + `form-action` 两处），漏改任一处都会让表单静默失败 |

**没有数据库、没有服务端状态**，所以回滚不涉及数据变更，也不存在不可逆操作。
唯一的「不可逆」是 HSTS：一旦对正式域名下发 `includeSubDomains`，在 `max-age` 期内无法撤销，
只能等过期或让访客手动清 HSTS 缓存——这也是它默认不启用的原因。

---

## 9. 环境变量清单

**无。** 本项目零依赖、零密钥、零第三方脚本（已实测：226 页中外部 `href` / `src` 引用 **0 个**）。
`content/site.json` 的 `analytics.provider` 与 `analytics.site_id` 都是空串，未接入统计。

如果之后要接统计脚本，必须同时：① 改 CSP 加 `script-src` 白名单 ② 走主理人审批（规格 §8.1「第三方脚本 0 个」是红线）。
