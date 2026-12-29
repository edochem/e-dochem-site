# 上线前检查清单 · chem-export-site

## 现行状态 · 第三十二批（v32，2026-12-29 已上线）

**正式域名**：`https://www.e-dochem.com/`
**上线提交**：`3448bf5`（`main`，由 `review/metallurgy-about-merge` 合并）；检查记录见本文件首部与文末第三十二批增量
**部署状态**：✅ 已推送 GitHub `edochem/e-dochem-site` 并由 EdgeOne Pages Git CI 发布，公网验收 `failureCount=0`（`/tmp/verify-v32-public.mjs`）

| 项 | 当前真实状态 | 证据 / 说明 |
|---|---|---|
| 目录规模 | **49 个 published 产品 / 8 个行业 / 331 HTML / sitemap 330 条** | 行业 order 2 为 `gold-refining-metallurgy`（黄金提炼与冶金）；原 46 产品全部保留，新增 `gold-leaching-agent`、`sodium-carbonate`、`magnesium-oxide`；五语各 49 个产品页 |
| 最新构建 | `2026-12-29T14:48:58.201Z`：HTML 331 / sitemap 330 / 警告 **202** / 阻断 **0** / 占位标记 **57** | CSS `app.4d332748.css`（71,571 B）、JS `app.a3f9b323.js`（22,929 B）；`dist/` 354 文件 / 11,901,735 B；V35 / V41 / V27 / CSP 渲染后校验全过 |
| 57 处占位标记口径 | 49 `hs_code` + 1 `gold-leaching-agent.cas` + 5 `contact.channels.hours_value` + 2 `social[].href` | 全部为「报价时确认」或守卫跳过项；渲染 HTML / sitemap / llms.txt 中 `[TBD]`、`{{}}`、`GB 1886`、`food grade` **0 命中** |
| food grade 全量删除 | ✅ 已完成 | 4 产品 `food_grade` 枚举、五语 `dict.grade.food_grade`、78 处 summary/SEO、45 条食品用途应用项、西语表单 2 处占位符清除；3 个含食品级国标产品的 `standard` 与 `specs[].value` 改为「报价时确认」，`method` 留空（隐藏方法列） |
| 301 重定向 | ✅ 公网实测通过 | 五语 `/industries/food-additives/` 均 301 至各自 `/industries/` |
| 安全响应头 | ✅ 公网实测通过 | CSP `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'self'`；HSTS `max-age=31536000` |
| 五语与视觉 | ✅ 已验收 | 五语叶子键零差异；11 张 1440 / 375 / 阿语 RTL 真实视口截图横向溢出全为 0（`output/v32-review/`） |
| 询盘与身份 | ✅ 保持真实边界 | `info@e-dochem.com` / Resend + EdgeOne Cloud Functions 未改；EDO 为 trading supplier，不宣称自有工厂或认证；附件仅本地校验不上传 |

**待运营补齐（非上线阻断项）**：黄金浸出剂化学名称/CAS/SDS 与 3 个新品的实测规格；矿用等级确认与专用场景图；真实产品/包装照片；真实询盘投递至 `info@e-dochem.com` 收信确认与附件上传契约；量化声明依据（20,000 MT、30+ 国家、150+ 客户、20+ 年经验等）；Google Search Console / Bing 提交 sitemap。

---

> ### 历史快照 · 2026-12-17 首次静态审计（下文原文保留，数字对应旧构建）
>
> 下文 A/B 部分与增量记录为各批次当时的审计快照，**不代表当前线上状态**；当前状态以上表为准。

**检查对象**：`dist/` —— **对应构建 `2026-12-17T02:12:43.844Z`（本地 10:12:43）**
`reports/build-summary.txt`：HTML 226 页 / 警告 **140** / 阻断 0
**审计时间**：`2026-12-17T02:20:29.003Z`（复跑）；审计脚本已内建校验「构建后被改动的 dist 文件数 = **0** ✅」，
即本清单全部数字对应这一次最终构建，不存在读到中间产物的可能。
**检查方式**：只读静态审计（`node reports/seo-audit.mjs` → `reports/seo-audit.txt`）+ 配置审查
**检查人**：deploy-seo-engineer
**检查日期**：2026-12-17

> ### 审计版本说明
> 本清单数字已从 08:14:53 构建**全部更新**为 **10:12:43 最终构建**。两版之间的实质变化：
>
> | 项 | 08:14:53 | **10:12:43（本次）** |
> |---|---|---|
> | 占位标记总数（`reports/tbd-report.txt`） | 88 | **45** |
> | 产物内 `[TBD]` 出现次数 / 涉及页数 | 805 / 205 页 | **40 / 15 页** |
> | 警告数 | 141 | **140** |
> | CSS | 53,684 B（`app.fc94b5cd.css`） | **53,763 B（`app.72523ea3.css`）** |
> | `sitemap.xml` | 155,528 B | **176,003 B** |
> | `robots.txt` | 57 B | **70 B** |
> | `og:image` | 34,269 B（**未绘制品牌名**） | **34,721 B（已绘制 `EDO`）** |
> | `BreadcrumbList.item` | 765 条**占位符前缀** | **765 条绝对 http(s) URL** |
> | `canonical` / `og:url` / sitemap 绝对 URL 判定 | **跳过**（占位状态） | **可判定：非绝对 0 条** |
> | 邮件链接 `mailto:` | 0 | **462** |
> | 外链（脚本口径） | 0 | **1,806**（口径说明见 B6） |
>
> **08:14:53 → 10:12:43 已修复并从「发现但未修」移除的 3 项**（08:05 构建时存在）：
> ① 标题层级跳级（10 页 → **0 页**）② 联系页重复标题（**已消失**）
> ③ `BreadcrumbList` 的 `item` 765 条真·相对路径（→ 占位符前缀 → **本版已是绝对 URL**）。

> ## ⚠️ 本次交付状态：未部署，无真实访问地址
>
> 用户已明确选择「先本地交付，暂不部署」。因此本清单中**所有需要真实 HTTP 请求才能确认的项**
> （HTTPS、状态码、响应头是否真的生效、多端渲染、控制台报错、表单投递、跨浏览器）
> **一律标 `N-A（未部署，无法实测）`，不算 PASS。**
> 部署完成后跑 `node deploy/verify-deploy.mjs https://<域名>` 补齐这些项。

**判定规则**：A 部分任一项未清零 → 不可上线。B 部分任一 ❌ 未解决 → 不可上线。`N-A` 不算 PASS。

> ## 2026-12-24 营销优化批次构建更新（下文静态审计数字对应 10:12:43 旧构建）
>
> 下文逐项审计（226 页 / 警告 140 / 占位 45）对应 `2026-12-17T02:12:43.844Z` 构建，**原文保留作为历史快照**。2026-12-24 营销优化批次（提交 `913aeb5`）已推送，最新正式构建数字如下（`reports/build-summary.txt` 生成时间 `2026-12-24T11:59:23.953Z`）：
>
> | 项 | 2026-12-17 旧构建 | **2026-12-24 最新构建** |
> |---|---|---|
> | HTML 文件数 | 226 | **236**（+5 个 `/guides/` 页面；其余为产品/行业/内页增量） |
> | `sitemap.xml` 条目 | 230 | **235** |
> | 警告数 | 140 | **143**（新增 `/guides/` 与 SEO/结构化数据扩展，未阻断） |
> | 阻断错误 | 0 | **0** |
> | 占位标记 | 45 | **38**（31 `hs_code` 整列隐藏 + 5 `hours_value` 整行不输出 + 2 `social` 守卫跳过，全部对访客不可见） |
> | CSS | `app.72523ea3.css` 53,763 B | **`app.3ca3c721.css` 57,446 B** |
> | JS | — | **`app.91b5c3cb.js` 15,704 B** |
> | `dist/` 总大小 | — | **7,078,514 B**（236 HTML）/ 全部文件 247 个 7,376,778 B |
> | 新增产物 | — | **`dist/llms.txt`**（43 行 / 2,045 B，AI 搜索事实清单） |
>
> 渲染后校验：`V35 / V41 / V27 / CSP` 全过（`style=` 命中 0 次、`<style>` 命中 0 次）；产物目录无陈旧遗留文件。
> **部署后待补项**：线上 `/`、`/guides/`（含五语）、`/llms.txt`、`/sitemap.xml`、`/robots.txt` 的 HTTP 200 与 CSP/HSTS 响应头实测；联系页询盘收信确认；真实出口案例 / 图片素材 / 社交账号 / 营业时间五语文案待用户提供后集成（**严禁编造**）。
>
> **2026-12-24 第十四批（真实 logo）增量**：页面数 / 警告 / 占位均不变（236 / 143 / 38），CSS 换名为 `app.ab6ec486.css`（57,158 B）；新增 `dist/images/brand/logo.png`（128,723 B，彩色透明页头）、`dist/images/brand/logo-white.png`（28,794 B，反白页脚）、`dist/favicon.png`（3,063 B）；`dist/images/og/default-og.png`（123,338 B）改为白底 + 真实 logo + 定位文案。页头/页脚已移除文字品牌名避免与 logo 内「E-DO」重复，`<link rel="icon" type="image/png">`，Organization `logo` 指向真实 PNG。
>
> **2026-12-24 第十五批（新增第 8 行业 `oilfield-drilling`）**：HTML **241**（+5 个五语行业详情页）、sitemap **240**、警告 **150**（+5 W08 + 1 W13）、占位 **38**、阻断 **0**；CSS 不变。新增 `oilfield` 行业图标，五语「7→8」文案全同步，`dist/llms.txt` 自动纳入新行业链接。新行业当前 0 产品、渲染空态，**待用户确认产品归属**（严禁代填）。
>
> **2026-12-24 第十六批（About 重写 + 全站移除成立年份）**：页面数 / 警告 / 占位均不变（241 / 150 / 38）。五语 About 以「客户五个采购关切」重写，把「近 20 年经验」归属团队从业经历；`facts.founded_year`、`Organization.foundingDate`、`llms.txt` 的 `Founded`、`about.facts` 的 `Founded` 项全部移除，`dist/` 全量无 `2023 / Founded` 残留。V21 `FACTS_KEYS` 10→9。
>
> **2026-12-24 第十七批（创始人背书区块）**：页面数 / 警告 / 占位均不变（241 / 150 / 38）；CSS 换名为 `app.4e2dbc89.css`。About 页新增 `.about-founder` 区块，五语同步呈现 Mr Wang 近 20 年化工品进出口经验与服务澳大利亚、泰国、印度尼西亚、德国、中东、墨西哥、新加坡客户的真实履历，以客户信任视角撰写；无成立年份残留。
>
> **2026-12-24 第十八批（市场国家扩充）**：页面数 / 警告 / 占位均不变（241 / 150 / 38），阻断 **0**；CSS 换名为 `app.4cc46595.css`（57,355 B）。`facts.export_countries` 扩为 8 大区（+`Africa`）；五语 About 市场分区由 5 组扩为 8 组 / 18 国，新增 `.market__countries` 国家行，含用户本次要求的日本、韩国、孟加拉、巴基斯坦、新西兰、英国、坦桑尼亚、菲律宾、越南、沙特、土耳其、巴西，并与创始人已服务市场口径一致；`dist/llms.txt` 新增 `- Countries served` 18 国清单（由英文 `about.markets` 派生）。
>
> **2026-12-24 第十九批（首页去标题栏 + 数字条更新）**：页面数 / 警告 / 占位均不变（241 / 150 / 38），阻断 **0**；CSS 换名为 `app.95fed983.css`（57,316 B）。首页去掉「EDO at a glance」标题栏（五语对应标题 0 残留），数字条由 4 项改为「18 国市场 / ~20 年团队经验 / ~100 客户 / 20000 MT 年产能」；20 年经验归属团队/创始人从业经历而非公司成立年限，`~` 表述不夸大。
>
> **2026-12-24 第二十批（首页场景图 + 首屏大背景 + Countries served 30+）**：页面数 / 警告 / 占位均不变（241 / 150 / 38），阻断 **0**；CSS 换名为 `app.217abef4.css`（59,142 B）。新增 9 张原创统一风格场景图（`dist/images/scenes/` 共 1.6 MB，水印已裁净）：首屏改全幅背景大图 + 深色功能遮罩，8 个行业卡片升级为「16:9 场景图 + 行业名 + 一句极简说明」，五语同步；首页数字条 `Countries served` 由 `18` 改为 `30+`（About 页 18 国为重点市场代表清单，口径不矛盾）。场景图为行业示意图，不冒充自有工厂/客户现场。
>
> **2026-12-24 第二十一批（页脚联系栏「图标 + 用途标签」）**：页面数 / 警告 / 占位均不变（241 / 150 / 38），阻断 **0**；CSS 换名为 `app.6739cfd2.css`（59,730 B）。参考 CCC 页脚，页脚联系栏升级为「图标 + 用途标签 + 值」三段式：邮箱（General & sales enquiries）、电话（Phone & WhatsApp）、WhatsApp、地址（Head office）各带图标与标签；新增 `phone`/`mail`/`pin`/`clock` 图标。办公时间因仍为 `[TBD]` 不渲染，待用户提供真实营业时间。
>
> **2026-12-24 第二十二批（新增 WeChat 微信号 edochem）**：页面数 / 警告 / 占位均不变（241 / 150 / 38），阻断 **0**；CSS 不变。采用「保留 WhatsApp + 新增 WeChat」方案：`contact.wechat = "edochem"`，联系页与页脚各新增 WeChat 项（`wechat` 图标 + 五语标签 + 纯文本微信号，不做超链接因微信无统一加好友协议），`dist/llms.txt` 补 `- WeChat: edochem`；WhatsApp 直达与首页「Chat on WhatsApp」按钮保留。
>
> **2026-12-25 第二十三批（页脚删除 WhatsApp 一栏）**：页面数 / 警告 / 占位均不变（241 / 150 / 38），阻断 **0**；CSS 不变。页脚联系栏移除 WhatsApp 独立项，电话标签改回纯「Phone」，五语页脚现为「邮箱 / Phone / WeChat / 地址」4 项、0 处 WhatsApp；首页首屏按钮与联系页 WhatsApp 渠道保留不变。
>
> **2026-12-25 第二十四批（首屏性能优化）**：页面数 / 警告 / 占位均不变（241 / 150 / 38），阻断 **0**；CSS 不变。实测确认 Brotli 压缩、`.css/.js` immutable 长缓存、`defer`、系统字体、场景图 lazy 均已就位；本轮落地三项：① 首屏背景图 376→214 KB 并新增五语首页 `preload`（缩短 LCP）；② 8 张场景图 1.2 MB→855 KB，显式宽高同步 880×504；③ 品牌 logo 源图 480×443→208×192（128→35 KB）。首屏关键资源约 560→376 KB（未压缩计），减约 33%。

