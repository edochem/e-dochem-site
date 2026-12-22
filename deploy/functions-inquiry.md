# 询盘表单端点部署说明（EdgeOne Pages Functions + Resend）

> 2026-12-17 第十二批。端点从第三方表单服务改为本站自建函数。

## 方案概览

```
浏览器 ──POST /api/inquiry──▶ EdgeOne Pages Cloud Function（cloud-functions/api/inquiry.js）
                                      │
                                      └──POST https://api.resend.com/emails──▶ Resend ──▶ info@e-dochem.com
```

- **浏览器只与本站通信**，不接触 Resend —— 因此 CSP 只需 `form-action 'self'` / `connect-src 'self'`，无需放行任何第三方域名
- **函数零 npm 依赖**，只用 Web 标准 `fetch`。根 `package.json` 的 `dependencies` / `devDependencies` 保持空对象
- 运行时 **Node.js v20.x**（注意：`deploy/edgeone.json` 里的 `nodeVersion: "22.21.1"` 是**构建环境**版本，不是函数运行时）

## 为什么不用企业邮箱 SMTP

原计划是用 nodemailer 直连网易企业邮箱 SMTP。**该方案不可行**：边缘运行时不支持裸 TCP socket（`net` / `tls`），无法连接 25 / 465 / 587 端口。Edge Functions（`functions/` 目录，V8 + Web Standards）同样不行。

改为 Resend HTTP API 后：发信地址仍显示 `info@e-dochem.com`（域名已在 Resend 验证），客户回复照常回到网易企业邮箱；同时绕开了网易对境外 IP 登录的风控。

## 一、环境变量（部署后配置）

在 EdgeOne 控制台 → Pages → 你的项目 → 设置 → 环境变量，逐条添加：

| 变量名（大小写敏感） | 值 | 说明 |
|---|---|---|
| `RESEND_API_KEY` | `re_` 开头那串 | Resend 后台 → API Keys → Create API Key，权限选 **Sending access**（最小权限）。**创建后只能看一次，务必立刻复制** |
| `INQUIRY_TO_EMAIL` | `info@e-dochem.com` | 收询盘的邮箱 |
| `INQUIRY_FROM_EMAIL` | `info@e-dochem.com` | 发信地址，**必须是 Resend 已验证域名下的地址** |

**配置完必须重新部署一次** —— 环境变量在部署时注入，改完不重新部署不生效。

**不要把 API Key 写进代码或提交到 Git。** 代码里只读环境变量名。

### 缺变量时的行为

函数会返回 `500` 并明确指出缺哪个变量名，例如：
```json
{"error":"Server misconfigured: missing environment variable(s) RESEND_API_KEY, INQUIRY_FROM_EMAIL."}
```
不会静默失败。这条是上线后第一个要验证的失败路径。

## 二、函数目录名（2026-12-21 官方核实，已改正）

> **此前用 `node-functions/` 是错的——EdgeOne 官方没有这个目录名。** 2026-12-21 查 EdgeOne 官方文档确认后，已把目录改名为 `cloud-functions/`。这属于**部署阻断级修正**：目录名错则平台根本不会加载函数，表单提交必然 404。

EdgeOne 官方资料（均为 edgeone.ai 现行文档）：

| 运行时 | 官方目录 | 文档依据 |
|---|---|---|
| **Cloud Functions（Node.js v20.x，本项目采用）** | **`./cloud-functions/`** | `edgeone.ai/zh/document/187318055541846016`（Node.js 运行时）：「在项目的 ./cloud-functions/api 目录下新建 hello.js」；路由规则「Node.js 函数基于 `/cloud-functions` 目录结构生成访问路由」 |
| Pages Functions（边缘函数，V8） | `/functions/` | `edgeone.ai/document/162227908241616896`：CLI `edgeone pages init` 初始化 `functions` 目录 |

**本项目用 Cloud Functions（`cloud-functions/`）**，理由：函数已导出 `onRequest(context)`，正是官方 Handler 规范；`context.env` 读环境变量、`fetch` 调外部 HTTPS API 均被官方支持；Node.js 运行时代码包 128 MB / body 6 MB / 默认 30 s，比边缘函数宽松。