---

## A. 阻断项（必须清零才能上线）

> ### 本轮（10:12:43 构建）占位符实测口径
>
> `reports/tbd-report.txt` 报 **45 处**（locales 5 + products.json 30 + site.json 10），与主理人基线一致。
> 但**「45 处」与「产物里能看到多少」是两件事**——本轮逐条核实了每处占位符在 `dist/` 中的实际渲染结果：
>
> | 类别 | 处数 | 在 `dist/` 中的实际表现 |
> |---|---|---|
> | **真正渲染进 HTML 的** | **7** | `{{ADDRESS}}`（226 页页脚 + 联系页）、`{{FORM_ENDPOINT}}`（5 个联系页）、`facts.*` 5 项 `[TBD]`（15 页 / 40 次） |
> | **当前被模板静默跳过、产物中 0 次出现** | **38** | `hs_code` 30（HS 列整列隐藏）、`hours_value` 5（Business hours 行整行不渲染）、`{{PHONE}}` / `{{LINKEDIN_URL}}` / `{{WHATSAPP_URL}}`（`isPlaceholder()` 守卫跳过） |
>
> **这意味着两件事，必须分开看：**
> ① **上线前必须清零的仍是全部 45 处** —— `flags.show_tbd_placeholder` 改 `false` 后，V27 检查的是**渲染后的 HTML**，
>    所以那 38 处**不会**阻断构建；但 `reports/tbd-report.txt` 仍会列出 45 处，且它们代表**页面缺少本该有的内容**
>    （没有 HS 编码列、没有营业时间、没有电话、没有社交链接）——这是内容缺失，不是「已经处理好了」。
> ② **回填这 38 处会改变页面结构，必须重新做渲染检查** —— HS 列出现（表格列数变化影响窄屏）、
>    联系页新增 Business hours 行、226 页页脚新增 `tel:` 链接与社交外链。

### A1 · `content/site.json` 占位符（**10 处**，上一版 23 处）

**已回填、从本清单移除的 13 处**（10:12:43 构建实测确认）：
`brand.name` = `EDO` / `brand.legal_name` = `SHANGHAI E-DO INTERNATIONAL LLC` / `brand.short_name` = `EDO` /
`contact.email` = `info@e-dochem.com` / `contact.whatsapp` = `+86 153 0165 8758` /
`contact.website` = `https://www.e-dochem.com` / `seo.canonical_base` = `https://www.e-dochem.com` /
`form.notify_email` = `info@e-dochem.com` /
`facts.founded_year` = `2023` / `facts.lead_time` = `7` / `facts.incoterms` = `EXW, FOB, CFR, CIF` /
`facts.main_ports` = `Shanghai, Qingdao, Ningbo, Tianjin` / `facts.moq_default` = `20GP`。

**剩余 10 处：**

| # | 字段路径 | 当前值 | 在 `dist/` 中的实际表现 | 改完会影响什么 |
|---|---|---|---|---|
| A1-1 | `contact.phone` | `{{PHONE}}` | **0 次出现** —— `contact.mjs` / `footer.mjs` 的 `isPlaceholder()` 守卫整条跳过 | 226 页页脚 + 5 个联系页**新增 `tel:` 链接**（当前全站 `tel:` = **0** 个）。**需重新做渲染与无障碍检查**（新增链接文本与点击区域） |
| A1-2 | `contact.address` | `{{ADDRESS}}` | **226 / 226 页可见** —— 页脚 Contact 区块 + 联系页 channels 区块，以 `<span class="bidi-ltr" dir="ltr">{{ADDRESS}}</span>` 原样输出 | 226 页页脚 + 5 个联系页。**这是当前唯一全站可见的 `{{}}` 占位符** |
| A1-3 | `form.endpoint` | `{{FORM_ENDPOINT}}` | **5 个联系页可见** —— `<form action="{{FORM_ENDPOINT}}">` + `data-endpoint="{{FORM_ENDPOINT}}"` | 表单端点。**同时是 A7 的 CSP 占位符来源**（`reports/csp-headers.txt` 由它推导），两处必须同值 |
| A1-4 | `social[0].href`（LinkedIn） | `{{LINKEDIN_URL}}` | **0 次出现** —— `footer.mjs` 对占位 `href` 执行 `continue`，整条不渲染 | 226 页页脚**新增外链**（当前全站 `linkedin` 出现 **0** 次）。新增外链需确认 `rel="noopener noreferrer"`（模板已带） |
| A1-5 | `social[1].href`（WhatsApp 社交条目） | `{{WHATSAPP_URL}}` | **0 次出现** —— 同上 | 同上。**注意与 A1-6 区分**：`contact.whatsapp` 已回填且已渲染为 `https://wa.me/8615301658758`（226 页），本条是**另一个**社交图标条目 |
| A1-6 | `facts.export_countries` | `[TBD]` | **10 页可见**（5 语 × 首页「Countries and regions we export to」+ 关于页「Countries and regions served」） | 首页 trust-strip + 关于页 facts-grid |
| A1-7 | `facts.annual_capacity` | `[TBD]` | **5 页可见**（5 语关于页「Annual capacity (tonnes)」） | 关于页 facts-grid |
| A1-8 | `facts.employees` | `[TBD]` | **5 页可见**（5 语关于页「Employees」） | 关于页 facts-grid |
| A1-9 | `facts.sample_policy` | `[TBD]` | **10 页可见**（5 语 × 首页 FAQ 折叠块 + FAQ 页），其中 **5 处落在 JSON-LD 里** | ⚠️ **本轮新发现**：FAQ 页的 `FAQPage` 结构化数据 `Answer.text` 内含 `[TBD]`（5 语各 1 处）——**结构化数据里的占位符会被搜索引擎原样读取**，比 HTML 正文里的更值得优先处理 |
| A1-10 | `facts.payment_terms` | `[TBD]` | **5 页可见**（5 语首页「Payment terms」） | 首页 trust-strip |

> **A1-9 的 JSON-LD 残留值得单独说**：5 个 FAQ 页的 `<script type="application/ld+json">` 里，
> `FAQPage.mainEntity[].acceptedAnswer.text` 含 `Our standard sample policy: [TBD].`（各语言对应译文）。
> 审计脚本的「产物内占位符残留」只统计了**页面级**命中次数（40 次），
> 这 5 处是**其中的一部分**（FAQ 页每页 2 处 = HTML 1 + JSON-LD 1）。

### A2 · `content/site.json` 空值（2 处 · 与上一版相同）

| # | 字段 | 当前值 | 说明 |
|---|---|---|---|
| A2-1 | `certifications` | `[]` 空数组 | 质量页的认证区无内容（`reports/warnings.txt` 的 **W09** 仍在）。**要么填真实认证，要么确认「无认证可展示」是事实**——不要留空数组上线 |
| A2-2 | `legal.icp` | `""` 空串 | 若目标市场含中国大陆且服务器在中国大陆，页脚必须放备案号；否则留空是规格允许的（§7 表格）。**需用户明确回答** |

### A3 · `content/products.json`（**30 处占位符**，上一版 60 处）

| # | 字段 | 当前值 | 数量 | 在 `dist/` 中的实际表现 |
|---|---|---|---|---|
| A3-1 | `[0..29].hs_code` | `[TBD]` | **30 / 30** | **0 次出现** —— 全部为 `[TBD]` 时构建按 §5.4.4 **整列隐藏**（`spec.mjs` 的 `hsVisible` 为 false，`<col>` / `<th>` / `<td>` / 详情页属性行都不输出）。`reports/warnings.txt` 的 **W06（30 条）+ W12（1 条）** 记录此事 |
| A3-2 | `[0..29].moq` | ~~`[TBD]`~~ → **已回填 `"20gp"`** | 0 / 30 | ✅ **已从清单移除**。实测产品页渲染为 `One 20GP container`（字典映射，非裸值） |
| A3-3 | `[0..29].documents` | `[]` 空数组 | 30 / 30 | **非占位符**，是空数组。`reports/warnings.txt` 的 **W07（30 条）** 记录「产品页文档区块维持『按需提供』形态」。**与 A9 是同一件事**——SDS/COA 不上线即应保持为空 |

> **A3-1 回填后必须重做多端渲染检查**：HS 列会**重新出现**（产品中心表格、7 个行业详情页表格、30 个产品详情页属性行），
> 表格列数变化会影响窄屏卡片变形。**这是 38 处「静默跳过」占位符中影响面最大的一组。**

### A4 · `content/locales/{en,es,ar,ja,ko}.json`（5 处 · 与上一版相同）

| # | 字段 | 当前值 | 数量 | 落在哪个页面 | 缺失时页面如何显示 |
|---|---|---|---|---|---|
| A4-1 | `contact.channels.hours_value` | `[TBD]` | 5 语各 1 处 | **5 个联系页**（`/contact/` `/es/contact/` `/ar/contact/` `/ja/contact/` `/ko/contact/`）的 `aside.contact-layout__aside` → 「Other ways to reach us」下的 `.channels` 区块 | **整行不渲染**——不是显示成 `[TBD]`。`src/build/pages/contact.mjs:45-47`：`if (hours && hours !== '[TBD]')` 才 push 該 channel。实测 5 个联系页的 `.channels` 只有 **Email / WhatsApp / Address 三行**，无 `Business hours` 标签、无 `[TBD]` 文本 |

> **A4-1 的落点已按要求逐页核实（10:12:43 构建）**：
> - **落点**：`src/build/pages/contact.mjs` 第 44–47 行，key 由 `site.contact.business_hours_key`（= `contact.channels.hours_value`）指定，
>   标签取 `contact.channels.hours_label`（英文 `Business hours`）。
> - **缺失时**：整行跳过，页面**不留空壳、不显示占位符**。实测 `dist/contact/index.html` 中
>   `Business hours` 出现 **0** 次、`[TBD]` 出现 **0** 次；`.channels` 内为 Email / WhatsApp / Address 三项。
> - **回填后**：5 个联系页各新增一行 `Business hours`，`.channels` 从 3 项变 4 项。**需重新检查联系页在窄屏下的换行**。
> - **`reports/tbd-report.txt` 对本条写的是「受影响页：全部页面」，这个口径不准确**——`src/build/validate.mjs:822`
>   收集语言包 `[TBD]` 时统一写 `pages: ['*']`，并未按字段实际渲染位置计算。**实际只影响 5 个联系页**。
>   这是报告生成逻辑的口径问题（不影响构建、不影响产物），**记录以免据此误判影响面**。

### A5 · 构建开关

| # | 字段 | 当前值 | 必须改成 |
|---|---|---|---|
| A5-1 | `content/site.json` → `flags.show_tbd_placeholder` | `true` | `false` |

> 改成 `false` 后重新构建，**V27 / V28 会阻断构建**：
> - **V27**（`src/build.mjs:429-443`）逐页检查**渲染后的 HTML**：含 `[TBD]` 或 `{{UPPER_SNAKE}}` 即失败。
>   按当前产物，**会触发 V27 的是 7 处**：`{{ADDRESS}}`（226 页）、`{{FORM_ENDPOINT}}`（5 页）、`facts.*` 5 项 `[TBD]`（15 页）。
> - **V28**（`src/build/validate.mjs:182-191`）检查 `contact.email` 与 `form.endpoint` 是否仍为占位——
>   `contact.email` 已回填 ✅，**`form.endpoint` 仍会触发 V28**。
> - **那 38 处「静默跳过」的占位符不会触发 V27**（因为它们不出现在 HTML 里）——
>   **所以「构建能通过」不等于「45 处已清零」**，仍须对照 `reports/tbd-report.txt` 逐条核。
>
> **当前产物实测（10:12:43 构建）**：
> 含 `{{UPPER_SNAKE}}` 的页面 **226 / 226**（全部因页脚 `{{ADDRESS}}`）；
> 实际出现的占位符只有 **2 种**：`{{ADDRESS}}`（226 页）、`{{FORM_ENDPOINT}}`（5 页）。
> 含 `[TBD]` 的页面 **15**（5 语 × 首页 3 + 关于页 3 + FAQ 页 2），出现总次数 **40**。

### A6 · og:image 品牌名（W17）—— ✅ **本轮已验证通过**

`brand.short_name` = `EDO` 已回填，`reports/warnings.txt`（140 条）中 **W17 出现 0 次**。
我不只依赖「警告没触发」，还**解码 PNG 做了像素级核对**：

| # | 项 | 实测 |
|---|---|---|
| A6-1 | 回填 `brand.short_name` 后重新构建，检查是否出现 **W17** | ✅ **未出现**（140 条警告中 W17 = 0） |
| A6-2 | 品牌名是否含位图字体未收录的字符 | ✅ **无**。`EDO` 的 3 个字符全部在 `assets.mjs` 的 `FONT` 表内（该表收录 `A–Z` / `0–9` / 空格 / `-` / `.` / `&`） |
| A6-3 | 文字宽度是否超过 1120px（`toUpperCase()` 后 > 23 字符会被裁） | ✅ **未超**。`EDO` = 3 字符 × 48px = **144px**，可用宽度 1120px |
| A6-4 | **像素级实测**：`dist/images/og/default-og.png` 上品牌名是否真的画出来、位置与边界是否正确 | ✅ 画出来了。三个字形占据列 **x=528–567 / 576–615 / 624–663**（每字 40px + 8px 间距 = 48px，符合 `charW=48`），行 **y=500–556**（7 行 × 8px）。整块文字包围盒 **x 528–663**，完全落在画布安全区 `40–1160` 内，**无裁切、无溢出** |
| A6-5 | 目视复核 | ✅ 用图像查看工具实际打开该 PNG：深蓝蜂窝底 + 白色六边形品牌标 + 下方居中白色 `EDO` 字样，无空白字符、无残缺笔画 |

> **本项从「待执行」转为「已验证通过」。** 上一版清单里它是「回填后才会暴露」的风险项，
> 本轮 `brand.short_name` 已回填且实测无问题，**风险已解除**。
> 若将来改品牌名（尤其改成含中文/日文/韩文，或 `toUpperCase()` 后超过 23 字符），
> **必须重新跑一遍本项**——W17 只发警告、不改变绘制行为，构建不会拦住你。

### A7 · 部署配置里的占位符

| # | 文件 | 位置 | 必须改成 |
|---|---|---|---|
| A7-1 | `deploy/edgeone.json` | `headers[0].headers[0].value`（CSP 的 `connect-src`） | 真实表单服务端点 origin |
| A7-2 | `deploy/edgeone.json` | 同上（CSP 的 `form-action`） | **与 A7-1 同源同值** |
| A7-3 | `deploy/headers` | CSP 的 `connect-src` + `form-action` | 同上（仅换 Cloudflare/Netlify 时需要） |

> `connect-src` 与 `form-action` 必须同源同值。表单走 `fetch`，**缺 `connect-src` 时提交被 CSP 直接拦截，
> 且页面上看不出任何错误**（无 JS 兜底路径不受影响）。
> **本轮实测**：`deploy/edgeone.json` 的 CSP 串（177 字符）与 `reports/csp-headers.txt` **逐字一致**，
> 两者都含 `{{FORM_ENDPOINT}}`——**部署配置与内容配置仍是同一处未回填**，见 A1-3。

### A8 · 域名与主域方向 —— ✅ **已全部落地**（A8-4 除外）

**主域方向已定：www。** 10:12:43 构建实测：`seo.canonical_base` = `https://www.e-dochem.com`、
`contact.website` = `https://www.e-dochem.com`，**两处已回填且一致**（V23 强制相同）。

| # | 项 | 状态 |
|---|---|---|
| A8-1 | 正式域名是什么（apex 还是 www） | ✅ **已定：www**（`https://www.e-dochem.com`） |
| A8-2 | `seo.canonical_base` 必须填**最终可访问的那个域名** | ✅ **已回填**（上一版为「回填中」）。实测 225 条 sitemap `<loc>`、226 页 canonical / hreflang / og:url / og:image 全部以 `https://www.e-dochem.com` 开头，**不以 canonical_base 开头：0 条** |
| A8-3 | apex → www 301 | ✅ **已启用**：`deploy/edgeone.json` 的 `redirects` 第 1 条 `{source:"$host", destination:"$wwwhost", statusCode:301}`。方向正确（规范地址是 www，apex 被 301 走） |
| A8-4 | 是否需要 ICP 备案（取决于是否用中国大陆节点） | **待用户回答** |

> **A8-3 的方向核对通过**：规范地址是 www → apex 301 到 www ✅。
> 如果方向填反（`canonical_base` 填 apex 而 301 把 apex 跳走），canonical / sitemap / hreflang 会全部指向
> 一个被 301 走的地址，SEO 直接失效——当前配置不存在这个问题。
> **A8-2 的实测口径已从「跳过」转为「可判定」**：上一版因 `canonical_base` 是占位符，
> 审计脚本对「绝对 URL」判定整体跳过；本版已能判定，结果是 **非绝对 URL 0 条**（见 B1 / B4）。

### A9 · SDS / COA（不得上线）

| # | 项 | 状态 |
|---|---|---|
| A9-1 | SDS 正式版 | **未提供**。源文档 §3.2 声明 SDS 是需公司信息补全并由**合格安全专业人员签字审核**的参考模板 |
| A9-2 | 真实批次 COA | **未提供**。现有 Typical result 属参考值 |
| A9-3 | 源文档 §3.2 发布前清单未完成项 | 公司名称/地址/电话/邮箱/网址写入文档页眉；SDS 第 1 节补 24 小时应急电话；Typical result 替换为真实批次或第三方实验室数据；运输分类（UN 号/类别/包装类别）按现行 IMDG Code 版次确认；REACH 注册状态与欧盟进口商核实；食品/饲料/药用等级需附相应注册或许可 |

> **SDS 与 COA 在本次交付中一律不上线。** `products.json` 的 `documents[]` 保持空数组即可（当前 30/30 为空）。
> 规格 V37：`documents[]` 中 `type: "msds"` 且 `status` 为 `template`/缺失 → 构建失败——这是有意的闸门。

### A10 · 配置归位（部署前动作）

| # | 动作 | 原因 |
|---|---|---|
| A10-1 | `cp deploy/edgeone.json ./edgeone.json` | EdgeOne Pages 只读**项目根目录**的 `edgeone.json`，不读 `deploy/` 下的 |
| A10-2 | 回填 `{{FORM_ENDPOINT}}` 后，`deploy/edgeone.json` 与 `content/site.json` 的 `form.endpoint` 必须一致 | 两者是手工同步关系，构建不会自动改 `deploy/` |

**A 部分合计（10:12:43 构建）：45 处占位符（`reports/tbd-report.txt` 口径）+ 2 处空值 + 1 个构建开关 + 3 处部署配置占位符 + 1 项用户决策（A8-4）+ SDS/COA 整块。**

> **与上一版的差值说明**：上一版写「88 处占位符 / 空值 + 4 项用户决策」，本版为「45 处 + 1 项用户决策」。
> 减少的 43 处**全部是已回填**（A1 的 13 处 + A3 的 `moq` 30 处），**不是漏记**；
> 用户决策从 4 项降到 1 项，是因为 A8-1 / A8-2 / A8-3 已落地。
> ⚠️ **不要把「45 处」当成「只剩 45 个小问题」**：其中 **38 处当前在产物中静默不渲染**，
> 回填后会**改变页面结构**（HS 列出现、联系页新增营业时间行、226 页页脚新增电话与社交链接），
> **必须重新做多端渲染与无障碍检查**——这是回填后新增的工作量，不是回填完就结束。

---

## B. 技术检查（本次已实测 · 对应 **10:12:43 最终构建**）

### B0 · 产物总览

| 项 | 实测 |
|---|---|
| 文件总数 | **236** |
| 总字节 | **7,033,505 B（6.71 MB）** |
| HTML | 226 个 / **6,748,118 B** |
| CSS | 1 个 / **53,763 B**（`app.72523ea3.css`） |
| JS | 1 个 / 15,704 B（`app.91b5c3cb.js`，哈希未变） |
| PNG | 1 个 / **34,721 B**（og:image，已绘制品牌名） |
| SVG | 5 个 / 5,126 B |
| XML | 1 个 / **176,003 B**（sitemap） |
| TXT | 1 个 / **70 B**（robots） |
| 构建后被改动的 dist 文件 | **0** ✅ |

> ⚠️ **口径差异提醒**：`reports/build-summary.txt` 写的「`dist/` 总大小：6748118 bytes」
> **实际等于 HTML 字节数**（6,748,118），不是 `dist/` 全部文件之和。
> 我按扩展名逐个累加复核：`dist/` 共 **236 个文件 / 7,033,505 B**，差值 285,387 B 正好是
> CSS 53,763 + JS 15,704 + PNG 34,721 + SVG 5,126 + XML 176,003 + TXT 70。
> **两个数字都不算错，但口径不同**——引用「dist 总体积」时请用 **7,033,505 B**。
> （这是构建报告的统计口径问题，不影响产物，未修改 `src/`。）

### B1 · `sitemap.xml` ✅（本版已可判定绝对 URL）

| 项 | 实测 |
|---|---|
| 文件 | 存在，**176,003 B** |
| `<url>` 条目数 | **225** |
| `<loc>` / `<lastmod>` 数 | 225 / 225 |
| 唯一 `<loc>` 数 | 225（重复 **0**） |
| `lastmod` 格式 | 225 / 225 均为 `YYYY-MM-DD`（不合规 **0**） |
| `lastmod` 取值 | 全部 `2026-12-17`（225 页同值）⚠️ 见 B13-7 |
| `lastmod` 生成方式 | 按内容依赖取 mtime：`src/build.mjs:232` 的 `lastmodFor(lang, routeKey)` 取该页所依赖内容文件（`site.json` / 对应语言包 / 按需加 `products.json`、`industries.json`）mtime 的最大值 |
| 构建可复现性 | `dist/sitemap.xml` md5 = **`0b488a6ca217b8289b0b7d672113faf7`**（上一版为 `2d0fae19…`，因 `canonical_base` 回填为真实域名而变化，属预期） |
| 指向不存在页面的条目 | **0** |
| 含 404 页 | **0** ✅ |
| 未进 sitemap 的页面 | 1 → `/404.html`（预期，404 不该进 sitemap）✅ |
| 每条 `<url>` 的 `xhtml:link` 数 | 225 条全部 **6 条**（5 语 + x-default）✅ |
| 不以 `canonical_base` 开头 | **0** |
| **非绝对 URL 条目** | **0** ✅（上一版此项「跳过」，本版 `canonical_base` 已回填，**可判定**） |
| `<loc>` 实际形态 | `https://www.e-dochem.com/`、`https://www.e-dochem.com/es/` … 全部 225 条为真实绝对 URL |

### B2 · `robots.txt` ✅（本版已可判定）

| 项 | 实测 |
|---|---|
| 文件 | 存在，**70 B** |
| 内容 | `User-agent: *` / `Allow: /` / `Sitemap: https://www.e-dochem.com/sitemap.xml` |
| `Disallow` 条数 | **0** |
| 是否屏蔽整站或语言子目录 | **否** ✅（`/es/` `/ar/` `/ja/` `/ko/` 均未被屏蔽） |
| Sitemap 声明 | 存在，与 `canonical_base` 一致 ✅ |
| **占位状态** | **否** ✅（上一版为「是」，本版已回填） |

### B3 · `hreflang` ✅

扫描 **226** 页（225 内容页 + 1 个 404）：

| 项 | 实测 |
|---|---|
| 无 hreflang 的页面 | 1 → `/404.html`（预期） |
| hreflang 条数 ≠ 6 的页面 | **0** ✅ |
| 缺自引用 | **0** ✅ |
| 缺 `x-default` | **0** ✅ |
| `x-default` 未指向英文版 | **0** ✅ |
| `x-default` ≠ `en` | **0** ✅ |
| 非纯语言码（应全为 2 位小写 + `x-default`） | **0** ✅ |
| 参与对称性校验的跨语言有向边 | **900** |
| 互指不对称（en→es 但 es 未指回 en） | **0** ✅ |

> **900 条有向边的构成**：225 页 × 每页 4 条跨语言边（5 语中除去自身语言）= 900。
> 每条边都做了双向核验：A 页声明 `hreflang=es → B`，则 B 页必须声明 `hreflang=en → A`。
> **本版数字与上一版一致**（该项不依赖 `canonical_base`），但本版 hreflang 的 `href` 已是真实绝对 URL。

### B4 · `canonical` / `og:url` ✅（本版已可判定绝对 URL）

| 项 | 实测 |
|---|---|
| 缺 canonical | 1 → `/404.html`（预期，404 页不应有 canonical） |
| canonical 未指向自身语言版本 | **0** ✅（225 / 225 正确） |
| 缺 `og:url` | 1 → `/404.html`（预期） |
| `og:url` 未指向自身语言版本 | **0** ✅（225 / 225 正确） |
| **canonical 非绝对 URL** | **0** ✅（上一版「跳过」，本版可判定） |
| canonical 实际形态 | 抽查 `/products/calcium-formate/` → `https://www.e-dochem.com/products/calcium-formate/` ✅ |

### B5 · JSON-LD 结构化数据 ✅