**路由映射（官方示例格式）**：`./cloud-functions/api/inquiry.js` → `/api/inquiry`。目录名大小写敏感，不要改成 `Cloud-Functions/` 或 `api/Inquiry.js`。

**入口识别**：官方规定「只有导出了 Function Handlers 方法（如 `onRequest`、`onRequestGet` 等）的文件才会生成路由」。本文件第 213 行 `export async function onRequest(context)` 满足该条件。

**判定方法**：`curl -i https://www.e-dochem.com/api/inquiry` —— 返回 `405 Method Not Allowed`（我们的函数只收 POST）说明函数生效；返回 404 或 HTML 说明没生效。若返回 404，按以下顺序排查：

1. 在 EdgeOne 控制台看构建日志，确认是否出现函数打包相关输出
2. 确认仓库里目录名就是 `cloud-functions/`（**不是** `node-functions/`）
3. 仍不行再试 `functions/`（Pages Functions 边缘运行时，本项目代码同样兼容——只用 Web 标准 API，不依赖 Node 内置模块）

## 三、函数是否需要随 `dist/` 部署

`deploy/edgeone.json` 配置的是 `buildCommand: "npm run build"` + `outputDirectory: "dist"`，走 **Git 推送自动构建**。

**当前实现：函数目录保持在项目根（`cloud-functions/`），不进 `dist/`。**

依据：官方 Node.js 运行时文档明确写「在项目的 `./cloud-functions/api` 目录下新建 hello.js」——**项目根目录**，不是构建输出目录。CLI 文档中「需将 Functions 文件夹及 `package.json` 放入输出目录」的说法针对 `edgeone pages deploy ./dist` **手动部署**路径；本项目走 Git 推送自动构建，函数目录由平台从仓库根读取。

**⚠️ 这一条仍未实测。** 如果自动构建后函数未生效，除了确认目录名，还要考虑把 `cloud-functions/` 拷进 `dist/`（这需要改构建脚本，届时再议）。判定方式仍以第五节 `curl /api/inquiry` 为准。

## 四、本地调试

```bash
npm install -g edgeone          # 安装 CLI
edgeone login                   # 必须登录（dev 需要）
edgeone pages dev               # 默认 8088 端口，函数与静态资源同端口
```

- `edgeone pages link` **是可选的**，只有需要 KV 或同步控制台环境变量时才用
- 不想登录可用 `edgeone makers dev -t <token>`
- **切记不要**在 `edgeone.json` 或 `package.json` 里配置 `edgeone pages dev`
- 本项目的 `edgeone.json` 无 `devCommand`，根 `package.json` 也无 `dev` script

## 五、部署后必测 6 项

按顺序执行，**任何一项不过都不能算上线完成**：

1. **函数是否生效**：`curl -i https://www.e-dochem.com/api/inquiry` → 期望 `405`
2. **缺变量报错**（先故意不配 `RESEND_API_KEY` 部署一次）→ 期望 `500` + 明确的变量名提示
3. **正常提交通路**：网站联系页填表提交 → 期望成功面板 + `info@e-dochem.com` 收到邮件
4. **字段校验**：留空必填项提交 → 期望字段级红字报错（不是通用错误）
5. **honeypot**：浏览器 DevTools 里给隐藏的 `website` 字段填值后提交 → 期望显示成功但**不收到邮件**
6. **404 实测**（防平台自动识别 SPA）：`curl -i https://www.e-dochem.com/no-such-page/` → 期望 `404`，**不能是 200 + 首页**。若返回 200 + 首页，说明平台把 231 页的多页站误判成 SPA 并套了 `/*` → `/index.html` 兜底，任意不存在的地址都会被搜索引擎当正常页面收录

## 六、限制与已知风险

| 项 | 数值 / 状态 |
|---|---|
| Resend 免费额度 | 3000 封/月，**每日上限 100 封** |
| 函数请求体上限 | 平台 6 MB；本函数自设 64 KB 上限（正常询盘 1–3 KB） |
| 函数超时 | 默认 30 秒（`cloudFunctions.nodejs.maxDuration` 可配 10–120 秒） |
| 内存 | 默认 1 GB |
| **频率限制** | **服务端未做 IP 级限流** |

### 关于频率限制

前端已有 60 秒 localStorage 限流，但**可被绕过**（清缓存或禁用 JS 即可）。