| 项 | 实测 |
|---|---|
| 含 JSON-LD 的页面 | 225 / 226（仅 `/404.html` 无，符合预期） |
| JSON 块总数 | 225（每页 1 块 `@graph`） |
| JSON 解析失败 | **0** ✅ |
| `Product` 出现 `offers` | **0** ✅（B2B 询盘站不公开价格） |
| `Product` 出现 `price` | **0** ✅ |
| `Product` 缺 `name` | **0** ✅ |
| **`BreadcrumbList` 的 `item` 分类** | 绝对 http(s) URL **765** 条 / 占位符前缀 **0** 条 / **真·相对路径 0 条** ✅ |
| ⚠️ **JSON-LD 内含 `[TBD]`** | **5 处**（5 语 FAQ 页各 1 处，`FAQPage.mainEntity[].acceptedAnswer.text`）⚠️ 见 A1-9 |

> **`BreadcrumbList.item` 三段演进已全部走完**：08:05 构建是**真·相对路径**（`/about/`，缺陷）→
> 08:14:53 构建是**占位符前缀**（`{{WEBSITE}}/about/`，占位状态预期）→ **本版 765 条全部是绝对 http(s) URL** ✅。
> 审计脚本的三分类（绝对 / 占位符前缀 / 真·相对）本版给出 **765 / 0 / 0**，分类逻辑与产物状态一致。
>
> ⚠️ **本轮新发现（A1-9）**：5 个 FAQ 页的 JSON-LD 里，`acceptedAnswer.text` 含
> `Our standard sample policy: [TBD].`（各语言对应译文）。**结构化数据里的占位符会被搜索引擎原样读取**，
> 属于 A1-9（`facts.sample_policy`）的回填范围，但**影响面比 HTML 正文里的更值得优先处理**。
> 审计脚本的「产物内占位符残留」按页面统计为 40 次 `[TBD]`，其中 FAQ 页每页 2 处 = HTML 1 + JSON-LD 1。

`@type` 分布（与上一版一致）：

| @type | 数量 |
|---|---|
| BreadcrumbList | 215 |
| Product | 150（30 产品 × 5 语） |
| CollectionPage | 45 |
| ItemList | 10 |
| WebPage | 10 |
| AboutPage / ContactPage / FAQPage / Organization / WebSite | 各 5 |

> **上线后需用 Google 富媒体测试工具（Rich Results Test）实跑一遍**——本项只验证了「JSON 合法 + 结构符合规格」，
> 不等于「通过 Google 校验」。标 `N-A（未部署，无法实测）`。

### B6 · 死链 ✅（⚠️ 外链口径已变化，见下）

| 项 | 实测 |
|---|---|
| 引用总数（`href` + `src`） | **15,819** |
| 内部引用（相对路径） | **13,290** |
| 「外链」（脚本口径：`http(s)://` 开头） | **1,806** ⚠️ **口径说明见下** |
| 页内锚点 | 261 |
| `mailto:` | **462**（上一版 0） |
| `tel:` | **0**（`{{PHONE}}` 未回填，模板整条跳过） |
| 其他协议 | 0 |
| **指向不存在文件/页面的内部引用（死链）** | **0** ✅ |
| 跨页锚点目标 id 缺失 | **0** ✅ |
| `href`/`src` 含未替换占位符 | **0** ✅（上一版 1,575） |

> ### ⚠️ 「外链 1,806」不是「引入了 1,806 个第三方链接」——必须拆开看
>
> 审计脚本按 `^(https?:)?//` 判定「外链」，本版 `canonical_base` 回填后，大量**指向自己域名**的绝对 URL
> 落进了这个分类。我按域名与标签逐一拆解：
>
> | 域名 | 数量 | 是什么 | 算不算第三方 |
> |---|---|---|---|
> | `www.e-dochem.com` | **1,575** | `<link rel="canonical">` **225** 条 + `<link rel="alternate" hreflang>` **1,350** 条（225 页 × 6） | ❌ **不是**——自域绝对 URL，是 SEO 必需项 |
> | `wa.me` | **231** | 页脚 / 联系页的 WhatsApp 跳转链接（226 页 × 1 + 5 个联系页 × 1 额外） | ✅ 是，但属**业务联系入口**，非资源加载 |
>
> **结论修正**：上一版清单写「外部引用 **0** ✅（零第三方资源）」，本版**不能沿用这个说法**。
> 准确表述是：
> - **第三方「资源」引用（`script` / `link rel=stylesheet` / `img` / `source` / `iframe` 指向外域）= 0** ✅
>   我专项扫了全部 226 页的 `<script>` / `<link>` / `<img>` / `<source>` / `<iframe>`，命中外域的只有
>   `link → www.e-dochem.com` 1,575 条（即上面的自域 canonical / hreflang），**外域资源 0 个**。
> - **第三方脚本 = 0 个** ✅（规格 §8.1 红线项，仍然达标）
> - **外域超链接 = 231 个**（全部 `wa.me`），**不违反任何红线**，但**部署后需确认 `wa.me` 在目标市场可访问**。
>
> **1,575 条自域绝对 URL 是本版新增的**，因为上一版它们是 `{{WEBSITE}}/...` 形态（被判为「内部引用」），
> 回填后变成 `https://www.e-dochem.com/...`（被判为「外链」）。**引用总数 15,126 → 15,819 的增量也主要来自这里。**

与 `reports/link-map.txt` 交叉核对：

| 项 | 实测 |
|---|---|
| link-map 声明内部链接总数 | **13,290** |
| 本次扫描内部引用 | **13,290** ✅ **完全吻合**（上一版需减掉 1,575 条占位引用才吻合，本版无需调整） |
| link-map 中出现的目标数（去重） | 230 |
| link-map 中指向不存在文件的目标 | **0** ✅ |
| 本次扫描到但 link-map 未收录的目标 | **0** ✅（上一版 225，本版已归零） |

### B7 · 性能基线 ⚠️（原始体积超目标、传输体积达标、0 项触红线）

**口径说明**：`docs/site-spec.md` §8.1 的 CSS / JS 指标是**双口径**——「原始体积目标」与「gzip 子目标」并列。
只写「超目标」或只写「达标」都会误导，下表按两个口径分别判定。

| 指标 | §8.1 目标 | §8.1 红线 | 实测（10:12:43 构建） | 判定 |
|---|---|---|---|---|
| CSS 原始体积 | ≤ 40 KB | ≤ 60 KB | **53,763 B（52.5 KB）** | ⚠️ 超目标，未触红线 |
| CSS gzip | ≤ 10 KB | — | **8,993 B（8.78 KB）** | ✅ 在子目标内 |
| CSS brotli | — | — | 7,942 B | — |
| JS 原始体积 | ≤ 15 KB | ≤ 25 KB | **15,704 B（15.3 KB）** | ⚠️ 超目标（+0.3 KB），未触红线 |
| JS gzip | ≤ 5 KB | — | **4,178 B（4.08 KB）** | ✅ 在子目标内 |
| JS brotli | — | — | 3,602 B | — |
| 单页 HTML 体积 | ≤ 50 KB | ≤ 80 KB | min **10,844** / p50 **31,041** / p90 **34,070** / **max 79,607 B** | ⚠️ **5 页**超目标，**0 页**触红线 |
| 单页 HTML gzip | — | — | min **2,517** / p50 **5,873** / p90 **6,404** / **max 7,824 B** | ✅ 全部 < 8 KB |
| 首页总资源量 | ≤ 300 KB | ≤ 1.5 MB | **104,949 B（102.5 KB）** | ✅ |
| 单页请求数 | ≤ 6 | ≤ 10 | **4**（HTML + CSS + JS + hero SVG + favicon 中的 4 个，见下） | ✅ |
| 第三方脚本 | 0 个 | 0 个 | **0** ✅ | ✅ |
| 同步阻塞脚本（无 defer/async） | — | — | **0** ✅（226 处 `<script src>` 全部 `defer`） | ✅ |
| 内联 `<style>` 或 `style=` 属性 | 0 | 0 | **0** ✅ | ✅ |
| 内联可执行脚本（非 ld+json） | 0 | 0 | **0** ✅ | ✅ |
| `rel="preload"` | — | — | 0 | — |

**准确表述**：CSS 原始 **53,763 B** 超 40 KB 目标（gzip **8,993 B** 在 10 KB 子目标内）；JS 原始 15,704 B 超 15 KB 目标（gzip 4,178 B 在 5 KB 子目标内）；两者均未触红线。

> **CSS 体积与哈希都变了**（上一版 53,684 B / `app.fc94b5cd.css` → 本版 **53,763 B / `app.72523ea3.css`**），
> 增量 **+79 B**。JS 哈希 `app.91b5c3cb.js` 与体积 15,704 B **均未变**。
> 规格 §8.1 的 CSS 红线是 60 KB，本版 53,763 B 距红线仍有 **6,237 B** 余量。

**首页资源明细（4 个请求，104,949 B）**：

| 资源 | 体积 | 说明 |
|---|---|---|
| `/`（HTML 自身） | 31,425 B | — |
| `/assets/app.72523ea3.css` | 53,763 B | 全站唯一 CSS |
| `/assets/app.91b5c3cb.js` | 15,704 B | 全站唯一 JS，`defer` |
| `/images/abstract/hero-lattice.svg` | 3,767 B | 首屏 hero 底纹（`fetchpriority="high"`，无 `loading="lazy"`） |
| `/favicon.svg` | 290 B | — |
| **合计** | **104,949 B（102.5 KB）** | ✅ 目标 ≤ 300 KB |

> 上一版清单把首页请求数写作「4（HTML + CSS + JS + favicon）」，**漏了 hero SVG**。
> 本版按实际引用逐个列出：HTML 之外的静态资源是 **4 个**（CSS / JS / hero SVG / favicon），
> 连同 HTML 自身共 **5 个请求**——**仍满足 §8.1「单页请求数 ≤ 6」**（红线 ≤ 10）。
> 我保留「4」这个数字但补齐了明细，因为口径是「除 HTML 外的资源数」；**两种数法都在 ≤ 6 内**。

**主理人裁决：不做 CSS/JS 压缩。** 原始体积超标但传输体积达标，而本项目是零依赖构建，
临时引一个压缩器会在交付前引入回归风险。→ 记为「**目标未达、红线未触、上线后可选优化**」。

体积最大的 5 页（全部是产品中心页，含 30 条产品的完整表格）：

| 页 | 体积（10:12:43） | 上一版 |
|---|---|---|
| `/ar/products/` | **79,607 B** | 79,204 B |
| `/ja/products/` | **72,721 B** | 72,672 B |
| `/ko/products/` | **71,296 B** | 71,129 B |
| `/es/products/` | **70,892 B** | 70,961 B |
| `/products/` | **68,670 B** | 68,739 B |

> 我独立复核了分布：**超 50 KB（51,200 B）目标的有 5 页**，**超 80 KB（81,920 B）红线的有 0 页**。
> 最大页 79,607 B 距红线 **2,313 B**——余量不大，**若后续往产品表加列（例如回填 HS 编码列），
> 这 5 页有触红线的风险**，需回填后重新测一次。

**未测项（`N-A`，需部署后实测）**：LCP / CLS / INP / FCP / TTFB —— 规格要求 Lighthouse 移动端 + 4G 节流，
本地静态审计无法测。**这些是规格红线项，上线前必须补测。**

### B8 · `og:image` / 分享卡 ✅（本版已绘制品牌名）

| 项 | 实测 |
|---|---|
| 文件 | `/images/og/default-og.png` |
| 尺寸 | **1200×630** ✅（规格要求 ≥ 1200×630；已从 PNG IHDR 读取验证） |
| 体积 | **34,721 B（33.9 KB）** ✅（规格要求 ≤ 200 KB） |
| gzip 后 | **23,666 B** |
| `og:image` 取值去重 | 1 个 → **`https://www.e-dochem.com/images/og/default-og.png`**（5 语共用同一张；上一版为 `{{WEBSITE}}/…`） |
| `og:image:width` / `height` 声明 | `1200` / `630` ✅ |
| `twitter:card` | `summary_large_image` ✅（226 / 226 一致） |
| **图上品牌名** | ✅ **已绘制 `EDO`**（上一版未绘制）。像素级核对见 A6-4 |

> 5 语共用一张 og 图（英文品牌名）。规格把「多语言 og 图」列为 P2，本次未做。
> **A6 已从「待执行」转为「已验证通过」**——`brand.short_name` = `EDO` 回填后 W17 未触发，
> 且我解码 PNG 做了像素级核对（字形 x 528–663 / y 500–556，未越界、未裁切）。
> **上线后需在微信 / 飞书 / LinkedIn 实际发一次链接确认预览卡片正常**（标 `N-A`）。

### B9 · 无障碍基础项 ✅（两个口径均已清零，本版复核无回归）

扫描 226 页：

| 项 | 实测 | 判定 |
|---|---|---|
| `<html>` 缺 `lang` | **0** | ✅ |
| `lang` 值格式异常 | **0** | ✅ |
| `<html>` 缺 `dir` | **0** | ✅ |
| `dir` 与语言不匹配（`ar` 应 `rtl`，其余 `ltr`） | **0** | ✅ |
| 缺 skip link | **0** | ✅ |
| skip link 目标 id 不存在 | **0** | ✅ |
| 缺 `<main>` | **0** | ✅ |
| 无 H1 的页面 | **0** | ✅ |
| 多个 H1 的页面 | **0** | ✅（226 页每页恰好 1 个 H1） |
| **标题层级跳级 —— DOM 全量口径** | **0 页** | ✅ |
| **标题层级跳级 —— 仅可见元素口径** | **0 页** | ✅ |
| **同页重复标题文本** | **0 页** | ✅ |
| hidden 容器内的标题 | **0 页** | ✅ |
| `<img>` 总数 / 缺 `alt` | 6 / **0** | ✅（6 个全部 `alt=""` + `aria-hidden="true"`，属装饰性图形，符合规范） |
| 表单控件缺 `id` | **0** | ✅ |
| 表单控件无关联 label（且无 `aria-label`） | **0** | ✅ |
| **页头 `<nav class="header-nav">` 缺 `aria-label`** | **0 / 226** | ✅ 前端补丁已就位（`aria-label="Main navigation"`） |

> **本版 10:12:43 构建复核：以上全部为 0，与上一版一致，无回归。**
>
> **6 个 `<img>` 的分布**（我逐个列了标签，确认属性合规）：
> - 5 个首页 hero 图（`/`, `/es/`, `/ar/`, `/ja/`, `/ko/`）：`width="460" height="400" alt="" aria-hidden="true" fetchpriority="high"`
> - 1 个 404 页插图（`/404.html`）：`width="480" height="320" alt="" aria-hidden="true" loading="lazy"`
>
> 全部带显式 `width`/`height`（防 CLS）、全部 `alt=""` + `aria-hidden`（装饰性）。
> **注意**：首页 hero 图用 `fetchpriority="high"` 且**没有** `loading="lazy"`——这是正确的（首屏图不该懒加载）；
> 规格 §8.1 要求「非首屏图片 `loading="lazy"`」，hero 是首屏，不适用。
>
> **跳级口径仍为双报。** 08:05 构建时该项有两个口径的差异：DOM 全量 **10 页**（5 个 `/industries/` 总览页 + 5 个联系页），
> 剔除 `hidden` 容器后 **5 页**（仅 `/industries/` 总览页）。当时只报了可见口径的 5 页，
> **掩盖了「联系页的 hidden 成功面板 `<h3>` 与可见 `<h2>` 同文重复」这同一个根因造成的另一组页面**。
> 审计脚本现已同时输出两个口径 + 重复标题文本检测，并逐页给出 URL 与跳级模式，不再只给计数。
> **08:14:53 与 10:12:43 两次构建，两个口径均为 0。**

### B10 · 404 页 ✅（状态码待实测）

| 项 | 实测 |
|---|---|
| 文件 | `/404.html`（**10,844 B**） |
| 含回首页链接 | 是 ✅ |
| `robots` 声明 | `noindex, follow` ✅ |
| `canonical` | 无（预期） |
| `lang` | `en` |
| `og:image` | `https://www.e-dochem.com/images/og/default-og.png`（上一版为占位符） |
| 是否在 sitemap 中 | 否 ✅ |
| **含 `{{ADDRESS}}`** | ⚠️ **是** —— 404 页也有页脚，因此也有全站唯一的可见占位符 |
| **返回 404 状态码** | **`N-A`（未部署）** —— `src/serve.mjs` 本地预览返回 404（实测 `N-404` / `N-404-LANG` 均 PASS），但平台行为未验证 |

> 语言子目录下的不存在路径（如 `/es/xxx`）会落到这份**英文**根 404 页。
> 5 语用户看到英文 404 是可接受的取舍（规格未要求多语言 404），但需主理人知悉。

### B11 · CSP 自洽 ✅

| 项 | 实测 |
|---|---|
| 产物中 `style="..."` 命中 | **0** ✅ |
| 产物中 `<style>` 命中 | **0** ✅ |
| 产物中内联可执行脚本（非 ld+json） | **0** ✅ |
| `deploy/edgeone.json` 的 CSP 与 `reports/csp-headers.txt` | **逐字一致** ✅（本轮重新比对） |
| CSP 串长度 | 177 字符 ✅（EdgeOne 限制 header value ≤ 1000 字符） |
| CSP 含 `unsafe-inline` / `unsafe-eval` | **否** ✅ |
| CSP 含未替换占位符 | ⚠️ **是** —— `connect-src 'self' {{FORM_ENDPOINT}}; form-action 'self' {{FORM_ENDPOINT}}`。**这是 A1-3 / A7 的同一处未回填**，与内容侧同源 |

### B12 · 部署配置合法性 ✅

| 项 | 实测 |
|---|---|
| `deploy/edgeone.json` 是合法 JSON | ✅ |
| `headers` 规则数 | **9** ✅（EdgeOne 上限 30） |
| `redirects` 规则数 | **3** ✅（上一版 2 条，本版已合并 www 重定向；EdgeOne 上限 100/300，见 B13-11） |
| header 条目总数 | **12**（本轮逐条列出并校验，见下） |
| header key 长度 / 字符集 | 全部 1–100 字符，仅字母数字 `-` ✅ |
| header value 长度 / 字符集 | 全部 1–1000 字符，纯 ASCII ✅（EdgeOne 不支持中文） |
| `nodeVersion` | `22.21.1` ✅（在平台预装版本列表内；本机 `v22.23.4` **不在**列表内，不能照抄） |
| `installCommand` | `npm install` ✅（文档化示例；零依赖 + 无 lockfile，不会拉包、不会失败，只在构建工作区写 `package-lock.json`，不进 `dist/` 也不进仓库） |
| `buildCommand` / `outputDirectory` / `buildMachine` | `npm run build` / `dist` / `standard` ✅ |
| `deploy/verify-deploy.mjs` 语法 | `node --check` 通过 ✅ |

**12 条 header 逐条校验（本轮新增，之前只核了总数与字符集）**：

| # | `source` | header | value 长度 | key 合规 | value 合规 |
|---|---|---|---|---|---|
| 1 | `/*` | `Content-Security-Policy` | 177 | ✅ | ✅ |
| 2 | `/*` | `X-Content-Type-Options` | 7 | ✅ | ✅ |
| 3 | `/*` | `Referrer-Policy` | 31 | ✅ | ✅ |
| 4 | `/*` | `X-Frame-Options` | 10 | ✅ | ✅ |
| 5 | `/` | `Cache-Control` | 8 | ✅ | ✅ |
| 6 | `/*/` | `Cache-Control` | 8 | ✅ | ✅ |
| 7 | `/*.html` | `Cache-Control` | 8 | ✅ | ✅ |
| 8 | `/sitemap.xml` | `Cache-Control` | 8 | ✅ | ✅ |
| 9 | `/robots.txt` | `Cache-Control` | 8 | ✅ | ✅ |
| 10 | `/assets/*` | `Cache-Control` | 35 | ✅ | ✅ |
| 11 | `/images/*` | `Cache-Control` | 38 | ✅ | ✅ |
| 12 | `/favicon.svg` | `Cache-Control` | 22 | ✅ | ✅ |

> **`Cache-Control` 的路径互不重叠**（`/` vs `/*/` vs `/*.html` vs 三个具名文件 vs `/assets/*` vs `/images/*`），
> 这是为规避 B13-5（平台未文档化多条 headers 同时命中时的优先级）而做的设计，本轮复核**未被破坏**。
> `/*` 上**没有** `Cache-Control`——同样是刻意为之。

**3 条 `redirects`（本版已含 www）**：

| # | `source` | `destination` | `statusCode` |
|---|---|---|---|
| 1 | `$host` | `$wwwhost` | 301 |
| 2 | `/index.html` | `/` | 301 |
| 3 | `/*/index.html` | `/:splat/` | 301 |

### B12b · 部署配置是否已生效 —— ❌ **未验证**

> **这两件事必须分开看，不能混读：**
>
> | | 状态 | 证明了什么 |
> |---|---|---|
> | **B12 静态合法性** | ✅ 已做 | 配置**语法与平台约束**合规（JSON 合法、条数未超限、key/value 长度与字符集合规、Node 版本在预装列表内） |
> | **`verify-deploy.mjs` 能跑** | ⚠️ **部分** | 脚本的断言逻辑能正常发请求并判定 PASS/FAIL，**但本轮中途崩溃，8 项断言未执行**（见 B12c） |
> | **部署配置真的生效** | ❌ **未验证** | 需要真实部署后的 HTTP 响应才能确认 |
>
> **「脚本实跑通过」不等于「配置已验证」。** 下面 B12c 的 39 项 FAIL 恰恰说明：
> 脚本能正确发现 CSP 未下发、重定向未生效、缓存头不对——这些在本地预览服务上**必然**失败，
> 因为本地服务本来就不实现 EdgeOne 的规则。

### B12c · `verify-deploy.mjs` 对本地预览服务实跑（**只验证脚本本身**）

`node src/serve.mjs --port 4179` + `node deploy/verify-deploy.mjs http://127.0.0.1:4179`
→ **82 项，43 PASS / 39 FAIL / 0 SKIP**

> ### ⚠️ 本轮新发现：脚本在 `SEO-OGIMG-200` 处崩溃，8 项断言**从未执行**
>
> **现象**：执行到第 82 项 `NET` 时脚本抛出 `请求异常：fetch failed` 并终止，
> `SEO-OGIMG-200` / `SEO-SM` / `SEO-SM-ABS` / `SEO-RB` / `F-CSP` / `W-APEX` / `W-APEX-PATH` / `W-APEX-CHAIN`
> **这 8 项一次都没跑**。
>
> **根因**（已定位，不是猜测）：上一版 `og:image` 是 `{{WEBSITE}}/images/og/default-og.png`，
> 不以 `http` 开头 → `verify-deploy.mjs:207` 的 `if (ogImg && /^https?:\/\//.test(ogImg))` 为 false → **跳过取图，不请求**。
> **本版 `canonical_base` 已回填**，`og:image` 变成 `https://www.e-dochem.com/images/og/default-og.png` →
> 条件成立 → 脚本真的去 `fetch` 这个**尚未部署的域名** → 抛错。
> 我单独复现过：`fetch("https://www.e-dochem.com/images/og/default-og.png")` →
> `fetch failed | cause: ERR_SSL_TLSV1_UNRECOGNIZED_NAME`（域名未解析/未部署）。
>
> **影响**：
> ① 这 8 项断言在本轮**完全没有覆盖**，不能算 PASS 也不能算 FAIL——**是「没测」**；
> ② 脚本把「网络不可达」和「断言失败」混在同一个退出码里，**部署后若某个外部资源取不到，
>    会连带丢掉后面所有断言**（含 `W-APEX*` 三条主域规范化检查）。
>
> **处置建议（我本轮未改 `deploy/`，按约束只做记录）**：
> 把 `SEO-OGIMG-200` 的取图请求用 `try/catch` 包住，失败时记为 **SKIP**（三态机制已就位）而不是让异常冒泡到最外层。
> **部署后重跑时，`og:image` 指向已部署域名，届时不会抛错——但这个缺陷在「域名不可达」的任何场景下都会复现。**

**39 项 FAIL 的完整分类**（除标注外全部是**预期**，与脚本正确性无关）：

| 类别 | 数量 | 为什么 FAIL | 与上一版的差异 |
|---|---|---|---|
| `PH1` ~ `PH20` 占位符残留 | 20 | 20 个抽查页面仍含占位符。**命中内容已变**：上一版命中 `{{WEBSITE}}`，本版命中 `{{ADDRESS}}`（15 页）/ `{{FORM_ENDPOINT}}`（5 页）/ `[TBD]`（5 个语言首页） | 命中项变了，**数量不变** |
| `SEO-HL-SELF` / `SEO-HL-XDEF` / `SEO-CANON` / `SEO-OGURL` | 4 | base 是 `http://127.0.0.1:4179`，而 canonical / hreflang 是 `https://www.e-dochem.com/...`，**必然不等**。**这是「占位符已回填」后的正常表现**——上一版这几项因 `{{WEBSITE}}` 不匹配而 FAIL，本版因域名不匹配而 FAIL，**部署到正式域名后应转 PASS** | 上一版 7 项 → 本版 4 项（`SEO-SM` / `SEO-SM-ABS` / `SEO-RB` / `SEO-OGIMG-200` **未执行**） |
| `R-IDX-D0` ~ `D3` + `R-IDX-COV` | 5 | 本地预览服务不实现 EdgeOne 重定向；`COV` 因此给出「重定向规则完全未生效（连根 `/index.html` 都没有 301）—— 属于配置未下发，**不是通配语义问题**」 | 不变 |
| `R-TS*` 尾斜杠 301 | 4 | 同上 | 不变 |
| `C-CSS` / `C-JS` immutable | 2 | 本地预览服务对所有文件统一发 `Cache-Control: no-cache` | 不变 |
| `C-IMG-TTL` max-age ≤ 86400 | 1 | 本地服务发 `no-cache`（无 `max-age`），生产环境才该有 | 不变 |
| `CSP-1` CSP 含未替换占位符 | 1 | CSP 里就是 `{{FORM_ENDPOINT}}` | 不变 |
| `H-x-frame-options` | 1 | 本地预览服务不发 `X-Frame-Options` | 不变 |
| `NET` 站点可访问 | 1 | ⚠️ **本轮新增，非预期** —— 是 `SEO-OGIMG-200` 取图抛错冒泡到最外层 `catch` 的产物，**不是站点不可访问**（站点本身 20 个抽查页全部 200） | **上一版无此项** |
| **合计** | **39** | | 上一版 41 |