服务端未做 IP 级限流，原因是：边缘函数是多实例，**内存态计数不可靠**；要可靠就得引入 EdgeOne KV，**那会打破零依赖技术选型**。

当前依赖三层防护：前端本地限流 + honeypot + Resend 自身配额（每日 100 封）。对询盘业务量来说足够。**如果将来投放广告可能带来大量询盘，需要重新评估**（届时可考虑 KV 方案或升级 Resend 套餐）。

### Resend 调用失败时的处理

函数返回 `502` 并附错误摘要（**不含 API Key**），**不重试**。这意味着：发信失败时用户会看到错误提示，**这封询盘内容会丢失**。

如果业务上不能接受丢失，后续可考虑：把询盘内容先写入 KV / 对象存储再发信，或加重试。**当前未实现，属于已知取舍。**

## 七、函数行为契约

| 场景 | JSON 路径 | urlencoded 路径（JS 禁用兜底） |
|---|---|---|
| 成功 | `200 {"ok":true}` | `303` → `_next`（默认 `/contact/?sent=1`） |
| 必填缺失 / email 格式错 / consent 未勾 | `422 {"errors":[{field,message}]}` | `303` → 来源页 |
| honeypot 非空 | `200 {"ok":true}`（**不发信**） | `303` → `_next`（**不发信**） |
| 非 POST | `405` | `405` |
| content-type 不支持 | `415` | `415` |
| 请求体超大 | `413` | `413` |
| 环境变量缺失 | `500` + 缺哪个变量名 | `500` |
| Resend 拒绝 / 网络失败 | `502` + 错误摘要 | `502` |

### 安全处理

- **HTML 转义**：所有询盘内容写入邮件前转义 `& < > " '`，防止注入邮件模板
- **开放重定向防护**：`_next` / `_source_page` 来自客户端，**只接受以 `/` 开头且不以 `//` 开头、不含 `\` 的路径**，否则回退到默认值。已验证 `https://evil.example`、`//evil.example`、`/\evil.example`、`javascript:` 四种攻击载荷全部被拦截
- **字段长度裁剪**：默认 500 字符，`message` 10000 字符
- **错误响应不含 API Key**

## 八、Resend 域名验证（**未完成，2026-12-18 核实**）

**当前状态：Failed。** 域名已在 Resend 添加，但 DNS 记录未正确落地。

DNS 托管在 **Namecheap**（`ns1-3.dnsowl.com`）。实测（Google + Cloudflare DoH 双向核对）：

| 记录 | 实测状态 | 应为 |
|---|---|---|
| `resend._domainkey` TXT | **无记录** | TXT = Resend 后台 Records 页的 DKIM 值 |
| `send` | **TXT** = `send.forge.rmta.net` | **CNAME** → `send.forge.rmta.net` |
| `rsend` | **TXT** = `rsend.forge.rmta.net` | **CNAME** → `rsend.forge.rmta.net` |

修复：Namecheap → Advanced DNS → 删掉 `send`/`rsend` 的 TXT 记录 → 改用 **CNAME Record** 重建（同值）→ 新增 `resend._domainkey` 的 TXT 记录（值从 Resend 后台原样复制）→ 回 Resend 点 **Restart verification**。

### ⚠️ 不要动根域的三条记录

```
MX    hzmx01.mxmail.netease.com (5) / hzmx02.mxmail.netease.com (10)
TXT   v=spf1 include:spf.163.com -all
DMARC v=DMARC1; p=quarantine; fo=1; ruf=mailto:dmarc@qiye.163.com; rua=mailto:dmarc_report@qiye.163.com
```

这是网易企业邮箱的命脉。**根域 SPF 是 `-all` 硬失败 —— 往根域加第二条 `v=spf1` 会让整个域名发信失败，网易邮箱一起挂掉。** Resend 的记录全在子域，不与根域冲突。

### 验证通过后仍需实测

DMARC 是 `p=quarantine`，身份校验不通过的邮件会被隔离。Resend 配好后 SPF 走 `send` 子域、DKIM 走 `resend._domainkey`，理论上能对齐，**但必须实际发一封测试邮件确认没进垃圾箱**；若被隔离需回头调 DMARC 策略。

**若域名验证失效，发信会返回 403**，函数会把它转成 `502` 报出来。