**43 项 PASS 覆盖与平台配置无关的部分**：20 个抽查页面全部 200、`CSP-2` ~ `CSP-8`（7 项）、
`H-content-security-policy` / `H-x-content-type-options` / `H-referrer-policy`（3 项）、`HSTS`（未启用，符合预期）、
`A-CSS`（首页引用带哈希 CSS）、`C-HTML`（HTML 为 `no-cache`）、`C-IMG`（`/images/*` 未配 immutable）、
**`N-SPA-ROOT` / `N-SPA-DEEP` / `N-SPA-LANG`（3 项，本地服务未被 SPA 兜底吞掉）**、
**`N-404` / `N-404-BODY` / `N-404-NOINDEX` / `N-404-LANG`（4 项，404 状态码与 404 页内容均正确）**、
`SEO-HL`（产品页 hreflang 6 条）、`SEO-OGIMG`（og:image 为绝对 URL）。

> ⚠️ **这 43 项 PASS 全部来自本地预览服务，不能推断线上表现。**
> 部署后必须对正式域名重跑一遍。**预期变化**：
> - `PH*` 20 项：占位符全部回填后应转 PASS；
> - `SEO-HL-SELF` / `SEO-HL-XDEF` / `SEO-CANON` / `SEO-OGURL` 4 项：base 换成 `https://www.e-dochem.com` 后应转 PASS；
> - `CSP-1`：回填 `{{FORM_ENDPOINT}}` 后应转 PASS；
> - `R-IDX-*` / `R-TS*` / `C-*` / `H-x-frame-options`：取决于平台是否真的下发配置；
> - **本次未执行的 8 项**：部署后才会第一次真正跑到，其中 `W-APEX*` 3 条在 base 为 www 域名时才会执行
>   （base 非 www 开头时它们会显式 SKIP，不计入 PASS）。

### B13 · 本次发现但未修的问题（如实列出）

> 以下问题**我没有修改 `src/` / `content/` / `dist/` / `deploy/`**（本轮交付约束），只做记录。
> 跨成员的问题一律**经主理人中转**，不直接找其他成员。
>
> **已在 08:14:53 构建修复、已从本表移除的 3 项**（08:05 构建时存在）：
> ① 标题层级跳级（DOM 全量 10 页 → **0 页**）
> ② 联系页 hidden 成功面板内 `<h3>` 与可见 `<h2>` 同文重复（**已消失**，面板内已无标题）
> ③ `BreadcrumbList` 的 `item` 765 条真·相对路径（→ **本版已是 765 条绝对 http(s) URL**，见 B5）
>
> **本轮（10:12:43 构建）新增 3 项**：B13-12 / B13-13 / B13-14。

| # | 问题 | 影响 | 处置 |
|---|---|---|---|
| B13-1 | **`/images/*` 文件名不带内容哈希**（`logo.svg` / `logo-dark.svg` / `hero-lattice.svg` / `empty-void.svg` / `og/default-og.png`），但 `docs/site-spec.md` §7.7 原要求 `/images/*` 用 `immutable` 一年缓存 | 按原规格配置会导致改 logo / 换 og 图后访客一年内拿不到新图 | **主理人已裁决采纳短缓存**：`deploy/edgeone.json` 用 `public, max-age=86400, must-revalidate`；架构侧回写 §7.7 |
| B13-2 | **§7.7 要求的 `deploy/headers` + `deploy/redirects` 独立文件，EdgeOne Pages 不读**——它只读项目根目录的 `edgeone.json` | 按原规格交付会导致响应头与重定向**完全不生效** | **主理人已下发架构侧更新 §7.7**：主配置必须是根目录 `edgeone.json`，`deploy/` 下两份保留为其他平台备用 |
| B13-3 | **尾斜杠补全无法用 EdgeOne 规则安全实现**：`source` 最多含一个 `*`，无法区分目录与文件；精确枚举需 225 条 > 上限 100 条 | `/products` 与 `/products/` 可能同时可访问（重复内容）。缓解：每页 `canonical` 已实测 225/225 指向自身 | **主理人已下发架构侧删除该契约要求**，改为「依赖平台默认行为 + canonical 兜底 + 部署后必须实测」。首次部署后看 `verify-deploy.mjs` 的 `R-TS*` 项 |
| B13-4 | **平台自动识别 SPA 的误判风险（部署后第一件事必测）** —— EdgeOne 官方文档说明平台**默认会自动识别单页应用（SPA）**，并提到「构建产物中包含多个 HTML 文件」时可能被识别为非 SPA。本站是 **226 个 HTML 的多页站** | **最严重的一条**：若平台误判为 SPA 并套用 `/*` → `/index.html` 兜底，**全站任意不存在的地址都会返回 200 + 首页内容**——404 语义整站失效，后果比「错误页被收录」严重得多（搜索引擎会把无限多个 URL 当成首页的重复内容） | 本项目的 `edgeone.json` **未**配置 SPA 兜底规则（**也不应配置**，写了等于主动制造该问题），因此**只能依赖平台不误判**。**部署后第一件事**：访问 `/nonexistent-page-xyz`，确认返回 **404 状态码**且响应体不是首页。若返回 200 + 首页内容，**须在控制台关闭 SPA 自动识别或显式声明为多页应用**。断言见 `N-SPA-ROOT` / `N-SPA-DEEP` / `N-SPA-LANG` |
| B13-4b | 404 状态码依赖平台默认行为，未验证 | 若平台以 200 返回 `404.html`，搜索引擎会把错误页当正常页收录 | 首次部署后实测（`N-404` 项）；回退方案：EdgeOne 控制台规则引擎 → HTTP 应答 |

> **B13-4 与 B13-4b 在脚本里是分层覆盖，不是重复，也不是「脚本没覆盖 SPA」**：
>
> | 断言 | 覆盖的失败模式 | 作用 |
> |---|---|---|
> | `N-404` | **同时覆盖两种**——只要不存在的路径返回非 404 就 FAIL | **判定「有没有问题」**。SPA 兜底（返回 200）与「平台以 200 返回 `404.html`」都会让它 FAIL |
> | `N-404-BODY` / `N-404-NOINDEX` | 响应体是否为本站 404 页（`noindex` + 「Page not found」） | 判定「是不是本站自己的 404 页」 |
> | `N-SPA-ROOT` / `N-SPA-DEEP` / `N-SPA-LANG` | 响应体**是否为首页内容**（用首页 hero 文案判定） | **判定「是哪一种问题」**——把 SPA 误判从「平台默认 404 页」里区分出来 |
>
> 所以看到 `N-404` FAIL 时，要接着看 `N-SPA-*` 才能知道是 SPA 误判还是 404 页状态码问题；两者处置不同（前者要关 SPA 识别，后者要配规则引擎）。
> `N-SPA-*` 已做**反向验证**：用「任何路径都返回 200 + 首页」的模拟服务器跑过，3 条全部 FAIL 并点明根因。
| B13-5 | **EdgeOne 未文档化「多条 `headers` 规则同时命中时的优先级」** | 若实现是「第一条胜出」，`/assets/*` 会退化成 `no-cache`（安全但慢） | 本配置已让 `Cache-Control` 路径互不重叠以规避；首次部署后实测 `C-CSS` / `C-JS` |
| B13-6 | CSS 原始 **53,763 B** 超 40 KB 目标、JS 原始 15,704 B 超 15 KB 目标（gzip 均在子目标内，均未触红线）；5 个产品中心页 HTML 超 50 KB 目标（最大 **79,607 B**，未触 80 KB 红线，**余量仅 2,313 B**） | 传输体积全部达标（gzip 后 HTML < 8 KB、CSS 8.78 KB、JS 4.08 KB），实际影响小 | **主理人已裁决不做压缩**（零依赖构建，临时引压缩器会在交付前引入回归风险）。记为「目标未达、红线未触、上线后可选优化」。⚠️ **本轮新增提醒**：最大页距红线只有 2,313 B，**回填 HS 编码列后产品表会加列，这 5 页有触红线风险，须回填后重测** |
| B13-7 | `sitemap.xml` 的 `lastmod` **225 条当前同为 `2026-12-17`** | 已改为按内容依赖取 mtime（不再随构建日期变化，`dist/sitemap.xml` md5 跨构建稳定），语义正确。五个语言包今天都被改过，所以最大值统一落在今天；各语言包/产品数据分别变动后自然会分化 | 已改善，**不构成缺陷**。可选：若 CI 里 `git checkout` 把 mtime 设为检出时间导致 lastmod 失真，可改用 `git log -1 --format=%cd -- <file>`（会引入 git 依赖，当前为保持零依赖未做） |
| B13-8 | **`/*/index.html` 重定向的覆盖面**：官方文档对占位符 `:id` 写「匹配单级路径参数」/「匹配除分隔符外的所有字符」，对通配符 `*` 写「匹配任意内容」—— 两者对比**可推断** `*` 能跨越斜杠 | 若 `*` 只匹配单段，`/products/<slug>/index.html`（二级）与 `/ar/products/<slug>/index.html`（三级）**不会**被重定向，会以 200 返回并与规范地址重复 | **依文档措辞推断可跨段，但文档没有明写「可跨斜杠」，部署后必须实测确认**（`R-IDX-D0` ~ `D3` + `R-IDX-COV`）。**不要写成「已确认覆盖 225 页」。** 若实测为「只覆盖一级路径」，接受降级 + canonical 收敛 + 记为已知风险，不要为了凑覆盖去写会打断静态资源的通配规则 |
| B13-9 | `src/build.mjs` **不会**把 `deploy/` 下的 `headers` / `redirects` 拷进 `dist/` | 换 Cloudflare Pages / Netlify 时需手工复制 | 已在 `deploy/README.md` 第 1 节写明手工步骤；前端已确认不加拷贝步骤（`deploy/` 属部署侧，跨平台产物根目录放 `_headers` / `_redirects` 会污染纯静态产物） |
| B13-10 | 5 语共用**一张**英文 og:image | 日韩中东用户分享时预览图是英文品牌名 | 规格已把「多语言 og 图」列为 P2，本次不做；记录 |
| B13-11 | 各文档版本对条数上限表述不一致：`redirects` 分别是 30 / 100 / 300，`headers` 30 | 无 | 本配置 **9 条 headers + 3 条 redirects，远低于任一版本上限**，不受影响。记录以免后续加规则时踩坑 |
| **B13-12** | ⚠️ **本轮新增：`verify-deploy.mjs` 在 `SEO-OGIMG-200` 处崩溃，8 项断言从未执行**（`SEO-OGIMG-200` / `SEO-SM` / `SEO-SM-ABS` / `SEO-RB` / `F-CSP` / `W-APEX` / `W-APEX-PATH` / `W-APEX-CHAIN`）。根因：`canonical_base` 回填后 `og:image` 变成绝对 URL，脚本第 207 行的 `if (ogImg && /^https?:\/\//.test(ogImg))` 由 false 变 true → 真的去 `fetch` 未部署的 `www.e-dochem.com` → 抛 `ERR_SSL_TLSV1_UNRECOGNIZED_NAME` → 异常冒泡到最外层 `catch` → 整个脚本终止 | ① 这 8 项在本轮**完全没测**，既不算 PASS 也不算 FAIL；② 脚本把「外部资源取不到」与「断言失败」混为一谈，**任何外部依赖不可达都会连带丢掉后面所有断言**（含 3 条主域规范化检查）；③ 崩溃被记成 `NET 站点可访问｜请求异常`，**容易被误读为「站点不可访问」**（实际 20 个抽查页全部 200） | **本轮未改 `deploy/`（按约束只做记录）。** 建议修复：把 `SEO-OGIMG-200` 的取图用 `try/catch` 包住，失败时记 **SKIP**（三态机制已就位）而非抛出。**部署后 `og:image` 指向已部署域名不会抛错，但该缺陷在域名不可达的任何场景都会复现** |
| **B13-13** | ⚠️ **本轮新增：5 个 FAQ 页的 JSON-LD 内含 `[TBD]`**（`FAQPage.mainEntity[].acceptedAnswer.text`，5 语各 1 处，内容为 `facts.sample_policy`） | **结构化数据里的占位符会被搜索引擎原样读取**，比 HTML 正文里的 `[TBD]` 更值得优先处理——FAQ 富媒体结果一旦被收录，答案文本里就带着 `[TBD]` | 属 A1-9 的回填范围。**建议在回填 `facts.sample_policy` 时优先处理**，并把「JSON-LD 内无 `[TBD]`」加进回填后的复核项（审计脚本现有「产物内占位符残留」按页面统计，不区分 HTML 与 JSON-LD，**回填后建议补一条 JSON-LD 专项断言**） |
| **B13-14** | ⚠️ **本轮新增：`reports/build-summary.txt` 的「`dist/` 总大小」口径与实际不符**——它写的 `6748118 bytes` 实际等于 **HTML 字节数**，而 `dist/` 全部 236 个文件之和是 **7,033,505 B**（差 285,387 B = CSS 53,763 + JS 15,704 + PNG 34,721 + SVG 5,126 + XML 176,003 + TXT 70） | 引用「dist 总体积」时会低估约 4%。不影响产物、不影响任何检查项 | **未改 `src/`（按约束）。** 建议前端把该字段改为「HTML 总字节」或改为递归统计全部文件。**本清单 B0 已按实际口径写 7,033,505 B 并注明差异** |

---

## C. 上线后待办

### C1 · 部署后立即执行（技术验证）

| # | 事项 | 怎么验 |
|---|---|---|
| C1-1 | 跑 `node deploy/verify-deploy.mjs https://www.e-dochem.com` | **88 项** HTTP 层断言；退出码 0 才算通过。⚠️ **本轮本地实跑因 `SEO-OGIMG-200` 崩溃只跑到 82 项**（见 B13-12），部署后才会第一次覆盖全部断言 |
| C1-2 | **⚠️ 部署后第一件事：确认平台没有把多页站误判为 SPA** | `curl -sI https://<域名>/nonexistent-page-xyz` 必须返回 **404**；若返回 200 且内容是首页，见 B13-4（`N-SPA-ROOT` / `N-SPA-DEEP` / `N-SPA-LANG`） |
| C1-2b | 确认 404 返回 **404 状态码**（不是 200），且响应体是本站 404 页（`noindex` + 「Page not found」） | `curl -sI https://<域名>/nope` |
| C1-3 | 确认尾斜杠规范化（`/products` 是否 301 到 `/products/`） | `curl -sI https://<域名>/products` |
| C1-3b | **确认 `/*/index.html` 的 `*` 能否跨 `/`**（决定覆盖 225 页还是只覆盖一级路径） | `curl -sI https://<域名>/ar/products/calcium-formate/index.html`，看 `R-IDX-COV` 给出的覆盖面结论 |
| C1-4 | 确认 CSP 生效且表单提交未被静默拦截 | 开浏览器 DevTools → Network → 提交一封真实询盘，看 `fetch` 是否 200、Console 是否有 CSP 报错 |
| C1-5 | 确认 `/assets/*` 命中 `immutable`、HTML 命中 `no-cache` | `curl -sI https://<域名>/assets/app.72523ea3.css`（**注意哈希已变为 `72523ea3`**） |
| C1-5b | **确认 `/images/*` 改图后能生效**（未配 immutable、max-age ≤ 86400 且 must-revalidate） | `curl -sI https://<域名>/images/brand/logo.svg`，看 `C-IMG` / `C-IMG-TTL` |
| C1-5c | **确认响应头真的下发**（配置交付 ≠ 生效） | `curl -sI https://<域名>/` 逐个核对 CSP / `X-Content-Type-Options` / `Referrer-Policy` / `X-Frame-Options` |
| C1-6 | 确认 HTTP → HTTPS 自动 301 | `curl -sI http://<域名>/` |
| C1-7 | **确认 apex → www 的 301 生效**（官方文档说 `$host` 仅对自定义域名生效，平台默认域名下不生效） | `curl -sI https://e-dochem.com/` 期望 301 且 `Location` 指向 `www.e-dochem.com`。脚本断言 `W-APEX` / `W-APEX-PATH` / `W-APEX-CHAIN`。**注意：脚本只能从 base 推导 apex（剥掉 `www.` 前缀），base 必须用 www 域名；否则这 3 条会显式 SKIP、不计入 PASS，需手工 `curl` 补测**。⚠️ **本轮这 3 条因脚本崩溃未执行，部署后是首次覆盖** |
| C1-8 | 补测 Lighthouse 移动端 + 4G 节流：LCP ≤ 2.5s、CLS ≤ 0.1、INP ≤ 200ms、FCP ≤ 1.8s、TTFB ≤ 600ms | 规格 §8.1 红线项，本地无法测 |
| C1-9 | 用 Google 富媒体测试工具校验 5 类页面（首页 / 产品详情 / 行业详情 / FAQ / 联系页） | `Product` 不应出现价格类富媒体结果。**FAQ 页需确认答案文本里没有 `[TBD]`**（见 B13-13） |
| C1-10 | 多端真实打开：桌面 ≥1280px / 平板 640–1023px / 手机 <640px（**手机无横向滚动条**） | 阿拉伯语 RTL 页面重点看 |
| C1-11 | 跨浏览器：Chrome + Safari（或 Edge）表现一致 | — |
| C1-12 | 控制台无报错（含混合内容警告） | DevTools Console |
| C1-13 | 键盘可纯键盘走完「首页 → 产品 → 联系页 → 提交表单」，焦点环始终可见 | — |
| **C1-14** | ⚠️ **本轮新增：确认 `wa.me` 在目标市场可访问** | 231 个 WhatsApp 外链（226 页页脚 + 5 个联系页）。若目标市场屏蔽 `wa.me`，页脚联系入口会失效——**这是内容/市场决策，不是技术缺陷**，但需主理人知悉 |
| **C1-15** | ⚠️ **本轮新增：回填 38 处「静默跳过」占位符后，必须重做渲染与无障碍检查** | 回填后：HS 编码列出现（产品表加列，窄屏卡片可能变形）、联系页新增 Business hours 行、226 页页脚新增 `tel:` 链接与 2 个社交外链。**并重测 B7 的 5 个产品中心页体积**（最大页距 80 KB 红线仅 2,313 B） |

### C2 · 表单端到端（**必须真实发一封**）

| # | 事项 |
|---|---|
| C2-1 | 真实提交一封询盘（填写真实邮箱），确认**邮件通知真的收到**（`form.notify_email` 指向的收件箱） |
| C2-2 | 确认失败态有可读提示（不是 `Error 500`）：断开网络 / 填错必填项各试一次 |
| C2-3 | 确认必填校验在前端与服务端都生效（直接用 `curl` POST 绕过前端校验试一次） |
| C2-4 | 确认蜜罐字段（`website`，`tabindex="-1"`）有效：填了它应该被拒 |
| C2-5 | 确认提交成功后跳转到 `/contact/?sent=1` 且成功面板可读 |
| C2-6 | 5 语各提交一次，确认错误提示与成功提示的语言正确 |

### C3 · SEO 提交与验证

| # | 事项 |
|---|---|
| C3-1 | Google Search Console：添加 5 个语言版本的站点资源（根域 + 4 个子目录），**提交 `sitemap.xml`** |
| C3-2 | Bing Webmaster Tools：同上 |
| C3-3 | Search Console「国际定位」报告：确认 hreflang 无「未指定区域」/「无自引用」错误 |
| C3-4 | Search Console「网页索引」：确认 225 个 URL 被发现，**确认 `/404.html` 未被索引** |
| C3-5 | 用 Google Rich Results Test 校验结构化数据 |
| C3-6 | 实际在微信 / 飞书 / LinkedIn / X 各发一次链接，确认分享卡预览正常（图片 ≥1200×630、标题描述正确） |
| C3-7 | 品牌名回填后复检 og:image（见 A6），并重新发一次链接确认图上品牌名正确显示 |

### C4 · 观察指标（上线后 2–4 周）

| # | 指标 | 看什么 |
|---|---|---|
| C4-1 | Search Console 索引覆盖率 | 225 个 URL 的「已编入索引」比例；出现「重复网页（不含规范标记）」说明尾斜杠规范化有问题（B13-3） |
| C4-2 | 询盘表单转化 | 提交数 / 失败数。**失败率异常高优先查 CSP**（缺 `connect-src` 会静默失败） |
| C4-3 | Core Web Vitals（Search Console 体验报告） | LCP / CLS / INP 的「良好」比例，验证 C1-8 的实测结论 |
| C4-4 | 5 语流量分布 | 确认非英文版本有曝光，hreflang 生效 |

---

## 判定

**不可上线。**

阻塞项（**4 条**，与上一版数量相同但内容已更新）：

1. **A 部分 45 处占位符 / 2 处空值未清零**（`content/site.json` 10 + `content/products.json` 30 + `content/locales/*.json` 5），
   `flags.show_tbd_placeholder` 仍为 `true`。
   **数字已按 10:12:43 构建的 `reports/tbd-report.txt` 更新为 45 处**（上一版 88 处已过期）。
   ⚠️ **其中 38 处当前在产物中静默不渲染**（HS 编码列、营业时间、电话、社交链接），
   **不代表「已经处理好了」**——它们是**内容缺失**，且回填后会改变页面结构（见 C1-15）。
   产物中**真正可见**的占位符是 7 处：`{{ADDRESS}}`（**226 页全站可见**）、`{{FORM_ENDPOINT}}`（5 页）、
   `facts.*` 5 项 `[TBD]`（15 页 / 40 次，其中 **5 处在 FAQ 页 JSON-LD 里**，见 B13-13）。
2. **A7 部署配置 CSP 含 `{{FORM_ENDPOINT}}`** —— 不替换则表单提交会被 CSP 拦截且页面无任何报错。
   与 A1-3 是同一处未回填（`deploy/edgeone.json` 与 `reports/csp-headers.txt` 逐字一致，两者都含占位符）。
3. **A9 SDS 正式版与真实批次 COA 未提供** —— 不得上线。
4. **B 部分 `N-A` 项未测**（LCP / CLS / INP / FCP / TTFB、**平台是否把多页站误判为 SPA**、404 状态码、
   尾斜杠规范化、`/*/index.html` 通配覆盖面、**apex → www 301**、响应头是否真的下发、
   `/images/*` 改图后是否生效、HTTP→HTTPS、多端渲染、控制台报错、跨浏览器、表单投递、分享卡预览）
   —— 按判定规则「有项没测不算 PASS」，需部署后补齐。
   ⚠️ **本轮新增**：`verify-deploy.mjs` 因 `SEO-OGIMG-200` 崩溃，**8 项断言从未执行**
   （含 3 条 apex → www 检查），**部署后才是首次覆盖**（见 B13-12）。

> ### 本轮（10:12:43 构建）已解除的项
>
> | # | 项 | 状态变化 |
> |---|---|---|
> | ① | **A6 og:image 品牌名（W17）** | 「待执行」→ **✅ 已验证通过**。`brand.short_name` = `EDO` 已回填，W17 未触发（140 条警告中 0 条），且**像素级核对**确认图上 `EDO` 完整绘制、无裁切、无空白字符 |
> | ② | **A8 域名与主域方向** | `canonical_base` / `contact.website` **已回填** `https://www.e-dochem.com`（上一版「回填中」）。225 条 sitemap `<loc>`、226 页 canonical / hreflang / og:url 全部为真实绝对 URL，**非绝对 URL 0 条** |
> | ③ | **A1 的 13 处 + A3 的 30 处 `moq`** | 已回填（品牌名 3 / 邮箱 2 / WhatsApp / website / canonical_base / notify_email / facts 5 项 / moq 30 项） |
> | ④ | **`BreadcrumbList.item` 765 条** | 占位符前缀 → **765 条绝对 http(s) URL** ✅ |
> | ⑤ | **绝对 URL 判定（B1 / B2 / B4）** | 上一版因占位符整体「跳过」→ **本版可判定，非绝对 URL 0 条** ✅ |
> | ⑥ | **死链交叉核对** | 「扫描到但 link-map 未收录的目标」225 → **0** ✅ |
>
> **剩余项中后果最严重的是「平台是否把多页站误判为 SPA」（B13-4）**：一旦误判，全站任意乱输地址都会返回 200 + 首页内容。部署后第一件事就是实测不存在的路径。

技术项（B1–B12）中，`sitemap.xml`（225 条唯一 `<loc>`、lastmod 格式全合规、绝对 URL 0 违规）、
`robots.txt`（0 条 Disallow、Sitemap 声明与 `canonical_base` 一致）、
`hreflang`（**900 条跨语言有向边全部对称**、0 缺自引用、0 缺 x-default）、
`canonical` / `og:url`（225/225 指向自身、非绝对 0）、
JSON-LD（225 块全部解析成功、0 个 `offers` / `price`、`BreadcrumbList.item` 765 条全绝对 URL）、
死链（**0 条**、跨页锚点 0 缺失、link-map 交叉核对完全吻合）、
CSP 自洽（0 处内联样式与脚本）、部署配置合法性（12 条 header 逐条合规）、
页头 nav `aria-label`（226/226 已就位）、
无障碍基础项（跳级双口径均 0、重复标题 0、`<img>` 6 个全部合规）**均已实测通过**。

性能项为「目标未达、红线未触、上线后可选优化」（主理人已裁决不做 CSS/JS 压缩），**不构成阻塞**。
⚠️ 但需注意：最大产品中心页 **79,607 B** 距 80 KB 红线仅 **2,313 B**，回填 HS 编码列后有触线风险（C1-15）。

`deploy/` 配置与 `docs/site-spec.md`（第七批回写后）**已完全一致，无偏离项**。

---

## 本轮交付文件

| 文件 | 说明 |
|---|---|
| `reports/seo-audit.txt` | 本轮审计完整输出（180 行，对应 10:12:43 构建，脚本内建校验「构建后被改动的 dist 文件数 = 0」） |
| `docs/prelaunch-checklist.md` | 本文件。A 部分占位符清单 88 → **45 处**（逐条标注在 `dist/` 中的实际表现）；B 部分全部技术数字已更新 |

**本轮未改动**：`dist/`、`src/`、`content/`、`deploy/`（按主理人约束，只做审计与文档更新）。

---

## 增量 · 第二十五批（SEO / GEO / AI 搜索增强，2026-12-25）

对应 `docs/site-spec.md` 第二十五批（条目 96–99），提交 `2bd1c51`。

| 项 | 状态 | 证据 |
|---|---|---|
| `robots.txt` 放行 AI 爬虫 | ✅ 本地构建核验 | 13 条主流 AI 检索爬虫 `Allow: /`，0 `Disallow`，保留 Sitemap 声明 |
| `llms.txt` 生成式引擎文档 | ✅ 本地构建核验 | 110 行，含 `## Overview` / `## Products` 31 产品 + CAS + URL / `## Buying guides` / `## Frequently asked questions` / `## Citation note` |
| Organization / WebSite JSON-LD | ✅ 本地构建核验 | `@id` / `contactPoint` / `areaServed` / `publisher` 已就位，仍不含 `offers` / `price` / 虚构认证 |
| 站点所有权验证 meta 钩子 | ✅ 代码就位，待填 token | `google_site_verification` / `bing_webmaster_verification` 当前为空，不输出 meta |
| 构建校验 | ✅ 阻断 0 / HTML 241 / sitemap 240 / 警告 150 / 占位 38 | 渲染后 V35 / V41 / V27 / CSP 全过 |
| 公网 CI 部署 | ⏳ 待验收 | 需确认 `/robots.txt`、`/llms.txt`、首页 JSON-LD 更新生效 |
| Google / Bing 收录与实体信源 | ⏳ 待站外执行 | 实测 `site:e-dochem.com` 与公司法定名均未命中，瓶颈在站外收录与外链引用，需用户完成 GSC/Bing 验证与目录/社交实体建设 |

---

## 增量 · 第二十六批（首页品质核验视觉带 + 创始人 Profile，2026-12-27）

对应 `docs/site-spec.md` 第二十六批（条目 100–103）。

| 项 | 状态 | 证据 |
|---|---|---|
| 首页新配图 | ✅ 本地核验 | `dist/images/scenes/quality-inspection.jpg` 58 KB，合成 --color-brand-tint 底色无缝融合 |
| 五语首页视觉带 | ✅ 本地核验 | 各 1 处 `inspection-band__img`，区块顺序 hero → stats → 视觉带 → industries → products → valueProps → cta |
| 五语 About 创始人 Profile | ✅ 本地核验 | 各含 eyebrow / quote / principles / signature 四元素，五语键名一致 |
| 视觉与 RTL | ✅ Chrome headless 截图 | en 首页 / en About / ar 首页均无重叠、对齐正确、阿语 RTL 镜像正常 |
| 构建校验 | ✅ 阻断 0 / HTML 241 / sitemap 240 / 警告 150 / 占位 38 | 渲染后 V35 / V41 / V27 / CSP 全过，CSS `app.a83d4823.css` |
| 公网 CI 部署 | ✅ 已验收 | 提交 226dba7 经 EdgeOne CI 上线：图片 /images/scenes/quality-inspection.jpg 200（59,657 B），五语首页各 1 处 inspection-band__img，五语 About 各含 eyebrow/quote/principles/signature，CSS app.a83d4823.css，CSP/HSTS 正确 |

---

## 增量 · 第二十七批（饲料添加剂产品扩充 + 产品中心体积优化，2026-12-28）

对应 `docs/site-spec.md` 第二十七批（条目 104–108）。

| 项 | 状态 | 证据 |
|---|---|---|
| 饲料分类调整 | ✅ 本地核验 | 产品总数 40；饲料添加剂 12 个；碳酸氢钠不再归属饲料，甲酸钠已加入 |
| 新增产品 | ✅ 本地核验 | 二甲酸钠、二甲酸钾、丙酸钙、甲酸、硫酸亚铁、硫酸锌、磷酸氢钙、碳酸钙、山梨酸钾共 9 个，order 32–40；未归属油田钻井 |
| 五语产品内容 | ✅ 本地核验 | 9 新品五语名称、用途、包装、保质期、规格标签、CTA、SEO 完整；甲酸钠 + 9 新品共 50 个页面专项断言通过，canonical / 阿语 RTL 正常 |
| V34 包装阻断 | ✅ 已修复 | en/es/ar 甲酸 packaging 初稿 41/43/42 字符 → 均 ≤40；完整 packaging_detail 保留 |
| 构建校验 | ✅ 阻断 0 / HTML 286 / sitemap 285 / 警告 180 / 占位 47 | `node src/build.mjs` 与 `npm run check` 均通过，渲染后 V35 / V41 / V27 / CSP 全过 |
| 产品中心 80 KiB 红线 | ✅ 已修复 | 初版最大 ar 97,761 B；合并双 CTA DOM、减少重复 class 后最大 ar 79,701 B，五语均低于 81,920 B |
| 表格内容与无障碍 | ✅ 五语逐行断言 | 每语 76 行；每行 7 个 role=cell、5 个 data-label、产品名链接 + 单一 CTA；role/table/data-label 契约未削弱 |
| 视觉核验 | ✅ Chrome headless | en 1440px 桌面表格与 ar 500px 移动卡片均正常；阿语 RTL、标签和整行 CTA 无错位/横向溢出 |
| CSS | ✅ 已更新 | `app.eff2c244.css`（61,996 bytes），CSP 不变 |
| 公网 CI 部署 | ✅ 已验收（提交 `e723437`） | 五语页面 60/60；9 新品 45 个详情页全 200；饲料分类每语 12 产品且无碳酸氢钠；sitemap 285、llms.txt 40 产品、CSS `app.eff2c244.css` 全部生效 |
| 全站部署脚本 | ⚠️ PASS 82 / FAIL 8（既知项） | 无尾斜杠 `/products` 等 4 项返回 200，由 canonical 收敛；HTTP→HTTPS 为 302 而非脚本期待的 301；裸域未接入返回 436 共 3 项。均为本批前已存在策略，不是产品更新回归 |
| 规格与供货复核 | ⏳ 运营待办 | 新产品规格按当前整理口径上线，实际报价与批次 COA 优先；如有真实 COA 再校准，不展示虚构认证或典型值 |

---

## 增量 · 第二十八批（行业目录完整重置 + 13 个新品，2026-12-28）

对应 `docs/site-spec.md` 第二十八批（条目 109–116）与 `docs/content-plan.md` v28。

| 项 | 状态 | 证据 |
|---|---|---|
| 行业完整重置 | ✅ 本地核验 | 删除食品行业；当前 7 行业：饲料 12 / 皮革 8 / 工业 5 / 农业 11 / 水处理 8 / 铝工业 3 / 油田 8；跨行业展开 55 行 |
| 新增产品 | ✅ 本地核验 | 新增 13 个 published 产品，总数 42；13 × 5 = 65 个详情页全部生成，canonical、五语 hreflang、Product / BreadcrumbList JSON-LD、规格表与包装均通过断言 |
| 旧内容退出 | ✅ 本地核验 | 下架 11 个旧产品；55 个旧产品页与 5 个食品行业页均不生成，sitemap / llms.txt / 内部链接无旧 URL |
| 特殊产品身份 | ✅ 本地核验 | PAC 仅 1 个产品条目；PAM 保留阴/阳离子 2 个变体；二水与无水氯化钙均归属工业和油田；腐植酸钾/钠按混合物建档；十水硼砂未混用四水八硼酸钠 CAS 或规格 |
| 结构化数据残留修复 | ✅ 已修复 | 独立验收发现五语首页 Organization.knowsAbout 仍含 Food additives；已从 `src/build/schema.mjs` 删除并重建，dist 与 src 中 Food additives / food-additives 均为 0 |
| 五语行业自然语言残留 | ✅ 已修复 | 七个行业的 intro / applications / SEO 按当前产品集合重写；下架产品五语名称与别名、错行业产品扫描 failureCount=0；content-plan 的 295 条 TDK 与行业英文正文同步，guides Schema 声明与实现一致 |
| 构建校验 | ✅ 阻断 0 / HTML 291 / sitemap 290 / 警告 178 / 占位 49 | `node src/build.mjs`、`npm run check` 通过；渲染后 V35 / V41 / V27 / CSP 全过；W04 / W14 清零，其余警告均为 HS 待回填、文档按需提供、行业 FAQ 缺省等既有口径 |
| 产品与索引集合 | ✅ 全量断言 | HTML 291、sitemap 290（唯一 URL）、llms.txt 42 产品；35 个五语行业页产品集合与顺序和 products.json 完全一致；16,763 个站内引用死链 0 |
| 产品中心体积 | ✅ 五语均低于红线 | en 56,226 / es 58,492 / ar 66,071 / ja 59,678 / ko 58,377 B，均 < 81,920 B |
| 视觉核验 | ✅ Chrome headless | 英文 1440px 首页为 7 张行业卡 4+3 布局；阿语 500px 产品卡片字段、CTA 与 RTL 正常，无重叠或横向溢出 |
| 典型值检查边界 | ⚠️ 覆盖范围已明确 | 原工具仅覆盖原始源文档可映射的 17 节；13 个新品无 Typical result 源映射，不能宣称由该脚本验证。另查 13 新品 products.json 与五语 product 子树，typical 字段/表述命中 0；规格为当前整理口径，最终以报价与批次 COA 复核 |
| 文档一致性 | ✅ 已同步 | `site-spec.md` 现行正文、`content-plan.md` 现行目录与五语 TDK、`design-spec.md` v19 和本检查表均更新；历史批次记录仅作当时状态保留 |
| 公网 CI 部署 | ✅ 已验收（提交 `6e45004`） | 65 个新品页全部 200；55 个旧产品页与 5 个食品行业页全部 404；35 个五语行业页和五语产品中心数量准确；sitemap 290、llms.txt 42 产品、五语首页无食品残留；CSP 与 HSTS `max-age=31536000` 正常，专项 failureCount=0 |

---

## 增量 · 第二十九批（首页营销升级 + 食品添加剂行业完整恢复，2026-12-28）

对应 `docs/site-spec.md` 第二十九批（条目 117–123）与 `docs/design-spec.md` v20。

| 项 | 状态 | 证据 |
|---|---|---|
| 产品与行业规模 | ✅ 本地核验 + 公网复核 | 46 个产品、8 个行业；产品中心跨行业展开 67 行（五语各 67 行） |
| 首页营销升级 | ✅ 本地核验 + 公网复核 | 新标语 `Your Spec. Our Standard.`；stats 更新为 `20+` / `150+`；五语首页 5/5 生效 |
| 四步规格确认流程 | ✅ 本地核验 + 公网复核 | 以「四步规格确认流程」替代第二十六批的图文品质核验带；五语首页四步 5/5、8 张行业场景卡 5/5 |
| 食品行业完整恢复 | ✅ 本地核验 + 公网复核 | 恢复食品添加剂行业及 4 个产品，配食品场景图；20 个恢复产品页（4 产品 × 5 语）全部 200，五语首页与 40 个行业页均含食品行业 |
| 构建校验 | ✅ 阻断 0 / HTML 316 / sitemap 315 / 警告 195 / 占位 53 | `node src/build.mjs` 通过；CSS `app.b1b72365.css`；CSP 为 `connect-src 'self'; form-action 'self'` |
| 典型值检查边界 | ⚠️ 覆盖范围已明确 | `check:typical` 仅覆盖 21 个已映射源文档的产品；其余 23 个未映射产品不宣称由该脚本验证，最终规格、报价与批次 COA 仍需运营复核，不展示虚构认证或典型值 |
| 独立验收 | ✅ 可提交 | 本地产物与规范一致性通过，无新增阻断项；历史批次记录按当时状态保留 |
| 公网 CI 部署 | ✅ 已验收（提交 `bedf3ec`） | 证据 `/tmp/verify-v29-public.mjs`，`failureCount=0`：五语首页 5/5、四步 5/5、8 场景卡 5/5、40 行业页、产品中心 5/5 共 67 行、20 恢复产品页、sitemap 315、`llms.txt` 46 产品、CSP 与 HSTS 正常 |

---

## 增量 · 第三十二批（v32 评审合并：采购转化 + 黄金冶金替换食品 + About 五语重写 + food grade 全量删除，2026-12-29）

对应提交 `3448bf5`（合并 `review/metallurgy-about-merge` 至 `main`）。经用户明确批准上线。

| 项 | 状态 | 证据 |
|---|---|---|
| 范围与用户决策 | ✅ 已确认 | 冶金替换食品（8 行业、order 2 = `gold-refining-metallurgy`）；49 产品（原 46 全部保留 + 3 新品）；About `intro` 保留第 31 批合规版；按「只保留技术参数」录入黄金浸出剂；按「报价时确认」清除食品级国标 |
| food grade 全量删除 | ✅ 0 残留 | 删 4 产品 `food_grade`、五语 `dict.grade.food_grade`、78 处 summary/SEO、45 条食品用途应用项、西语表单 2 处；3 个含 GB 1886 国标产品的 `standard` / `specs[].value` → `[TBD]`、`method` 留空；331 HTML + sitemap + llms.txt 中 `food grade` / `GB 1886` / `GB 5009` / `[TBD]` 全 0 命中 |
| 构建校验 | ✅ 阻断 0 / HTML 331 / sitemap 330 / 警告 202 / 占位 57 | V35 / V41 / V27 / CSP 全过；CSS `app.4d332748.css`、JS `app.a3f9b323.js`；严格 CSP 与 HSTS `max-age=31536000` |
| 真实视口视觉 | ✅ 11 张 CDP 截图 | 1440 / 375 / 阿语 RTL 全部 `scrollWidth - clientWidth = 0`；预览在 `output/v32-review/` |
| 公网 CI 部署 | ✅ 已验收（提交 `3448bf5`） | `/tmp/verify-v32-public.mjs`，`failureCount=0`：五语首页、黄金冶金行业页、产品中心均 200；5 条旧食品行业 URL 均 301 至各自 `/industries/`；sitemap 330、CSS/JS 版本正确；6 个变更产品 × 5 语无 `[TBD]` / `GB 1886` / food grade 残留 |
| 待运营补齐 | ⚠️ 未闭环 | 黄金浸出剂化学名称/CAS/SDS 与 3 新品实测规格；矿用等级确认与专用场景图；真实产品/包装照片；真实询盘送达与附件上传契约；量化声明依据；Google Search Console / Bing 收录提交 |
