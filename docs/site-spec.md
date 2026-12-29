# 站点规格卡 · B2B 基础化工品外贸进出口企业官网

> 2026-12-29 待审阅增量：[黄金提炼与冶金分类更新](metallurgy-update.md)。本增量涉及行业枚举、图标与场景映射、产品目录和五语口径；旧批次记录作为历史保留。

> **本文档是全队唯一的施工依据。** 前端、内容、部署都照这份写。
> 与 `content/` 下已存在的文件冲突时，**以本文档为准**，由主理人裁决后统一修改。
>
> - 版本：v1.0
> - 产出：requirement-architect（文构间）
> - 阶段：Phase 1a / Task #1
> - 适用范围：本次交付（本地 `dist/` + 源码 + 部署配置 + 上线检查表），**本次不部署、不提交 git**
> - 语言：本文档为中文。站点上出现的文案归 content-strategist，不在本文档范围内。

---

## 0. 阅读说明与契约优先级

### 0.1 契约优先级

| 优先级 | 来源 | 说明 |
|---|---|---|
| 1 | 本文 `docs/site-spec.md` | 唯一权威。字段名、类型、URL 规则、校验规则以此为准 |
| 2 | 主理人下发的契约种子 | 已被本文吸收并细化；命名与 URL 规则**不得改动** |
| 3 | `content/*.json` 现有文件 | 已与本文对齐；本文标注为「本次扩展」的字段需 content-strategist 补齐 |

### 0.2 本文档中的三类标记

| 标记 | 含义 | 允许出现的位置 |
|---|---|---|
| `[TBD]` | **事实型数据待用户提供**（规格数值、认证编号、产能、交期等）。全站唯一的数据占位标记 | `products.json` 数据字段、`site.json` 的 `facts` / `certifications`、`locales/*.json` 的正文句子 |
| `{{UPPER_SNAKE}}` | **配置待用户回填**（品牌名、邮箱、电话、域名、表单 endpoint）。全大写，只出现在 `site.json` | 仅 `site.json` |
| `{{site.<点分路径>}}` / `{{link:<nav-key>}}` | **构建期令牌**，构建脚本替换为实际值 | 仅 `locales/*.json` 的字符串值 |

> **硬规则**：`locales/*.json` 中禁止出现 `{{UPPER_SNAKE}}`；`site.json` 中禁止出现 `{{site.*}}` 与 `{{link:*}}`。违反即构建失败。
>
> **第十二批补记**：`{{UPPER_SNAKE}}` **只用于「待用户回填的公开配置」**。**保密凭据不属于这一类**——`RESEND_API_KEY` 等三个变量**既不写进 `site.json`、也不写成 `{{...}}` 占位**，而是配在 EdgeOne 控制台的函数运行环境中（见 §5.6.8、§7.3）。任何把密钥写进 `content/` 的做法都是错误做法。

### 0.3 「接口契约」在本项目的定义

本站**无自建后端服务、无数据库**。唯一的服务端代码是 `cloud-functions/api/inquiry.js`——一个**无状态、零依赖、不持久化任何数据**的表单转发函数（EdgeOne Pages 函数运行时）。因此接口契约由三部分构成，缺一不可：

1. **数据文件契约**（§5.2–§5.5）：`site.json` / `industries.json` / `products.json` / `locales/<lang>.json` 的完整 schema。
2. **询盘表单 HTTP 契约**（§5.6）：浏览器 → 自建函数 `/api/inquiry` 的请求与响应；§5.6.8 另记函数 → Resend 的出站契约。
3. **构建期校验契约**（§5.8）：构建脚本必须执行的校验规则与失败行为。

三部分均已定死：字段名、类型、必填性、URL 规则、校验行为全部明确，前端与内容侧无需再协商。`[TBD]` 与 `{{UPPER_SNAKE}}` 是**数据占位符**（表示「等用户提供数据」），不代表契约未定义。

---

## 1. 站点定位

### 1.1 站点类型

**企业官网（corporate）** —— B2B 基础化工品外贸进出口企业官网。

附加模块（不改变主类别）：
- **产品目录 + 行业解决方案**（数据驱动，46 个 published 产品 × 8 个应用行业，产品可跨行业；跨行业展开共 67 行；第二十九批恢复食品添加剂行业与 4 个食品产品）
- **多语言国际化**（五语，含阿拉伯语 RTL）
- **询盘表单**（自建无状态函数 `/api/inquiry` → Resend 发信，无数据库）

不做的模块（明确排除，避免范围膨胀）：电商下单与支付、在线报价计算、会员/登录、博客与新闻、在线客服聊天、CRM 对接。

### 1.2 目标访客画像

访客是**海外 B 端采购决策链上的人**，不是终端消费者。三类角色，同一个转化动作：

| 角色 | 典型场景 | 他在本站要找什么 | 最关心的信息 |
|---|---|---|---|
| **终端工厂采购经理 / 供应链**（日韩、欧美、大洋洲） | 已确定配方，需要稳定供货与合规文件，正在比 2–3 家供应商 | 能不能供、规格对不对、能不能出 COA/MSDS、多久能发货 | 规格表、CAS/HS、等级、包装、MOQ、交期、认证 |
| **经销商 / 贸易商**（中东、南美） | 找可长期合作的中国货源，看重价格弹性与产能 | 品类全不全、能不能混装、起订量、付款方式 | 产品清单、MOQ、包装、港口、Incoterms |
| **技术 / 质检 / 研发**（配合采购做技术评估） | 收到采购转来的链接，核对技术指标 | 纯度与杂质指标、粒度、溶解性、适用等级 | 规格表、检测方法、COA 样本、认证范围 |

共同特征：**英语不是母语**（所以要五语）、**用手机打开的比例不低**（展会/车间/出差场景）、**决策周期长**（所以不指望当场下单，只求拿到询盘）、**怕遇到贸易公司冒充工厂**（所以信任背书重要，但绝不能编造资质）。

### 1.3 核心转化动作

**提交询盘表单（Request a Quote / Inquiry）。全站唯一核心转化动作。**

辅助转化路径（都是为表单服务，不单独作为 KPI）：
- 直接发邮件到销售邮箱（`mailto:` 预填主题）
- WhatsApp 直连（若用户提供号码）

**明确不作为转化动作**：下载产品手册、订阅、注册、分享、评论。

---

## 2. 站点地图

### 2.1 树状结构（英文根路径）

```
/                                          首页
├── /products/                             产品中心（46 个 published 产品，按行业分组）
│   └── /products/<product-slug>/          产品详情 ×46
├── /industries/                           应用行业总览（8 个）
│   └── /industries/<industry-slug>/       行业详情 ×8
├── /guides/                               选型与应用指南（五语各 1 页）
├── /about/                                关于我们
├── /quality/                              质量与认证
├── /faq/                                  常见问题
├── /contact/                              联系与询盘（转化终点）
└── /privacy/                              隐私政策（本次扩展，见 §10 决策 1）

/404.html                                  全站 404（仅英文一份，见 §5.7.8）
```

### 2.2 五语 URL 策略

| 语言 | 代码 | 路径前缀 | 方向 | 示例（产品详情） |
|---|---|---|---|---|
| 英语（默认） | `en` | （无） | ltr | `/products/citric-acid-anhydrous/` |
| 西班牙语 | `es` | `/es` | ltr | `/es/products/citric-acid-anhydrous/` |
| 阿拉伯语 | `ar` | `/ar` | **rtl** | `/ar/products/citric-acid-anhydrous/` |
| 日语 | `ja` | `/ja` | ltr | `/ja/products/citric-acid-anhydrous/` |
| 韩语 | `ko` | `/ko` | ltr | `/ko/products/citric-acid-anhydrous/` |

规则：

1. **URL 路径本身不翻译**。`product-slug` 与 `industry-slug` 在五语中完全相同，只有前缀不同。理由：避免五套 slug 的映射表与死链风险；化学品的英文通用名是国际采购圈的通用标识。
2. **全站统一带尾斜杠**（根路径 `/` 除外）。canonical 一律带尾斜杠。**`/products` → `/products/` 的 301 降级为「依赖平台目录索引规范化 + canonical 兜底」，不再作为必须配置的硬性要求**（v3 更正：EdgeOne 的 `redirects` 上限 100 条 < 当前所需的 315 条，通配写法会打断静态资源加载；详见 §7.7）。**上线前必须实测无尾斜杠路径的响应**，实测结果记入上线检查表。
3. **不使用子域名**（不用 `es.example.com`）。理由：子域名会把权重分散到五个域，且需要五套证书与站点地图；目录前缀是 Google 官方推荐的多语言实现方式。
4. **不做语言自动跳转**（不按 `Accept-Language` 或 IP 自动重定向）。理由：会干扰爬虫抓取、导致用户无法切换语言、且涉及隐私。语言切换只由用户主动触发。
5. 页面总量估算见 §2.3。

### 2.3 页面总量估算

设语言数 `L`、产品数 `N`、隐私页开关 `P`（0 或 1）、选型指南开关 `G`（0 或 1；当前为 1，每语言 1 页）：

```
目录单语言页面数 = 7（固定页）+ 8（行业详情）+ N（产品详情）+ P
总 HTML 文件数 = 目录单语言页面数 × L + G × L（指南）+ 1（根 404）
sitemap URL 数 = 总 HTML 文件数 - 1（不含根 404）
```

| 场景 | L | N | P | G | 单语言（含指南） | HTML | sitemap |
|---|---|---|---|---|---|---|---|
| **当前产品线（第二十九批）** | 5 | **46** | 1 | 1 | **63** | **316** | **315** |
| 不设隐私页 | 5 | 46 | 0 | 1 | 62 | 311 | 310 |
| 删日语 + 韩语（保留 en/es/ar） | 3 | 46 | 1 | 1 | 63 | 190 | 189 |
| 最小可上线形态（三语 + 无隐私页） | 3 | 46 | 0 | 1 | 62 | 187 | 186 |

> **第二十九批现行口径**：目录含 **46 个 published 产品、8 个行业**，跨行业展开 **67 行**；恢复 `food-additives` 食品添加剂行业（order 2 / icon `food`）、`src/assets/scenes/food-additives.jpg` 场景图映射与 Organization `description` / `knowsAbout` 中的 `Food additives`，并按 order 43–46 恢复 4 个食品产品：`sodium-hexametaphosphate`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate`；`potash-alum` 增 `food-additives`（`leather-processing` + `food-additives`，不恢复 `water-treatment`），`calcium-propionate` 与 `potassium-sorbate` 增 `food-additives`。原源文档 28 个产品与变体拆分规则仍是数据来源说明，但不再代表当前产品总数。当前 **每语内容页 63、HTML 316 / sitemap 315、SEO page-key 每语 64（含 `404`）、合计 320 条 TDK**；历史批次中的其他页面数仅作当时记录。

不计入页面数的产物：`sitemap.xml`、`robots.txt`、`favicon.png`、CSS/JS、SVG/PNG/JPG 图形、og:image。

---

## 3. 页面清单

所有页面**均不需要自建后端数据**；唯一的数据出口是联系页的询盘表单，它提交到自建函数 `/api/inquiry`（见 §5.6.8），函数不写库、不落盘，只把内容交给 Resend 发一封邮件。

「该页转化动作」列中的链接即该页主 CTA 的指向。

### 3.1 固定页（7 类核心页 × 5 语 = 35 页；另含隐私政策 5 页与指南 5 页，合计固定 8 类 + 隐私 1 类）

| 页面 | URL（英文） | 用途 | 关键区块（按渲染顺序） | 该页转化动作 | 后端数据 |
|---|---|---|---|---|---|
| 首页 | `/` | 10 秒内让访客确认「这家卖我要的东西、可以询价」 | **共 7 个区块**（`src/build/pages/home.mjs` 拼装顺序）：① 首屏 `hero`（H1 `Your Spec. Our Standard.` 五语本地化 + 副标题 + 主 CTA「获取报价」+ WhatsApp 直达 + 次 CTA「浏览产品」+ 信任条，3–4 项来自 `site.facts`）② 数字条 `statsBar`（`home.stats` 4 项：第二项 `20+` Years of team experience、第三项 `150+` Customers served）③ **四步规格确认流程** `specFlowBand`（`home.inspection`，替代原「Checked against your specification」图文核验带，CTA → `/contact/`，不再加载 `quality-inspection.jpg`）④ **8 个应用行业入口卡片** `industrySceneCard`（桌面 4+4 两行）⑤ 主推产品 `featured=true`（最多 6 条）⑥ 价值主张 `valueProps`（`home.value_props`）⑦ 底部 CTA 条 `ctaBar`。**质量与认证摘要、采购流程 5 步、首页 FAQ 前 3 条均已不在首页渲染**（仍由 `/quality/`、`/faq/` 与产品页承载） | 主 CTA → `/contact/`；WhatsApp 直达；行业卡片 → 行业详情页 | 否 |
| 产品中心 | `/products/` | 一页看完全部品类，按行业定位 | ① H1 + 导语 ② 行业锚点导航（**仅含产品数 > 0 的行业**，零 JS 可用）③ 按行业分组的 产品表（列：产品名 / CAS / 外观 / 等级 / MOQ / 包装 / 详情；**HS 列为条件渲染**，见 §5.4.4；**产品数为 0 的行业整组不渲染**）④ 底部 CTA | 表格行「查看详情」→ 产品详情页；底部 CTA → `/contact/` | 否 |
| 应用行业总览 | `/industries/` | 让访客 5 秒内找到自己所在的行业 | ① H1 + 导语 ② 8 个行业卡片（图标 + 行业名 + 一句话 + 该行业产品数；**产品数为 0 时隐藏计数行**，卡片照常渲染） | 卡片 → 行业详情页 | 否 |
| 关于我们 | `/about/` | 建立「这是家真实公司」的信任 | ① H1 + 导语 ② 公司简介（2–3 段）③ 关键事实（来自 `site.facts`，6 项以内）④ 能力（生产 / 仓储 / 质检 / 物流，4 项）⑤ 出口市场（按区域，5 项）⑥ 底部 CTA | 底部 CTA → `/contact/` | 否 |
| 质量与认证 | `/quality/` | 回答「你的货合不合格、能不能出文件」 | ① H1 + 导语 ② 认证清单（数据来自 `site.certifications`；**数组为空则整块不渲染**）③ 质检流程（4 步）④ 可提供文件（COA / MSDS / TDS 的说明）⑤ 批次追溯说明 ⑥ 底部 CTA | 底部 CTA → `/contact/` | 否 |
| 常见问题 | `/faq/` | 提前消解采购顾虑，减少无效询盘 | ① H1 + 导语 ② FAQ 手风琴（`faq.items`，8–12 条，原生 `<details>` 折叠，零 JS）③ 底部 CTA | 底部 CTA → `/contact/` | 否 |
| 联系与询盘 | `/contact/` | **全站唯一转化终点** | ① H1 + 导语 ② 询盘表单（主区块，桌面端左侧）③ 直联方式（邮箱 / 电话 / WhatsApp / 地址 / 营业时间，右侧）④ 提交后会发生什么（3 步）⑤ 响应时效说明 | 表单提交（核心转化）；`mailto:` 与 WhatsApp 为备选 | 自建函数 `/api/inquiry` |
| 隐私政策 | `/privacy/` | 表单收集个人数据，目标市场含欧美，合规必备 | ① H1 ② 收集哪些数据 ③ 用途 ④ 保存期限 ⑤ 用户权利 ⑥ 数据控制者联系方式 ⑦ 语言版本说明 | 无（纯合规页，不设 CTA） | 否 |

**补充固定页（第十三批已上线）**：`/guides/` 为五语选型与应用指南，共 5 页；提供采购与出口指南、FAQ 及联系 CTA，页面数据同为静态语言包，不需要后端。它计入 §2.3 的 `G × L`，不计入上表沿用的 7 类固定页。

**首页现行规范（第二十九批）**：

| 项 | 现行口径 |
|---|---|
| H1 | 英文原文 `Your Spec. Our Standard.`，五语各自本地化对应文案（具体译文归 content-strategist，见 §0.1 优先级）；与 `seo.home.title` 主词一致或高度相关 |
| `home.stats.items[]` | 4 项，顺序为 `30+` Countries served、**`20+` Years of team experience**、**`150+` Customers served**、`{{site.facts.annual_capacity}}` Metric tons annual capacity。`20+` **归属团队 / 创始人从业经验**，绝不写成公司成立年限（公司 2023 成立，延续第十六批口径）；`150+` 按用户确认的客户数口径。阿语数字仍由 `<span class="bidi-ltr" dir="ltr">` 隔离 |
| `home.inspection` | 由第二十六批的图文核验带改为**四步横向规格确认流程**，结构 `{h2, text, steps: [{title, text} × 4], cta}`；`cta` 链到 `/contact/`，不再加载 `/images/scenes/quality-inspection.jpg`（源资产 `src/assets/scenes/quality-inspection.jpg` 保留，但构建已不拷贝，**`dist/images/scenes/quality-inspection.jpg` 不产出**）。「Checked against your specification」及第二十六批的 `points[]` 图文带结构作废 |
| 行业场景卡 | **8 张**（对应 `industries.json` 全部 8 个行业，桌面 **4+4** 两行），含恢复的 `/images/scenes/food-additives.jpg` |

### 3.2 行业详情页（8 × 5 语 = 40 页）

URL：`/industries/<industry-slug>/`

| 行业 | slug | 当前 published 产品数 | 页面用途 |
|---|---|---:|---|
| 动物饲料添加剂 | `feed-additives` | 12 | 说明该行业需要什么级别的产品、我方能供什么 |
| 食品添加剂 | `food-additives` | 7 | 同上（第二十九批完整恢复行业与场景图映射） |
| 皮革处理 | `leather-processing` | 8 | 同上 |
| 工业生产 | `industrial-manufacturing` | 9 | 同上 |
| 农业 | `agriculture` | 11 | 同上 |
| 水处理 | `water-treatment` | 9 | 同上 |
| 铝工业 | `aluminum-industry` | 3 | 同上 |
| 油田钻井 | `oilfield-drilling` | 8 | 同上（第二十八批已按用户清单归属 8 个产品，非空态） |

**行业展开合计 67 行**（12 + 7 + 8 + 9 + 11 + 9 + 3 + 8）。

关键区块（按渲染顺序）：
1. 面包屑：首页 / 应用行业 / `<行业名>`
2. H1 + 行业导语
3. 典型应用场景（3–5 条，`industry.<slug>.applications.items`）
4. **该行业产品表**（列同产品中心）
5. 为什么选择我们（3–4 条，`industry.<slug>.why_us.points`）
6. 行业 FAQ（`industry.<slug>.faq.items`，3 条；**缺省则整块不渲染**）
7. 底部 CTA

**产品表数据源（v2 变更）**：筛选条件为「`products[].industries` 数组**包含**该行业 slug 的全部 `published` 产品」，按 `order` 升序。**不再是「每行业固定 4–5 条」**——真实产品普遍跨行业，一个产品可出现在多个行业页的产品表中。

**产品中心页的分组规则**：同样按 `industries[]` 分组，**跨行业产品在其所属的每个行业分组中各出现一次（不去重）**。理由：访客是按行业找货的，在「水处理」分组里看到某产品，就应该在「工业生产」分组里也能看到它；去重会让访客误以为该产品不属于他的行业。分组标题旁显示该分组的产品数。

**产品数显示**：行业页与行业卡片显示的产品数 = 上述筛选结果的数量。

**空态规则（v2 新增）**：当筛选结果为 **0** 时（当前 8 个行业均有产品，此规则作为能力保留——未来仍可能出现 0 产品的行业）：

| 位置 | 行为 |
|---|---|
| 行业详情页 · 产品表区块 | **不渲染表头与空表格**；渲染 `products.empty_state` 文案（语言包键，见 §5.5.5）。区块标题 `industry.<slug>.products.h2` 仍渲染 |
| 行业详情页 · 页面本身 | **正常生成，不 404**；其余区块（应用场景、为什么选择我们、FAQ、CTA）照常渲染 |
| 行业总览页 · 行业卡片 | 卡片**照常渲染**；产品数为 0 时**隐藏计数行**（不显示「0 products」这类负面信息） |
| 首页 · 行业入口卡片 | 同上，隐藏计数 |
| 产品中心 · 行业分组 | 产品数为 0 的行业**整组不渲染**（连空态文案都不显示——产品中心是全量目录，出现空分组只会让访客困惑）。行业锚点导航同步移除该锚点 |
| sitemap / canonical / hreflang | 行业页照常收录（空产品表不影响页面价值，行业页仍有应用场景与 FAQ 内容） |

该页转化动作：主 CTA「获取 `<行业名>` 报价」→ `/contact/?industry=<industry-slug>`（预填行业上下文，见 §5.6.7）

### 3.3 产品详情页（46 × 5 语 = 230 页）

URL：`/products/<product-slug>/`

关键区块（按渲染顺序）：
1. 面包屑：首页 / 产品中心 / `<主行业名>` / `<产品名>`（主行业 = `industries[0]`）
2. H1（产品名）+ 一句话摘要 + **所属行业 chip 组**（v2 新增：渲染 `industries[]` 全部行业，主行业排在首位并带 `aria-current`；chip 为指向对应行业页的链接；chip 组的无障碍标签取 `nav.industries`）
3. **关键属性速览**：外观 / 等级（`grades[]` 多等级时，主等级在前、其余作为 chip 追加）/ CAS / **化学式** / **分子量** / **依据标准** / MOQ / 包装 / 保质期。**HS 编码项为条件渲染**（见 §5.4.4）
4. **规格表**（`specs[]`；三列：**检验项目 / 规格限值 / 检验方法**，表头取 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`。行标签来自 `dict.spec_item`，限值来自 `specs[].value`，方法来自 `specs[].method`。**方法列在整产品 `specs[].method` 全为空时隐藏（两列布局）**——`<col class="col-method">`、表头 `<th>`、每行 `<td>` 三处必须同时省略，不能只省其中一处；只要有一条有 method 就保留整列（其余行渲染空单元格）。判定口径为 `trim()`，与 V32 一致（§5.4.7））
5. 应用场景（3–5 条，`product.<slug>.applications.items`）
6. 可提供文件（COA / MSDS / TDS；`documents[]` 为空时显示「可按需提供」说明，不显示死链。**v2：因 SDS 不上线、COA 典型值不公开，当前全部产品 `documents[]` 均为空数组**，见 §5.4.6）
7. 采购流程（5 步：询价 → 报价 → 样品 → 订单 → 发运）
8. 相关产品（**v2 变更**：筛选条件为「与本产品 `industries[]` 有任一交集的其他 `published` 产品」，按「共同行业数降序 → `order` 升序」取前 4 条，排除自身；无交集产品时不渲染该区块）
9. 底部 CTA

该页转化动作：主 CTA「询价 `<产品名>`」→ `/contact/?product=<product-slug>`（**自动预选产品下拉项**，见 §5.6.7）

### 3.4 404 页（1 页，仅英文）

URL：`/404.html`（静态托管的自定义错误页）

内容：英文提示 + 五语首页入口链接 + 主导航。不做站内搜索（无搜索功能）。

> **为什么只有一份**：主流静态托管平台只支持一个自定义错误页。阿拉伯语/日语/韩语访客看到英文 404 是可接受的折中，页面内提供对应语言的首页入口作为兜底。

---

## 4. 功能清单

### 4.1 P0 · 首发必做（本次交付范围）

| # | 功能 | 所属页面 | 验收标准 |
|---|---|---|---|
| F01 | 五语静态页面生成 | 全站 | `npm run build` 产出 316 个 HTML；每页 `<html lang dir>` 正确；无任何页面缺语言版本 |
| F02 | 产品数据驱动渲染 | 产品中心、行业详情、产品详情 | 46 个 published 产品全部出现在产品中心对应行业分组下（跨行业产品在各分组各出现一次，合计 67 行）；每条产品的 CAS / 化学式 / 分子量 / 依据标准 / 外观 / 等级 / MOQ 与 `products.json` 一致，包装来自语言包；HS 列按 §5.4.4 条件渲染 |
| F03 | 行业数据驱动渲染 | 首页、行业总览、行业详情 | 8 个行业全部出现，顺序按 `order` 1–8 升序；行业页产品表只含该行业产品，数量依次为饲料 12 / 食品 7 / 皮革 8 / 工业 9 / 农业 11 / 水处理 9 / 铝工业 3 / 油田 8 |
| F04 | 询盘表单（JS 增强 + 无 JS 兜底） | 联系页 | JS 可用时：提交不跳转页面，成功/失败文案来自 `contact.form.*`；JS 禁用时：原生 POST 到 endpoint 并跳转到 `success_redirect` |
| F05 | 表单前端校验 | 联系页 | 必填项、邮箱格式、消息最短长度、consent 勾选全部生效；错误提示定位到字段且可被读屏朗读；首个错误字段自动获得焦点 |
| F06 | 反垃圾（honeypot + 时效 + 频率） | 联系页 | `website` 字段非空即拦截；提交耗时 < 2 秒即拦截；60 秒内重复提交即拦截；三者均不发请求 |
| F07 | 产品/行业参数预填 | 联系页 | 从产品详情页点 CTA 进入联系页，产品下拉自动选中对应产品；从行业页进入，`_source_industry` 隐藏字段带上行业 slug |
| F08 | 语言切换器 | 全站页头 | 切换后停留在**同一页面**的对应语言版本（不是跳到首页）；当前语言高亮且 `aria-current`；每项带 `lang` 属性 |
| F09 | RTL 支持 | 全部 `ar` 页面 | `dir="rtl"` 生效；布局无错位、无横向滚动；数字/CAS/HS/邮箱/电话显示方向正确；方向性图标已镜像 |
| F10 | 响应式导航 | 全站 | 桌面端横向导航；移动端可展开/可关闭/可跳转；可点击区域 ≥ 44×44px；`Esc` 可关闭 |
| F11 | SEO head（TDK + canonical + hreflang + og） | 全站 | 每页 title/description 唯一且非空；canonical 指向自身语言 URL；hreflang 五条 + x-default 全部正确；og 标签齐全 |
| F12 | 结构化数据（JSON-LD） | 全站 | 按 `site.schema.pages` 注入；用富媒体测试工具校验全部通过；JSON-LD 内无 `[TBD]` |
| F13 | sitemap.xml + robots.txt | 根 | sitemap 含全部 315 个内容页（不含 404），每条带五语 alternate；robots.txt 声明 sitemap 且未屏蔽任何语言目录 |
| F14 | 构建期校验 | 构建脚本 | §5.8 全部「阻断」规则生效；故意写错数据能触发失败并给出可读错误（文件 + 字段路径 + 原因） |
| F15 | 占位数据报告 | 构建脚本 | 产出 `reports/tbd-report.txt`，列出每一处 `[TBD]` 与 `{{UPPER_SNAKE}}` 的来源文件、字段路径、影响页面 URL |
| F16 | 移动端可用 | 全站 | 320px–1920px 无横向滚动；表格在窄屏转为卡片或可横向滚动且有提示 |
| F17 | 键盘可达与焦点可见 | 全站 | 全站可用键盘走完「落地 → 找到产品 → 提交询盘」；焦点环始终可见；提供 skip link |
| F18 | 404 页 | 根 | 访问不存在的路径返回该站自己的 404，含回首页入口 |

### 4.2 P1 · 首发可做（时间够就做，不做不影响上线）

| # | 功能 | 所属页面 | 验收标准 |
|---|---|---|---|
| F19 | 产品表行业筛选（JS 增强） | 产品中心 | 点击行业标签只显示该行业表格；无 JS 时退化为锚点跳转（功能不丢失） |
| F20 | 文档下载（COA / MSDS / TDS） | 产品详情、质量页 | `products[].documents[]` 非空时渲染下载链接；为空时不渲染死链 |
| F21 | `mailto:` 预填主题 | 联系页、产品详情 | 邮件主题含产品名与来源页；正文预填必要字段骨架 |
| F22 | WhatsApp 直连 | 联系页、页脚 | 号码存在时渲染；号码为占位时不渲染 |
| F23 | 行业专属 FAQ | 行业详情 | `industry.<slug>.faq.items` 存在时渲染 3 条；缺省不渲染 |
| F24 | 相关产品推荐 | 产品详情 | 同行业其他产品最多 4 条，排除自身；无同行业产品时不渲染 |
| F25 | 多语言 og:image | 全站 | 每语言一张 1200×630；缺省回退到 `seo.og_image` |
| F26 | 站内产品搜索 | 产品中心 | 纯前端按产品名/CAS/HS 过滤；无 JS 时不显示搜索框 |

### 4.3 P2 · 上线后迭代（本次不做，但契约已预留）

| # | 功能 | 说明 |
|---|---|---|
| F27 | 访问统计 | `site.analytics.provider` 非空时注入；P0 阶段必须为空（不注入任何第三方脚本） |
| F28 | 产品手册 PDF 下载 | 需用户提供 PDF；由构建脚本生成或外部托管 |
| F29 | 在线样品申请 | 复用询盘表单 + 隐藏字段标记类型 |
| F30 | 语言偏好记忆 | localStorage 记住上次选择，**仍不自动跳转**，只在语言切换器中预选 |
| F31 | 博客 / 行业资讯 | 新增页面类型，需重跑信息架构 |
| F32 | CRM 对接 | 需自建后端，超出本次范围 |

### 4.4 明确删除的功能（附理由）

| 功能 | 删除理由 |
|---|---|
| 在线报价 / 价格展示 | 化工品价格随量、等级、目的地、交期波动，页面报价必然过期或失真，**答不上「它服务哪个转化动作」**。价格通过询盘给出 |
| 客户案例 / 客户 logo 墙 | 用户未提供任何真实客户信息，编造即造假。留空比编造安全 |
| 工厂实拍图 / 厂房照片 | 明确禁止使用虚假工厂实拍照；用户未提供真实照片前，全站使用抽象晶体/粉末图形 |
| 视频 | 无素材，且视频会显著拖慢首屏 |
| 在线聊天浮窗 | 第三方脚本，拖慢首屏且无人值守；WhatsApp 直连已覆盖该需求 |
| 订阅 / 邮件列表 | B2B 采购无此习惯，属于堆功能 |
| 社交分享按钮 | B2B 采购决策链内部转发靠复制链接，分享按钮无转化价值 |

---

## 5. 数据与接口契约

### 5.1 全局约定

| 项 | 约定 |
|---|---|
| 文件编码 | UTF-8，无 BOM，LF 换行 |
| JSON 风格 | 2 空格缩进；数组元素各占一行（便于 diff 与人工维护） |
| slug 规则 | 正则 `^[a-z0-9]+(-[a-z0-9]+)*$`；长度 3–80；全站唯一 |
| 语言代码 | `en` / `es` / `ar` / `ja` / `ko`，与文件名、`<html lang>`、hreflang 值三处一致 |
| 枚举值 | 一律 `snake_case` 小写；显示文案通过 `locales.<lang>.dict.*` 查表，**枚举值本身不直接上页面**。枚举**不设写死的白名单**，以 `products.json` 实际使用值为准（见 §5.4.3） |
| 排序稳定性 | 所有列表先按 `order` 升序，`order` 相同时按 `slug` 字典序（构建保证确定性输出） |
| 数值与单位 | `specs[].value` 只写**限值本身**（如 `≥ 98.0`、`30.2 – 31.0`），**单位写在 `dict.spec_item` 的标签里**（源文档 Test item 自带单位）。语言无关，不做本地化 |
| 非翻译技术字段 | `cas` / `hs_code` / `formula` / `molecular_weight` / `standard` / `specs[].method` 六个字段**保持英文原样、不进语言包**（见 §5.4.5） |
| 换行 | 语言包字符串中的 `\n` 在渲染时转为 `<br>`；其余空白原样输出 |

#### 5.1.1 令牌命名空间（三类，互不混用）

| 命名空间 | 语法 | 取值来源 | 允许出现的位置 |
|---|---|---|---|
| **配置令牌** | `{{site.<点分路径>}}` | `site.json` | 仅语言包字符串值 |
| **链接令牌** | `{{link:<nav-key>}}` | 当前语言的路由 | 仅语言包字符串值 |
| **上下文占位符**（v2 新增） | `{{count}}` `{{product}}` `{{industry}}` | 渲染时的数据上下文（产品数 / 产品名 / 行业名） | 仅语言包字符串值 |

规则：

1. 三类令牌**全部只允许出现在 `locales/*.json` 的字符串值中**，不得出现在键名中。
2. 上下文占位符必须与既有 `{{count}}` 同风格：**全小写、无点号、无命名空间前缀**。
3. **渲染后 HTML 中不得残留任何 `{{` 或 `}}`**（JSON-LD 除外）→ 构建失败（V35）。这条规则同时覆盖三类令牌，能兜住「拼错令牌名」与「上下文缺失」两类错误。
4. `{{UPPER_SNAKE}}` 是**第四类东西**：它不是令牌，是 `site.json` 里的**用户回填标记**，永远不会被构建替换。

### 5.2 `content/site.json`

**职责**：品牌、联系方式、导航、路由、表单、SEO、枚举开关等**全局且不含可翻译文案**的配置。由 content-strategist 维护。

**已存在且本文确认沿用的字段**（不改动命名）：

| 字段路径 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `brand.name` | string | 是 | 品牌简称，用于页头/页脚。占位 `{{BRAND_NAME}}` |
| `brand.legal_name` | string | 是 | 法定全称，用于页脚版权与 JSON-LD |
| `brand.short_name` | string | 是 | 短名，用于移动端页头与 og |
| `brand.logo` | string | 是 | 根绝对路径，当前 `/images/brand/logo.png` |
| `brand.logo_dark` | string | 否 | 深色底用 logo，当前 `/images/brand/logo-white.png` |
| `brand.favicon` | string | 是 | 根绝对路径，当前 `/favicon.png` |
| `contact.email` | string | 是 | 销售邮箱。**占位状态下正式构建阻断**（见 §5.8） |
| `contact.phone` | string | 否 | 电话（含国际区号） |
| `contact.whatsapp` | string | 否 | WhatsApp 号码；为空则不渲染 WhatsApp 入口 |
| `contact.address` | string | 是 | 单行地址字符串（拉丁字符，五语共用） |
| `contact.website` | string | 是 | 官网地址，必须与 `seo.canonical_base` 一致。**第八批：用户已回填 `https://www.e-dochem.com`，V23 现已真实生效**（不再是两处同为占位符的恒等） |
| `contact.business_hours_key` | string | 是 | 指向语言包中的营业时间值，当前 `contact.channels.hours_value` |
| `social[]` | array | 否 | 元素 `{key, label, href, icon}`；`href` 为占位或空串时**该条不渲染** |
| `locales[]` | array | 是 | 元素 `{code, prefix, dir, default}`；`dir` 为 `ltr`/`rtl`；**`default` 有且仅有一条为 true** |
| `nav[]` | array | 是 | 元素 `{key, href}`；`key` 取自 §5.5.2 的 nav 键白名单；`href` 必须等于 `routes` 中对应值 |
| `routes` | object | 是 | 路由模板表，见下方示例 |
| `form.provider` | string | 是 | 固定 `"edgeone-functions"`。**第十二批由 `"third-party"` 改为此值**。**构建不校验该字段、渲染也不读取它**——它只是「方案身份标记」，让读 `site.json` 的人一眼看出端点是自建函数而非外部服务。方案再变时必须同步改这里 |
| `form.endpoint` | string | 是 | 表单提交地址。**当前值 `/api/inquiry`（同域相对路径）**，由 `cloud-functions/api/inquiry.js` 提供。**占位状态下正式构建阻断（V28）**。同域相对路径时 CSP 的 `form-action` / `connect-src` 均为 `'self'`，不引入任何第三方域名（见 §7.7） |
| `form.method` | string | 是 | 固定 `"POST"` |
| `form.notify_email` | string | 是 | 收件邮箱。**第十二批语义变更：不再是「仅作文档用途」**——函数运行时会读取同名环境变量 `INQUIRY_TO_EMAIL` 作为实际收件地址，本字段用于构建期自查与文档对照。**两者不一致时以环境变量为准**（构建读不到运行时环境变量，见 §7.3） |
| `form.honeypot` | string | 是 | 固定 `"website"` |
| `form.success_redirect` | string | 是 | 英文路径 `/contact/?sent=1`；构建按语言加前缀 |
| `form.fields[]` | array | 是 | 表单字段声明，见 §5.6.1 |
| `seo.og_image` | string | 是 | 根绝对路径，尺寸 ≥ 1200×630 |
| `seo.og_image_size` | string | 是 | `"1200x630"` |
| `seo.twitter_card` | string | 是 | `"summary_large_image"` |
| `seo.robots` | string | 是 | `"index, follow"` |
| `seo.sitemap` | string | 是 | `"/sitemap.xml"` |
| `seo.canonical_base` | string | 是 | 站点根 URL，形如 `https://www.example.com`，**无尾斜杠**。**第八批：用户已回填 `https://www.e-dochem.com`，主域方向确定为 www**（`deploy/optional/edgeone.www.json` 的 apex → www 301 **已具备启用条件**，部署侧正在合并进主配置）。**V24 形态校验从「占位状态跳过」转为实际校验** |
| `schema.organization[]` | array | 是 | Organization 节点要输出的字段名列表 |
| `schema.pages` | object | 是 | 页面类型 → JSON-LD 类型列表 |
| `flags.sample_product_list` | boolean | 是 | 见 §5.2.2 |
| `flags.show_tbd_placeholder` | boolean | 是 | 见 §5.2.2 |
| `assets.icon_dir` | string | 是 | `/images/icons/` |
| `assets.illustration_dir` | string | 是 | `/images/abstract/` |
| `assets.placeholder_dir` | string | 是 | `/images/placeholder/` |

**本次扩展字段**（需 content-strategist 补齐）：

| 字段路径 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `facts` | object | 是 | **全站数字与商务条款的唯一来源**。键名白名单固定，见 §5.2.1 |
| `certifications[]` | array | 是 | 结构化认证清单。**空数组 → 质量页认证区块整块不渲染** |
| `certifications[].code` | string | 是 | 内部标识，如 `ISO9001` |
| `certifications[].name` | string | 是 | 认证名称，如 `ISO 9001:2015`（专有名词，不翻译） |
| `certifications[].number` | string | 是 | 证书编号。占位 `[TBD]` |
| `certifications[].issuer` | string | 是 | 发证机构。占位 `[TBD]` |
| `certifications[].valid_until` | string | 否 | ISO 日期 `YYYY-MM-DD`。占位 `[TBD]` |
| `certifications[].scope` | string | 否 | 认证范围 |
| `certifications[].document` | string | 否 | 证书扫描件根绝对路径；为空则不渲染下载链接 |
| `legal.privacy_page` | boolean | 是 | 是否生成 `/privacy/`（决策 1） |
| `legal.icp` | string | 否 | 备案号；空串则不渲染 |
| `legal.copyright_year` | number | 是 | 页脚版权年份 |
| `nav_cta` | string | 是 | 页头主 CTA 指向的 nav key，固定 `"contact"` |
| `analytics.provider` | string | 否 | 空串 = 不注入任何统计脚本。**P0 必须为空** |
| `analytics.site_id` | string | 否 | 同上 |
| `form.fields[].placeholder_key` | string | 否 | 指向 `contact.form.*` 的 placeholder 键 |
| `form.fields[].hint_key` | string | 否 | 指向 `contact.form.*` 的辅助说明键 |
| `form.fields[].error_key` | string | 否 | 指向 `contact.form.*` 的字段级错误键 |
| `schema.pages.privacy` | array | 否 | 建议 `["WebPage"]` |

#### 5.2.1 `facts` 键白名单

`facts` 的键名**固定为下列 9 个**，不多不少（2026-12-24 第十六批移除 `founded_year`，全站不展示公司成立年份）。语言包中凡要引用数字或条款，一律用 `{{site.facts.<key>}}` 令牌，**禁止在语言包里硬编码数字**。

| 键 | 含义 | 占位 |
|---|---|---|
| `export_countries` | 出口国家/地区数 | `[TBD]` |
| `annual_capacity` | 年产能（吨） | `[TBD]` |
| `employees` | 员工人数 | `[TBD]` |
| `lead_time` | 常规交期 | `[TBD]` |
| `sample_policy` | 样品政策 | `[TBD]` |
| `payment_terms` | 付款方式 | `[TBD]` |
| `incoterms` | 支持的贸易术语 | `[TBD]` |
| `main_ports` | 主要装运港 | `[TBD]` |
| `moq_default` | 常规起订量 | `[TBD]` |

> 未列入白名单的键 → 构建失败（防止拼写错误静默失效）。

#### 5.2.2 `flags` 语义（决定性定义）

| flag | 值 | 构建行为 |
|---|---|---|
| `flags.show_tbd_placeholder` | `true` | **占位模式**：渲染 `[TBD]` 文本并加 `is-tbd` class；写入 `reports/tbd-report.txt`；构建成功 |
| | `false` | **正式模式（上线前）**：任何 `[TBD]` 或 `{{UPPER_SNAKE}}` 出现在**页面可见文本或 JSON-LD** 中 → 构建失败并列出位置 |
| `flags.sample_product_list` | `true` | 声明 `products.json` 是**示例产品清单**（非用户确认的真实产品）；构建输出警告并写入报告；**上线检查表判定为不可上线** |
| | `false` | 声明 `products.json` 已全部为**用户提供的真实产品资料**（构建无法自动判断，仅作为人工开关 + 检查表项） |

**两个 flag 相互独立，可任意组合**（v2 变更）：

| `sample_product_list` | `show_tbd_placeholder` | 组合含义 | 是否允许 |
|---|---|---|---|
| `false` | `true` | **当前状态**：产品是真实资料，但 HS / MOQ / `facts` 等字段仍待回填 | ✅ 允许（本次交付形态） |
| `false` | `false` | **上线形态**：真实产品 + 无任何占位 | ✅ 唯一可上线组合 |
| `true` | `true` | 示例产品 + 占位（v1 交付形态） | ✅ 允许，但不可上线 |
| `true` | `false` | 示例产品 + 无占位 | ❌ **构建失败（V29）**——示例产品不得进入正式构建 |

> **v2 现状**：`flags.sample_product_list` 应置 `false`（产品清单来自用户提供的 TDS-SDS-2026-01 Rev 1.0），`flags.show_tbd_placeholder` 保持 `true`（HS 编码、MOQ、`facts` 全部未回填）。**注意磁盘上的 `content/site.json` 目前仍是 `sample_product_list: true`，需 content-strategist 改值。**

#### 5.2.3 `site.json` 示例片段

```json
{
  "brand": {
    "name": "{{BRAND_NAME}}",
    "legal_name": "{{BRAND_NAME}}",
    "short_name": "{{BRAND_NAME}}",
    "logo": "/images/brand/logo.png",
    "logo_dark": "/images/brand/logo-white.png",
    "favicon": "/favicon.png"
  },
  "contact": {
    "email": "{{EMAIL}}",
    "phone": "{{PHONE}}",
    "whatsapp": "{{WHATSAPP}}",
    "address": "{{ADDRESS}}",
    "website": "{{WEBSITE}}",
    "business_hours_key": "contact.channels.hours_value"
  },
  "facts": {
    "export_countries": "[TBD]",
    "annual_capacity": "[TBD]",
    "employees": "[TBD]",
    "lead_time": "[TBD]",
    "sample_policy": "[TBD]",
    "payment_terms": "[TBD]",
    "incoterms": "[TBD]",
    "main_ports": "[TBD]",
    "moq_default": "[TBD]"
  },
  "certifications": [],
  "legal": { "privacy_page": true, "icp": "", "copyright_year": 2026 },
  "nav_cta": "contact",
  "analytics": { "provider": "", "site_id": "" },
  "routes": {
    "home": "/",
    "products": "/products/",
    "product_detail": "/products/{slug}/",
    "industries": "/industries/",
    "industry_detail": "/industries/{slug}/",
    "about": "/about/",
    "quality": "/quality/",
    "faq": "/faq/",
    "contact": "/contact/",
    "privacy": "/privacy/"
  },
  "flags": { "sample_product_list": true, "show_tbd_placeholder": true }
}
```

### 5.3 `content/industries.json`

**职责**：行业的结构数据（顺序、图标），不含任何可翻译文案。

**Schema**：顶层为数组，**恰好 8 个元素**，字段如下。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `slug` | string | 是 | 固定 8 个值之一，见下表 |
| `order` | number | 是 | 1–8 的正整数，全局唯一 |
| `icon` | string | 是 | 图标枚举，见下表 |

**`slug` 与 `icon` 的固定对应关系**（第二十九批恢复食品行业后的现行口径，与磁盘一致，不得改动）：

| order | slug | icon | 中文名 |
|---|---|---|---|
| 1 | `feed-additives` | `feed` | 动物饲料添加剂 |
| 2 | `food-additives` | `food` | 食品添加剂 |
| 3 | `leather-processing` | `leather` | 皮革处理 |
| 4 | `industrial-manufacturing` | `industrial` | 工业生产 |
| 5 | `agriculture` | `agriculture` | 农业 |
| 6 | `water-treatment` | `water` | 水处理 |
| 7 | `aluminum-industry` | `aluminum` | 铝工业 |
| 8 | `oilfield-drilling` | `oilfield` | 油田钻井 |

**校验**：`slug` 必须是这 8 个值且不重复；`order` 唯一且覆盖 1–8；`icon` 必须在白名单 `{feed, food, leather, industrial, agriculture, water, aluminum, oilfield}` 内（未知图标 → 构建失败）；数组长度必须等于 `INDUSTRY_SLUGS.length`（当前 8）。**第二十九批：`food-additives` 与 `food` 已完整恢复**，须同时出现在行业数据、五语语言包入口、场景图映射 `/images/scenes/food-additives.jpg` 与 Organization `description` / `knowsAbout`（§8.3）。

**示例**（即当前文件内容）：

```json
[
  { "slug": "feed-additives", "order": 1, "icon": "feed" },
  { "slug": "food-additives", "order": 2, "icon": "food" },
  { "slug": "leather-processing", "order": 3, "icon": "leather" },
  { "slug": "industrial-manufacturing", "order": 4, "icon": "industrial" },
  { "slug": "agriculture", "order": 5, "icon": "agriculture" },
  { "slug": "water-treatment", "order": 6, "icon": "water" },
  { "slug": "aluminum-industry", "order": 7, "icon": "aluminum" },
  { "slug": "oilfield-drilling", "order": 8, "icon": "oilfield" }
]
```

### 5.4 `content/products.json`

**职责**：产品的结构化数据。**不含任何可翻译文案**——产品名、摘要、应用场景、包装描述在语言包 `product.<slug>` 中；外观 / 等级 / 规格项标签通过 `dict` 枚举字典翻译；六个技术字段保持英文原样（§5.4.5）。

**Schema**：顶层为数组，**46 个元素，当前全部为 `published`**（原源文档产品经变体拆分、后续新增、第二十八批下架与第二十九批恢复 4 个食品产品后的现行集合，见 §5.4.7 与文末第二十九批）。

#### 5.4.1 字段表

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `slug` | string | 是 | 全站唯一；用英文通用名小写连字符 |
| `industries` | array\<string\> | 是 | **v2 变更（取代原 `industry` string）**。1–3 个行业 slug，**第一个为主行业**（用于面包屑、相关产品排序基准）。必须全部存在于 `industries.json`，不得重复 |
| `cas` | string | 是 | CAS 号。**可能含多个值**（源文档存在 `10043-52-4 (anhydrous) / 10035-04-8 (dihydrate)` 这类写法），按源文档原文保留，用 ` / ` 分隔。非翻译字段（§5.4.5） |
| `hs_code` | string | 是 | HS 编码。当前 46 条**全部为 `[TBD]`**（原源文档不含 HS，后增与恢复产品亦待回填）。**触发 §5.4.4 的条件渲染规则** |
| `formula` | string | 是 | **v2 新增**。化学式，**含 Unicode 下标**（如 `Ca(HCOO)₂`、`Alₙ(OH)ₘCl₍₃ₙ₋ₘ₎`）。非翻译字段 |
| `molecular_weight` | string | 是 | **v2 新增**。分子量。源文档存在 `111.0 / 147.0`、`435.2 (nominal)`、`Polymer — not applicable` 等写法，**按原文保留为字符串**，不强行转数字。非翻译字段 |
| `standard` | string | 是 | **v2 新增**。依据标准（如 `GB 7300.806—2025`、`GB/T 7701.2 · T/CI 338—2024 (reference)`）。非翻译字段 |
| `appearance` | string | 是 | 外观枚举（`snake_case`），显示文本查 `dict.appearance`。**v2：枚举不再假设「全站白色」**，见 §5.4.3 |
| `grade` | string | 是 | **主等级**，必须等于 `grades[0]` |
| `grades` | array\<string\> | 是 | **v2 新增**。该产品提供的全部等级，1–4 个，第一个为主等级。源文档存在 `Feed grade / Industrial grade`、`Refined grade / battery grade` 等多等级写法 |
| `specs[]` | array | 是 | 规格项数组；允许为空数组（为空时详情页不渲染规格表区块） |
| `specs[].item` | string | 是 | 规格项枚举（`snake_case`），显示标签查 `dict.spec_item`。**标签必须含单位**（源文档 Test item 自带单位，如 `Calcium formate, %`、`Total arsenic (As), mg/kg`） |
| `specs[].value` | string | 是 | **只放限值本身**（源文档 **Specification** 列，如 `≥ 98.0`、`30.2 – 31.0`、`6.5 – 7.5`）。**严禁填入源文档 Typical result 列的典型值**（§5.4.6） |
| `specs[].method` | string | **是，除非整产品全部缺失** | **v2 新增**。检验方法（源文档 **Test method** 列，如 `Permanganate oxidation – iodometry`、`GB/T 13079`）。非翻译字段。**第九批：整产品无方法时规格表隐藏方法列**（源文档 COA 只有「检验项目 / Standard / Result」三列、无检验方法列的产品走这条路径），此时 V32 放行；**部分缺失仍阻断**（列保留但渲染空单元格，属数据缺失）。**判定口径为 `trim()`**，纯空白算空 |
| `moq` | string | 是 | **v3 变更（第八批）：从自由文本改为枚举**。起订量枚举（`snake_case`），显示文本查 `dict.moq`。**不再原样渲染**——原样渲染会让中文 MOQ 直接出现在五语页面上。枚举键集合由 `products.json` 实际使用值决定（**不写死白名单**），当前用户已提供「其他产品 MOQ 是 20GP」→ `20gp`。**格式受 V07 约束、覆盖受 V18 约束**（§5.4.3、§5.5.3） |
| `shelf_life` | string | 是 | 保质期。源文档有真实值（如 `24 months in unopened packaging, dry conditions`）。**含英文叙述，可在语言包用 `product.<slug>.shelf_life` 覆盖**（§5.5.6） |
| `order` | number | 是 | **全局唯一**正整数；列表按升序 |
| `featured` | boolean | 是 | 是否进入首页主推位（全站 ≤ 6 条） |
| `documents[]` | array | 是 | 文档条目数组，**元素 schema 见 §5.4.8**。**当前 46 个产品全部保持空数组**（用户已决定 SDS 与批次 COA 暂不上线，见 §5.4.6） |
| `status` | string | 否 | `published`（默认）/ `draft`。`draft` 产品不出现在任何列表、sitemap、表单下拉中 |

**已删除字段（v2）**：`industry`（string，被 `industries` 取代）、`packaging`（枚举，被语言包 `product.<slug>.packaging` + `packaging_detail` 取代）。**这两个字段若仍出现在 `products.json` 中 → 构建失败（V36，迁移守卫）**。

**`specs[]` 不设 `variant` 字段（v3 确认）**：多变体产品已按**方案 B 拆成独立产品条目**（§5.4.7），变体差异体现在各自的 `slug` 与 `specs[]` 限值上，**不需要也不允许**在规格行上再挂变体标记。`products.json` 中若任一 `specs[]` 元素出现 `variant` → **构建失败（V43，迁移守卫）**；设计侧的「表内分组行」（`spec-group` / `rowgroup`）方案**随之作废**，规格表恒为**一张平表三列**，不做行分组。

> **当前磁盘状态提示**：`content/products.json` 已完成聚丙烯酰胺与氯化钙的 4 个变体拆分，不再保留父条目，也不存在 `specs[].variant`；第二十九批后共 46 个 published 产品。V08 与 V43 继续作为迁移守卫，后续新增或拆分产品仍须遵守本节契约。

#### 5.4.2 示例

```json
[
  {
    "slug": "calcium-formate",
    "industries": ["feed-additives"],
    "cas": "544-17-2",
    "hs_code": "[TBD]",
    "formula": "Ca(HCOO)₂",
    "molecular_weight": "130.11",
    "standard": "GB 7300.806—2025",
    "appearance": "white_crystalline_powder",
    "grade": "feed_grade",
    "grades": ["feed_grade", "industrial_grade"],
    "specs": [
      { "item": "calcium_formate", "value": "≥ 98.0", "method": "Permanganate oxidation – iodometry" },
      { "item": "calcium", "value": "30.2 – 31.0", "method": "EDTA complexometric titration" },
      { "item": "moisture", "value": "≤ 0.5", "method": "Loss on drying, 105 °C" },
      { "item": "ph_10g_l_solution", "value": "6.5 – 7.5", "method": "Glass electrode" },
      { "item": "total_arsenic", "value": "≤ 2.0", "method": "GB/T 13079" }
    ],
    "moq": "20gp",
    "shelf_life": "24 months in unopened packaging, dry conditions",
    "order": 1,
    "featured": true,
    "documents": [],
    "status": "published"
  }
]
```

#### 5.4.3 枚举：自校验，不写死白名单（v2 变更）

v1 的枚举白名单已**作废**。真实产品线的外观与等级远超原白名单（新增黑色颗粒、灰褐块状、玫瑰红结晶、黄褐色粉末等），规格项数量以实际使用值为准（拆分后项数会变化，**不写死任何具体数字**）。改为自校验：

| 规则 | 内容 |
|---|---|
| **来源** | 构建从 `products.json` 提取每个枚举字段的**实际使用值集合**：`appearance`、`grade` / `grades[]`、`specs[].item`、**`moq`（第八批新增）** |
| **格式约束** | 必须匹配 `^[a-z0-9]+(_[a-z0-9]+)*$`（`snake_case`）。不符合 → 构建失败 |
| **覆盖约束** | 实际使用值集合中的**每一个值**，必须在五语 `dict` 的对应子对象中都有键。缺任一语言任一值 → 构建失败（V18） |
| **反向约束** | `dict` 中存在但 `products.json` 未使用的键 → **警告**（不失败），提示清理死键 |
| **新增流程** | 新增枚举值 = 改 `products.json` + 同步补五语 `dict`。**不需要改本规格卡，也不需要改构建脚本** |

> **`moq` 枚举化后，`[TBD]` 不再是合法值（第八批，迁移必读）**：`[TBD]` 不匹配 `^[a-z0-9]+(_[a-z0-9]+)*$`，**一旦 `moq` 纳入 V07 覆盖范围，当前 46 条若仍填 `[TBD]` 会立即阻断构建**。因此内容侧必须**先**把 `moq` 填成真实枚举（用户已提供「其他产品 MOQ 是 20GP」→ `20gp`）并补齐五语 `dict.moq`，**再**由前端把 `moq` 加入 V07 字段列表与三层白名单（`DICT_OBJECT_KEYS` / `used` / `TYPE_KEY`，**三处缺一不可，见 §5.5.3 实现注意事项**）。两步顺序颠倒 = 构建必然失败。
>
> **个别产品 MOQ 确实未定时的出口**：使用**显式占位枚举** `tbd`（合法 `snake_case`），五语 `dict.moq.tbd` 提供「待定 / TBD / pendiente」等本地化文案。**不要**用 `[TBD]`——它会撞 V07；也**不要**留空——`moq` 为必填字段。

**源文档外观原文参考**（取自各产品 Field 表的 `Appearance` 行，供内容侧定义枚举 code 时对照，**非强制白名单**）：

白色结晶粉末 / 白色结晶粉末或片状 / 白色粉末、结晶或颗粒 / 白色结晶或结晶粉末 / 白色颗粒或粉末 / 白色粉末或结晶 / 白色粉末或结晶颗粒 / 白色或浅灰色粉末 / 白色片状、颗粒或粉末 / 白色粉末或颗粒 / 白色片状 / 无色或白色结晶或结晶粉末 / 无色或白色结晶 / 白色结晶粉末或颗粒 / 白色粉末或致密颗粒（共 15 种不同表述，覆盖 20 个白色 / 无色产品）

**当前 46 个产品中需特别注意的非纯白 / 非无色外观（共 9 个，其余 37 个为白色 / 无色）**——以现行 `products.json` 与规格 Appearance 行为准（第二十九批恢复的 4 个食品产品均为白色 / 无色结晶或粉末，不改变本清单）：

| 产品 | Appearance 原文 |
|---|---|
| Polyaluminium Chloride (PAC) | Yellow to brownish-yellow powder or granules |
| Citric Acid Chelated Iron（柠檬酸螯合铁，CAS 3522-50-7） | Green to reddish-brown crystalline powder |
| Manganese Sulphate Monohydrate | Slightly pink crystalline powder |
| Activated Carbon (Coconut Shell) | Black granules or powder |
| Aluminium Sulphate | White to light yellow flakes, granules or powder |
| Ferric Chloride Anhydrous | Green to reddish-brown crystalline powder |
| Copper Sulphate Pentahydrate | Blue crystals or crystalline powder |
| Potassium Humate | Black granules or powder |
| Sodium Humate | Black granules or powder |

> **事实更正（v2 补正）**：本节此前把「绿至红棕色结晶粉末」误记为**碱式硫酸铬**。经核对源文档，**源文档的 28 个产品中没有碱式硫酸铬**——全文仅 2 处出现 chromium，均为杂质检测项（PAC 的 `Chromium (Cr), % ≤ 0.005`、硫酸钴的 `Chromium (Cr), % ≤ 0.001`），不是产品。该外观属于 **§1.14 Citric Acid Chelated Iron（柠檬酸螯合铁，CAS 3522-50-7）**。上表为准确版本，**以此为准**。

> **视觉方向联动（v3 更正，本条为最终裁决）**：**全站抽象图形不表达产品颜色**。图形一律用品牌色与中性色描边，**不得**按 `appearance` 枚举着色，也**不得**沿用「全站白色晶体」的假设。
>
> 理由：当前 46 个产品中 37 个为白色 / 无色、9 个不是（上表）；任何「画成白色」的图形都会与这 9 个产品矛盾，而按 `appearance` 上色会引入二十多种颜色、破坏 v2 定下的「全站只有深蓝 + 青绿两个有色相家族」原则，且把装饰图形变成事实性表述——**画错颜色比不画更糟**。
>
> **产品外观由 `dict.appearance` 的文字与属性速览承担**（文字是事实，图形是装饰）。上表 9 项非纯白 / 非无色外观清单的作用是**校验文案是否录对**，不是给图形取色。
>
> **本条取代此前「抽象图形必须按 `appearance` 枚举着色」的表述**（该表述已作废，v2 变更记录第 6 项与「需同步给其他成员」第 1 条同步作废）。ui-designer 已按本裁决执行（`docs/design-spec.md` §11.1 硬规则 + §15.3 逐项核查：五个几何母题本身即为中性描边、未填充白色，图形资产无需改动）。

#### 5.4.4 HS 列的条件渲染规则（v2 新增）

真实资料不含已确认的 HS 编码，当前 46 条全部为 `[TBD]`。为避免上线时出现一整列占位符：

```
hsColumnVisible = products.some(p => p.status !== "draft" && p.hs_code !== "[TBD]")
```

| 条件 | 行为 |
|---|---|
| **全部产品的 `hs_code` 均为 `[TBD]`**（当前状态） | ① 产品表**不渲染 HS 列**；② 产品详情属性区**不渲染 HS 项**；③ `products.table.hs_code` 与 `product.<slug>.attributes.hs_code` 标签键**保留在语言包中不删除**，仅渲染时跳过；④ 构建输出警告（提示 HS 列已隐藏） |
| **任一产品填入真实 HS** | ① 整列/整项**立即渲染**（全局规则，不做逐产品判断）；② 仍为 `[TBD]` 的产品在该列显示 `[TBD]` 并加 `is-tbd` class |

> **为什么是全局规则而不是逐产品判断**：逐产品隐藏会让表格列数不一致，破坏表格可读性；全局规则保证「要么整列有、要么整列无」，切换时只影响一列。
> **触发时机**：这是**构建期**判断，不需要人工开关。用户回填任一条 HS 后重新构建即自动出现。

#### 5.4.5 非翻译技术字段白名单（v2 新增）

下列六个字段**保持英文原样、不进语言包**，在五语页面上显示的内容完全相同：

| 字段 | 典型内容 | RTL 处理 |
|---|---|---|
| `cas` | `544-17-2`、`10043-52-4 (anhydrous) / 10035-04-8 (dihydrate)` | 必须 `dir="ltr"` + `unicode-bidi: isolate` |
| `hs_code` | `2836.30` | 同上 |
| `formula` | `Ca(HCOO)₂`、`Alₙ(OH)ₘCl₍₃ₙ₋ₘ₎` | 同上（化学式含下标与括号，RTL 下极易错乱） |
| `molecular_weight` | `130.11`、`111.0 / 147.0` | 同上 |
| `standard` | `GB 7300.806—2025` | 同上 |
| `specs[].method` | `Permanganate oxidation – iodometry`、`GB/T 13079` | 同上 |

**与「语言包禁止英文残留」校验规则的关系（例外说明）**：

1. 这六个字段**不在语言包内**，因此不适用 V14（禁止 `{{UPPER_SNAKE}}`）与 V15（禁止硬编码邮箱/电话）。
2. 页面级「英文残留」检查（若实现）**必须以字段白名单为准**：这六个字段的渲染输出**豁免**英文残留告警。
3. **但仍要给出警告**：若这六个字段中出现**叙述性英文短语**（而非标准号、数值、单位），构建发出警告（W11），提示内容侧优先使用标准号本身，或接受该处英文残留。例如 `standard` 中的 `Enterprise standard (export specification)`、`molecular_weight` 中的 `Polymer — not applicable`。
4. 渲染时这六个字段的值**不做 HTML 转义以外的任何处理**（不换行、不截断、不本地化数字格式）。

#### 5.4.6 数据来源与合规红线（v2 新增）

**数据来源**：原源文档产品的规格数据来自用户提供的技术文档 **TDS-SDS-2026-01 Rev 1.0**（`content/source/product-technical-documentation-en.md`，2026 年 12 月版）。该文档包含 28 个产品的 COA 规格摘要与 16 节 GHS 格式 SDS。**后续新增产品不必然存在该源文档映射**；第二十八批 13 个新品均没有该源文档的 Typical result 映射，其规格与宣传必须按实际报价、批次 COA 等有效资料复核，不得借原源文档或自动脚本结果背书。

**用户已作出的两项决定（不可由内容侧自行推翻）**：

| 决定 | 依据 | 对数据与页面的约束 |
|---|---|---|
| **COA 的 "Typical result"（典型值）不公开** | 源文档 §3.3 声明：典型值是行业参考数字，**不构成对任何具体批次的保证**；§3.2 要求发布前用自有批次或第三方实验室数据替换该列 | ① `specs[].value` **只取 Specification（限值）列**；② **严禁**把 Typical result 列的数值写入任何字段；③ 页面不得出现「典型值」「实测值」等表述；④ 构建无法自动识别典型值，**由内容侧人工核对 + 上线检查表复核** |
| **SDS 不上线** | 源文档 §3.2 声明：SDS 是**参考模板**，须补公司信息、由**合格安全专业人员审核签字**后方可提供给客户；§3.3 同样声明 | ① `documents[]` 中**不得出现 `type: "msds"` 的条目**；② 全部产品 `documents[]` 保持**空数组**；③ 产品页文档区块维持「按需提供」形态（`product.<slug>.documents.available_on_request`），**不渲染任何 SDS 下载链接**；④ 质量页「可提供文件」区块只做文字说明，不给链接 |

**源文档 §3.2 发布前清单中尚未完成、需用户提供的事项**（已列入 §9.7）：公司名称/地址/电话/邮箱/网址写入文档页眉、SDS 第 1 节补 24 小时应急电话、Typical result 替换为真实批次或第三方实验室数据、运输分类（UN 号/类别/包装类别）按现行 IMDG Code 版次确认、REACH 注册状态与欧盟进口商核实、SDS 由合格安全专业人员审核签字并记录修订号与修订日期、食品/饲料/药用等级需附相应注册或许可。

> **红线**：在用户提供「经签字的 SDS 正式版」之前，站点**不得**以任何形式提供 SDS 下载或声称「可提供 SDS」。文档区块文案只能表述为「可按需提供」，且该表述的真实兑现责任在用户侧。

#### 5.4.7 数据录入规范（源文档列 → 字段映射）

| 源文档位置 | 目标字段 | 注意事项 |
|---|---|---|
| 产品标题行 `M.W.` 前的化学式 | `formula` | **保留 Unicode 下标**（₂、₃、₄、ₙ、ₘ、₍₎），不得转成 ASCII 数字 |
| 标题行 `CAS` | `cas` | 多值按原文用 ` / ` 分隔，括号说明保留 |
| 标题行 `M.W.` | `molecular_weight` | 非数字值（`Polymer — not applicable`）按原文保留 |
| 标题行等级描述 | `grades[]` + `grade` | 拆分多等级，第一个为主等级；等级名转 `snake_case` 枚举 code |
| Field 表 `Appearance` | `appearance` | 转 `snake_case` 枚举 code；**颜色与形态都要编码**（如 `black_granules`、`grey_brown_lumps`） |
| Field 表 `Specification standard` | `standard` | 原文保留（含破折号 `—` 与中间点 `·`） |
| Field 表 `Chemical formula` / `CAS No.` / `Molecular weight` | 与标题行一致时**只写一次**（以 Field 表为准） | 两处不一致时以 Field 表为准，并在报告中记录 |
| Test item 表 · `Test item` 列 | `specs[].item` | 转 `snake_case` 枚举 code；**单位与括号说明写进 `dict.spec_item` 标签**（如 `Total arsenic (As), mg/kg`） |
| Test item 表 · `Specification` 列 | `specs[].value` | **限值原文**，含 `≥` `≤` `–` 等符号 |
| Test item 表 · `Typical result` 列 | **不录入任何字段** | 合规红线（§5.4.6）。**判定与自检方式见下方「典型值不得录入」** |
| Test item 表 · `Test method` 列 | `specs[].method` | 原文保留 |
| `**Packing:**` 行 | 语言包 `product.<slug>.packaging`（≤40 字符短文案）+ `packaging_detail`（完整描述） | 源文本较长（如 `50 kg / 100 kg / 200 kg steel drum with dry nitrogen blanket; 1 t bulk container`），短文案需人工压缩 |
| `**Shelf life:**` 行 | `shelf_life` | 原文保留；建议同时在语言包提供 `product.<slug>.shelf_life` 本地化覆盖 |
| `**Applications:**` 行 | 语言包 `product.<slug>.applications.items[]` | 需本地化为五语 |
| 规格摘要表 `Main applications` 列 | `industries[]` 的判定依据 | 由内容侧判断映射到 1–3 个行业 slug |
| 规格摘要表 `HS Code` | — | **原源文档无此列**；现行 46 条（含后增与恢复产品）均为 `[TBD]`，按 §5.4.4 隐藏 HS 列 |

**规格表中的 Appearance 行**：源文档每个产品的 Test item 表**首行即为 Appearance**（含 `Visual` 检验方法）。因此 `specs[]` 中允许出现 `item: "appearance"` 的条目，**与产品级 `appearance` 字段并存**：产品级字段用于表格列与属性速览，规格表中的该行照常渲染（标签取 `dict.spec_item.appearance`，值取限值原文如 `White or off-white crystalline powder`）。这不是重复，是采购方看规格表的习惯。

**「典型值不得录入」的判定与自检方式**（v2 补强）：

源文档 §3.3 声明：Typical result 是**行业参考数据**，**不构成对任何具体批次的保证**；§3.2 要求发布前用自有批次或第三方实验室数据替换该列。因此该列**不得进入任何字段**——不只是 `specs[].value`，也包括 `molecular_weight`、`standard`、`dict.*` 标签与语言包文案。

**判定方式（推荐：脚本全量扫描输入并明确映射边界，替代「脚本通过即覆盖全部产品」的误读）**：

1. **解析源文档**：按 `### 1.N` 切分产品节，定位每节的 `| Test item | Specification | Typical result | Test method |` 表（**注意：个别产品有 2 张表**，见下方「多变体」），逐行取出 `Specification` 与 `Typical result` 两列。
2. **建立产品映射**：用源文档标题行的 CAS 号（正则 `\d{2,7}-\d{2}-\d`）与 `products.json` 的 `cas` 字段做包含匹配，得到「源文档节 ↔ 产品条目」的映射。映射不上的节必须人工确认（源文档 §1.0 规格摘要节无 CAS，属预期）。
3. **正向校验（典型值未泄漏）**：对每个产品，遍历该节全部 `Typical result` 值，在该产品的**全部字段**中检索（`specs[].value`、`molecular_weight`、`standard`、`formula`、`appearance` 等），命中即不合规。**判定用全等匹配**（`value === typical`），避免子串误报——`≥ 0.002` 与典型值 `0.002`、`≥ 31.8` 与典型值 `1.8` 都是子串巧合，不是泄漏。
4. **反向校验（录入保真）**：对每个 `specs[].value`，确认它能在该节 `Specification` 列中**逐字找到**（不做四舍五入或改写）。找不到即不合规。
5. **行数校验**：该产品 `specs[]` 行数应等于源文档该节 Test item 表行数之和（多变体产品按表数累加）。行数不符需人工说明原因。
6. **输出报告**：`reports/typical-value-check.txt`，含每个源文档节的「映射状态 / 典型值命中数 / 限值缺失数 / 行数比对 / 结论」以及未映射产品汇总。任一已映射产品命中不合规项即需回退重录；未映射产品不得标为脚本验证通过。

**执行范围与覆盖边界**：脚本扫描全部源文档节与现行产品并尝试映射，但正向、反向和行数自动比对**只对映射成功的原源文档产品生效**。当前 46 个产品中，17 个源文档节映射到 19 个当前产品；27 个当前产品未映射，其中包含第二十八批 13 个新品与第二十九批恢复的 4 个食品产品（`sodium-hexametaphosphate`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate`）。未映射不等于合规，也不等于脚本已验证；13 个新品、4 个恢复产品及其余未映射产品必须按实际报价、批次 COA 等有效资料人工复核。脚本报「未发现不合规项」只适用于其实际覆盖范围，**不得宣称 46 个产品全部通过**。

**为什么必须人工核对**：构建无法自动识别数值来源——`99.1` 与 `≥ 98.0` 在数据里都是普通字符串，无法区分哪个来自 Typical result 列。这是本项目中**唯一无法用构建校验兜住的合规红线**。

> **重要：这一项由人工核对负责，不计入构建校验的通过范围。** 构建通过（`npm run build` 无错误）**不等于**典型值合规。`reports/typical-value-check.txt` 必须作为独立交付物随上线检查表一并提交，并同时披露映射与未映射清单；该文件缺失、含不合规项，或未映射产品尚未完成实际报价 / 批次 COA 复核时，上线检查表判定为**不可上线**。

> **判定的反例（易错点）**：源文档中同一产品的 Specification 与 Typical result 可能**数值相同**（例如某项限值与典型值恰好一致，源文档中 Calcium Formate 的 Appearance 行即如此）。此时该数值本身合法（它来自 Specification 列），但**必须确认它确实是限值而非典型值**——判定依据是「能否在 Specification 列逐字找到」（反向校验），不是「数值是否与典型值不同」（正向校验）。正向校验用全等匹配正是为了不误杀这类合法值。

**多变体产品的拆分约定（已裁决：方案 B，用户已拍板）**：

源文档中有 **2 个产品各含 2 张 Test item 表**（两个变体）。合并进同一个 `specs[]` 会导致 `specs[].item` 重复（违反 V08），**已裁决拆成独立产品条目**：

| 源文档产品 | 拆分后 slug | 源文档变体 |
|---|---|---|
| §1.5 Polyacrylamide (PAM) | `polyacrylamide-anionic` | Anionic type — 12 million molecular weight |
| | `polyacrylamide-cationic` | Cationic type — 40% ionicity |
| §1.13 Calcium Chloride | `calcium-chloride-dihydrate` | Dihydrate flakes — Type IV, 74% |
| | `calcium-chloride-anhydrous` | Anhydrous — Type I, 94% |

**拆分约定（四条，硬性）**：

1. **不保留无变体的父条目**：拆分后不得再出现 `polyacrylamide` / `calcium-chloride` 这类笼统条目。
2. **slug 命名**：`<基础名>-<变体>`，全小写连字符，四个 slug 见上表。
3. **CAS 不得推测**：源文档给了多个 CAS 时按变体分配（氯化钙：无水 `10043-52-4` / 二水 `10035-04-8`）；**源文档只给一个 CAS 时，同源变体共用该 CAS**（PAM 源文档只给 `9003-05-8`，两个变体共用）。**任何情况下不得自行编造或推测 CAS**。
4. **变体差异必须体现在 `specs[]` 的限值上**：不得为了去重而合并限值不同的项。例：氯化钙二水 `calcium_chloride_cacl2_pct` 为 `≥ 74.0`、无水为 `≥ 94.0`，两者必须各自保留；PAM 阴离子的 `degree_of_hydrolysis_pct` 与阳离子的 `ionicity_pct` 是不同指标，不得互相替代。

**V08 保持原判定不变**（同一产品内 `specs[].item` 不重复）——拆分后冲突自然消失，**`specs[]` 不新增 `variant` 字段**（v3 确认：设计侧曾按当时数据设计过 `variant` 分组行，**该方案作废**；规格表恒为一张平表三列，不做行分组）。该次拆分曾使产品数由 28 增至 30、页面总量由 216 增至 226；第二十九批后的现行数量为 46 个 published 产品、HTML 316 / sitemap 315（§2.3）。

> **V08 / V43 阻断说明**：`specs[].variant` 属于迁移守卫范围（V43），`products.json` 中残留即构建失败。当前磁盘已完成上述拆分并移除全部 `variant`，46 个产品均按本契约生成；后续若重新引入父条目或 `variant`，仍必须阻断。

**饲料添加剂等级与行业归属一致性（第二十九批现行口径）**：

凡 `industries` 含 `feed-additives`、但 `grades` 中不含 `feed_grade` 的产品，其语言包 `product.<slug>.summary` **必须声明饲料用途使用单独等级线**。理由：把非饲料等级产品挂到饲料行业下而不声明等级差异，等于暗示其可直接用于饲料，属合规风险。**食品行业（`food-additives`）已于第二十九批完整恢复**，恢复的 4 个食品产品与 3 个新增食品归属产品的食品级 / 合规声明仍须遵守 §9.7 红线（在用户提供许可前不得声称食品级）。

当前适用产品仅 1 个：`sodium-formate`（甲酸钠）——归属 `feed-additives`、`leather-processing` 与 `oilfield-drilling`，`grade` 为 `first_grade`，不含 `feed_grade`，因此摘要必须明确「饲料用途使用单独饲料等级线，报价前确认」。**第二十八批下架的其余旧食品产品不恢复**，不得写为当前供应或当前适用产品。

**皮革处理行业（第二十九批现行口径）**：`leather-processing` 当前有 **8 个 published 产品**：`potassium-formate`、`sodium-formate`、`potash-alum`、`ammonium-chloride`、`formic-acid`、`sodium-acetate-trihydrate`、`oxalic-acid-dihydrate`、`glacial-acetic-acid`。其中 `potash-alum` 的 `industries` 为 `leather-processing` + `food-additives`（第二十九批增食品归属，**不恢复** `water-treatment`）。§3.2 与 §5.5.6 的空态规则仅作为未来能力保留，当前 8 个行业均有产品，油田钻井 8 个、食品添加剂 7 个。

**食品添加剂行业（第二十九批恢复口径）**：`food-additives` 共 **7 个 published 产品**，按 `order` 升序为 `potash-alum`（17，`leather-processing` + `food-additives`）、`calcium-propionate`（23，`feed-additives` + `food-additives`）、`potassium-sorbate`（29，同上）、`sodium-hexametaphosphate`（43，`water-treatment` + `food-additives` + `industrial-manufacturing`）、`citric-acid-monohydrate`（44，`food-additives` + `industrial-manufacturing`）、`trisodium-citrate-dihydrate`（45，同上）、`sodium-bicarbonate`（46，同上）。

**校验**：`slug` 唯一且符合正则；`industries` 非空、长度 1–3、全部存在于 `industries.json`、无重复；`grade` === `grades[0]`；`grades` 长度 1–4 且无重复；`order` 全局唯一正整数；`featured=true` 的产品数 **≤ 6**；每个 `specs[].item` 在同一产品内不重复；`specs[].value` 非空；**`specs[].method` 整产品全空放行、部分空阻断（V32）**；`formula` / `molecular_weight` / `standard` 非空；不得出现已废弃字段 `industry` / `packaging`（V36）；**不得出现 `specs[].variant`（V43）**。

> **判定口径必须校验层与渲染层一致，且统一为 `trim()`（纯空白算空）。渲染层的实现注释若与本条冲突，以本条为准。**（第九批）
>
> 理由：校验层用 `s.method.trim() === ''`、渲染层若用 `Boolean(s.method)`，则「12 条 method 全是 `'   '`」这类数据会让 V32 放行（视为全空）而渲染层保留三列（视为有值），出现**「列在但内容全空」**的错配。**口径不一致本身就是漏洞**，与具体阈值无关。实现注释即使写着「不做 `trim()`」，也必须按本条改——契约是唯一事实来源。

#### 5.4.8 文档条目 schema 与渲染规则（v2 追加）

**为什么需要 `status`**：源文档 §3.2 / §3.3 明确 SDS 是**参考模板**（须补公司信息、由合格安全专业人员审核签字后才能提供给客户），COA 的 Typical result 必须换成客户自己的批次或第三方实验室数据。**页面绝不能把参考模板当正式文件发出去**，因此文档条目必须能表达「这份文件还不是最终版」。

**元素 schema**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `type` | string | 是 | `coa` / `msds` / `tds`。白名单外 → 构建失败（V39） |
| `url` | string | 是 | 根绝对路径（以 `/` 开头）。**为空 / 含 `{{` 占位 / 非根绝对路径 → 整条不渲染**（W16 警告） |
| `lang` | string | 是 | 文件语言代码，必须在五语白名单内。白名单外 → 构建失败（V39） |
| `filename` | string | 否 | 显示用文件名。缺失 → 回退为 `url` 的最后一段 |
| `filesize` | string | 否 | 人类可读大小，如 `248 KB`。缺失 → 不渲染大小行 |
| `updated` | string | 否 | ISO 年月 `YYYY-MM`（正则 `^\d{4}-\d{2}$`）。**不本地化日期格式**，五语页面显示同一字符串。格式不符 → 构建失败（V39） |
| `status` | string | 否 | `final` / `template` / `withdrawn`。白名单外 → 构建失败（V39）。**缺失时一律按 `template` 渲染**（宁可保守） |

**渲染规则**：

| `status` | 渲染行为 |
|---|---|
| `final` | 正常渲染，**无状态标签** |
| `template` | 渲染**警告 chip**（文案取 `products.documents.status_template`）+ 卡片边框用 warning 色，明确告知「参考模板，非最终版」 |
| `withdrawn` | **整条不渲染**（已撤回的文件不得出现在页面） |
| **缺失** | **一律按 `template` 渲染**（保守默认：宁可多一个警告，不可把未确认的文件当正式版发出） |

**附加规则**：

1. **SDS 参考模板不得上线**：`type: "msds"` 且 `status` 为 `template` 或缺失 → **构建失败（V37）**。只有 `status: "final"`（经合格安全专业人员审核签字）的 SDS 允许上线。
2. **COA / TDS 的 `template` 允许渲染**（带警告 chip），但构建发出警告（W16），提示人工核对该文件内容**不含 Typical result 典型值**——构建无法自动识别数值来源。
3. **语言匹配**：文档卡片按 `lang` 过滤，优先级为「当前页面语言 → `en`」；同 `type` 同 `lang` 有多条时全部渲染。当前语言与 `en` 都没有的 `type` → 该类型不渲染。
4. **文件数**：`documents[]` 中**实际会渲染**的条目数（排除 `withdrawn` 与无效 `url`）用于 `products.documents.count_template` 的 `{{count}}`。计数为 0 时**整块不渲染**（不显示「0 files」）。
5. **卡片内容**：文件名（`filename`）+ 大小（`filesize`）+ 更新时间（`updated`，标签取 `products.documents.updated_label`）+ 语言标签 + 下载按钮（文案取 `products.documents.download`）。
6. **`documents[]` 为空数组时**（当前 46 个产品的状态）：产品页文档区块只渲染 `product.<slug>.documents.h2` + `available_on_request` 文案，**不渲染卡片、不渲染计数、不渲染任何下载链接**。

**示例**（将来用户提供正式文件时的形态，**当前不落地**）：

```json
"documents": [
  {
    "type": "coa",
    "url": "/files/calcium-formate-coa-en.pdf",
    "lang": "en",
    "filename": "Calcium-Formate-COA.pdf",
    "filesize": "248 KB",
    "updated": "2026-12",
    "status": "final"
  }
]
```

### 5.5 `content/locales/<lang>.json`

**职责**：该语言的全部可见文案 + SEO 文案 + 枚举字典。五个文件：`en.json`、`es.json`、`ar.json`、`ja.json`、`ko.json`。

#### 5.5.1 顶层键（固定白名单）

| 顶层键 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `meta` | object | 是 | `{lang, dir, label, og_locale}` |
| `nav` | object | 是 | 导航与界面短词，见 §5.5.2 |
| `dict` | object | 是 | **本次扩展**，枚举字典，见 §5.5.3 |
| `home` | object | 是 | 首页区块文案 |
| `products` | object | 是 | 产品中心页文案 |
| `industries` | object | 是 | 行业总览页文案 |
| `industry.<slug>` | object | 是 ×7 | **扁平键，键名含点号**，不是嵌套对象 |
| `product.<slug>` | object | 是 ×N | **扁平键，键名含点号**，不是嵌套对象 |
| `about` | object | 是 | 关于我们页文案 |
| `quality` | object | 是 | 质量与认证页文案 |
| `faq` | object | 是 | `{h1, intro, items[{q,a}], cta}` |
| `contact` | object | 是 | 联系页文案，含 `form` 与 `channels` |
| `privacy` | object | 是 | 隐私政策页文案（决策 1） |
| `notfound` | object | 是 | 404 页文案。**仅 `en.json` 必填**，其他语言可省略 |
| `footer` | object | 是 | 页脚文案 |
| `seo` | object | 是 | 键为 page-key，见 §5.5.7 |

**硬规则**：

1. 顶层出现白名单外的键 → **构建失败**（防拼写错误静默失效）。
2. `industry.<slug>` / `product.<slug>` 是**字面量扁平键**。写成 `{"industry": {"feed-additives": {...}}}` → 构建失败。
3. `seo` 是唯一允许一层嵌套的对象，其键为 page-key（见 §5.5.7）。
4. 五语文件必须**键结构完全一致**（同一套键集合）。以 `en.json` 为基准，其他语言缺键 → 构建失败。
5. `meta.lang` 必须等于文件名；`meta.dir` 必须等于 `site.json` 中该语言 `locales[].dir`（不一致 → 构建失败）。
6. 字符串值中允许三类令牌：`{{site.<点分路径>}}`、`{{link:<nav-key>}}`、上下文占位符 `{{count}}` / `{{product}}` / `{{industry}}`（见 §5.1.1）；**禁止 `{{UPPER_SNAKE}}`**；**禁止硬编码邮箱、电话、域名、品牌名**（构建用正则检测邮箱/电话模式，命中 → 构建失败）。
7. **v2 变更 / 第八批扩展**：`dict` 的**对象型子对象**（`DICT_OBJECT_KEYS`）固定为 `appearance` / `grade` / `spec_item` / **`moq`（第八批新增）** 四个；**字符串型键**为 `spec_unit_note` / `spec_col_item` / `spec_col_value` / `spec_col_method`（后三个为 v3 规格表表头）。**`dict.packaging` 已删除**（包装改为语言包自由文本）；语言包中若仍存在 `dict.packaging` → 构建失败（V33）。
8. **v2 变更**：`product.<slug>` 的键集合随产品线变化（第二十九批当前 46 条），以 `products.json` 的 slug 集合为准；语言包中若存在 `products.json` 中没有的 `product.<slug>` 键 → 构建失败（V10 的键集合一致性检查覆盖此项）。

#### 5.5.2 `meta` 与 `nav`

| 键 | 类型 | 说明 |
|---|---|---|
| `meta.lang` | string | `en`/`es`/`ar`/`ja`/`ko` |
| `meta.dir` | string | `ltr`/`rtl` |
| `meta.label` | string | 语言自称，用于切换器：`English` / `Español` / `العربية` / `日本語` / `한국어` |
| `meta.og_locale` | string | 格式 `语言_地区`：`en_US` / `es_ES` / `ar_AE` / `ja_JP` / `ko_KR` |

`nav` 键白名单（`site.json.nav[].key` 只能取这些值）：

| 键 | 用途 |
|---|---|
| `home` `products` `industries` `about` `quality` `faq` `contact` `privacy` | 各导航项标签 |
| `cta` | 页头主按钮文案（动词短语，如「获取报价」） |
| `lang_switch_label` | 语言切换器的无障碍标签 |
| `menu_open` `menu_close` | 移动端菜单按钮的无障碍标签 |
| `skip_to_content` | skip link 文案 |
| `breadcrumb_home` | 面包屑首项（部分语言需意译时使用） |
| `breadcrumb_collapse_label` | **v2 新增（对 nav 键白名单的正式扩展）**。窄屏面包屑过长时折叠中间层级，展开按钮的 `aria-label` 取该键。全站仅一个折叠按钮 |
| `main_nav_label` | **v3 新增（对 nav 键白名单的正式扩展）**。页头主导航 `<nav class="header-nav">` 的无障碍名称（`aria-label` 取该键）。**页头 `<nav>` 缺无障碍名称属 WCAG 违规**，该键为必填（五语各一份） |

**nav 键白名单允许值（完整列表，v3 冻结）**：

`home` / `products` / `industries` / `about` / `quality` / `faq` / `contact` / `privacy` / `cta` / `lang_switch_label` / `main_nav_label` / `menu_open` / `menu_close` / `skip_to_content` / `breadcrumb_home` / `breadcrumb_collapse_label`

> **共 16 个键**。`site.json.nav[].key`（V19）与语言包 `{{link:<key>}}` 令牌（V17）**只能取上述值**，取白名单外的值 → 构建失败。
>
> **与校验编号的对应关系（v3 补记，防误读）**：本白名单由 **V17**（`{{link:<key>}}` 的 key）与 **V19**（`site.nav[].key`）引用。**V09 校验的是语言包「顶层键」白名单**（`meta` / `nav` / `dict` / `home` / `products` / …），`nav.main_nav_label` 是 `nav` 的**子键**，不属于 V09 的判定范围，因此新增该键**不改动 V09**。

#### 5.5.3 `dict` 枚举字典（必填）

`products.json` 中的枚举值**不得直接上页面**，必须经此字典翻译。**键集合不再由本规格卡写死，而是由 `products.json` 的实际使用值决定**（自校验，见 §5.4.3）。

| 键 | 类型 | 说明 |
|---|---|---|
| `dict.appearance` | object | `appearance` 枚举 → 该语言显示文本。例：`"white_crystalline_powder": "White crystalline powder"`、`"black_granules": "Black granules"` |
| `dict.grade` | object | `grade` 与 `grades[]` 枚举 → 显示文本。例：`"feed_grade": "Feed grade"`、`"battery_grade": "Battery grade"` |
| `dict.spec_item` | object | `specs[].item` 枚举 → 显示标签。**标签必须含单位与括号说明**（源文档 Test item 自带单位）。例：`"calcium_formate": "Calcium formate, %"`、`"total_arsenic": "Total arsenic (As), mg/kg"`、`"gas_yield": "Gas yield (20 °C, 101.3 kPa), L/kg"`。**项数不写死**——以 `products.json` 实际使用值为准，拆分后项数会变化 |
| `dict.moq` | object | **第八批新增**。`moq` 枚举 → 该语言显示文本。例：`"20gp": "One 20GP container"`（用户已提供「其他产品 MOQ 是 20GP」）、`"one_tonne": "One tonne"`（`sodium-molybdate` 的实际枚举值）、`"tbd": "To be confirmed"`（个别产品未定时的显式占位枚举）。**键集合由 `products.json` 实际使用值决定，不写死白名单**（与 `appearance` / `grade` 同一机制）。**五语必须全覆盖**（V18），否则该语言页面会缺 MOQ 显示 |
| `dict.spec_unit_note` | string | 规格表下方的通用说明（如「以批次 COA 为准」） |
| `dict.spec_col_item` | string | **v3 变更（v2 曾放 `products.spec_table.col_item`，现移入 `dict`）**。规格表第一列表头。英文值 `Test item`（取源文档 COA 原词）。中文措辞统一为**「检验项目」** |
| `dict.spec_col_value` | string | **v3 变更**。规格表第二列表头。英文值 `Specification`。中文措辞统一为**「规格限值」** |
| `dict.spec_col_method` | string | **v3 变更**。规格表第三列表头。英文值 `Test method`。中文措辞统一为**「检验方法」** |

> **为什么表头键放 `dict` 而不是 `products.*`（v3 更正）**：`dict` 已承载 `dict.spec_item` / `dict.spec_unit_note` 等规格表文案，表头与它们同属「规格表显示层」；而 `products.*` 是**列表页**命名空间，与既有 `products.table.*` 并存会让前端取错键。**`products.spec_table` 子对象已删除**——语言包中若仍存在该键 → 构建失败（V42）。

**v2 变更**：`dict.packaging` **已删除**。包装改为语言包 `product.<slug>.packaging` + `packaging_detail` 两个自由文本键（§5.5.6）。语言包中若仍存在 `dict.packaging` → 构建失败（V33）。

**校验**：`products.json` 中实际用到的每个枚举值，必须在五语的 `dict` 对应子对象中都有键；缺任一 → 构建失败（V18）。`dict` 中未被使用的键 → 警告（提示清理死键）。

**`dict` 枚举类型的实现注意事项（第八批，两条陷阱 + 一条通用规则）**：

> **通用规则（先记住这一条）：新增一个 `dict` 枚举类型时，契约 / 校验 / 渲染三层的白名单必须同步，漏改任何一层的失败模式都不同——静默漏检 / 抛异常 / 渲染期崩溃。**

| 层 | 位置 | 漏改的后果 |
|---|---|---|
| **契约** | `src/build/contract.mjs` 的 `DICT_OBJECT_KEYS` | V18 / W14 **不校验**该类型 → **静默漏检**（构建通过，但五语缺键不会被发现） |
| **校验** | `src/build/validate.mjs` 的 `used` 集合 | `used[type]` 为 `undefined`，`[...used[type]]` **抛 TypeError**（构建崩溃且无可读校验信息），而不是报「缺键」 |
| **渲染** | `src/build/dict.mjs` 的 `TYPE_KEY`（**独立于 `DICT_OBJECT_KEYS` 的另一份硬编码映射**） | 校验全过，**渲染期抛「未知枚举类型 `<type>`」**——构建在渲染阶段崩，不是校验报错 |

1. **陷阱 1 · `used` 集合必须与 `DICT_OBJECT_KEYS` 同步**。V18 / W14 的实现是「遍历 `DICT_OBJECT_KEYS`，对每个 `type` 取 `used[type]` 做 `[...used[type]]` 与 `used[type].has(k)`」——**若只把 `moq` 加进 `DICT_OBJECT_KEYS` 而不同步在 `used` 里建 `moq` 键，`used['moq']` 为 `undefined`，`[...undefined]` 会直接抛异常**（TypeError，构建崩溃且没有可读的校验错误信息），而不是报「缺键」。**两处必须同一次改动完成。**
2. **陷阱 2 · `TYPE_KEY` 是第三份白名单，漏改会在渲染期崩**。`dict.html(type, value)` 的 `TYPE_KEY` 是一份**独立于** `contract.mjs` 的 `DICT_OBJECT_KEYS` 的硬编码映射（当前 `{appearance, grade, spec_item, moq}`）。**只把 `moq` 加进 `DICT_OBJECT_KEYS` 而不加 `TYPE_KEY.moq = 'dict.moq'`，校验层会全部通过，但渲染期会抛「未知枚举类型 moq」**——构建在渲染阶段崩，不是校验报错。**这类故障最误导人：校验报告是干净的，崩在后面。**
3. **两处渲染必须从原样输出改为查字典**：`src/components/spec.mjs`（属性速览）与 `src/components/product-table.mjs`（产品表）此前都是 `fmt(product.moq)` / `fmt(p.moq)` **原样渲染**——枚举化后必须改为与 `appearance` / `grade` 一致的 `dict.html('moq', p.moq)`。**漏改任何一处，该处就会把 `20gp` 这类枚举码直接显示给访客**（比显示中文更糟：看起来像坏数据）。

> **改动顺序（避免中间态构建失败）**：① 内容侧先填 `moq` 真实枚举 + 五语 `dict.moq`；② 前端**同一次改动**改齐三处白名单（`DICT_OBJECT_KEYS` / `used` / `TYPE_KEY`）+ V07 字段列表 + 两处渲染。**顺序颠倒会在中间态触发 V07（`[TBD]` 非 `snake_case`）与 V18（缺 `dict.moq`）双重阻断。**
>
> **验收要求（前端已做内存态验证，契约侧记录为验收标准）**：三处改齐后**阻断 0 条**；且三个负向场景必须**产出可读错误列表而非崩溃**——① `moq='[TBD]'`（应报 V07）、② 删掉任一语言的 `dict.moq`（应报 V18）、③ `dict.moq` 多一个未使用的死键（应报 W14）。

#### 5.5.4 首页 `home`

| 键 | 类型 | 说明 |
|---|---|---|
| `h1` | string | 唯一 H1 |
| `hero.sub` | string | 副标题 |
| `hero.cta_primary` | string | 主按钮文案 → `/contact/` |
| `hero.cta_secondary` | string | 次按钮文案 → `/products/` |
| `hero.cta_whatsapp` | string | WhatsApp 直达按钮文案（号码取 `contact.whatsapp`） |
| `hero.trust_strip[]` | array | 3–4 项 `{value, label}`。`value` **必须**用 `{{site.facts.*}}` 令牌，不得硬编码数字 |
| `stats.items[]`（第二十九批现行） | array | 恰好 4 项 `{value, label}`：`30+` Countries served、**`20+` Years of team experience**、**`150+` Customers served**、`{{site.facts.annual_capacity}}` Metric tons annual capacity。`20+` 归属团队 / 创始人从业经验，不写成公司成立年限；`150+` 按用户确认口径（§3.1 首页现行规范） |
| `industries.h2` `industries.intro` `industries.cta` | string | 行业入口区块（**8 张场景卡，桌面 4+4**） |
| `inspection`（第二十九批现行） | object | 四步横向规格确认流程：`{h2, text, steps: [{title, text} × 4], cta}`；`cta` 链到 `/contact/`。**取代第二十六批的图文核验带（`h2` + `text` + `points[]` + `cta` + `quality-inspection.jpg`）**；首页不再加载 `quality-inspection.jpg` |
| `products.h2` `products.intro` `products.cta` | string | 主推产品区块 |
| `value_props`（第二十九批现行） | object | 首页第 ⑥ 区块，由 `valueProps` 组件渲染（对应首页 7 区块中的价值主张区） |
| ~~`quality.h2` `quality.intro` `quality.cta` `quality.points[]` `process.h2` `process.steps[]` `faq.h2` `faq.cta`~~ | — | **第二十九批起首页不再渲染**（首页由 9 区块精简为 7 区块，见 §3.1）；语言包中保留这些历史键不影响构建，内容侧可暂留不删 |
| `cta.h2` `cta.text` `cta.button` | string | 底部 CTA 条 |

#### 5.5.5 列表页 `products` / `industries`

| 键 | 类型 | 说明 |
|---|---|---|
| `products.h1` `products.intro` | string | |
| `products.table.*` | object | 表头文案，键固定：`product` `cas` `hs_code` `appearance` `grade` `moq` `packaging` `action`。**`hs_code` 列受 §5.4.4 条件渲染控制**（全部 HS 为 `[TBD]` 时整列不渲染，但键保留） |
| `products.row_cta` | string | 行内按钮（如「查看详情」） |
| `products.industry_nav_label` | string | 行业锚点导航标题 |
| `products.count_template` | string | 计数文案，含 `{{count}}` 占位（如 `{{count}} products`） |
| `products.attributes.*` | object | **v2 新增**。属性区的**通用标签**，键固定 **10 个**：`appearance` `grade` `cas` `hs_code` `formula` `molecular_weight` `standard` `moq` `packaging` `shelf_life`。构建取值优先级：`product.<slug>.attributes.<key>` → `products.attributes.<key>`（回退）。**新增标签只需在 `products.attributes` 写一次，不必每产品重复** |
| ~~`products.spec_table.*`~~ | — | **v3 已删除**。三列规格表的表头改由 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method` 承担（§5.5.3）。语言包中若仍存在 `products.spec_table` → 构建失败（V42） |
| `products.documents.*` | object | **v2 追加**。文档卡片的**全局文案**，键固定 4 个：`download`（下载按钮文案）/ `updated_label`（更新时间标签，如 `Updated`）/ `status_template`（模板状态标签，如 `Reference template — not a final document`）/ `count_template`（文件数量文案，含 `{{count}}`）。**全局键，不挂 `product.<slug>.documents`**（见 §5.5.6） |
| `products.empty_state` | string | **v2 新增**。产品数为 0 时的空态文案。**行业详情页产品表与产品中心共用**；产品中心在产品数为 0 时整组不渲染（连空态都不显示），行业详情页显示空态（§3.2） |
| `products.cta.h2` `products.cta.text` `products.cta.button` | string | 底部 CTA |
| `industries.h1` `industries.intro` | string | |
| `industries.card_cta` | string | 卡片按钮 |
| `industries.product_count_template` | string | 含 `{{count}}` 占位。**产品数为 0 时该行不渲染**（不显示「0 products」） |
| `industries.cta.*` | object | 底部 CTA，同上结构 |

#### 5.5.6 详情页 `industry.<slug>` / `product.<slug>`

`industry.<slug>`：

| 键 | 类型 | 说明 |
|---|---|---|
| `name` | string | 行业名（面包屑、卡片、页面标题共用） |
| `h1` | string | 唯一 H1 |
| `intro` | string | 导语 |
| `applications.h2` | string | |
| `applications.items[]` | array | 3–5 项 `{title, text}` |
| `products.h2` `products.intro` | string | 该行业产品表区块 |
| `why_us.h2` | string | |
| `why_us.points[]` | array | 3–4 项 `{title, text}` |
| `faq.h2` | string | |
| `faq.items[]` | array | **可选**。3 项 `{q, a}`。缺省 → 该区块不渲染 |
| `cta.h2` `cta.text` `cta.button` | string | `cta.button` 建议含行业名（如「获取饲料添加剂报价」） |

**行业页空态（v2 新增）**：当该行业产品数为 0 时，`industry.<slug>.products.h2` 仍渲染，产品表**不渲染表头与空表格**，改为渲染共用的 `products.empty_state` 文案。行业页其余区块照常渲染，页面不 404（详见 §3.2）。

`product.<slug>`：

| 键 | 类型 | 说明 |
|---|---|---|
| `name` | string | 产品名（H1、面包屑、表格、表单下拉共用） |
| `summary` | string | 一句话摘要（50–120 字符） |
| `attributes.*` | object | 属性速览标签，键固定：`appearance` `grade` `cas` `hs_code` `moq` `packaging` `shelf_life`。**v2：取值优先级为本键 → `products.attributes.<key>` 回退**；新增的 `formula` / `molecular_weight` / `standard` / `method` 标签只需写在 `products.attributes`，不必每产品重复。`hs_code` 项受 §5.4.4 条件渲染控制 |
| `packaging` | string | **v2 新增（必填）**。包装**短文案**，用于产品表列，**≤ 40 字符**。例：`25 kg PP bag / 1000 kg jumbo` |
| `packaging_detail` | string | **v2 新增（必填）**。包装**完整描述**，用于产品详情属性区。例：`25 kg PP woven bag with PE liner / 1000 kg jumbo bag` |
| `shelf_life` | string | **v2 新增（可选覆盖）**。当 `products.json` 的 `shelf_life` 含英文叙述（如 `24 months in unopened packaging, dry conditions`）时，提供该语言的本地化表述；缺省则回退到 `products.json` 原值 |
| `specs.h2` `specs.note` | string | 规格表区块标题与脚注。**`product.<slug>.specs` 仍只有 `h2` 与 `note` 两个键**——三列表头走全局键 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`（§5.5.3），不在每产品下重复 |
| `spec_value` | object | **可选**。`specs[].item` 枚举 → 该语言的覆盖值。仅当某个限值含文字（如 `Conforms`）时使用 |
| `applications.h2` | string | |
| `applications.items[]` | array | 3–5 项 string |
| `documents.h2` | string | |
| `documents.coa` `documents.msds` `documents.tds` | string | 文件类型显示名。**保持 5 键不变** |
| `documents.available_on_request` | string | `documents[]` 为空时显示的说明（**不得是死链**）。**v2：当前全部产品 `documents[]` 为空数组**（SDS 不上线、COA 典型值不公开），该文案是文档区块的唯一内容 |

**文档卡片文案走全局键（v2 追加，更正）**：`download` / `updated_label` / `status_template` / `count_template` 四个键**挂在 `products.documents` 下，不挂 `product.<slug>.documents`**。理由：28 产品 × 5 语会产出 560 个完全相同的字符串，重复且易错；全局键只需 5 × 4 = 20 个。`product.<slug>.documents` 保持原有 5 键（`h2` / `coa` / `msds` / `tds` / `available_on_request`）不变。
| `order.h2` | string | |
| `order.steps[]` | array | 恰好 5 项 `{title, text}` |
| `related.h2` | string | 相关产品区块 |
| `cta.h2` `cta.text` `cta.button` | string | `cta.button` 建议含产品名 |

**产品详情页的行业 chip 组（v2 新增）**：渲染 `industries[]` 全部行业名（取自 `industry.<slug>.name`），主行业排首位。**不需要新的语言包键**——chip 组的无障碍标签复用 `nav.industries`。

#### 5.5.7 `seo` 对象

键为 **page-key**，取值集合：

`home`、`products`、`industries`、`industry.<slug>`（×8）、`product.<slug>`（×N）、`about`、`quality`、`faq`、`contact`、`privacy`、`guides`、`404`

**page-key 总数 = 64**（第二十九批当前产品线）：`home` 1 + `products` 1 + `industries` 1 + `industry.<slug>` 8 + `product.<slug>` 46 + `about` 1 + `quality` 1 + `faq` 1 + `contact` 1 + `privacy` 1 + `guides` 1 + `404` 1 = **64**。五语各 64 个，合计 **320 条 TDK**。产品数变化时该总数随之变化，构建按实际 slug 集合校验（V12）。

每个键的值结构固定：

| 字段 | 类型 | 必填 | 约束 |
|---|---|---|---|
| `title` | string | 是 | **完整最终值，构建不再拼接品牌名**。en/es/ar ≤ 60 字符；ja ≤ 35 全角字符；ko ≤ 40 字符。**禁止含 `[TBD]`** |
| `description` | string | 是 | en/es/ar ≤ 160 字符；ja ≤ 120 全角字符；ko ≤ 140 字符。**禁止含 `[TBD]`** |

**衍生规则**（构建自动生成，语言包不维护）：
- `<title>` = `seo.<key>.title`
- `<meta name="description">` = `seo.<key>.description`
- `og:title` = `seo.<key>.title`；`og:description` = `seo.<key>.description`（**不单独维护 og 文案，避免与 TDK 不一致**）
- `og:url` = canonical；`og:locale` = `meta.og_locale`；`og:locale:alternate` = 其余四语 `og_locale`
- `og:image` = `seo.og_image`（绝对 URL）；`twitter:card` = `seo.twitter_card`

#### 5.5.8 `contact`（含表单文案）

`contact` 结构（注意 `contact.channels.hours_value` 已被 `site.json` 引用，键名不得改动）：

| 键 | 类型 | 说明 |
|---|---|---|
| `h1` `intro` | string | |
| `form` | object | **扁平对象**，见下表 |
| `channels.h2` | string | 直联方式区块标题 |
| `channels.email_label` `channels.phone_label` `channels.whatsapp_label` `channels.address_label` `channels.hours_label` | string | 各项标签 |
| `channels.hours_value` | string | 营业时间值（由 `site.contact.business_hours_key` 引用） |
| `channels.response_note` | string | 响应时效说明。**如需写具体时长，必须用 `{{site.facts.lead_time}}` 令牌** |
| `next_steps.h2` | string | 「提交后会发生什么」标题 |
| `next_steps.items[]` | array | 恰好 3 项 `{title, text}` |
| `context` | object | **v2 新增**。表单上方的询盘上下文提示，见下 |

**`contact.context`（v2 新增）**：

| 键 | 类型 | 说明 |
|---|---|---|
| `context.product_template` | string | 含 `{{product}}` 上下文占位符。例：`Inquiring about: {{product}}` |
| `context.industry_template` | string | 含 `{{industry}}` 上下文占位符。例：`Industry: {{industry}}` |

渲染规则：

1. `{{product}}` 替换为 `product.<slug>.name`（当前语言），`{{industry}}` 替换为 `industry.<slug>.name`。
2. **只在对应 URL 参数存在且合法时渲染该行**（§5.6.7）；参数缺失或非法 → 该行不渲染，**不显示空标签**。
3. 两个参数同时存在时两行都渲染，`product_template` 在前。
4. 该区块用 `aria-live="polite"` 包裹，参数预填完成后播报一次，方便读屏用户确认上下文。

`contact.form` 键（全部为 string，扁平，**共 38 键**）：

| 分组 | 键 |
|---|---|
| 字段标签（被 `form.fields[].label_key` 引用） | `name` `company` `country` `email` `phone_or_whatsapp` `product` `quantity` `grade_or_spec` `message` `consent` `honeypot_label` |
| 占位符（被 `placeholder_key` 引用） | `product_placeholder` `quantity_placeholder` `grade_or_spec_placeholder` `message_placeholder` |
| 辅助说明（被 `hint_key` 引用） | `quantity_hint` `grade_or_spec_hint` |
| 按钮与状态 | `submit` `submitting` `required_mark` `optional_mark` `product_none` |
| 成功与通用错误 | `success` `error_generic` `error_network` `error_validation` `error_rejected` `error_rate_limit` `error_honeypot` `error_too_fast` |
| 字段级错误（被 `error_key` 引用） | `error_name` `error_company` `error_country` `error_email` `error_phone` `error_message` `error_consent` |
| 成功后操作（v2 新增） | `send_another` |

**`send_another`（v2 新增）**：提交成功区块中的「再发一条」按钮文案。点击后重置表单、清空上下文提示、把焦点移回第一个字段（`name`）。**不跳转页面、不重新加载**。

`consent` 的值可含 `{{link:privacy}}` 令牌，构建替换为当前语言的隐私政策 URL，锚文本取 `nav.privacy`。示例（英文）：

```
"I agree that {{site.brand.legal_name}} may contact me regarding this inquiry. See our {{link:privacy}}."
```

#### 5.5.9 其余顶层键

| 键 | 必备子键 |
|---|---|
| `about` | `h1` `intro` `story.h2` `story.paragraphs[]` `facts.h2` `facts.items[]{value,label}`（`value` 用 `{{site.facts.*}}`）`capabilities.h2` `capabilities.items[]{title,text}`（4 项）`markets.h2` `markets.items[]{region,text}`（5 项）`cta.{h2,text,button}` |
| `quality` | `h1` `intro` `certifications.h2` `certifications.intro` `testing.h2` `testing.items[]{title,text}`（4 项）`documents.h2` `documents.items[]{title,text}`（3 项：COA/MSDS/TDS）`traceability.h2` `traceability.text` `cta.{h2,text,button}` |
| `faq` | `h1` `intro` `items[]{q,a}`（8–12 条）`cta.{h2,text,button}` |
| `privacy` | `h1` `intro` `sections[]{h2,paragraphs[]}`（5–6 节）`controller_label` `controller_note` |
| `notfound` | `h1` `text` `back_home` `lang_links_label` |
| `footer` | `tagline` `copyright`（含 `{{site.legal.copyright_year}}` 与 `{{site.brand.legal_name}}` 令牌）`nav_title` `contact_title` `lang_title` `legal_note` |

#### 5.5.10 语言包示例片段（`en.json`，节选）

```json
{
  "meta": { "lang": "en", "dir": "ltr", "label": "English", "og_locale": "en_US" },
  "nav": {
    "home": "Home", "products": "Products", "industries": "Industries",
    "about": "About", "quality": "Quality", "faq": "FAQ", "contact": "Contact",
    "privacy": "Privacy Policy", "cta": "Request a Quote",
    "lang_switch_label": "Language", "menu_open": "Open menu", "menu_close": "Close menu",
    "skip_to_content": "Skip to content", "breadcrumb_home": "Home",
    "breadcrumb_collapse_label": "Show full breadcrumb"
  },
  "dict": {
    "appearance": { "white_crystalline_powder": "White crystalline powder", "black_granules": "Black granules" },
    "grade": { "feed_grade": "Feed grade", "industrial_grade": "Industrial grade", "battery_grade": "Battery grade" },
    "spec_item": { "calcium_formate": "Calcium formate, %", "total_arsenic": "Total arsenic (As), mg/kg" },
    "spec_unit_note": "Specification limits per the referenced standard; the COA of the shipped batch prevails.",
    "spec_col_item": "Test item", "spec_col_value": "Specification", "spec_col_method": "Test method"
  },
  "products": {
    "attributes": {
      "appearance": "Appearance", "grade": "Grade", "cas": "CAS No.", "hs_code": "HS Code",
      "formula": "Chemical formula", "molecular_weight": "Molecular weight", "standard": "Standard",
      "moq": "MOQ", "packaging": "Packaging", "shelf_life": "Shelf life"
    },
    "documents": {
      "download": "Download", "updated_label": "Updated",
      "status_template": "Reference template — not a final document",
      "count_template": "{{count}} documents"
    },
    "empty_state": "No products listed for this industry yet."
  },
  "industry.feed-additives": {
    "name": "Animal Feed Additives",
    "h1": "Feed-grade chemicals with batch-level COA",
    "intro": "…",
    "applications": { "h2": "Typical applications", "items": [ { "title": "…", "text": "…" } ] },
    "products": { "h2": "Products for this industry", "intro": "…" },
    "why_us": { "h2": "Why buyers work with us", "points": [ { "title": "…", "text": "…" } ] },
    "faq": { "h2": "Questions from feed buyers", "items": [ { "q": "…", "a": "…" } ] },
    "cta": { "h2": "…", "text": "…", "button": "Request a feed additives quote" }
  },
  "product.calcium-formate": {
    "name": "Calcium Formate",
    "summary": "…",
    "attributes": {
      "appearance": "Appearance", "grade": "Grade", "cas": "CAS No.", "hs_code": "HS Code",
      "moq": "MOQ", "packaging": "Packaging", "shelf_life": "Shelf life"
    },
    "packaging": "25 kg PP bag / 1000 kg jumbo",
    "packaging_detail": "25 kg PP woven bag with PE liner / 1000 kg jumbo bag",
    "shelf_life": "24 months in unopened packaging, dry conditions",
    "specs": { "h2": "Specifications", "note": "…" },
    "applications": { "h2": "Applications", "items": [ "…", "…" ] },
    "documents": {
      "h2": "Documents", "coa": "COA", "msds": "MSDS", "tds": "TDS",
      "available_on_request": "Documents are provided on request with your quotation."
    },
    "order": { "h2": "How ordering works", "steps": [ { "title": "…", "text": "…" } ] },
    "related": { "h2": "Related products" },
    "cta": { "h2": "…", "text": "…", "button": "Request a quote for Calcium Formate" }
  },
  "contact": {
    "context": {
      "product_template": "Inquiring about: {{product}}",
      "industry_template": "Industry: {{industry}}"
    },
    "form": { "send_another": "Send another inquiry" }
  },
  "seo": {
    "home": { "title": "…", "description": "…" },
    "product.calcium-formate": { "title": "…", "description": "…" }
  }
}
```

### 5.6 询盘表单契约

#### 5.6.1 字段清单（10 个业务字段，命名冻结）

| # | 字段名 | 类型 | 必填 | 控件 | autocomplete | 校验规则 |
|---|---|---|---|---|---|---|
| 1 | `name` | string | **是** | text | `name` | trim 后长度 2–80 |
| 2 | `company` | string | **是** | text | `organization` | trim 后长度 2–120 |
| 3 | `country` | string | **是** | text | `country-name` | trim 后长度 2–60。**纯文本输入，不做国家下拉**（避免五语维护 200+ 国家名） |
| 4 | `email` | string | **是** | email | `email` | 长度 ≤ 120；正则 `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` |
| 5 | `phone_or_whatsapp` | string | 否 | tel | `tel` | 若填写：`^[+0-9()\-\s]{6,25}$` |
| 6 | `product` | string | 否 | select | — | 值为空串（未选）或 `products.json` 中某个 `published` 产品的 `slug`。选项按**主行业**（`industries[0]`）分组（`<optgroup>`），标签来自 `product.<slug>.name`。**v2：跨行业产品在下拉中只出现一次**（按主行业归组，不重复列出）；主行业在 `industries.json` 中存在但该行业无其他产品时，该产品仍归入自己的主行业分组（不设「其他」分组） |
| 7 | `quantity` | string | 否 | text | — | 长度 ≤ 60 |
| 8 | `grade_or_spec` | string | 否 | text | — | 长度 ≤ 120 |
| 9 | `message` | string | **是** | textarea | — | trim 后长度 10–2000 |
| 10 | `consent` | boolean | **是** | checkbox | — | 必须为 `true` |
| 11 | `website` | string | — | hidden 视觉隐藏 | `off` | **honeypot，必须为空**。带 `tabindex="-1"`、`aria-hidden="true"`；非空即拦截，不发请求 |

#### 5.6.2 构建自动注入的隐藏系统字段

以下字段**不在 `form.fields[]` 中声明**，由构建按当前页面语言与来源自动生成并注入：

| 字段名 | 值 | 用途 |
|---|---|---|
| `_subject` | 邮件主题，由 `site.form.subject_template`（若存在）或默认模板渲染：`Inquiry — {{company}} ({{country}}) — {{product_or_industry}}` | 邮件标题，便于销售分拣 |
| `_next` | 当前语言的 `success_redirect`（如 `/es/contact/?sent=1`） | 无 JS 兜底的成功回跳地址 |
| `_lang` | 当前语言代码（`en`/`es`/`ar`/`ja`/`ko`） | 销售按语言分配 |
| `_source_page` | 提交时页面的相对 URL | 转化归因 |
| `_source_industry` | 行业 slug（来自 URL 参数 `industry`，无则空串） | 销售按行业分配 |
| `form_loaded_at` | 表单渲染时的 epoch 毫秒数 | 反垃圾时效校验 |

> 上述字段名沿用 Formspree 风格的历史约定。**第十二批：端点改为自建函数后，`cloud-functions/api/inquiry.js` 已直接按 `_subject` / `_next` / `_lang` / `_source_page` / `_source_industry` / `form_loaded_at` 这套字段名实现，因此不再需要 `form.system_field_map` 映射层。**若将来换回第三方服务且字段名不同，再引入该映射，不改动业务字段名。

#### 5.6.3 反垃圾策略（三层，全部前端实现，无后端依赖）

| 层 | 机制 | 拦截行为 |
|---|---|---|
| 1 | **Honeypot**：`website` 字段非空 | 不发请求，显示 `error_honeypot`（对外统一显示为提交成功，避免暴露机制） |
| 2 | **时效**：`Date.now() - form_loaded_at < 2000` 毫秒 | 不发请求，显示 `error_too_fast` |
| 3 | **频率**：localStorage 记录上次成功提交时间戳，60 秒内再次提交 | 不发请求，显示 `error_rate_limit` |

> **第十二批更正**：第四层兜底不再由第三方服务提供。服务端校验现由 `cloud-functions/api/inquiry.js` 承担（必填、长度、email 格式、`consent === true`、请求体大小），详见 §5.6.8。**前端三层不替代服务端校验**这一条本身不变——前端校验只是体验，服务端才是唯一防线。
>
> **已知的实现缺口（不要当成已实现）**：函数**当前没有服务端 IP 速率限制**。边缘函数多实例、内存态计数不可靠；要做可靠的限流需要 KV 存储，而 KV 会打破「零依赖」约束。因此 §5.6.5 中的 **429 与 403 目前不会被函数发出**——它们是前端已实现但服务端未触发的分支。滥用防护目前依赖：前端 60 秒 localStorage 限流（可被绕过）、honeypot、以及 Resend 的**每日 100 封**硬上限。

#### 5.6.4 提交方式（渐进增强）

| 场景 | 行为 |
|---|---|
| **JS 可用（主路径）** | 拦截 `submit`，用 `fetch` 以 `POST` + `Content-Type: application/json` + `Accept: application/json` 发送到 `form.endpoint`（当前 `/api/inquiry`，**同域相对路径**）；请求体为 §5.6.1 + §5.6.2 全部字段的 JSON 对象；超时 10 秒；**不跳转页面** |
| **JS 禁用（兜底）** | 表单以原生 `method="post"`、`action="{form.endpoint}"`、`enctype="application/x-www-form-urlencoded"` 提交；函数处理后 **303** 跳转到 `_next`；联系页检测到 `?sent=1` 时显示 `success` 文案。**校验失败时跳回来源页**（`_source_page`）而非 `_next`——兜底路径无法显示字段级报错，用户会看到表单重新出现、已填内容丢失 |

#### 5.6.5 响应与错误码映射

| 响应 | 判定 | 前端行为 | 文案键 |
|---|---|---|---|
| HTTP 200 / 201 | 成功 | 隐藏表单，显示成功区块（含 `next_steps`）；写入 localStorage 时间戳；焦点移到成功消息 | `contact.form.success` |
| HTTP 400 / 422 | 参数校验失败 | 若响应体含字段级错误（`errors[].field`），映射到对应字段并显示字段级错误；否则显示通用校验错误 | `error_<field>` 或 `error_validation` |
| HTTP 403 | 被服务端反垃圾拦截 | 显示拒绝提示，保留已填内容 | `error_rejected` |
| HTTP 429 | 提交过频 | 显示频率提示 | `error_rate_limit` |
| HTTP 5xx | 服务异常 | 显示服务异常提示，**同时展示邮箱作为备选联系方式** | `error_generic` |
| 网络异常 / 超时（10s） | 请求未完成 | 同上 | `error_network` |
| 客户端校验失败 | 未发请求 | 逐字段显示错误，汇总条显示在表单顶部 | 对应 `error_*` |

**前端必须为上表每一行准备可读提示**，不得出现「Error 500」「请求失败」这类原始字符串。

**第十二批补充：函数实际会发出的状态码**（前端无需为每条新增文案，未列出的按 `error_generic` 处理即可）：

| 响应 | 触发条件 | 备注 |
|---|---|---|
| **400** | 请求体不是合法 JSON / urlencoded，或解析后不是对象 | 前端按 `error_validation` 处理 |
| **405** | 方法不是 `POST`（含 `GET` 直接访问 `/api/inquiry`） | 函数用 `onRequest` 而非 `onRequestPost`，正是为了让非 POST 显式返回 405 而不是落进平台默认处理 |
| **413** | 请求体超过 **64 KB** | 远低于平台 6 MB 上限，是本站自设的更严阈值 |
| **415** | `Content-Type` 既不是 `application/json` 也不是 `application/x-www-form-urlencoded` | — |
| **500** | 缺环境变量，响应体**指名缺哪个**（`RESEND_API_KEY` / `INQUIRY_TO_EMAIL` / `INQUIRY_FROM_EMAIL`） | 属部署配置问题，**不要静默失败**；修复方式是去 EdgeOne 控制台补环境变量后重新部署 |
| **502** | Resend 不可达或返回非 2xx | **响应体绝不包含 API Key**；`detail` 字段为 Resend 响应体前 300 字符 |

> **403 与 429 属「前端已实现、服务端未发出」**：函数不做反垃圾判定、不做速率限制（原因见 §5.6.3 的已知缺口）。不要因为契约里有这两行就认为服务端有这两层防护。
>
> **询盘丢失风险（已知取舍）**：Resend 调用**不重试**。返回 502 时询盘内容已随请求消失，不会进任何队列——用户在页面上看到错误提示与邮箱兜底，但服务端没有留存。免费额度每日 100 封用尽时同样表现为失败。

#### 5.6.6 无障碍要求（表单）

- 每个字段有显式 `<label for>`；必填项用 `required` + `aria-required="true"`，并在标签旁用 `required_mark` 标注（不只靠颜色）。
- 字段级错误用 `aria-describedby` 关联到该字段；错误容器带 `role="alert"` 或由 `aria-live="polite"` 的状态区播报。
- 提交失败后焦点移到**第一个出错字段**；表单顶部错误汇总可聚焦。
- 提交中按钮 `disabled` + `aria-busy="true"`，文案切换为 `submitting`。
- honeypot 字段 `aria-hidden="true"` + `tabindex="-1"`，不进入读屏顺序。

#### 5.6.7 URL 参数预填（转化路径的关键一环）

| 参数 | 来源 | 行为 |
|---|---|---|
| `product` | 产品详情页 CTA：`/contact/?product=<product-slug>` | 预选产品下拉对应项；`product` 参数非法（slug 不存在或为 draft）时忽略，不报错 |
| `industry` | 行业详情页 CTA：`/contact/?industry=<industry-slug>` | 写入 `_source_industry` 隐藏字段；不预选产品（行业页不指向单一产品）；页面顶部显示该行业名作为上下文 |
| `sent` | 无 JS 兜底回跳：`/contact/?sent=1` | 显示成功区块 |

预填逻辑用 `URLSearchParams` 读取，**不依赖任何框架**。参数值一律视为不可信输入，只做白名单匹配（必须等于 `products.json` / `industries.json` 中的 slug），不直接拼接到 DOM。

#### 5.6.8 函数端点契约（第十二批新增：`/api/inquiry`）

**本节是 §0.3 所说「接口契约」的第三部分在服务端的落地。**此前契约只覆盖到「浏览器 → 端点」，端点背后由谁实现、凭据放哪、失败怎么办，全部缺失——第十二批补齐。

**实现**：`cloud-functions/api/inquiry.js`，**零 npm 依赖**（只用 Web 标准 `fetch` / `Request` / `Response` / `URLSearchParams`），根 `package.json` 的 `dependencies` / `devDependencies` **保持空对象不变**。

**运行时（重要，不要改错目录）**：EdgeOne Pages **Cloud Functions（Node.js v20.x）**，不是 Edge Functions。两者能力不同——Edge Functions 是 V8 隔离环境、**无裸 TCP（`net` / `tls`），不能连 SMTP**；Cloud Functions 才是完整 Node 运行时。
>
> **目录名已由官方文档确认（2026-12-21），不是猜测**：`./cloud-functions/` 是 Cloud Functions 的项目根目录，官方示例 `./cloud-functions/api/hello.js`；路由规则「文件即路由」，故 `./cloud-functions/api/inquiry.js` → `/api/inquiry`。**官方没有 `node-functions/` 这个目录名**——此前按此落盘属部署阻断错误，已改正。另一套 `/functions/` 是 Pages Functions（V8 边缘函数）的目录，本项目未采用。**仍需部署实测**的只有一件事：函数是否随 Git 自动构建被平台加载（判定：`curl -i https://www.e-dochem.com/api/inquiry` 返回 405）。依据：`edgeone.ai/zh/document/187318055541846016`。

**出站调用**：`POST https://api.resend.com/emails`，`Authorization: Bearer <RESEND_API_KEY>`。发信地址仍显示为 `info@e-dochem.com`（客户看到的寄件人是自家域名，不是 Resend 的）。

> **为什么是 Resend 而不是企业邮箱 SMTP**：边缘运行时**不支持裸 TCP socket**，无法直连 25 / 465 / 587。改用 HTTP API 同时保住了零依赖，也绕开了网易企业邮箱对境外 IP 的登录风控。这是**端点实现方式变更，不是放宽约束**——零依赖不变，CSP 攻击面反而变小（见 §7.7）。

**环境变量（在 EdgeOne 控制台配置，严禁写进代码或 `content/`）**：

| 变量名 | 含义 | 缺失时 |
|---|---|---|
| `RESEND_API_KEY` | Resend 后台生成的密钥（`re_` 开头，建议权限只给 Sending access） | 500，响应体指名缺失 |
| `INQUIRY_TO_EMAIL` | 收询盘的邮箱 | 500，响应体指名缺失 |
| `INQUIRY_FROM_EMAIL` | 发信地址，**必须是 Resend 已验证域名下的地址** | 500，响应体指名缺失 |

函数同时读 `context.env` 与 `process.env`，两种注入方式都兜住。**构建期读不到这三个变量**——`npm run build` 不需要任何环境变量，因此漏配只在部署后暴露，这也是 §5.6.5 把 500 单列一行并要求「指名缺失」的原因。

**安全处理（已实现，不要删）**：

| 项 | 做法 |
|---|---|
| 开放重定向 | `_next` / `_source_page` 经 `safePath()` 白名单：必须以 `/` 开头、不得以 `//` 开头、不得含 `\`；否则回落到默认值 |
| HTML 注入 | 邮件正文中的用户字段全部经 `escHtml()` 转义 `& < > " '` |
| 超长字段 | 单字段裁剪（默认 500 字符、`message` 10000 字符）；请求体超 **64 KB** 返回 413 |
| honeypot | `website` 非空 → **对外返回 200 成功、不发邮件**，不暴露机制 |
| 凭据泄露 | 任何错误响应**不含 API Key**；`reply_to` 设为客户邮箱，销售可直接回复 |
| 数据留存 | **无**。函数不写库、不落盘、不进队列，响应结束即释放 |

**明确不做的事（写下来是为了防止后来人误以为已实现）**：服务端 IP 速率限制、询盘入库、失败重试与死信队列、附件上传。


### 5.7 URL / canonical / hreflang / sitemap / robots

#### 5.7.1 URL 构造

```
页面 URL = canonical_base + 语言前缀 + 路由路径
语言前缀 = site.locales[].prefix（en 为空串）
路由路径 = site.routes 中对应模板，{slug} 已替换
```

所有 URL 带尾斜杠（`/` 除外）。内部链接与资源引用**一律使用根绝对路径**（以 `/` 开头），不使用相对路径——避免多层目录与 404 页的路径解析错误。

> **「带尾斜杠」是站内的链接与 canonical 约定，不是对服务器行为的保证**（v3 补记）：站内所有 `<a href>`、canonical、sitemap、hreflang 一律输出带尾斜杠的 URL；但**访问不带尾斜杠的地址时是否 301 到带尾斜杠的版本，取决于托管平台**——EdgeOne 上因 `redirects` 条数上限无法配置（§7.7），降级为依赖平台目录索引规范化 + canonical 兜底，**上线前必须实测**。

#### 5.7.2 canonical

- 每页一条 `<link rel="canonical" href="{绝对 URL}">`，指向**自身语言版本**。
- 绝对 URL = `seo.canonical_base` + 路径。`canonical_base` **无尾斜杠**。
- 不存在「不带尾斜杠」的 canonical 变体。
- 404 页**不输出** canonical。

#### 5.7.3 hreflang

每页在 `<head>` 输出 **5 条 `alternate` + 1 条 `x-default`**，共 6 条：

| hreflang 值 | 指向 |
|---|---|
| `en` | 英文版（根路径） |
| `es` | `/es/...` |
| `ar` | `/ar/...` |
| `ja` | `/ja/...` |
| `ko` | `/ko/...` |
| `x-default` | **英文版** |

规则：

1. **包含自身**（自引用 hreflang）。Google 明确要求。
2. `href` 必须是**绝对 URL**，与该语言版本的 canonical 完全一致。
3. hreflang 值用**纯语言代码**，不用地区子标签（用 `es` 不用 `es-419`）。理由：目标市场跨多个西语区与多个阿语区，地区子标签会人为缩小覆盖；且 `es-419` 之类的地区码在部分市场反而降低匹配。
4. 五语版本必须**互相指向**（A→B 且 B→A）。构建校验：任一页面缺任一 hreflang 条目 → 构建失败。
5. 404 页不输出 hreflang。

#### 5.7.4 `<html>` 属性

- `<html lang="{meta.lang}" dir="{site.locales[].dir}">`
- `lang` 用纯语言代码（`ar` 而非 `ar-AE`）。

#### 5.7.5 sitemap.xml

- 根路径 `/sitemap.xml`，单文件（315 条 URL，远低于 50,000 条 / 50MB 上限）。
- 只含**真实可访问的内容页**，不含 404、不含 draft 产品页。
- 每条 `<url>` 含 `<loc>`（绝对 URL）、`<lastmod>`（构建日期，ISO 8601）、以及 5 条 `<xhtml:link rel="alternate" hreflang="...">` + 1 条 `x-default`。
- 声明命名空间：`xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"` 与 `xmlns:xhtml="http://www.w3.org/1999/xhtml"`。

#### 5.7.6 robots.txt

```
User-agent: *
Allow: /

Sitemap: {canonical_base}/sitemap.xml
```

- **不屏蔽任何语言目录**。
- 若将来部署预览环境，预览域名必须整站 `Disallow: /`（预览环境不提交索引）。

#### 5.7.7 重定向与规范化（部署配置层）

| 规则 | 行为 |
|---|---|
| `/products` → `/products/` | 301（全站所有目录路径同理） |
| `http://` → `https://` | 301 |
| apex（`example.com`）→ `www.example.com` | 301。**canonical 与 sitemap 一律使用 www 形式** |
| `/index.html` → `/` | 301（避免同一页面两个 URL） |

#### 5.7.8 404

- 根路径 `/404.html`，仅英文一份。
- 内容来自 `en.json` 的 `notfound`。
- 提供五语首页入口（`notfound.lang_links_label` + 五个语言的首页链接）。
- **不输出** canonical / hreflang / JSON-LD。

### 5.8 构建期校验契约

构建脚本必须执行下列校验。**阻断类**任一命中 → 打印全部错误（不遇错即停）后 `exit 1`，不产出 `dist/`。**警告类**命中 → 打印并写入报告，构建继续。

#### 5.8.1 阻断类（必须失败）

| # | 规则 | 错误信息必须包含 |
|---|---|---|
| V01 | JSON 语法错误 / 文件缺失 | 文件路径 + 解析错误位置 |
| V02 | `industries.json` 长度 ≠ 7，或 slug/order/icon 不在白名单 | 文件 + 索引 + 实际值 + 允许值 |
| V03 | `products.json` 的 `slug` 重复或不符合正则 | 文件 + 索引 + slug |
| V04 | **v2 变更**：`products[].industries` 为空、长度 > 3、含重复值，或含 `industries.json` 中不存在的 slug | 产品 slug + 实际数组 |
| V05 | `products[].order` 重复或非正整数 | 产品 slug + 实际值 |
| V06 | `featured=true` 数量 > 6 | 命中的 slug 列表 |
| V07 | **v2 变更 / 第八批扩展**：枚举值（`appearance` / `grade` / `grades[]` / `specs[].item` / **`moq`**）不符合 `snake_case` 格式。**不再校验写死白名单**（见 §5.4.3）。**第八批注意**：`moq` 纳入后，`[TBD]` 不再是合法值（不匹配 `^[a-z0-9]+(_[a-z0-9]+)*$`），内容侧必须先填真实枚举或显式占位枚举 `tbd` | 产品 slug + 字段 + 实际值 |
| V08 | 同一产品内 `specs[].item` 重复 | 产品 slug + 重复项 |
| V09 | 语言包顶层键不在白名单 | 语言 + 键名 |
| V10 | 五语键集合不一致（以 `en.json` 为基准）。**v2 扩展**：同时校验 `product.<slug>` / `industry.<slug>` 键集合与 `products.json` / `industries.json` 的 slug 集合完全一致（语言包中不得存在数据文件中没有的 slug，也不得缺 slug）。**v3 追加**：`product.<slug>.spec_value` 存在但不是对象（array / null / 非 object 类型）→ 阻断 | 语言 + 缺失键 + 多余键；spec_value 结构错误时给出实际类型 |
| V11 | `meta.lang` ≠ 文件名，或 `meta.dir` ≠ `site.locales[].dir` | 语言 + 两处值 |
| V12 | `seo` 缺任一 page-key，或 title/description 为空 | 语言 + page-key |
| V13 | `seo.*.title` / `description` 含 `[TBD]` 或 `{{` | 语言 + page-key |
| V14 | 语言包字符串含 `{{UPPER_SNAKE}}` | 语言 + 键路径 + 命中片段 |
| V15 | 语言包中硬编码邮箱或电话（正则检测） | 语言 + 键路径 + 命中片段 |
| V16 | `{{site.<路径>}}` 令牌指向 `site.json` 中不存在的路径 | 语言 + 键路径 + 令牌 |
| V17 | `{{link:<key>}}` 的 key 不在 nav 键白名单 | 语言 + 键路径 + 令牌 |
| V18 | **v2 变更 / 第八批扩展**：`products.json` 实际使用到的每个枚举值，在任一语言的 `dict` 对应子对象中缺失。校验范围由「写死白名单」改为「实际使用值集合」。**第八批：覆盖范围随 `DICT_OBJECT_KEYS` 自动扩展到 `dict.moq`——本规则本身不需要改，但实现的 `used` 集合必须同步增加 `moq` 键**（否则 `[...used['moq']]` 抛异常而非报错，见 §5.5.3 实现注意事项） | 语言 + 枚举类型 + 枚举值 |
| V19 | `site.nav[].key` 不在 nav 键白名单，或 `href` ≠ `routes` 对应值 | 索引 + 实际值 |
| V20 | `site.locales[]` 中 `default=true` 的条目不唯一 | 全部条目 |
| V21 | `site.facts` 键集合 ≠ §5.2.1 白名单 | 缺失键 + 多余键 |
| V22 | `site.certifications[].code` 重复 | 重复的 code |
| V23 | `site.contact.website` ≠ `site.seo.canonical_base`。**第八批：两处已回填为同一真实域名，本规则现为真实生效**（此前两处同为占位符，恒等不触发） | 两处值 |
| V24 | `site.seo.canonical_base` 不以 `https://` 开头或以 `/` 结尾。**第八批：从「占位状态跳过」转为实际校验**（回填后不再跳过）；占位状态下仍按 §0.2 发提示而非报错 | 实际值 |
| V25 | `form.fields[]` 的字段名集合 ≠ §5.6.1 的 11 个字段名 | 缺失 + 多余 |
| V26 | `form.fields[].label_key` 指向的语言包键不存在 | 字段名 + key |
| V27 | **正式模式**（`flags.show_tbd_placeholder=false`）下，页面可见文本或 JSON-LD 中存在 `[TBD]` / `{{UPPER_SNAKE}}` | 页面 URL + 字段路径 |
| V28 | **正式模式**下 `site.contact.email` 或 `site.form.endpoint` 仍为占位。**第十二批：`form.endpoint` 已回填 `/api/inquiry`（非占位），本规则对表单端点转为实际生效的守卫**——任何把端点改回 `{{FORM_ENDPOINT}}` 的操作都会在正式构建被阻断 | 字段路径 |
| V29 | `flags.show_tbd_placeholder=false` 但 `flags.sample_product_list=true` | 两处值（示例产品不得进入正式构建） |
| V30 | `analytics.provider` 非空但 `site_id` 为空（或反之） | 实际值 |
| **V31** | **v2 新增**：`products[].grade` ≠ `grades[0]`，或 `grades` 为空 / 长度 > 4 / 含重复值 | 产品 slug + 两个值 |
| **V32** | **v2 新增 / 第九批扩展**：`formula` / `molecular_weight` / `standard` / `specs[].method` 任一为空或缺失。**第九批：`specs[].method` 整产品全部为空时放行（此时规格表隐藏方法列，见 §5.4.7）；部分为空仍阻断。** 语义收窄为「`method` 要么整产品都有，要么整产品都没有」，**不是放松约束**——部分缺失仍属数据缺失，维持原严格度。**判定口径统一为 `trim()`**（纯空白算空），校验层与渲染层必须一致，否则「12 条 method 全是 `'   '`」会放行但渲染层保留三列，出现「列在但内容全空」 | 产品 slug + 字段 |
| **V33** | **v2 新增**：语言包中仍存在 `dict.packaging`（已删除的键） | 语言 + 键路径 |
| **V34** | **v2 新增**：`product.<slug>.packaging` 或 `packaging_detail` 缺失；或 `packaging` 长度 > 40 字符 | 语言 + slug + 实际长度 |
| **V35** | **v2 新增**：渲染后的 HTML 中残留 `{{` 或 `}}`（JSON-LD 除外）。覆盖三类令牌的拼写错误与上下文缺失 | 页面 URL + 残留片段 + 来源键路径 |
| **V36** | **v2 新增（迁移守卫）**：`products.json` 中出现已废弃字段 `industry`（string）或 `packaging` | 产品 slug + 字段名 |
| **V37** | **v2 追加（改）**：`products[].documents[]` 中存在 `type: "msds"` 且 `status` 为 `template` 或**缺失**的条目（SDS 参考模板不得上线，见 §5.4.8）。`status: "final"` 的 SDS 允许 | 产品 slug + url + status |
| **V38** | **v2 新增 / v3 改**：语言包中缺少 `products.attributes` 的任一固定键（**10 个**，见 §5.5.5），或 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method` 任一，**或 `products.documents` 的 4 键**，或 `contact.context` 缺 `product_template` / `industry_template`，或 `contact.form` 缺 `send_another`，或 `nav` 缺 `breadcrumb_collapse_label`，或 `products` 缺 `empty_state` | 语言 + 缺失键 |
| **V39** | **v2 追加**：`documents[]` 元素字段校验——`type` 不在 `{coa, msds, tds}`、`lang` 不在五语白名单、`status` 不在 `{final, template, withdrawn}`、`updated` 不符合 `^\d{4}-\d{2}$` | 产品 slug + 字段 + 实际值 + 允许值 |
| **V40** | **v2 追加**：输出文本中出现**映射表之外的 Unicode 下标 / 上标字符**（映射表见 §5.8.4）。命中即失败——宁可不发布，也不输出豆腐块 | 产品 slug 或语言键路径 + 命中字符 + Unicode 码位 + 建议映射 |
| **V41** | **v2 追加**：渲染后的 HTML 中**残留任何 Unicode 下标 / 上标字符**（转换遗漏） | 页面 URL + 残留字符 + 码位 |
| **V42** | **v3 新增（迁移守卫）**：语言包中仍存在已删除的 `products.spec_table` 子对象（表头键已移入 `dict.spec_col_*`，见 §5.5.3） | 语言 + 键路径 |
| **V43** | **v3 新增（迁移守卫）**：`products.json` 的任一 `specs[]` 元素出现 `variant` 字段（方案 B 下变体已拆成独立产品，`specs[]` **不得**有 `variant`） | 产品 slug + `specs[]` 下标 + 实际值 |
| **CSP** | **v3 补登（阻断级，编号沿用实现，不得改成 V44）**：渲染后的 HTML 中出现 **`style="..."` 属性**（正则 `/<[^>]*\sstyle\s*=/i`）或 **`<style>` 元素**（正则 `/<style[\s>]/i`）→ 推入 `postErrors`，与 V35 / V41 同批（实现位置 `src/build.mjs` 渲染后校验段）。**失败行为：阻断**——打印全部错误后 `exit 1`，**不产出 `dist/`**。风险：CSP 为 `style-src 'self'`，内联样式会被浏览器**静默拦截**——页面看起来「少了样式」，但构建日志不会告诉你是 CSP 干的 | 页面 URL + **命中行号** + **命中类型**（属性 / 元素） |

> **为什么这条必须是阻断而不是警告**：内联样式被 CSP 拦截是**静默失败**——构建不报错、页面不报错、浏览器控制台之外没有任何提示，访客看到的是「样式坏了的页面」。这类问题只有构建期拦住才可靠。**编号沿用实现的 `CSP`，不新开 V44**（理由同第五批：重编号会让构建日志与规格卡对不上）。
>
> **与 V35 的扫描范围差异（实现现状，供排查时参考）**：V35 扫描前会**剥离 JSON-LD**（`application/ld+json` 脚本块），`CSP` 规则的正则**直接作用于完整 HTML**。因此若 JSON-LD 的字符串值里恰好含有 `style=` 或 `<style` 字样，会被这条规则命中。当前 JSON-LD 只承载结构化数据（名称 / 描述 / 网址），不含此类字样，属预期无影响；**将来若往 JSON-LD 里写含 `style=` 的文本，须先确认是否要排除 JSON-LD**——本规格卡不擅自改变现有实现行为。

#### 5.8.2 警告类（不失败，进报告）

| # | 规则 | 报告内容 |
|---|---|---|
| W01 | 存在 `[TBD]` 或 `{{UPPER_SNAKE}}`（占位模式） | 来源文件 + 字段路径 + 受影响页面 URL |
| W02 | `flags.sample_product_list=true` | 提示示例产品清单 |
| W03 | 非英文语言包中，`product.<slug>.name` 与英文完全相同（疑似漏译） | 语言 + slug |
| W04 | 某语言 `seo.*.title` 超过长度上限 | 语言 + page-key + 实际长度 |
| W05 | 某产品 `specs[]` 为空数组 | 产品 slug（详情页将不渲染规格表） |
| W06 | 某产品 `cas` / `hs_code` 为 `[TBD]` | 产品 slug + 字段 |
| W07 | 某产品 `documents[]` 为空 | 产品 slug |
| W08 | 某行业 `industry.<slug>.faq.items` 缺失 | 行业 slug |
| W09 | `site.certifications[]` 为空数组 | 提示质量页认证区块将不渲染 |
| W10 | 某语言 `notfound` 缺失（仅 en 必填） | 语言 |
| **W11** | **v2 新增**：非翻译技术字段（§5.4.5 六项）中出现叙述性英文短语（长度 ≥ 4 的拉丁词，非标准号 / 数值 / 单位），如 `Enterprise standard (export specification)`、`Polymer — not applicable` | 产品 slug + 字段 + 命中片段 |
| **W12** | **v2 新增**：全部 `published` 产品的 `hs_code` 均为 `[TBD]` → 提示 HS 列已按 §5.4.4 整列隐藏 | 提示 + 受影响页面类型 |
| **W13** | **v2 新增**：某行业的产品数为 0 → 提示行业页将渲染空态、产品中心将整组跳过 | 行业 slug |
| **W14** | **v2 新增 / 第八批扩展**：`dict` 中存在 `products.json` 未使用的枚举键（死键）。**第八批：覆盖范围随 `DICT_OBJECT_KEYS` 自动扩展到 `dict.moq`**（同样要求实现的 `used` 集合同步加 `moq`，否则 `used[type].has(k)` 抛异常） | 语言 + 枚举类型 + 键名 |
| **W15** | **v2 新增**：`specs[]` 中出现 `item: "appearance"` 条目（与产品级 `appearance` 字段并存，属预期但需人工确认标签） | 产品 slug |
| **W16** | **v2 追加**：`documents[]` 中存在 `status` 为 `template` 或缺失的 `coa` / `tds` 条目 → 提示人工核对文件内容**不含 Typical result 典型值**（构建无法自动识别数值来源）；或 `url` 为空 / 含 `{{` 占位 / 非根绝对路径导致整条不渲染 | 产品 slug + url + status |
| **W17** | **v3 新增（og:image 品牌名绘制）**：在 `src/build/assets.mjs` 的 `buildOgPng` 中判定。**触发前提**：`site.brand.short_name \|\| site.brand.name` **非占位符**（占位状态下不得触发）。<br>**条件 (a)**：`name.toUpperCase()` 含位图字体未收录的字符（该字体只有大写字母 / 数字 / 空格 / `-` / `.` / `&`）→ 警告并列出**具体字符与 Unicode 码位**。风险：非 ASCII 品牌名会被**静默渲染成空白**。<br>**条件 (b)**：`text.length * 48 > 1120` → 警告并给出**实际像素宽度**。风险：品牌名超长会溢出 1200px 画布右边界**被裁切**。<br>**行为约束**：**只警告，不改变绘制行为**——不自动截断、不缩放、不换字体 | 品牌名实际值 + 命中字符 + Unicode 码位 + 实际像素宽度 |

> **W17 只警告的理由**：品牌名超长或含非 ASCII 字符属于**用户可自行决定**的取舍（换短名 / 换字体 / 接受裁切），构建不应替用户做主。但**必须警告**——这两种失败都是**静默的**：空白与裁切在构建日志里完全看不出来，只有看到实际图片才会发现。

**v3 补登的四条警告（编号沿用实现，W-ATTR / W-CAS / W-SPECV / W-CSP）**

> 这四条在实现中已存在、但此前未登记在契约中。**编号一律沿用 `src/` 里实际发出的规则号，不得重新编号**（重新编号会让构建日志与规格卡对不上，排查时无从下手）。

| # | 规则 | 报告内容 |
|---|---|---|
| **W-ATTR** | `product.<slug>.attributes` 的**覆盖键不在 `products.attributes` 的 10 键内** → 警告。实现位置 `src/build/validate.mjs`。风险：拼写错误会**静默失效**——覆盖不生效，页面回退到全局标签，用户与构建日志都看不出异常 | 语言 + `product.<slug>.attributes.<键>` + 实际键名 |
| **W-CAS** | 产品 `cas` 的**最长不可断片段**超过 **11 字符** → 警告并给出该片段。实现位置 `src/build/validate.mjs`（按 ` / ` 与「空格+左括号」切分后取最长段）。依据：`docs/design-spec.md` §6.3 的 CAS 列宽 13%（1024px 下内容宽 103px）仅够 11 字符，超长会在**数字中间断开** | 产品 slug + `cas` 路径 + 实际片段 + 实际字符数 |
| **W-SPECV** | `product.<slug>.spec_value` 的四类问题（实现位置 `src/build/validate.mjs`）：<br>① **覆盖键不是该产品 `specs[].item` 的枚举值** → 覆盖**静默失效**；<br>② **覆盖值不是非空字符串**（非 string / 空串 / 纯空白）→ 渲染按**未覆盖**处理；<br>③ **原值是数值型限值却被覆盖** → `spec_value` **只应覆盖含文字的限值**（如 `Conforms`），数值型必须保持 `specs[].value` 原样，否则会把限值改写成不可核对的值；<br>④ **五语覆盖项集合与 `en.json` 不一致**（缺项 / 多项）→ 缺项会让该语言**静默回退英文原文** | 语言 + `product.<slug>.spec_value.<item>` + 实际值；④ 额外给出「缺哪些键 / 多哪些键」 |
| **W-CSP** | `site.form.endpoint` **仍是占位符** → 警告 CSP 的 `form-action` / `connect-src` 写的是**占位域名**，上线前必须替换。实现位置 `src/build.mjs`（`buildCsp` 返回 `placeholder` 时发警告）。风险：占位域名留在 CSP 里等于**既不拦也不放**，上线后表单提交会被浏览器按 CSP 拒绝。**第十二批：端点已回填为同域相对路径 `/api/inquiry`，`buildCsp` 走相对路径分支返回 `'self'`，本警告当前不触发**——规则保留，用于守住「端点不得退回占位」 | 文件 `content/site.json` + 路径 `form.endpoint` + 说明文案 |

> **W-SPECV 的四个子条件为什么同属一条编号**：它们都是「`spec_value` 这个可选覆盖键用错了」的四种表现，触发位置相同、报告路径相同、处置方式相同（改语言包）。拆成四个编号只会让内容侧多记三个号，不会让排查更快。
>
> **③ 的判定依赖数值型识别**：实现用正则判定原值是否为数值型限值。该正则无法覆盖所有写法，**误判时以警告为准人工复核**，不要因为「构建没报」就认为覆盖合法。

**第九批登记（编号已定，本轮不实现）：`W-FAQ-COUNT`**

| # | 规则 | 报告内容 | 状态 |
|---|---|---|---|
| **W-FAQ-COUNT** | `faq.items` 的条数**不在 8–12 条契约范围内**（契约见 §3.1 常见问题页、§5.5.9 `faq` 键、§9.5 待提供数据清单）→ 警告。**风险：第 13 条会静默越界**——构建不拦、页面照渲染、**FAQPage JSON-LD 也照收**（结构化数据会把超出契约的问答一并提交给搜索引擎） | 语言 + 实际条数 + 契约范围 8–12 | **已登记编号，本轮不实现** |

> **为什么本轮只登记不实现**：交付前引入新规则有回归风险。编号先在规格卡冻结（符合本节「此后新增警告一律**先在规格卡编号、再实现**」的约定），实现排期由主理人决定。
>
> **实现时的判定口径**：以 `faq.items` 的**数组长度**为准，五语各自判定；`industry.<slug>.faq.items` 的 3 条契约**不在本规则范围内**（那是另一个键，且已有 W08 覆盖「缺失」情形）。
>
> **登记来源**：内容侧在 `docs/content-plan.md` §8 第 13 项记录，主理人批准为上线后待办。

#### 5.8.3 报告产物

| 文件 | 内容 |
|---|---|
| `reports/tbd-report.txt` | W01 全部条目，按「来源文件 → 字段路径 → 受影响页面 URL」分组，末尾给总数 |
| `reports/build-summary.txt` | 页面数（按语言/类型）、产物大小、警告计数、耗时 |
| `reports/link-map.txt` | 全站内部链接清单（用于上线前死链检查） |

> 报告输出到 `reports/`，**不进入 `dist/`**（避免随部署泄露内部信息）。

#### 5.8.4 化学式上下标转换规则（v2 追加）

**问题**：用户资料中的化学式大量使用 Unicode 下标（`Ca(HCOO)₂`、`Na₃AlF₆`、`Alₙ(OH)ₘCl₍₃ₙ₋ₘ₎`、`C₁₀H₁₆N₂O₈`）。其中**下标拉丁字母与括号**（`ₙ` `ₘ` `₍` `₎` `₋`）在多数系统字体中缺字形，会渲染成豆腐块（tofu）。数字下标（₂ ₃）支持稍好，但**同样不依赖字体**才是可靠做法。

**转换规则（渲染层，构建期执行）**：

1. **统一转换为标记**：把输出文本中的 Unicode 下标字符转换为 `<sub>` 标记、上标字符转换为 `<sup>` 标记。**数字下标一并转换**（不依赖字体支持）。
2. **转换范围是全站输出文本，不只 `formula` 字段**。理由：源文档的 Test item 标签本身含化学式（如 `Assay KH₃(C₂O₄)₂·2H₂O, %`、`Manganese sulphate (MnSO₄·H₂O), %`），这些标签进入 `dict.spec_item`；`specs[].value` 与产品名也可能含化学式。只转 `formula` 会漏掉其余位置。
3. **方向**：`formula` 字段**整体**输出 `dir="ltr"` + `unicode-bidi: isolate`。`dict.spec_item` 标签与 `specs[].value` 中的**化学式片段**（判定：从任一上下标字符向两侧扩展，直到遇到空白或非化学式字符为止）同样包裹 `dir="ltr"` + `unicode-bidi: isolate`，避免在 RTL 上下文中被错误重排。
4. **不做本地化**：转换后的标记内容仍是原字符对应的数字/字母，不改变语义。

**映射表（必须覆盖，缺任一即视为实现不完整）**：

| 类别 | 字符 | 目标 |
|---|---|---|
| 数字下标 | `₀` `₁` `₂` `₃` `₄` `₅` `₆` `₇` `₈` `₉`（U+2080–U+2089） | `<sub>` 内的 `0`–`9` |
| 下标符号 | `₊` `₋` `₌` `₍` `₎`（U+208A–U+208E） | `<sub>` 内的 `+` `-` `=` `(` `)` |
| 下标字母 | `ₐ` `ₑ` `ₒ` `ₓ` `ₕ` `ₖ` `ₗ` `ₘ` `ₙ` `ₚ` `ₛ` `ₜ`（U+2090–U+209C 中实际使用项） | `<sub>` 内的对应小写字母 |
| 数字上标 | `⁰` `¹` `²` `³` `⁴` `⁵` `⁶` `⁷` `⁸` `⁹`（U+2070–U+2079） | `<sup>` 内的 `0`–`9` |
| 上标符号 | `⁺` `⁻` `⁼` `⁽` `⁾`（U+207A–U+207E） | `<sup>` 内的 `+` `-` `=` `(` `)` |

> **源文档实测用到**：下标 `₀₁₂₃₄₅₆₇₈₉` `ₙ` `ₘ` `₍` `₎` `₋`；上标 `⁻`（如 `Formate (HCOO⁻), %`）。**上标转换是本次追加的扩展**——源文档确实出现 `⁻`，同样存在缺字形风险。

**校验规则**：

| 编号 | 类型 | 判定条件 | 失败行为 |
|---|---|---|---|
| **V40** | 阻断 | 输出文本中出现**映射表之外**的 Unicode 下标 / 上标字符（判定：字符落在 U+2070–U+209F 区段但不在上表映射表内） | 打印「产品 slug 或语言键路径 + 命中字符 + Unicode 码位（如 `U+2099`）+ 建议映射」；`exit 1`；**不产出 `dist/`** |
| **V41** | 阻断 | 渲染后的 HTML 中**残留任何 Unicode 下标 / 上标字符**（转换遗漏或模板绕过） | 打印「页面 URL + 残留字符 + 码位」；`exit 1`；**不产出 `dist/`** |

**失败行为统一说明**：V40 / V41 均为**阻断**——化学式渲染成豆腐块属于「页面看起来像坏掉的网站」级别的问题，且采购方会据此判断供应商不专业。宁可构建失败，不可带病发布。错误信息必须包含**具体码位**，否则内容侧无法定位（`ₙ` 与 `n` 在终端里难以分辨）。

---

## 6. 转化路径

### 6.1 最短路径（目标：3 次点击内到达表单）

```
落地（首页 / 行业页 / 产品页 / 搜索结果页）
   │
   ├─ 路径 A（已知产品）      1 次点击
   │    产品详情页 → [询价 <产品名>] → 联系页（产品已预选）→ 提交
   │
   ├─ 路径 B（已知行业）      2 次点击
   │    行业详情页 → [获取 <行业> 报价] → 联系页（行业上下文已带）→ 提交
   │
   └─ 路径 C（完全陌生）      3 次点击
        首页 → 行业卡片 → 行业详情页 → [获取报价] → 联系页 → 提交
```

**设计原则**：任何页面到联系页**不超过 3 次点击**；产品详情页与行业详情页的 CTA **必须带参数预填**，把「选哪个产品」这一步从用户手里拿走。

### 6.2 逐页 CTA 指向表

| 页面 | 主 CTA 文案方向 | 指向 | 参数 |
|---|---|---|---|
| 首页 | 获取报价 | `/contact/` | — |
| 首页 · 行业卡片 | 行业名 | `/industries/<slug>/` | — |
| 首页 · 主推产品 | 产品名 | `/products/<slug>/` | — |
| 产品中心 · 表格行 | 查看详情 | `/products/<slug>/` | — |
| 产品中心 · 底部 | 获取报价 | `/contact/` | — |
| 行业总览 · 卡片 | 行业名 | `/industries/<slug>/` | — |
| 行业详情 · 主 CTA | 获取 `<行业>` 报价 | `/contact/` | `?industry=<slug>` |
| 行业详情 · 产品表行 | 查看详情 | `/products/<slug>/` | — |
| 产品详情 · 主 CTA | 询价 `<产品名>` | `/contact/` | `?product=<slug>` |
| 产品详情 · 相关产品 | 产品名 | `/products/<slug>/` | — |
| 关于我们 · 底部 | 获取报价 | `/contact/` | — |
| 质量与认证 · 底部 | 获取报价 | `/contact/` | — |
| FAQ · 底部 | 还有问题？直接问我们 | `/contact/` | — |
| 联系页 | 提交询盘 | 表单提交 | — |
| 联系页 · 备选 | 发邮件 / WhatsApp | `mailto:` / `https://wa.me/` | 预填主题 |
| 404 | 返回首页 | `/` | — |
| 隐私政策 | 无 CTA | — | — |

**页头常驻 CTA**：全站页头右侧固定一个「获取报价」按钮（`nav.cta` → `nav_cta` 指向的页面）。移动端页头保留该按钮（图标 + 短文案），不藏进汉堡菜单——**转化入口不能被折叠**。

### 6.3 漏斗与摩擦点

| 步骤 | 访客状态 | 摩擦点 | 削减措施 |
|---|---|---|---|
| 1. 落地 | 「这家公司卖什么？靠谱吗？」 | 首屏信息过载或空洞；不知道有没有自己要的产品 | 首屏 H1 一句话说清「卖什么 + 给谁」；信任条只放 3–4 项**可验证**事实（来自 `site.facts`，占位时不显示假数字）；行业卡片 7 个全列出，5 秒内可对号入座 |
| 2. 定位行业 | 「有没有我这个行业的货？」 | 行业分类与他的叫法不一致；需要逐页翻找 | 行业名用采购方通用叫法而非内部术语；每个行业卡片标该行业产品数；产品页与行业页双向互链 |
| 3. 评估产品 | 「规格对不对？能不能出文件？」 | 找不到规格表；没有 COA/MSDS；不知道起订量 | 详情页固定 6 项关键属性速览 + 完整规格表；`documents[]` 为空时明确写「可按需提供」而非留空；MOQ / 包装 / 保质期 / 等级四项始终展示 |
| 4. 建立信任 | 「是不是贸易公司冒充工厂？」 | 资质空白；无地址无联系方式 | 质量与认证页（仅在有真实认证时渲染认证清单）；关于页的能力与出口市场；页脚固定地址与邮箱。**宁可留空，不可编造** |
| 5. 决定询价 | 「值不值得花时间填表？」 | 不知道填完多久有回音；怕被骚扰 | 联系页「提交后会发生什么」3 步 + 响应时效说明（有真实数据时用 `{{site.facts.lead_time}}`）；consent 文案明确「仅就本次询盘联系」 |
| 6. 填表 | 「要填多少？」 | 字段太多；不知道哪些必填；产品要重新选一遍 | **必填仅 5 项**（name / company / country / email / message）+ consent 勾选；其余全部选填并标 `(optional)`；从产品页进入时产品已预选；选填项给 placeholder 示例（如 `25 MT / 1 FCL`） |
| 7. 提交 | 「提交成功了吗？」 | 提交后无反馈；失败提示看不懂 | 成功区块明确可见 + 焦点移入 + 列出后续 3 步；失败时逐字段定位 + 保留已填内容 + 给出邮箱作为备选 |
| 8. 等待回复 | — | 提交后石沉大海 | 表单 `_subject` 与 `_lang` / `_source_industry` 隐藏字段帮助销售快速分拣，缩短首次响应时间 |

### 6.4 转化路径上的技术保障

| 保障 | 措施 |
|---|---|
| 入口不被折叠 | 页头 CTA 常驻，移动端不收进汉堡菜单 |
| 预填免重复 | 产品页/行业页 CTA 携带 URL 参数（§5.6.7） |
| 表单不丢数据 | 校验失败时保留全部已填内容；网络失败时不清空 |
| 失败有兜底 | 任何失败态都同时展示销售邮箱 |
| 无 JS 可用 | 表单原生 POST 兜底（§5.6.4） |
| 语言不中断 | 语言切换器保持同一页面，不把访客踢回首页 |

---

## 7. 技术方案

### 7.1 技术选型与理由

| 项 | 选择 | 理由 |
|---|---|---|
| 生成方式 | **零依赖静态生成**：自写 Node 构建脚本 + JSON 数据/语言包 → 纯静态 HTML | ① 内容为低频变更的产品目录，静态化后无运行时故障面；② 当前 315 个内容页、316 个 HTML（含根 404），静态生成天然支持；③ 零 npm 依赖 = 零供应链风险、零构建环境差异，任何装了 Node 22 的机器都能构建；④ 产物是纯 HTML，SEO 与可访问性最好 |
| 运行时 | Node.js 22，ESM（`.mjs`），仅用内置模块 `node:fs` `node:path` `node:url` `node:crypto` | 约束明确不引入第三方框架；内置模块足以完成文件读写、路径处理、内容哈希 |
| 模板机制 | **JS 模板字符串函数**（每个页面类型一个导出函数），不自研模板 DSL | ① 无需写解析器，零依赖；② 天然支持循环、条件、转义；③ 错误栈直接指向源码行，调试成本最低；④ 模板与构建脚本同语言，无需额外学习成本 |
| 样式方案 | **原生 CSS + CSS Custom Properties + `@layer`**，无预处理器 | 零依赖约束下不引入 Sass/PostCSS；设计令牌通过 CSS 变量由 `design-spec.md` 提供，全站唯一样式来源；`@layer` 保证覆盖顺序可控 |
| 脚本 | **原生 JS，单文件，按需加载**（仅导航、表单、语言切换用） | 页面主体不依赖 JS 即可完整阅读（SEO 与无障碍要求）；FAQ 折叠用原生 `<details>`，零 JS |
| 图标与插画 | **内联 SVG / SVG sprite**，无位图 | 视觉方向为抽象晶体/粉末颗粒图形，SVG 天然适配；体积小、任意缩放、可用 `currentColor` 跟随主题 |
| 字体 | **系统字体栈，零 webfont** | ① 消除 FOIT/FOUT 与 CLS；② 阿拉伯语/日语/韩语系统字体覆盖良好；③ 零第三方请求。RTL 字体回退栈由设计规范给出 |
| 数据库 | **不需要** | 无用户数据、无动态内容；询盘经自建函数转发为邮件，函数**不写库、不落盘** |
| 托管平台 | **EdgeOne Pages（默认推荐）** | ① 团队已有连接器，最快上线；② 全球加速覆盖日韩/中东/南美/欧美/大洋洲目标市场；③ 自动 HTTPS。**若主理人选择 Cloudflare Pages，配置差异见 §7.7** |
| 域名与 HTTPS | 域名由用户提供（`{{WEBSITE}}`）；HTTPS 由平台自动签发与续期；HTTP → HTTPS 301；apex → www 301 | 平台托管证书免运维；www 为主域便于后续 CDN 与子域规划 |
| 表单服务 | **自建无状态函数 `cloud-functions/api/inquiry.js` + Resend HTTP API 发信** | ① 零 npm 依赖不变（只用 Web 标准 fetch）；② 边缘运行时不支持裸 TCP，**不能直连企业邮箱 SMTP**，HTTP API 是唯一可行路径；③ 发信地址仍显示为自有域名 `info@e-dochem.com`；④ 不引入第三方表单服务的域名，**CSP 攻击面比第三方方案更小**。契约见 §5.6.8 |

### 7.2 构建脚本职责划分

构建脚本位于 `src/build/`，按职责拆模块。**每个模块只做一件事**，便于定位错误。

| 模块 | 职责 |
|---|---|
| `load.mjs` | 读取 `content/` 下全部 JSON；解析失败给出文件路径与位置 |
| `validate.mjs` | 执行 §5.8 全部校验；收集**全部**错误后统一输出（不遇错即停），按「文件 → 字段路径 → 原因 → 允许值」格式 |
| `i18n.mjs` | 语言包索引（按 key 取值）、`{{site.*}}` / `{{link:*}}` 令牌解析、五语键集合比对、缺失键报错 |
| `dict.mjs` | 枚举值 → 各语言显示文本的查表；缺项报错 |
| `routes.mjs` | 路由解析与 URL 构造（语言前缀 + 路由模板 + 尾斜杠）；生成全站 URL 清单 |
| `render.mjs` | HTML 转义、属性序列化、文本格式化（`\n` → `<br>`）、`is-tbd` 包裹 |
| `layout.mjs` | 全站骨架：`<head>`（TDK/canonical/hreflang/og/JSON-LD）、页头、页脚、skip link、语言切换器 |
| `pages/*.mjs` | 每种页面类型一个渲染函数：home / products / product-detail / industries / industry-detail / about / quality / faq / contact / privacy / notfound |
| `seo.mjs` | 生成 `<head>` 内容、`sitemap.xml`、`robots.txt` |
| `schema.mjs` | 按 `site.schema.pages` 生成 JSON-LD |
| `assets.mjs` | 拷贝静态资源、生成带内容哈希的 CSS/JS 文件名 |
| `report.mjs` | 产出 `reports/` 下三份报告 |
| `build.mjs` | 入口：编排上述模块、清理输出目录、写入 `dist/`、打印摘要 |

### 7.3 构建命令约定

| 命令 | 行为 | 产物目录 |
|---|---|---|
| `npm run build` | 正式构建（读取 `site.flags` 决定模式） | `dist/` |
| `npm run build:preview` | 预览构建：强制 `show_tbd_placeholder=true`、允许空数据区块渲染骨架 | `dist-preview/` |
| `npm run check` | 只跑校验，不产出文件（改内容后快速自查） | 无 |
| `npm run serve` | 启动零依赖本地静态服务器（`src/serve.mjs`），端口 4173 | — |

**约定**：`package.json` 的 `dependencies` 与 `devDependencies` **必须为空**；`npm install` 应为 no-op。构建入口 `node src/build.mjs`，**构建期无需任何环境变量**（表单 endpoint 等公开配置来自 `content/site.json`）。

> **构建期为什么不用环境变量**：站点产物是纯静态的，所有进入页面的配置（含表单 endpoint）本身就会出现在前端 HTML 中，属于**公开信息**。把公开信息做成环境变量只会制造「构建环境依赖」，不带来任何安全收益。
>
> **但运行期需要环境变量（第十二批更正，此前的「站点不持有任何密钥」已作废）**：自建函数要调 Resend 发信，**必须持有 `RESEND_API_KEY`**。`RESEND_API_KEY` / `INQUIRY_TO_EMAIL` / `INQUIRY_FROM_EMAIL` 三个变量**只存在于 EdgeOne 控制台的函数运行环境中**，不写进代码、不写进 `content/`、不进仓库、不进构建产物。
>
> **分界线要记住**：**公开配置进 `content/site.json`（进仓库、随构建产出）；保密凭据进平台环境变量（不进仓库、不进产物）。** 漏配环境变量构建期发现不了，只在部署后以 500 暴露（见 §5.6.5）。

### 7.4 语言包注入机制

1. 构建期读取五份语言包，按顶层键白名单校验。
2. 渲染每个页面时，构造该页的「上下文」：当前语言、当前页面 key、当前页面 URL、五语 URL 映射表。
3. 文案取值统一走 `t(key)`；取不到 → 抛错（不静默回退到英文，避免漏译上线）。
4. `t()` 返回值再经令牌解析：`{{site.<路径>}}` → `site.json` 取值（HTML 转义）；`{{link:<key>}}` → 当前语言该页 URL。
5. **产物中不含任何运行时 i18n JS、不含语言包 JSON**。所有文案在构建期写入 HTML。理由：SEO 友好、零 JS 依赖、首屏无额外请求。

### 7.5 RTL 处理

| 方面 | 规则 |
|---|---|
| 文档方向 | `<html lang="ar" dir="rtl">`；`dir` 来自 `site.locales[].dir` |
| 布局 | **只用一份 CSS**，全部使用 CSS 逻辑属性（`margin-inline-start` / `padding-inline-end` / `inset-inline` / `border-inline-start` 等），禁止使用 `left` / `right` 物理属性做布局 |
| 少量方向覆盖 | 需要区分方向的规则统一放在 `[dir="rtl"]` 选择器下，集中在一个文件，便于审查 |
| 双向文本 | 数字、CAS 号、HS 编码、化学式、邮箱、电话、URL 等 LTR 内容用 `dir="ltr"` + `unicode-bidi: isolate` 包裹，避免在 RTL 上下文中被错误重排（如 `144-55-8` 变成 `8-55-144`） |
| 图标 | 方向性图标（箭头、面包屑分隔符、返回）使用 `transform: scaleX(-1)` 在 RTL 下镜像；非方向性图标（晶体、颗粒、行业图标）不镜像 |
| 表格 | 表格列序随 `dir` 自动翻转；表头对齐用 `text-align: start` |
| 表单 | 标签与输入框的排列随 `dir` 翻转；错误提示位置跟随 `inline-start` |
| 字体 | 阿拉伯语字体回退栈由设计规范给出；行高与字重在 `ar` 下单独调校（阿拉伯文需要更大行高） |
| 验收 | 全部 `ar` 页面在桌面与移动视口下人工过一遍：无横向滚动、无文字截断、无图标方向错误、无数字顺序错误 |

### 7.6 产物形态

```
dist/
├── index.html                     英文首页
├── 404.html                       全站 404（仅英文）
├── products/
│   ├── index.html
│   └── <product-slug>/index.html  ×46
├── industries/
│   ├── index.html
│   └── <industry-slug>/index.html ×8
├── guides/index.html
├── about/index.html
├── quality/index.html
├── faq/index.html
├── contact/index.html
├── privacy/index.html
├── es/  ar/  ja/  ko/             同上结构，各 63 页（英文另有根 404，共 64 页）
├── assets/
│   ├── app.<hash>.css
│   └── app.<hash>.js
├── images/
│   ├── brand/  icons/  abstract/  scenes/  og/
├── favicon.png
├── sitemap.xml
├── robots.txt
└── llms.txt
```

| 产物 | 约束 |
|---|---|
| HTML | 语义化标签；每页唯一 H1；`<head>` 内联关键 CSS 不做（保持单文件 CSS + 强缓存，避免首屏渲染阻塞） |
| CSS | **单文件** `app.<hash>.css`，`<hash>` 为内容哈希前 8 位；全站共享 |
| JS | **单文件** `app.<hash>.js`，仅交互必需；`<script defer>`；无第三方脚本 |
| 图片 | 图标与抽象图形使用 SVG；品牌、行业场景与 og:image 使用 PNG/JPG，并按设计规范压缩 |
| 缓存 | HTML：`Cache-Control: no-cache`（每次校验）；`/assets/*`：`public, max-age=31536000, immutable`（**文件名带内容哈希，内容变更即换名**）；`/images/*`：`public, max-age=86400, must-revalidate`（**文件名不带哈希，见下**）；`/favicon.png`：`public, max-age=604800` |

> **`/images/*` 不能用 `immutable`（v3 更正）**：本规格卡此前把 `/images/*` 与 `/assets/*` 一并写成 `immutable`，理由是「文件名带哈希，内容变更即换名」——**该前提对图片不成立**。实测 `dist/images/` 下现行品牌、场景与 og 图片文件名均**不带内容哈希**（如 `brand/logo.png`、`brand/logo-white.png`、`scenes/*.jpg`、`og/default-og.png`），只有 `/assets/` 下的 `app.<hash>.css` / `app.<hash>.js` 带哈希。按 `immutable` 配置的后果：**改 logo 或换 og:image 之后，访客一年内拿不到新图**（浏览器不会回源校验）。
>
> **裁决：采纳短缓存 `public, max-age=86400, must-revalidate`**，不为图片加内容哈希。理由：① 图片数量增长后，短缓存兼顾更新与重复访问；② 图片是**品牌与营销资产**，改图时换文件名会制造运营负担（旧文件名残留、外部引用失效、og:image 路径变更需同步全站 meta）；③ 加哈希要改构建脚本，当前无此必要。
>
> **将来若前端给图片加了内容哈希**，可改回 `immutable`，但需重新裁决——`immutable` 的前提是「内容变更即换名」，前提不成立时配 `immutable` 就是把用户的更新屏蔽一年。

### 7.7 部署配置（`deploy/`，本次只产出配置不部署）

**平台事实（v3 更正，部署侧实测核实）**：EdgeOne Pages **只读项目根目录的 `edgeone.json`**，`headers` / `redirects` / `rewrites` 是这个 JSON **内部的三个数组**。Cloudflare Pages / Netlify 那种独立的 `_headers` / `_redirects` 文件**在 EdgeOne 上完全不生效**——按原规格只产出 `deploy/headers` + `deploy/redirects` 会导致**响应头与重定向一条都不生效**（CSP 不下发 = 表单提交被静默拦截、缓存策略全失效）。

> **交付动作（硬性）**：主配置必须位于**项目根目录**，交付时执行 **`cp deploy/edgeone.json ./edgeone.json`**。放在 `deploy/` 下**不会被平台读取**——这是本批最易犯的交付错误：文件写了、语法对、校验过，但一条都不生效。

| 文件 | 职责 | 生效平台 |
|---|---|---|
| `deploy/edgeone.json` | **主配置（唯一生效）**：构建命令 `npm run build`、产物目录 `dist`、`nodeVersion`、**`headers` 数组**（9 条：缓存头 + 安全头）、**`redirects` 数组**（2 条）。**交付时 `cp deploy/edgeone.json ./edgeone.json`** | **EdgeOne Pages** |
| `deploy/headers` | **备用格式**：与 `edgeone.json` 的 `headers` 数组内容一致的 Cloudflare / Netlify 写法（`dist/_headers`） | Cloudflare Pages / Netlify |
| `deploy/redirects` | **备用格式**：与 `edgeone.json` 的 `redirects` 数组内容一致的 Cloudflare / Netlify 写法（`dist/_redirects`） | Cloudflare Pages / Netlify |
| `deploy/optional/edgeone.hsts.json` | **历史可选片段**：HSTS；当前正式站已启用 `max-age=31536000`，现行状态见下方安全头与 §8.4 | EdgeOne（当前由正式站配置下发） |
| `deploy/optional/edgeone.www.json` | **可选片段**：apex → www 主域规范化。**第八批：主域方向已确定为 www（`canonical_base` = `https://www.e-dochem.com`），已具备启用条件**，部署侧正在合并进主配置 | EdgeOne（同上） |
| `deploy/verify-deploy.mjs` | 部署后实测脚本：尾斜杠、404 状态码、响应头、HTTP→HTTPS | — |
| `deploy/README.md` | 部署步骤、构建命令、缓存与重定向说明、**与规格的偏离清单**、回滚方式、环境变量清单（**只有变量名与用途，无值**） | — |

> **两份备用文件不是冗余**：它们让「换托管平台」变成**只换文件名与格式**的动作，规则内容不动。但**必须清楚 EdgeOne 部署时它们不参与生效**——`deploy/README.md` 已在两个文件头部写明。
>
> **平台约束（配置编写时必须遵守）**：① `nodeVersion` **只能填平台预装版本**（14.21.3 / 16.20.2 / 18.20.4 / 20.18.0 / 22.11.0 / 22.17.1 / 22.21.1 / 24.5.0 / 24.11.0）；本机 `v22.23.4` **不在列表内**，配置写 `22.21.1`（同属 Node 22，ESM 与内置模块用法一致）。② `headers` 上限 **30 条**、`redirects` 上限 **100 条**。③ `source` **最多含一个 `*`**，且 `*` 是 **URL 路径通配符，区分不了目录与文件**。

**安全头**：

| 头 | 值 | 状态 |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | 默认下发 |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | 默认下发 |
| `X-Frame-Options` | `SAMEORIGIN` | 默认下发（与 CSP `frame-ancestors 'self'` 并存，两者不冲突） |
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'self'` | 默认下发。**第十二批：端点改为同域相对路径 `/api/inquiry`，`connect-src` 与 `form-action` 均为 `'self'`，不再放行任何第三方域名** |
| `Strict-Transport-Security` | `max-age=31536000` | **当前正式站已启用**；不含 `includeSubDomains`，避免连带锁定尚未确认的子域 |

> **CSP 的 `form-action` 必须覆盖表单提交目标**，否则无 JS 兜底提交会被浏览器拦截。构建时从 `site.form.endpoint` 推导：`https://` 绝对地址 → 提取域名写入；**同域相对路径（当前 `/api/inquiry`）→ 写 `'self'`，不放行任何第三方域名**；占位状态 → 写占位值并发 W-CSP 警告。
>
> **`connect-src` 与 `form-action` 必须同源同值（v3 补记，主理人裁决）**：表单以 `fetch` 提交（`src/scripts/app.js` 的 `fetch(cfg.endpoint, {...})`），**缺 `connect-src` 指令时提交会被 CSP 直接拦截**——无 JS 兜底路径不受影响，但 JS 增强路径会静默失败（页面上看不出错误）。两条指令必须同源同值，改一条必须同时改另一条。
>
> **第十二批：`form-action 'self'` 比第三方方案更严格，是净收益而非让步。** 自建函数与页面同域，CSP 不再需要为外部表单服务开一个域名白名单——**少一个可被利用的外联目标**。反过来，端点若退回第三方服务，**必须同时**把该服务的域名写回 `connect-src` 与 `form-action` 两条指令，否则表单会被 CSP 静默拦死（JS 路径）或直接拒绝（无 JS 路径）。
>
> **实现陷阱（已在 `src/build/csp.mjs` 修复，勿回退）**：`new URL('/api/inquiry')` 会抛异常。早先缺相对路径分支时异常落进 `catch`，origin 被写成原始字符串，CSP 里出现 `form-action 'self' /api/inquiry` 这种**语法无效**的值——浏览器会忽略该指令，等于没有防护。

**HSTS 的历史启用约束与当前状态（v3 更正，第二十八批同步）**：

HSTS 一旦下发，**在 `max-age` 内无法安全撤销**；`includeSubDomains` 会**连带锁死所有子域**（包括尚未启用 HTTPS 的子域）。早期尚未绑定正式域名、尚未验证 HTTPS 时，默认不启用是正确约束。

**当前正式域名已绑定且 HTTPS 已验证，正式站响应头已启用 `Strict-Transport-Security: max-age=31536000`，不含 `includeSubDomains`。** 后续若要加入 `includeSubDomains`，仍须先确认全部子域均具备 HTTPS，并先用短 `max-age` 灰度；不得把早期可选片段中的默认配置误写成当前线上状态。

**缓存头**：

| 路径 | 值 | 理由 |
|---|---|---|
| `/`、`/*/`、`/*.html`、`/sitemap.xml`、`/robots.txt` | `no-cache` | HTML 每次校验，改文案后立即生效 |
| `/assets/*` | `public, max-age=31536000, immutable` | 文件名带内容哈希，内容变更即换名 |
| `/images/*` | `public, max-age=86400, must-revalidate` | **文件名不带内容哈希**（如 `brand/logo.png`、`brand/logo-white.png`、`scenes/*.jpg`、`og/default-og.png`），配 `immutable` 会让改 logo / 换 og 图后访客一年拿不到新图。**条件式说明：若将来给图片文件名加内容哈希，可改回 `immutable`**（前提是「内容变更即换名」成立） |
| `/favicon.png` | `public, max-age=604800` | 文件名固定、变更低频，一周缓存足够 |

**URL 规范化（v3 更正：尾斜杠补全在 EdgeOne 上做不了）**：

| 规则 | 状态 | 说明 |
|---|---|---|
| `/index.html` → `/` | **已配置**（301） | `redirects` 第 1 条 |
| `/*/index.html` → `/:splat/` | **已配置，需实测** | `*` 是否能跨 `/` 匹配（如 `/products/calcium-formate/index.html`）**未验证** |
| **尾斜杠补全**（`/products` → `/products/`） | **未配置，依赖平台** | 见下 |
| apex → www | **第八批：方向已确定为 apex → www，已具备启用条件** | `optional/edgeone.www.json`（`$host` → `$wwwhost`，301），部署侧正在合并进主配置。**方向与 `canonical_base` 一致**（`https://www.e-dochem.com`）；若方向填反，canonical / sitemap / hreflang 会全部指向被 301 走的地址 |
| HTTP → HTTPS | 平台自动，**需实测** | — |
| 404 返回 **404 状态码** | **未配置，依赖平台默认行为** | 见下 |

> **尾斜杠补全为什么做不了**：EdgeOne 的 `source` 最多含一个 `*` 且区分不了目录与文件——写 `/*` → `/:splat/` 会把 `/assets/app.<hash>.css` 重定向成 `/assets/app.<hash>.css/`，**直接打断全部 CSS / JS / 图片加载**；精确枚举当前需要 **315 条**（63 路由 × 5 语），而 `redirects` 上限是 **100 条**。
>
> **裁决：本规格卡删除「用重定向规则补全尾斜杠」的要求**，改为三条：
>
> 1. **依赖平台默认行为**（目录索引规范化）；
> 2. **以每页 `canonical` 兜底**——canonical 按规则全量指向自身语言版本（带尾斜杠；第二十八批实测 290/290，**第二十九批已重建实测 315 页全部通过**），搜索引擎只认 canonical 版本，重复内容风险被大幅收敛；
> 3. **部署后必须实测**——`deploy/verify-deploy.mjs` **已含相应断言**，逐个测 `/products`、`/about`、`/es/products`、`/ar/contact` 等无尾斜杠路径。
>
> **理由**：① 315 条 vs 100 条上限是**平台硬约束**，不是配置写法问题；② 用通配规则换来的「表面合规」会**打断全部静态资源加载**，代价远大于收益。
>
> **这不是「已确认没问题」，而是「未验证」**。回退顺序：① 控制台**规则引擎**是否支持更高上限或目录级匹配（**未验证，需实测**）；② 若平台返回 200 而非 301，靠 canonical 收敛并**在上线检查表中记为已知风险**。

> **404 状态码（部署后必测）**：不存在的路径**必须返回 404 状态码**，不得返回 200 + `404.html` 内容——后者会让搜索引擎**把错误页当正常页收录**。`src/serve.mjs` 本地预览行为正确，但**平台行为未验证、官方文档未写**。回退方案：EdgeOne 控制台「**规则引擎 → HTTP 应答**」或「自定义错误页面」把 `dist/404.html` 配成 404 响应体。

> **`headers` 多条规则的优先级（主理人裁决，v3 更正）**：EdgeOne **未文档化多条 `headers` 规则的优先级**——多条规则同时命中同一路径时，是合并、覆盖还是取最后一条，官方文档没有说明。当前配置**已通过让 `Cache-Control` 的路径互不重叠来规避**（`/*` 这条只放安全头、**不放 `Cache-Control`**，`Cache-Control` 分别挂在 `/`、`/*/`、`/*.html`、`/sitemap.xml`、`/robots.txt`、`/assets/*`、`/images/*`、`/favicon.png`）。
>
> **静态资源响应上的安全头缺失无安全影响**（CSP 与 `X-Frame-Options` **只对文档响应生效**，资源响应上这两个头不参与任何判定）。因此**不要求**断言 `/assets/*` 与 `/images/*` 上的安全头；必须断言的是 ① **文档响应**同时带安全头与 `Cache-Control`（脚本 `H-*` / `CSP-1..8` / `C-HTML` 已覆盖）② **各资源路径**的 `Cache-Control` 正确（`C-CSS` / `C-JS` / `C-IMG` 已覆盖）。**`headers` 多条规则的优先级本身仍未文档化**，若部署后实测发现**文档响应**的安全头被覆盖，则属**真实缺陷**，须回退到控制台规则引擎处理。

**若改用 Cloudflare Pages / Netlify**：把 `deploy/headers` / `deploy/redirects` 分别复制为 `dist/_headers` / `dist/_redirects`（**注意 `src/build.mjs` 当前不会把 `deploy/` 拷进 `dist/`，需手工复制或由前端加一步拷贝**）。规则内容不变；但**尾斜杠与 404 状态码需在新平台重新实测**，不要假定与 EdgeOne 表现一致。

### 7.8 完整目录结构树

```
/Users/shi/WorkBuddy/2026-12-16-19-06-41/
├── docs/                              # 规格与文档（本文档所在）
│   ├── site-spec.md                   # ← 本文档（requirement-architect）
│   ├── content-plan.md                # 内容策划书（content-strategist）
│   └── design-spec.md                 # 设计规范（ui-designer）
├── content/                           # 内容数据（content-strategist）
│   ├── site.json
│   ├── industries.json
│   ├── products.json
│   └── locales/
│       ├── en.json  es.json  ar.json  ja.json  ko.json
├── src/                               # 源码（frontend-engineer）
│   ├── build.mjs                      # 构建入口
│   ├── serve.mjs                      # 零依赖本地静态服务器
│   ├── build/                         # 构建模块（见 §7.2）
│   │   ├── load.mjs  validate.mjs  i18n.mjs  dict.mjs  routes.mjs
│   │   ├── render.mjs  layout.mjs  seo.mjs  schema.mjs
│   │   ├── assets.mjs  report.mjs
│   │   └── pages/
│   │       ├── home.mjs  products.mjs  product-detail.mjs
│   │       ├── industries.mjs  industry-detail.mjs
│   │       ├── about.mjs  quality.mjs  faq.mjs
│   │       ├── contact.mjs  privacy.mjs  notfound.mjs
│   ├── components/                    # 可复用区块（页头、页脚、面包屑、产品表、CTA 条…）
│   ├── styles/
│   │   ├── tokens.css                 # 设计令牌（由 design-spec.md 生成，全站唯一样式来源）
│   │   ├── base.css  layout.css  components.css
│   │   └── rtl.css                    # [dir="rtl"] 方向覆盖
│   ├── scripts/
│   │   └── app.js                     # 导航 / 表单 / 语言切换
│   └── assets/                        # 静态资源源文件
│       ├── brand/  icons/  abstract/  og/
├── dist/                              # 构建产物（不入 git）
├── dist-preview/                      # 预览构建产物（不入 git）
├── reports/                           # 构建报告（不入 git）
│   ├── tbd-report.txt  build-summary.txt  link-map.txt
├── deploy/                            # 部署配置（deploy-seo-engineer）
│   ├── edgeone.json                    # EdgeOne 主配置（唯一生效）
│   ├── headers  redirects              # Cloudflare / Netlify 备用格式（EdgeOne 不读）
│   ├── optional/                       # 可选片段：edgeone.hsts.json  edgeone.www.json
│   ├── verify-deploy.mjs               # 部署后实测脚本
│   ├── functions-inquiry.md            # 第十二批：函数部署、环境变量、部署后必测 6 项
│   ├── README.md
├── cloud-functions/                   # 第十二批新增：EdgeOne Pages Cloud Functions（Node.js 运行时，官方目录名）
│   └── api/
│       └── inquiry.js                  # 询盘端点 /api/inquiry，零依赖，契约见 §5.6.8
├── tools/                             # 辅助脚本（一次性核对、测试用，非构建链路）
├── package.json                       # dependencies / devDependencies 均为空
├── .gitignore                         # dist/ dist-preview/ reports/ node_modules/
└── README.md                          # 怎么跑、怎么改、怎么加页面
```

> **函数不属于构建产物**：`cloud-functions/` 由平台在部署时加载，**不经过 `npm run build`、不进 `dist/`**。因此 §7.2 的构建模块表不包含它，§5.8 的构建期校验也不覆盖它——**函数是唯一不受构建校验保护的服务端代码**，改它必须靠 `deploy/functions-inquiry.md` 里的部署后必测项验证。
>
> **函数目录名（2026-12-21 官方核实，非猜测）**：Cloud Functions（Node.js v20.x）的官方目录是 **`./cloud-functions/`**，文件即路由——`./cloud-functions/api/inquiry.js` → `/api/inquiry`；官方明确「只有导出 `onRequest` / `onRequestGet` 等 Handler 的文件才生成路由」，本文件第 213 行满足。**此前用 `node-functions/` 是错的（官方没有这个目录名），已改名。** 另一套 `/functions/` 属 Pages Functions（V8 边缘函数），本项目未采用。**尚待部署实测**的是「函数是否随 Git 自动构建被加载」——以 `curl -i https://www.e-dochem.com/api/inquiry` 返回 405 为准，见 `deploy/functions-inquiry.md`。

**落文件约定（硬性）**：

| 内容 | 位置 |
|---|---|
| 页面渲染逻辑 | `src/build/pages/` |
| 可复用 HTML 区块 | `src/components/` |
| 样式变量与全局样式 | `src/styles/`，`tokens.css` 是唯一样式来源 |
| 静态资源源文件 | `src/assets/`（构建时拷贝到 `dist/images/` 等） |
| 品牌/联系/导航/表单配置 | `content/site.json` |
| 行业结构数据 | `content/industries.json` |
| 产品结构数据 | `content/products.json` |
| 五语文案 | `content/locales/<lang>.json` |
| 部署配置 | `deploy/` |
| 询盘函数（服务端，唯一一处） | `cloud-functions/api/inquiry.js`（**不经构建、不进 `dist/`**） |

---

## 8. 性能 / 无障碍 / SEO 技术基线

以下为**上线前必须达标的技术指标**，由 deploy-seo-engineer 用 Lighthouse / 实际设备实测。任一「红线」项不达标 → 判定不可上线。

### 8.1 性能

| 指标 | 目标 | 红线 | 测量条件 |
|---|---|---|---|
| LCP | ≤ 1.8s | **≤ 2.5s** | Lighthouse 移动端 + 4G 节流 |
| CLS | ≤ 0.05 | **≤ 0.1** | 同上 |
| INP | ≤ 150ms | **≤ 200ms** | 同上 |
| FCP | ≤ 1.2s | ≤ 1.8s | 同上 |
| TTFB | ≤ 300ms | ≤ 600ms | 生产环境实测 |
| 单页 HTML 体积 | ≤ 50KB | ≤ 80KB | 未压缩 |
| CSS 总量 | ≤ 40KB（gzip ≤ 10KB） | ≤ 60KB | 单文件 |
| JS 总量 | ≤ 15KB（gzip ≤ 5KB） | ≤ 25KB | 单文件 |
| 首页总资源量 | ≤ 300KB | **≤ 1.5MB** | 含 HTML/CSS/JS/图片 |
| 单页请求数 | ≤ 6 | ≤ 10 | — |
| 第三方脚本 | **0 个** | 0 个 | 统计脚本属 P2，且需主理人批准 |

**实现要求**：

- 零 webfont、零第三方脚本、零 CDN 依赖（全部资源同域）。
- 图片全部 SVG；`og:image` 是唯一位图，且不参与首屏加载。
- 非首屏图片 `loading="lazy"` + 显式 `width`/`height`（防止 CLS）。
- CSS 单文件 + 内容哈希 + 强缓存；HTML 短缓存。
- 不做关键 CSS 内联（单文件 CSS + 强缓存在二次访问已足够，内联会破坏缓存一致性）。

### 8.2 无障碍（WCAG 2.1 AA）

| 项 | 要求 |
|---|---|
| 对比度 | 正文 ≥ 4.5:1；大号文字（≥18pt 或 ≥14pt 粗体）≥ 3:1；UI 组件与图形边界 ≥ 3:1 |
| 键盘 | 全站可纯键盘操作；焦点顺序与视觉顺序一致（RTL 下亦然）；焦点环始终可见且对比度 ≥ 3:1；提供 skip link |
| 语义 | 每页唯一 H1；H2→H3 不跳级；使用 `header` / `nav` / `main` / `footer` / `article` / `section` 地标；不为了字号好看而选错标签 |
| 链接与按钮 | 链接有可读文本（不用「点击这里」）；图标按钮有 `aria-label`；可点击区域 ≥ 44×44px |
| 图片 | 所有 `<img>` 有 `alt`；纯装饰 SVG 用 `aria-hidden="true"`；有意义 SVG 有 `role="img"` + `aria-label` |
| 表单 | 见 §5.6.6 |
| 动效 | 尊重 `prefers-reduced-motion: reduce`；无自动轮播、无强制滚动动画 |
| 颜色 | 不单靠颜色传达信息（错误提示同时有文字与图标） |
| 语言 | 语言切换器每项带 `lang` 属性；`ar` 页 `dir="rtl"` |
| 缩放 | 200% 缩放下不出现内容丢失或横向滚动 |
| 读屏 | 至少用 VoiceOver（macOS）走一遍「落地 → 找到产品 → 提交询盘」 |

### 8.3 SEO 技术基线

| 项 | 要求 |
|---|---|
| TDK | 每页 title / description 唯一且非空；长度符合 §5.5.7；不含 `[TBD]` |
| H1 | 每页唯一；H1 文案与 title 主词一致或高度相关 |
| canonical | 每页一条，指向自身语言版本，绝对 URL，带尾斜杠 |
| hreflang | 每页 5 条 + x-default，含自引用，五语互指，绝对 URL |
| sitemap | 含全部 315 个内容页；每条带五语 alternate；不含 404 与 draft |
| robots.txt | 声明 sitemap；不屏蔽任何语言目录 |
| URL | 语义化、小写、连字符、带尾斜杠；无查询参数参与内容（`?product=` 等仅用于预填，不改变页面内容） |
| 死链 | 站内链接 100% 可用；无重定向链 |
| **URL 规范化实测**（v3 新增，**上线前必测**） | ① 无尾斜杠路径（`/products`、`/about`、`/es/products`、`/ar/contact`）的响应：301 到带尾斜杠版本 **或** 平台返回 404——**若返回 200 则记为已知风险，靠 canonical 收敛**（§7.7）；② `/*/index.html` 通配是否跨 `/` 匹配；③ HTTP → HTTPS 是否生效；④ **不存在的路径必须返回 404 状态码，不得返回 200 + `404.html` 内容**（否则搜索引擎会把错误页当正常页收录） |
| 结构化数据 | 按 `site.schema.pages` 注入；用 Google 富媒体测试工具校验全部通过；JSON-LD 内无 `[TBD]` |
| 分享卡 | `og:title` / `og:description` / `og:image`（≥1200×630）/ `og:url` / `og:locale` / `og:locale:alternate` / `twitter:card` 齐全；上线后实际发一次链接确认预览正常 |
| 渲染 | 页面正文不依赖 JS（静态生成，天然满足） |
| 404 | 自定义 404 页，有回首页入口 |
| 移动端 | 移动优先索引友好：viewport 正确、无横向滚动、触控目标达标 |
| 多语言 | 不做自动语言跳转；不使用 `noindex` 屏蔽任何语言版本 |

**结构化数据落点**（沿用 `site.schema.pages`，本文确认）：

| 页面 | JSON-LD 类型 |
|---|---|
| 首页 | `Organization` + `WebSite` |
| 产品中心 | `CollectionPage` + `ItemList` + `BreadcrumbList` |
| 产品详情 | `Product` + `BreadcrumbList` |
| 行业总览 | `CollectionPage` + `ItemList` + `BreadcrumbList` |
| 行业详情 | `CollectionPage` + `BreadcrumbList` |
| 关于我们 | `AboutPage` + `BreadcrumbList` |
| 质量与认证 | `WebPage` + `BreadcrumbList` |
| FAQ | `FAQPage` + `BreadcrumbList` |
| 联系 | `ContactPage` + `BreadcrumbList` |
| 隐私政策 | `WebPage` |

**Organization 节点（第二十九批恢复口径）**：首页 `Organization` 的 `description` 与 `knowsAbout` **恢复 `Food additives`**（对应恢复的 `food-additives` 行业与 7 条食品归属产品），其余 GEO 实体约束不变——不虚构认证、客户、成立年份与社交链接；`description` 继续明确「A trading supplier, not a manufacturer」。JSON-LD 内容页共 **315 页**，**含占位为 0**（正式模式 V27 守卫）。

**Product 节点注意事项**：

- **不输出 `offers` / 价格**。理由：站点不报价，输出价格必然是假数据。缺少 `offers` 会失去价格富媒体展示，但这是正确取舍。
- `name` / `description` / `category` 必填；`sku` 用 CAS 号（**CAS 为 `[TBD]` 时省略该字段**，不输出假值）。
- 规格项用 `additionalProperty`（`PropertyValue`）输出，名称与值来自 `dict.spec_item` 与 `products.json`；值为 `[TBD]` 的项**整项省略**。

### 8.4 安全与合规基线

| 项 | 要求 |
|---|---|
| 密钥 | 代码与产物中无硬编码密钥 / Token（本站本就不需要任何密钥） |
| 第三方资源 | 零第三方脚本；零外部字体；零外部图片。唯一外部交互是表单 POST |
| 隐私 | `/privacy/` 页存在且与实际收集行为一致；表单 consent 必勾并链接隐私政策 |
| 数据最小化 | 表单只收 10 个业务字段；不收集 IP、UA、Cookie（除非启用统计，属 P2） |
| 备案 | 若目标市场含中国大陆且服务器在中国大陆，页脚放备案号；否则留空 |
| **HSTS**（v3 更正，第二十八批同步） | **当前正式站已启用 `max-age=31536000`，不含 `includeSubDomains`**。后续若增加 `includeSubDomains`，须先确认全部子域 HTTPS 并用短 `max-age` 灰度；HSTS 在长缓存期内无法安全撤销（§7.7） |
| **响应头生效性**（v3 新增，**上线前必测**） | 用 `curl -I` 抽测首页与一个产品页：确认 CSP / `X-Content-Type-Options` / `Referrer-Policy` / `X-Frame-Options` **确实下发**。EdgeOne 只读 `edgeone.json`，独立 `headers` / `redirects` 文件不生效——**配置交付了不等于生效**（§7.7） |
| 部署前 | 确认 `reports/tbd-report.txt` 为空、`flags.show_tbd_placeholder=false`、`flags.sample_product_list=false` |

---

## 9. 待用户提供数据清单

**占位规则（三类）**：

| 类别 | 规则 | 缺失时的页面表现 |
|---|---|---|
| **A · 结构性必填**（slug、order、枚举、语言包文案、SEO 文案） | 不允许缺失，缺失即构建失败 | 不产出页面 |
| **B · 事实型数据**（规格数值、CAS、HS、认证、产能、交期等） | 用 `[TBD]` 占位 | 占位模式下显示 `[TBD]` 文本并加 `is-tbd` class，计入 `reports/tbd-report.txt`；对应**整块无数据**的区块（如认证清单）在正式构建中隐藏 |
| **C · 品牌与联系配置**（品牌名、邮箱、电话、域名、表单 endpoint） | 用 `{{UPPER_SNAKE}}` 占位 | 占位模式下显示占位文本并计入报告；**正式构建下 `contact.email` 与 `form.endpoint` 仍为占位 → 构建失败**。**第十二批：`form.endpoint` 已回填 `/api/inquiry`，`contact.email` 亦已回填，本类占位已清空** |

**剩余占位符现状（第八批，2026-12-16 用户已提供第一批真实数据）**：

| 项 | 状态 | 说明 |
|---|---|---|
| `seo.canonical_base` / `contact.website` | **已回填** `https://www.e-dochem.com` | V23 现已真实生效；**V24 从「占位跳过」转为实际校验**；主域方向确定为 **www** |
| `flags.show_tbd_placeholder` | **保持 `true`** | 下列占位未清空前不得改为 `false`（V27 会在正式模式下阻断） |
| `contact.phone` | 仍为 `{{PHONE}}` | 联系页该项不渲染 |
| `contact.address` | 仍为 `{{ADDRESS}}` | 联系页、页脚、JSON-LD 显示占位 |
| `form.endpoint` | 仍为 `{{FORM_ENDPOINT}}` | **正式构建阻断（V28）**；同时触发 W-CSP |
| `facts`（10 项） | 全部 `[TBD]` | 首页信任条、FAQ 等处用 `{{site.facts.*}}` 令牌 |
| `hs_code`（30 条） | 全部 `[TBD]` | **用户明确「先不用展示」** → 按 §5.4.4 **整列隐藏**（产品表与属性区均不渲染 HS），语言包标签键保留 |
| `certifications` | **空数组** | **用户明确「认证暂无」** → 质量页认证区块整块不渲染（W09 提示） |
| `moq`（30 条） | **第八批改为枚举**，不再是 `[TBD]` | 用户已提供「其他产品 MOQ 是 20GP」→ `20gp`；**注意 `[TBD]` 会撞 V07**，个别未定产品用显式占位枚举 `tbd`（§5.4.3） |

**剩余占位符现状（第二十九批更新，2026-12-28）** —— 上表是第八批快照，**保留原文不改**；当前磁盘现状如下：

| 项 | 现状 | 说明 |
|---|---|---|
| `flags.show_tbd_placeholder` | **已改为 `false`（正式模式）** | **第二十九批正式模式已重建并通过公网验收（提交 `bedf3ec`）**：本地构建引自 `reports/build-summary.txt`（前端构建）——阻断 **0**、HTML **316**、sitemap **315**、警告 **195**、占位 **53**、CSS `app.b1b72365.css`；315 页 canonical 与 JSON-LD 均无占位。第二十八批实测 291 / 290 / 178 仅作当时记录 |
| **第 29 批公网验收** | ✅ **已通过**（提交 `bedf3ec`） | `/tmp/verify-v29-public.mjs` **failureCount=0**：五语首页 **5/5** 含新 H1 `Your Spec. Our Standard.`、`20+` / `150+`、四步流程、8 场景卡（含 `food-additives.jpg`）、无 `quality-inspection.jpg` / `inspection-band`；en `Organization.knowsAbout` 含 `Food additives`；**40/40** 行业页计数与 67 行目录正确；**20/20** 恢复产品页 200；sitemap **315**、llms.txt **46 产品**、CSS `app.b1b72365.css`、CSP 完整、HSTS `max-age=31536000` |
| `form.provider` / `form.endpoint` | **已回填** `"edgeone-functions"` / `"/api/inquiry"` | 端点由第三方服务改为自建函数，见 §5.6.8；V28 / W-CSP 对表单端点已不触发 |
| `contact.phone` | **已回填** `+86 153 0165 8758` | 与 `contact.whatsapp` 同号 |
| `contact.email` | **已回填** `info@e-dochem.com` | V28 对该字段已不触发 |
| `contact.address` | **已回填** `Building 78, No. 4399 Wusi Road, Haiwan Town, Fengxian District, Shanghai, China` | 2026-12-18 用户裁决用「78 幢 + 海湾镇」版本 |
| `brand.legal_name` | **已回填** `Shanghai E-DO International LLC` | 首字母大写（用户 12-18 裁决），非全大写 |
| `hs_code`（46 条） | 仍为 `[TBD]` | **用户明确「先不用展示」** → 整列隐藏，**不可见、不阻断** |
| `contact.channels.hours_value` | 仍为占位（5 语） | 条件渲染，**整行不输出**；待用户提供营业时间文案 |
| `social[]`（2 条） | 仍为占位：`{{LINKEDIN_URL}}`、`{{WECHAT_URL}}` | `isPlaceholder()` 守卫跳过，**不渲染死链**。WhatsApp 号码本身已在 `contact.whatsapp` 回填，页面上的 WhatsApp 入口走 `contact.whatsapp` 而非 social 链接；**真正缺的只有 LinkedIn 公司主页与微信号链接配置** |
| `certifications` | 空数组 | 用户明确「认证暂无」→ 质量页认证区块整块不渲染 |
| `facts` | 全部已回填 | 2026-12-17 起陆续回填出口地区、产能、员工数、交期等；以当前 `site.json` 为准 |

> **剩余 53 处占位全部对访客不可见**：46 处 `hs_code`（整列隐藏）+ 5 处 `hours_value`（整行不输出）+ 2 处 `social`（守卫跳过）。这是「已交付但未填」而非「带洞上线」——正式模式构建产物中含 `[TBD]` 的页面数为 **0**、含 `{{UPPER_SNAKE}}` 的为 **0**、**315 个内容页**的 JSON-LD 含占位为 **0**。

### 9.1 品牌与联系（类别 C，最高优先级）

| 勾选 | 数据项 | 出现在哪 | 现状（第十二批核对） | 影响 |
|---|---|---|---|---|
| ☑ | 品牌简称 `brand.name` | 页头、页脚、og | 已回填 `EDO` | 全站可见 |
| ☑ | 法定全称 `brand.legal_name` | 页脚版权、consent 文案、JSON-LD | 已回填 `Shanghai E-DO International LLC`（**首字母大写**，2026-12-18 用户裁决，非全大写） | 合规相关 |
| ☑ | 品牌简称（短名）`brand.short_name` | 移动端页头 | 已回填 `EDO` | 移动端 |
| ☑ | Logo（PNG，浅色底）`brand.logo` | 页头 | 已就位，产物中存在 `dist/images/brand/logo.png` | 全站 |
| ☑ | Logo（PNG，深色底）`brand.logo_dark` | 页脚 | 已就位，产物中存在 `dist/images/brand/logo-white.png` | 页脚 |
| ☑ | Favicon `brand.favicon` | 浏览器标签 | 已就位，产物中存在 `dist/favicon.png` | 浏览器标签 |
| ☑ | **官网域名** `seo.canonical_base` | 全站 canonical / hreflang / sitemap | **第八批已回填 `https://www.e-dochem.com`**（主域方向 www）。V23 / V24 现已真实生效 | SEO 致命 |
| ☑ | **销售邮箱** `contact.email` | 联系页、页脚、失败兜底 | 已回填 `info@e-dochem.com`；**V28 对该字段已不触发** | 转化致命 |
| ☑ | 电话 `contact.phone` | 联系页、页脚 | 已回填 `+86 153 0165 8758`（与 WhatsApp 同号） | 备选转化 |
| ☑ | WhatsApp `contact.whatsapp` | 联系页、页脚 | 已回填 `+86 153 0165 8758` | 备选转化 |
| ☑ | 地址 `contact.address` | 联系页、页脚、JSON-LD | 已回填 `Building 78, No. 4399 Wusi Road, Haiwan Town, Fengxian District, Shanghai, China`（2026-12-18 用户裁决用「78 幢 + 海湾镇」版本） | 信任 |
| ☐ | 营业时间 `contact.channels.hours_value` | 联系页 | **仍缺（5 语全为 `[TBD]`）**；条件渲染整行不输出，访客看不到占位 | 低 |
| ☑ | **表单 endpoint** `form.endpoint` | 联系页表单 | **第十二批已回填 `/api/inquiry`**（自建函数，同域相对路径）。V28 / W-CSP 已不触发。**此前「第三方表单服务 + `{{FORM_ENDPOINT}}`」的方案作废** | 转化致命 |
| ☑ | **表单发信环境变量**（`RESEND_API_KEY` / `INQUIRY_TO_EMAIL` / `INQUIRY_FROM_EMAIL`） | — | **已在 EdgeOne 配置，密钥不入库**；函数端点已随正式站部署并通过第 29 批公网验收（提交 `bedf3ec`）。浏览器提交与 `info@e-dochem.com` 实际收信仍需用户做一次端到端确认 | 转化致命 |
| ☐ | 社交链接 `social[]` | 页脚 | **LinkedIn 与 WeChat 外链配置仍为占位**，守卫跳过不渲染死链；微信号 `edochem` 已通过 `contact.wechat` 展示，不依赖 WeChat 外链 | 低 |
| ☐ | 备案号 `legal.icp` | 页脚 | 空串，不渲染 | 合规（视地区） |

> **本表与「剩余占位符现状」表的分工**：上表逐项给现状与影响，供上线前逐条勾；「剩余占位符现状」表给全局快照。**两表都不得写成「已完成」而掩盖缺口**——目前内容侧仍缺营业时间文案与 LinkedIn / WeChat 外链配置；EdgeOne 环境变量已配置，但表单浏览器提交、邮件送达与垃圾邮件文件夹检查仍待用户做一次真实端到端验收。

### 9.2 公司事实与商务条款（类别 B）

| 勾选 | 数据项 | 出现在哪 | 当前状态 |
|---|---|---|---|
| ☑ | 出口市场 `facts.export_countries` | 首页信任条、关于页 | 已回填八大出口区域；首页数字条另按已确认口径展示 `30+` 个国家/地区 |
| ☑ | 年产能 `facts.annual_capacity` | 关于页 | 已回填 `20000` 吨 |
| ☑ | 员工人数 `facts.employees` | 关于页 | 已回填 `5-15` 人 |
| ☑ | 常规交期 `facts.lead_time` | 联系页响应时效、产品页采购流程 | 已回填 `7`；页面按「大部分产品现货，款到后约一周」表述 |
| ☑ | 样品政策 `facts.sample_policy` | FAQ、产品页 | 已回填免费提供样品检测 |
| ☑ | 付款方式 `facts.payment_terms` | FAQ、联系页 | 已回填 `T/T, L/C at sight` |
| ☑ | 支持的贸易术语 `facts.incoterms` | FAQ、联系页 | 已回填 `EXW, FOB, CFR, CIF` |
| ☑ | 主要装运港 `facts.main_ports` | 关于页、FAQ | 已回填上海、青岛、宁波、天津 |
| ☑ | 常规起订量 `facts.moq_default` | FAQ | 已回填 `20GP`；钼酸钠按产品数据单独为 1 吨 |

> `facts.founded_year` 已于第十六批从键白名单、配置与页面中移除，**无需提供、全站不展示公司成立年份**；创始人 Mr Wang 近 20 年从业经验只归属个人/团队，不写成公司历史。

### 9.3 认证与资质（类别 B）

| 勾选 | 数据项 | 出现在哪 | 缺失时页面如何占位 |
|---|---|---|---|
| ☐ | 认证清单（名称 / 编号 / 发证机构 / 有效期 / 范围） `certifications[]` | 质量页、首页质量摘要 | **数组为空 → 认证区块整块不渲染**（不留空壳、不写「暂无认证」） |
| ☐ | 认证证书扫描件 `certifications[].document` | 质量页下载 | 该条不渲染下载链接 |
| ☐ | 检测能力说明（可检项目、检测设备） | 质量页 | 用通用流程描述，不编造设备型号 |
| ☐ | 批次追溯方式 | 质量页 | 用通用描述，不编造系统名称 |

> **红线**：ISO / HACCP / Halal / Kosher / GMP / REACH 等任何认证，**在用户提供证书编号前一律不得出现在页面上**。宁可整块不渲染，也不得写「已通过 ISO 9001」这类无据表述。

### 9.4 产品数据（类别 B，46 条逐条核对）

现行 `content/products.json` 含 **46 个 published 产品**，`flags.sample_product_list` 为 `false`。原源文档产品来自 TDS-SDS-2026-01 Rev 1.0，后续新增与恢复产品按各批有效资料录入；以下为仍需用户确认或回填的项：

| 勾选 | 数据项 | 出现在哪 | 缺失时页面如何占位 |
|---|---|---|---|
| ☑ | **46 条产品清单确认**（是否全部为在售产品、是否有应下架项） | 全站 | 第二十八批按用户清单完成新增与下架，第二十九批恢复 4 个食品产品（order 43–46）；后续再调整需重新确认 |
| ☑ | **每条产品的行业归属确认**（`industries[]`，1–3 个，第一个为主行业） | 行业页产品表、产品页 chip 组 | 第二十九批已由用户清单确认 8 行业、67 条跨行业展开；后续调整需重新确认，错判会让采购方在错误的行业页找不到货 |
| ☐ | 每条产品的五语名称 | 产品页 H1、表格、表单下拉 | 语言包缺失 → 构建失败（类别 A） |
| ☐ | CAS 号复核（46 条已录入，含多值写法） | 产品页、产品表、JSON-LD | 已录入；**需用户逐条复核**；多值写法需确认是否保留括号说明 |
| ☐ | **HS 编码（46 条全部缺失）** | 产品页、产品表 | 全部 `[TBD]` → **触发 §5.4.4，HS 列整列隐藏**。需用户确认位数口径（6 / 8 / 10 位）后回填 |
| ☐ | 外观枚举确认（含黑色颗粒、灰黑块状等非白色项） | 产品页、产品表 | 已按源文档录入；需确认枚举 code 与 `dict` 文案。**抽象图形不参与外观表达**（§5.4.3 v3 裁决） |
| ☐ | 等级枚举确认（多等级产品的主等级选择） | 产品页、产品表 | 已按源文档录入；**主等级选择需用户确认**（影响首页与表格的默认展示） |
| ☐ | 规格项限值与检验方法（每条 5–10 项） | 产品页规格表 | 原源文档可映射产品按 Specification 与 Test method 列录入；后增产品须按实际报价 / 批次 COA 复核，**并需用户确认限值是否可公开** |
| ☐ | 包装短文案与完整描述（语言包） | 产品表、产品页 | 语言包缺失 → 构建失败（类别 A） |
| ☐ | 起订量 MOQ（46 条已录入） | 产品页、产品表 | 当前 45 条为 `20gp`、`sodium-molybdate` 为 `one_tonne`；需用户复核是否存在其他例外，不得再写成全部 `[TBD]` |
| ☐ | 保质期（源文档有真实值，含英文叙述） | 产品页 | 已录入；建议在语言包提供本地化覆盖 |
| ☐ | 应用场景（每条 3–5 项，五语） | 产品页 | 语言包缺失 → 构建失败（类别 A） |
| ☐ | 产品缩略图（**可选**） | 产品页 | 无图时使用抽象图形，**抽象图形不表达产品颜色**——统一用品牌色与中性色描边，**不得按 `appearance` 着色、不得画成白色晶体**（§5.4.3 v3 裁决）。外观信息由 `dict.appearance` 文字承担 |

### 9.5 内容与合规文本（类别 B/A）

| 勾选 | 数据项 | 出现在哪 | 缺失时页面如何占位 |
|---|---|---|---|
| ☐ | 公司简介（真实表述） | 关于页 | 用不含数字与资质的通用表述，标注 `[TBD]` 处 |
| ☐ | 出口市场分布（可公开的） | 关于页 | 用目标市场区域名（不含客户名与份额） |
| ☐ | 隐私政策文本（数据控制者、保存期限、用户权利） | 隐私页 | 用通用模板，**控制者名称用 `{{site.brand.legal_name}}` 令牌** |
| ☐ | FAQ 真实答案（8–12 条） | FAQ 页、首页、行业页 | 涉及数字与条款的答案用 `{{site.facts.*}}` 令牌 |
| ☐ | og:image 品牌图（1200×630） | 全站分享卡 | 用占位图（抽象图形 + 品牌名），上线前替换 |

### 9.6 明确不需要用户提供的数据（及理由）

| 数据 | 为什么不需要 |
|---|---|
| **COA 的 Typical result（典型值）** | 源文档 §3.3 声明典型值是行业参考数字、不构成对任何批次的保证；用户已决定不公开。**写入任何字段都属违规**（§5.4.6） |
| 客户名单 / 客户 logo / 案例 | 未公开的客户信息涉及商业秘密与合规风险；编造即造假 |
| 工厂实拍照片 | 本次视觉方向明确禁止虚假工厂照；用户若提供真实照片可作为 P2 增强 |
| 产品价格 | 化工品价格随量与目的地波动，页面报价必然失真 |
| 员工姓名与照片 | 隐私风险，且对 B2B 采购决策无实质影响 |

### 9.7 数据来源与合规待办（v2 新增）

**数据来源**：`content/source/product-technical-documentation-en.md` —— 用户提供的技术文档 **TDS-SDS-2026-01 Rev 1.0**（2026 年 12 月版，下一次评审：标准更新时）。含 28 个产品的 COA 规格摘要与 16 节 GHS 格式 SDS。

**源文档 §3.2「发布前清单」中尚未完成的事项**（全部需用户处理，站点侧不得代为声称）：

| 勾选 | 待办项 | 源文档依据 | 站点侧约束 |
|---|---|---|---|
| ☐ | **SDS 正式版**：补公司名称 / 地址 / 电话 / 邮箱 / 网址到每个文档页眉 | §3.2 第 1 条 | SDS **不上线**；`documents[]` 中 `type: "msds"` 且 `status` 为 `template`/缺失 → 构建失败（V37） |
| ☐ | **SDS 第 1 节补 24 小时应急电话** | §3.2 第 2 条 | 同上 |
| ☐ | **SDS 由合格安全专业人员审核签字**，记录修订号与修订日期 | §3.2 第 6 条、§3.3 | **签字前不得以任何形式提供 SDS**；文档区块文案只能写「可按需提供」。签字后以 `status: "final"` 上线 |
| ☐ | **真实批次 COA**：用自有批次或第三方实验室数据替换 Typical result 列 | §3.2 第 3 条 | 典型值不公开；替换后的真实批次数据**由用户决定是否上线**（当前 `documents[]` 保持空数组） |

> **这两项到位前，页面不得提供任何 SDS 或批次 COA 下载**（v2 追加）。当前 46 个产品的 `documents[]` 全部为空数组，产品页文档区块只显示 `available_on_request` 文案，**不渲染卡片、不渲染计数、不渲染任何下载链接**。扩展 `documents[]` schema（§5.4.8）是为将来用户提供正式文件时不返工，**不是**为了现在放模板文件上线。
> 用户提供正式文件后：SDS 必须以 `status: "final"` 录入（`template` 会被 V37 阻断）；COA 若仍为模板，须以 `status: "template"` 录入并显示警告 chip，同时由内容侧人工确认文件内不含典型值（W16 提示）。
| ☐ | 运输分类（UN 号 / 类别 / 包装类别）按现行 IMDG Code 版次确认 | §3.2 第 4 条 | 站点不展示运输分类；确认结果供销售报价时使用 |
| ☐ | REACH 注册状态与欧盟进口商核实；SDS 需备目的地国家语言版本 | §3.2 第 5 条 | 站点不展示 REACH 声明；**在用户提供证据前不得写「REACH 已注册」** |
| ☐ | 食品 / 饲料 / 药用等级产品附相应注册或许可 | §3.2 第 7 条 | 在用户提供许可前，产品页**不得声称**某产品为食品级 / 饲料级 / 药用级（等级文案只描述源文档中的等级名称，不做合规声明） |

> **红线**：以上任一项未完成时，站点**不得**出现对应的合规声明。文档区块的「可按需提供」是一个**承诺**，其兑现责任在用户侧；上线前需用户确认该承诺可兑现。

---

## 范围建议（砍到哪层能上线）

**本次交付的完整范围** = §4.1 全部 P0（18 项）+ §4.2 中时间允许的 P1。

**若时间不足，按下列顺序砍，均不影响上线：**

| 砍掉 | 代价 | 页面数变化 |
|---|---|---|
| 第 1 档：全部 P1（F19–F26） | 少了筛选、文档下载、mailto 预填、WhatsApp、相关产品、行业 FAQ、多语言 og 图、站内搜索。**核心转化路径完整保留** | 不变（316） |
| 第 2 档：日语 + 韩语 | 只保留 en / es / ar。**语言按前缀独立生成，删语言只需从 `site.locales[]` 与 `content/locales/` 移除对应项，不影响其他语言**。日韩是目标市场，长期必须补回 | 316 → 190 |
| 第 3 档：隐私页（决策 1 若选不设） | 合规风险，**不建议砍**（表单收集个人数据 + 欧美目标市场） | 316 → 311 |
| **不可砍** | 五语中的 en / es / ar、询盘表单、SEO head、canonical/hreflang/sitemap、结构化数据、构建校验、RTL 支持 | — |

**最小可上线形态**：en + es + ar 三语、无 P1、无隐私页 = **187 个 HTML 页面**（62 × 3 + 1，含三语指南与根 404；sitemap 186）。但这已砍到合规边缘，仅在极端时间压力下使用。

---

## 最大风险

**HS 编码 46 条全缺、认证清单为空——站点在技术上可交付，46 条 MOQ 已录入（45 条 `20gp`、1 条 `one_tonne`），`facts` 已有真实值、不再全部 `[TBD]`。HS 编码缺失会直接导致采购方无法自行预估关税与清关成本（当前已按 §5.4.4 整列隐藏以规避假信息，代价是丢失一个采购决策关键字段）；第二十八批 13 个新品与第二十九批恢复的 4 个食品产品没有原源文档 Typical result 映射，规格仍须以实际报价 / 批次 COA 复核。同时 SDS 未签字不得提供、COA 典型值不得公开，文档区块的「可按需提供」是一个尚未确认可兑现的承诺。**

---

## 需要用户拍板的决策

1. **是否新增 `/privacy/` 隐私政策页？**（推荐：**是**，列为 P0）
   - 理由：询盘表单收集姓名、公司、国家、邮箱等个人数据，且目标市场包含欧美（GDPR 适用），consent 勾选必须有隐私政策可链接。
   - 影响：新增 5 个页面（每语言 1 个）；content-strategist 需写五语隐私文本；`site.json` 需加 `legal.privacy_page` 与 `schema.pages.privacy`。
   - 若选「否」：consent 文案改为不含链接的纯文本说明，且上线检查表 G3 项判定为「已知合规缺口」，需用户书面接受。

2. **托管平台：EdgeOne Pages（默认）还是 Cloudflare Pages？**
   - EdgeOne Pages：团队已有连接器，最快上线，全球加速覆盖目标市场。**已按平台事实产出配置：`deploy/edgeone.json` 是唯一生效配置**（`headers` / `redirects` 是其内部数组）；`deploy/headers` + `deploy/redirects` 为 Cloudflare / Netlify 备用格式，**EdgeOne 不读**（§7.7）。
   - Cloudflare Pages：海外（尤其欧美/南美）访问质量通常更优，`_headers` / `_redirects` 配置更简洁。
   - 影响：换平台只需**换文件名与格式**，缓存头与重定向**规则内容不变**；但**尾斜杠补全与 404 状态码必须在新平台重新实测**，不要假定与 EdgeOne 表现一致。
   - **注意**：换平台后 `deploy/headers` / `deploy/redirects` 需复制进 `dist/`（`src/build.mjs` 当前不拷贝 `deploy/`，需手工复制或由前端加一步）。

3. **HS 编码与行业归属的处理方式？**（v2 更新：原「35 条示例产品」问题已由真实资料解决；**第八批更新：HS 已由用户明确「先不用展示」**）
   - 现状：当前 **46 个 published 产品**为混合来源——原源文档 28 个产品经变体拆分并经历后续下架，加上各批新增产品；第二十八批新增 13 个、下架 11 个，第二十九批恢复 4 个食品产品（order 43–46）并恢复 `food-additives` 行业。**HS 编码 46 条全缺**，`flags.sample_product_list` 为 `false`。
   - **第八批结论：按选项 A 执行且用户已确认**——先按 §5.4.4 **整列隐藏 HS**（产品表与属性区均不渲染）。用户后续回填任一条 HS 并确认位数口径（6 / 8 / 10 位）后，整列自动出现。
   - 另需用户确认：**每条产品的 `industries[]` 行业归属**（内容侧按源文档 Main applications 判定，1–3 个，第一个为主行业）。错判会让采购方在错误的行业页找不到货，**这是本次变更引入的新风险点**。

4. **（v3 新增）接受两项部署降级？**——这两项由平台硬约束决定，**已按降级落地，需用户知情确认**：
   - **尾斜杠 301 不保证**：`/products` 访问时**不保证** 301 到 `/products/`。原因：EdgeOne `redirects` 上限 100 条 < 当前所需的 315 条，通配写法会打断全部 CSS/JS/图片加载。兜底：每页 canonical（按规则全量指向自身；第二十八批实测 290/290，**第二十九批已重建实测 315 页全部通过**）+ 上线前实测（§7.7、§8.3）。**风险**：若无尾斜杠路径返回 200，同一页面会有两个可访问 URL，搜索引擎靠 canonical 收敛。
   - **HSTS 当前已启用**：正式域名已绑定且 HTTPS 已验证，当前响应头为 `Strict-Transport-Security: max-age=31536000`，不再处于「默认未启用」状态。启用前的子域确认与灰度过程作为历史记录保留；后续调整仍须评估 `includeSubDomains` 与长缓存的不可逆影响（§7.7、§8.4）。
   - **若用户不接受降级**：尾斜杠需在 EdgeOne 控制台用规则引擎补齐（**该能力未验证**），或改用支持目录级重定向的托管平台。

5. **（第八批新增）主域方向已定：www**——`seo.canonical_base` = `https://www.e-dochem.com`，**`deploy/optional/edgeone.www.json` 的 apex → www 301 已具备启用条件**（部署侧正在合并进主配置）。**该决策已关闭，不再需要用户拍板**；此处保留记录以便追溯：方向一旦与 `canonical_base` 不一致，canonical / sitemap / hreflang 会全部指向被 301 走的地址，**SEO 直接失效**——合并配置时必须核对方向。

---

## 附：本规格卡与 `content/` 现有文件的差异清单

> **v2 状态说明（2026-12-16）**：下表为 v1 时期的差异清单。**D01–D05、D08–D09、D12–D15 已由 content-strategist 落地**（`site.json` 已有 `facts` / `certifications` / `legal` / `nav_cta` / `analytics`；语言包已有 `privacy` / `notfound` / `contact.channels` / `contact.form` 38 键 / `dict`）。**D11 已被 v2 取代**（`dict.packaging` 删除，枚举改为自校验）。**当前仍待处理的差异见文末「v2 契约变更记录」的「内容侧待办」小节。**

以下为 v1 时期的差异清单（保留作历史记录）：

| # | 文件 | 差异 | 类型 |
|---|---|---|---|
| D01 | `site.json` | 缺 `facts` 对象（10 个键） | ✅ 已落地 |
| D02 | `site.json` | 缺 `certifications` 数组 | ✅ 已落地（空数组） |
| D03 | `site.json` | 缺 `legal`（`privacy_page` / `icp` / `copyright_year`） | ✅ 已落地 |
| D04 | `site.json` | 缺 `nav_cta` | ✅ 已落地 |
| D05 | `site.json` | 缺 `analytics`（P0 必须为空） | ✅ 已落地 |
| D06 | `site.json` | `nav[]` 缺 `privacy` 项；`routes` 缺 `privacy` | ✅ 已落地 |
| D07 | `site.json` | `schema.pages` 缺 `privacy` | 待确认 |
| D08 | `site.json` | `form.fields[]` 可选增加 `placeholder_key` / `hint_key` / `error_key` | 可选 |
| D09 | `site.json` | 建议增加 `form.subject_template`（缺省用默认模板） | 可选 |
| D10 | `products.json` | 可选增加 `documents[]` 与 `status` | ✅ 已落地 |
| D11 | `locales/*.json` | ~~需新增 `dict` 顶层键~~ | **已被 v2 取代**：`dict.packaging` 删除；枚举改为自校验（§5.4.3）；`dict.spec_item` 需按真实规格项重建（100+ 项） |
| D12 | `locales/*.json` | 需新增 `privacy`、`notfound`（仅 en 必填）顶层键 | ✅ 已落地 |
| D13 | `locales/*.json` | `contact` 需含 `channels.*` 与扁平 `form.*` | ✅ 已落地（v2 扩为 38 键 + `contact.context`） |
| D14 | `locales/*.json` | `seo` 需增加 `privacy`、`404` 两个 page-key | 待确认 |
| D15 | `locales/*.json` | 文案中禁止硬编码品牌名/邮箱/电话/数字，一律用 `{{site.*}}` 令牌 | 校验规则 V14/V15，持续生效 |

> **给 content-strategist 的三条硬约束**（构建会阻断，v2 仍然有效）：
> ① 语言包中不得出现 `{{UPPER_SNAKE}}`，也不得硬编码邮箱/电话；
> ② 数字与商务条款一律用 `{{site.facts.<key>}}` 引用，不得自己写数字；
> ③ `product.<slug>` / `industry.<slug>` 是**扁平键**（键名含点号），不是嵌套对象。
>
> **v2 新增的第 4 条硬约束**：④ `specs[].value` 只取源文档 **Specification（限值）**列，**严禁**取 Typical result（典型值）列——典型值不公开是用户决定（§5.4.6）。

---

## v2 契约变更记录

> **变更日期**：2026-12-16
> **触发原因**：用户提供真实产品技术资料 **TDS-SDS-2026-01 Rev 1.0**（`content/source/product-technical-documentation-en.md`），产品线从 35 条示例产品换成 **28 条真实产品**。
> **变更范围**：只改动受影响的章节（§2.3、§3.1、§3.2、§3.3、§5.1、§5.2.2、§5.4、§5.5.1、§5.5.2、§5.5.3、§5.5.5、§5.5.6、§5.5.8、§5.5.10、§5.6.1、§5.8、§9.4、§9.6、§9.7、范围建议、最大风险、决策 3、附），其余章节未动。
> **页面总量**：251 → **216**（单语言 50 → 43）。

### 逐条变更（对应主理人下发的 12 项）

| # | 变更 | 落在哪节 | 关键决定 |
|---|---|---|---|
| 1 | `industry`（string）→ `industries`（array，1–3 个，第一个为主行业） | §5.4.1、§3.2、§3.3、§5.6.1 | 行业页产品表 = 「`industries` 包含该 slug」的全部 `published` 产品；行业页产品数 = 该筛选结果数；产品详情页渲染**全部所属行业 chip**（主行业在首位并带 `aria-current`）；面包屑用主行业；表单下拉按**主行业**归组，**跨行业产品只出现一次**；产品中心按 `industries[]` 分组，**跨行业产品在各分组中各出现一次（不去重）**；相关产品改为「`industries` 有任一交集」，按共同行业数降序取前 4 |
| 2 | 新增 `formula` / `molecular_weight` / `standard` / `grades[]` | §5.4.1、§3.3 | `grade` 保留为主等级且**必须等于 `grades[0]`**（V31）；`formula` **必须保留 Unicode 下标**（₂、₃、ₙ、ₘ、₍₎），不得转 ASCII；`molecular_weight` 按原文保留为字符串（存在 `111.0 / 147.0`、`Polymer — not applicable` 等非数字写法）；属性区新增三项展示 |
| 3 | `specs[]` 新增 `method`；`value` 只放限值 | §5.4.1、§5.4.7、§3.3 | `value` = 源文档 **Specification** 列（限值原文，含 `≥` `≤` `–`）；**单位写在 `dict.spec_item` 标签里**（源文档 Test item 自带单位）；`method` = 源文档 Test method 列原文，**必填**（V32；**第九批：整产品全空时放行**）；规格表改为**三列**（检验项目 / 规格限值 / 检验方法；**v3 统一措辞**，此前写作「指标限值」） |
| 4 | 删除 `packaging` 枚举与 `dict.packaging` | §5.4.1、§5.5.3、§5.5.6 | 改为语言包 `product.<slug>.packaging`（表格短文案，**≤ 40 字符**）+ `packaging_detail`（完整描述），**两者均必填**（V34）；`dict.packaging` 若残留 → 构建失败（V33）；`products.json` 若仍出现 `packaging` / `industry` 字段 → 构建失败（V36 迁移守卫） |
| 5 | 新增「非翻译技术字段」白名单 | §5.4.5、§5.1 | 六个字段（`cas` / `hs_code` / `formula` / `molecular_weight` / `standard` / `specs[].method`）保持英文原样、不进语言包，RTL 下必须 `dir="ltr"` + `unicode-bidi: isolate`；**明确与 V14/V15 的例外关系**（这六项不在语言包内，豁免英文残留检查）；但含叙述性英文短语时发警告（W11） |
| 6 | 枚举白名单 → 自校验 | §5.4.3、§5.5.3、§5.8（V07/V18） | 改为「以 `products.json` 实际使用值为准，五语 `dict` 必须全覆盖」；仅保留 `snake_case` 格式校验；`dict` 死键发警告（W14）；**明确外观不再假设全站白色**（活性炭黑色颗粒、电石灰褐块状、硫酸钴玫瑰红结晶、柠檬酸螯合铁绿至红棕色）；~~并要求**抽象图形按 `appearance` 枚举着色**（需同步 ui-designer）~~ → **已被 v3 推翻：全站抽象图形不表达产品颜色，见 §5.4.3**；`dict.spec_item` **项数不写死**，以 `products.json` 实际使用值为准（曾记为 146，拆分后已变化） |
| 7 | 允许行业页 0 个产品 | §3.2、§5.5.5、§5.5.6 | `leather-processing` 保留页面、**不 404**；产品表**不渲染表头与空表格**，改渲染 `products.empty_state`；行业总览与首页卡片**隐藏计数行**（不显示「0 products」）；产品中心**整组不渲染**（连空态都不显示）并同步移除锚点；行业页照常进 sitemap |
| 8 | HS 列条件渲染 | §5.4.4 | **全局规则**：全部 `published` 产品的 `hs_code` 均为 `[TBD]` 时，产品表不渲染 HS 列、产品详情不渲染 HS 项（语言包标签键保留不删）；**任一产品填入真实 HS 则整列立即渲染**，缺失者显示 `[TBD]` + `is-tbd`。构建期判断，无需人工开关；触发时发警告（W12） |
| 9 | 页面总量重算 | §2.3、§3.3、范围建议 | 单语言 = 7 固定页 + 7 行业页 + 28 产品页 + 1 隐私页 = **43**；五语 215 + 根 404 = **216**。v1 的 251 / 50 页数字全篇作废 |
| 10 | `flags.sample_product_list` 语义更新 | §5.2.2 | 明确两个 flag **相互独立、可任意组合**；`sample_product_list` 应置 `false`（真实资料），`show_tbd_placeholder` 保持 `true`（HS / MOQ / `facts` 未回填）；四组合表列出唯一可上线组合与 V29 阻断组合；**已标注磁盘 `site.json` 仍为 `true`，需内容侧改值** |
| 11 | 语言包键扩展 | §5.5.2、§5.5.5、§5.5.6、§5.5.8、§5.1.1 | `nav.breadcrumb_collapse_label`（nav 白名单正式扩展，窄屏面包屑折叠按钮的 `aria-label`）；`contact.context.{product_template, industry_template}`；`contact.form.send_another`（38 键）；`products.empty_state`；新增 `products.attributes.*`（~~13 个通用标签，含规格表三列表头 `spec_item` / `spec_value` / `method`~~ → **已被第二批第 15 项更正为 10 键，表头改由 `products.spec_table` 承担** → **再被 v3 更正：表头最终落在 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`**；`product.<slug>.attributes` 优先、此处回退）；`product.<slug>.packaging` / `packaging_detail` / 可选 `shelf_life` 覆盖；**占位符语法新增小写 `{{product}}` / `{{industry}}`**，与 `{{count}}` 同风格，归入「上下文占位符」命名空间（§5.1.1） |
| 12 | 数据来源与合规约束 | §5.4.6、§5.4.7、§9.6、§9.7 | 数据来源标注为 TDS-SDS-2026-01 Rev 1.0；**COA 典型值不公开**（`specs[].value` 严禁取 Typical result 列）；**SDS 不上线**（`documents[]` 不得含 `type: "msds"`，V37 阻断）；全部产品 `documents[]` 保持空数组，产品页维持「按需提供」形态；源文档 §3.2 发布前清单 7 项全部列入 §9.7 待办（含 SDS 正式版、批次 COA、运输分类、REACH、等级许可）；新增「数据录入规范」表（源文档列 → 字段映射）与「规格表 Appearance 行与产品级 appearance 字段并存」的说明 |

### 本次变更新增的构建校验规则

| 编号 | 类型 | 判定条件 |
|---|---|---|
| **V31** | 阻断 | `products[].grade` ≠ `grades[0]`；或 `grades` 为空 / 长度 > 4 / 含重复值 |
| **V32** | 阻断 | `formula` / `molecular_weight` / `standard` / `specs[].method` 任一为空或缺失。**第九批扩展：`specs[].method` 整产品全部为空时放行（规格表隐藏方法列，见 §5.4.7）；部分为空仍阻断；判定口径统一为 `trim()`** |
| **V33** | 阻断 | 语言包中仍存在 `dict.packaging`（已删除的键） |
| **V34** | 阻断 | `product.<slug>.packaging` 或 `packaging_detail` 缺失；或 `packaging` 长度 > 40 字符 |
| **V35** | 阻断 | 渲染后的 HTML 中残留 `{{` 或 `}}`（JSON-LD 除外）。覆盖三类令牌的拼写错误与上下文缺失 |
| **V36** | 阻断 | `products.json` 中出现已废弃字段 `industry`（string）或 `packaging`（迁移守卫） |
| **V37** | 阻断 | `products[].documents[]` 中出现 `type: "msds"` 的条目（SDS 不上线） |
| **V38** | 阻断 | 语言包缺 `products.attributes` 的任一固定键（~~13 个~~ → **第二批更正为 10 个**）、`contact.context` 的两个 template、`contact.form.send_another`、`nav.breadcrumb_collapse_label`、`products.empty_state`。**完整现行版本见第二批规则表** |
| **V04**（改） | 阻断 | 由「`industry` 不存在」改为「`industries` 为空 / 长度 > 3 / 含重复 / 含不存在的 slug」 |
| **V07**（改） | 阻断 | 由「枚举不在写死白名单」改为「枚举不符合 `snake_case` 格式」 |
| **V10**（改） | 阻断 | 增加「语言包的 `product.<slug>` / `industry.<slug>` 键集合必须与数据文件 slug 集合完全一致」 |
| **V18**（改） | 阻断 | 覆盖范围由「写死白名单」改为「`products.json` 实际使用值集合」 |
| **W11** | 警告 | 非翻译技术字段中出现叙述性英文短语（非标准号 / 数值 / 单位） |
| **W12** | 警告 | 全部 `published` 产品的 `hs_code` 均为 `[TBD]` → 提示 HS 列已整列隐藏 |
| **W13** | 警告 | 某行业产品数为 0 → 提示行业页将渲染空态、产品中心将整组跳过 |
| **W14** | 警告 | `dict` 中存在 `products.json` 未使用的枚举键（死键） |
| **W15** | 警告 | `specs[]` 中出现 `item: "appearance"` 条目（与产品级字段并存，属预期但需人工确认标签） |

### 内容侧待办（v2 同步后仍需处理）

| # | 文件 | 待办 | 优先级 |
|---|---|---|---|
| E01 | `products.json` | **整体迁移到 v2 结构**：35 条 → 28 条真实产品；`industry` → `industries[]`；删除 `packaging`；新增 `formula` / `molecular_weight` / `standard` / `grades[]` / `specs[].method`；`specs[].value` 改为限值（单位移入 `dict.spec_item` 标签）；`hs_code` 全部 `[TBD]`；`documents[]` 全部空数组 | **P0，阻断构建** |
| E02 | `site.json` | `flags.sample_product_list` 由 `true` 改为 `false` | P0 |
| E03 | `locales/*.json` | **删除 `dict.packaging`**（5 个文件都有） | **P0，阻断构建（V33）** |
| E04 | `locales/*.json` | 按 28 条真实产品重建 `product.<slug>` 键集合（删除 35 条中不存在的 7 条），并补 `packaging` / `packaging_detail` | **P0，阻断构建（V10/V34）** |
| E05 | `locales/*.json` | 按真实枚举值重建 `dict.appearance` / `dict.grade` / `dict.spec_item`（后者 100+ 项，标签含单位） | **P0，阻断构建（V18）** |
| E06 | `locales/*.json` | 新增 `products.attributes`（~~13 键~~ → **第二批更正为 10 键，见 E11**）、`products.empty_state`（已落地） | P0 |
| E07 | `locales/*.json` | 新增 `contact.context`（已落地）、`contact.form.send_another`（已落地）、`nav.breadcrumb_collapse_label`（已落地） | 已完成 |
| E08 | `locales/*.json` | 建议补 `product.<slug>.shelf_life` 本地化覆盖（源文档保质期含英文叙述） | P1 |
| E09 | `content/source/` | 源文档保留作数据溯源，**不进入构建产物**（构建不得读取该目录） | P0（构建侧约束） |

### 需同步给其他成员的两条提醒

1. ~~**ui-designer**：抽象图形必须按 `appearance` 枚举着色~~ → **v3 作废**。最终裁决见 §5.4.3：**全站抽象图形不表达产品颜色**，图形一律用品牌色与中性色描边，外观由 `dict.appearance` 文字承担。真实产品线包含黑色颗粒（活性炭）、灰褐块状（电石）、玫瑰红结晶（硫酸钴）、绿至红棕色结晶粉末（柠檬酸螯合铁，CAS 3522-50-7）、黄至棕黄色粉末（PAC）、暗红棕至黑微粒（EDDHA-Fe 6%）、微粉结晶（硫酸锰）、白至浅黄（硫酸铝）——**这 8 项只用于校验文案，不用于给图形取色**。
2. **frontend-engineer**：规格表从两列变**三列**（检验项目 / 规格限值 / 检验方法；**v3 统一措辞**）；属性区新增化学式、分子量、依据标准三项；行业 chip 组为新增区块；HS 列为**条件渲染**（构建期判断）；六个非翻译技术字段在 RTL 下必须 `dir="ltr"` + `unicode-bidi: isolate`（化学式含下标与括号，RTL 下极易错乱）。

---

## v2 契约变更记录 · 第二批追加

> **追加日期**：2026-12-16（同日第二批）
> **触发原因**：① ui-designer 从源文档 §3.2 读出合规要求——SDS 是参考模板、COA 典型值必须换成客户自己的数据，因此**页面绝不能把参考模板当正式文件发出去**，文档条目必须能表达「这份文件还不是最终版」；② 用户资料中的化学式大量使用 Unicode 下标，其中下标拉丁字母与括号在多数系统字体中缺字形，会渲染成豆腐块。
> **变更范围**：§5.4.1（`documents[]` 行）、**§5.4.8（新增）**、§5.5.5、§5.5.6、§5.5.10、§5.8（V37 / V38 改、V39–V41 新增、W16 新增、**§5.8.4 新增**）、§9.7。**未重写文档，编号顺延。**

### 追加变更（编号顺延）

| # | 变更 | 落在哪节 | 关键决定 |
|---|---|---|---|
| 13 | `documents[]` 元素 schema 扩展为 7 字段 | §5.4.8（新增）、§5.4.1 | `{type, url, lang, filename, filesize, updated, status}`。`status` ∈ `{final, template, withdrawn}`；**`status` 缺失时一律按 `template` 渲染（宁可保守）**；`withdrawn` 整条不渲染；`url` 为空/占位/非根绝对路径 → 整条不渲染（W16）；`updated` 为 ISO 年月 `YYYY-MM`，**不本地化日期格式**；`filename` 缺失回退为 `url` 最后一段；`filesize` 缺失不渲染大小行。渲染规则见下 |
| 14 | 化学式上下标转换规则 | **§5.8.4（新增）**、§5.8（V40 / V41） | 构建期把 Unicode 下标统一转 `<sub>`、上标转 `<sup>`（**数字下标一并转换，不依赖字体**）；**转换范围是全站输出文本，不只 `formula`**（源文档的 `dict.spec_item` 标签本身含化学式，如 `Assay KH₃(C₂O₄)₂·2H₂O, %`）；`formula` 整体 `dir="ltr"` + `unicode-bidi: isolate`，标签与限值中的化学式片段同样包裹。**上标转换是本次扩展**（源文档确实出现 `⁻`，如 `Formate (HCOO⁻), %`） |
| 15 | **更正**：4 个 documents 键与 3 个规格表表头键改为**全局键** | §5.5.5、§5.5.6、§5.5.10 | `products.documents.{download, updated_label, status_template, count_template}` 与 ~~`products.spec_table.{col_item, col_value, col_method}`~~ **挂在 `products` 下，不挂 `product.<slug>`**。理由：28 产品 × 5 语会产出 560 个完全相同的字符串，全局键只需 5 × 4 = 20 个。**`product.<slug>.documents` 保持原有 5 键不变**（`h2` / `coa` / `msds` / `tds` / `available_on_request`）；**`product.<slug>.specs` 仍只有 `h2` 与 `note`**（表头走全局键）。**同时更正第一批第 11 项**：`products.attributes` 由 13 键**减为 10 键**（移除 `spec_item` / `spec_value` / `method`）。**→ v3 再更正：3 个表头键最终落在 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`，`products.spec_table` 子对象已删除（V42）** |

### documents 渲染规则（最终表述）

| `status` | 渲染行为 |
|---|---|
| `final` | 正常渲染，**无状态标签** |
| `template` | 渲染**警告 chip**（文案取 `products.documents.status_template`）+ 卡片边框用 **warning 色**，明确告知「参考模板，非最终版」 |
| `withdrawn` | **整条不渲染**（已撤回的文件不得出现在页面） |
| **缺失** | **一律按 `template` 渲染**（保守默认：宁可多一个警告，不可把未确认的文件当正式版发出） |

附加规则：

1. **SDS 参考模板不得上线**：`type: "msds"` 且 `status` 为 `template` 或缺失 → **构建失败（V37）**。只有 `status: "final"`（经合格安全专业人员审核签字）的 SDS 允许上线。
2. **COA / TDS 的 `template` 允许渲染**（带警告 chip），但构建发警告（W16），提示人工核对文件内容**不含 Typical result 典型值**——构建无法自动识别数值来源。
3. **语言匹配**：按 `lang` 过滤，优先级「当前页面语言 → `en`」；同 `type` 同 `lang` 多条全部渲染；两种语言都没有的 `type` 不渲染。
4. **计数**：`{{count}}` = 实际会渲染的条目数（排除 `withdrawn` 与无效 `url`）。计数为 0 → **整块不渲染**（不显示「0 files」）。
5. **卡片内容**：文件名 + 大小 + 更新时间（标签取 `products.documents.updated_label`）+ 语言标签 + 下载按钮（文案取 `products.documents.download`）。
6. **当前状态**：28 个产品 `documents[]` **全部为空数组** → 产品页文档区块只渲染 `h2` + `available_on_request` 文案，**不渲染卡片、不渲染计数、不渲染任何下载链接**。扩展 schema 是为将来不返工，**不是**为了现在放模板文件上线。

### 第二批追加 / 改写的构建校验规则

| 编号 | 类型 | 判定条件 | 失败行为 |
|---|---|---|---|
| **V37**（改） | 阻断 | `documents[]` 中存在 `type: "msds"` 且 `status` 为 `template` 或**缺失**的条目。`status: "final"` 的 SDS 允许 | 打印产品 slug + url + status；`exit 1`；不产出 `dist/` |
| **V38**（改） | 阻断 | 语言包缺 `products.attributes` 10 键任一 / ~~`products.spec_table` 3 键~~ → **`dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`（v3）** / `products.documents` 4 键 / `contact.context` 两个 template / `contact.form.send_another` / `nav.breadcrumb_collapse_label` / `products.empty_state` | 打印语言 + 缺失键；`exit 1` |
| **V39** | 阻断 | `documents[]` 元素字段校验：`type` 不在 `{coa, msds, tds}`、`lang` 不在五语白名单、`status` 不在 `{final, template, withdrawn}`、`updated` 不符合 `^\d{4}-\d{2}$` | 打印产品 slug + 字段 + 实际值 + 允许值；`exit 1` |
| **V40** | 阻断 | 输出文本中出现**映射表之外**的 Unicode 下标 / 上标字符（落在 U+2070–U+209F 区段但不在 §5.8.4 映射表内） | 打印「来源 + 命中字符 + **Unicode 码位** + 建议映射」；`exit 1`；不产出 `dist/` |
| **V41** | 阻断 | 渲染后的 HTML 中**残留任何 Unicode 下标 / 上标字符**（转换遗漏或模板绕过） | 打印「页面 URL + 残留字符 + 码位」；`exit 1`；不产出 `dist/` |
| **W16** | 警告 | `documents[]` 中存在 `status` 为 `template`/缺失的 `coa` / `tds` 条目 → 提示人工核对不含典型值；或 `url` 无效导致整条不渲染 | 进报告 |

> **V40 / V41 均为阻断的理由**：化学式渲染成豆腐块属于「页面看起来像坏掉的网站」级别的问题，采购方会据此判断供应商不专业。宁可构建失败，不可带病发布。**错误信息必须包含具体 Unicode 码位**——`ₙ` 与 `n` 在终端里难以分辨，只打印字符会让内容侧无法定位。

### 第二批内容侧待办

| # | 文件 | 待办 | 优先级 |
|---|---|---|---|
| E10 | `locales/*.json` | 新增 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`（**v3：由 `products.spec_table` 移入 `dict`**）与 `products.documents`（4 键），五语各一份。**不得创建 `products.spec_table`（V42 阻断）** | **P0，阻断构建（V38）** |
| E11 | `locales/*.json` | `products.attributes` **删除 3 个键**（`spec_item` / `spec_value` / `method`），保留 10 键 | **P0，阻断构建（V38）** |
| E12 | `products.json` | `documents[]` 保持**空数组**（28 条全部）。**不得**录入任何 `status: "template"` 的 SDS（V37 阻断） | P0 |
| E13 | 构建脚本 | 实现 §5.8.4 的上下标转换 + V40 / V41 校验；映射表须覆盖下标数字、下标符号、下标字母、上标数字、上标符号五类 | **P0** |

### 需转达 frontend-engineer 的补充提醒（第二批）

1. **上下标转换是构建期渲染规则**，不是 CSS 技巧：`<sub>` / `<sup>` 标记必须由构建输出，不能靠 `font-feature-settings` 或字体 fallback 兜底（缺字形的问题在字体层面无解）。
2. **转换范围是全站输出文本**：`dict.spec_item` 标签、`specs[].value`、产品名都可能含化学式，不能只处理 `formula` 字段。
3. **化学式片段需 `dir="ltr"` + `unicode-bidi: isolate`**：`formula` 整体包裹；标签与限值中的化学式片段单独包裹（判定：从任一上下标字符向两侧扩展到最近的空白或非化学式字符）。
4. **文档卡片的 warning 色**由设计规范提供；`status` 缺失必须按 `template` 渲染（保守默认），不要「缺省就当 final」。

---

## v3 契约变更记录（第三批）

> **变更日期**：2026-12-16（同日第三批）
> **触发原因**：ui-designer 核对 site-spec 与真实数据时发现 §5.4.3 写给设计侧的 note 与主理人裁决**直接冲突**（前端可能照 site-spec 画出彩色图形），同时指出 `specs[].variant` 未在 §5.4.1 字段表出现。主理人下发 4 项修订指令，其中第 1 项为主理人裁决与本文档冲突的更正。
> **变更范围**：§3.3、§5.4.1、§5.4.3、§5.4.7、§5.5.3、§5.5.5、§5.5.6、§5.5.10、§5.8（V38 改、**V42 / V43 新增**）、§9.4、决策 3。v2 记录第 3 / 6 / 11 项、第二批第 15 项、E10 与 V38（改）已就地标注更正。**未重写文档，编号顺延。**
> **页面总量**：**226**（不变，单语言 45 = 7 固定页 + 7 行业页 + 30 产品页 + 1 隐私页；45 × 5 = 225 + 根 404 一份）。

### 逐条变更

| # | 变更 | 落在哪节 | 关键决定 |
|---|---|---|---|
| 16 | **抽象图形不表达产品颜色**（推翻 v2 第 6 项的相反表述） | §5.4.3、§9.4、v2 记录第 6 项与「需同步给其他成员」第 1 条 | 图形一律用**品牌色与中性色描边**，**不得**按 `appearance` 枚举着色，也**不得**沿用「全站白色晶体」假设。理由：30 个产品中约 20 个为白色 / 无色、8 个不是；按 `appearance` 上色会引入二十多种颜色、破坏「深蓝 + 青绿」两色系原则，且把装饰图形变成事实性表述——**画错颜色比不画更糟**。**产品外观由 `dict.appearance` 的文字与属性速览承担**。§5.4.3 的 8 项非白色清单作用改为**校验文案是否录对**，不用于给图形取色。ui-designer 已按此执行（`docs/design-spec.md` §11.1 硬规则 + §15.3 逐项核查：五个几何母题本身即为中性描边、未填充白色，图形资产无需改动） |
| 17 | **规格表三列表头键由 `products.spec_table.*` 移入 `dict.spec_col_*`** | §5.5.3、§5.5.5、§5.5.6、§5.5.10、V38、E10 | 新增 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`（英文值 `Test item` / `Specification` / `Test method`，取源文档 COA 原词）；**删除 `products.spec_table` 子对象**（残留即 V42 阻断）。理由（采纳 ui-designer 建议）：`dict` 已含 `dict.spec_item` / `dict.spec_unit_note` 等规格表文案，表头与它们同属「规格表显示层」；`products.*` 是**列表页**命名空间，与既有 `products.table.*` 并存会让前端取错键。**`products.documents` 的 4 个键保持不变** |
| 18 | **确认 `specs[]` 不设 `variant` 字段** | §5.4.1、§5.4.7、§5.8（V43） | 方案 B（拆成独立产品）已拍板，变体差异体现在各自 `slug` 与 `specs[]` 限值上。`products.json` 中任一 `specs[]` 元素出现 `variant` → **构建失败（V43）**。**设计侧 v3 的「表内分组行」（`spec-group` / `rowgroup` / `colspan="3"`）方案随之作废**——规格表恒为**一张平表三列**，不做行分组。**V08 保持原判定不变**（同一产品内 `specs[].item` 不重复），拆分后冲突自然消失 |
| 19 | **三列表头中文措辞统一** | §3.3、§5.5.3、v2 记录第 3 项与「需同步给其他成员」第 2 条 | 统一为**「检验项目 / 规格限值 / 检验方法」**，与键名 `item` / `value` / `method` 一一对应，对应源文档 `Test item` / `Specification` / `Test method`。此前三种写法（「检验项目 / 指标限值 / 检验方法」「检测项 / 规格限值 / 检验方法」）全篇作废 |

### 本批新增 / 改写的构建校验规则

| 编号 | 类型 | 判定条件 | 失败行为 |
|---|---|---|---|
| **V38**（改） | 阻断 | 语言包缺 `products.attributes` 10 键任一 / **`dict.spec_col_item` · `dict.spec_col_value` · `dict.spec_col_method` 任一** / `products.documents` 4 键 / `contact.context` 两个 template / `contact.form.send_another` / `nav.breadcrumb_collapse_label` / `products.empty_state` | 打印语言 + 缺失键；`exit 1` |
| **V42** | 阻断（迁移守卫） | 语言包中仍存在已删除的 `products.spec_table` 子对象 | 打印语言 + 键路径；`exit 1` |
| **V43** | 阻断（迁移守卫） | `products.json` 的任一 `specs[]` 元素出现 `variant` 字段 | 打印产品 slug + `specs[]` 下标 + 实际值；`exit 1` |

### 第三批内容侧待办

| # | 文件 | 待办 | 优先级 |
|---|---|---|---|
| E14 | `products.json` | **执行方案 B 拆分**：`polyacrylamide` → `polyacrylamide-anionic` + `polyacrylamide-cationic`；`calcium-chloride` → `calcium-chloride-dihydrate` + `calcium-chloride-anhydrous`（§5.4.7 拆分映射表）。**移除全部 `specs[].variant` 键**（当前 2 个产品共 28 行带该字段）。**不保留无变体的父条目**；CAS 按 §5.4.7 第 3 条分配，**不得推测**。拆分后产品数 28 → 30 | **P0，阻断构建（V08 / V43 / V10）** |
| E15 | `locales/*.json` | 新增 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`（五语各一份）；**不得创建 `products.spec_table`**（V42 阻断）。注意与 E04（重建 `product.<slug>` 键集合为 30 条）同批处理 | **P0，阻断构建（V38 / V42 / V10）** |

> **构建必然失败的预期状态**：在 E14 / E15 完成前，`npm run build` 会因 V08（`specs[].item` 重复）、V43（`variant` 残留）、V10（语言包 slug 集合不一致）、V38（缺 `dict.spec_col_*`）同时阻断。**这是预期行为，不是校验规则过严**——这四条正是本次契约要守住的东西。

### 需转达其他成员的补充提醒（第三批）

1. **ui-designer**：§5.4.3 的图形着色要求已按主理人裁决**改为相反表述**（图形不表达产品颜色），你方 §11.1 / §15.3 无需改动；**`specs[].variant` 分组行方案（§7.7.7）作废**，规格表按**一张平表三列**设计，不做 `rowgroup` 分组；表头文案键改取 `dict.spec_col_*`。
2. **frontend-engineer**：规格表三列表头取 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`（**不再有 `products.spec_table`**）；三列中文措辞统一为**检验项目 / 规格限值 / 检验方法**；**不要实现 `variant` 分组行**，规格表恒为平表。
3. **content-strategist**：E14（拆分 + 移除 `variant`）与 E15（`dict.spec_col_*`）为 P0 阻断项，详见上表。

---

## v3 契约变更记录 · 第四批（前端待办回写）

> **变更日期**：2026-12-16（同日第四批）
> **触发原因**：**主理人裁决前端待办后的回写**。前端在实现中自行补了两处契约缺口并标注「待主理人裁决」（CSP 的 `connect-src`、`nav.main_nav_label`），另实现了一条新的警告级校验（og:image 品牌名绘制）。主理人逐项核实后批准回写到本规格卡。
> **变更范围**：§7.7（安全头 CSP 行 + 推导说明）、§5.5.2（nav 键白名单）、§5.8.2（新增 W17）。**仅此三处 + 本条变更记录。**
> **阻断规则状态**：**本批（第四批）V01–V43 阻断规则无任何增删改**——未新增、未删除、未改写任何一条阻断规则的判定条件、编号或失败行为。**⚠️ 该声明仅覆盖第四批**：第五批对 **V10 做了一次判定条件扩展**（编号与失败行为未变），详见文末「v3 契约变更记录 · 第五批」。
> **页面总量**：**226**（不变）。

### 逐条变更

| # | 变更 | 落在哪节 | 关键决定 |
|---|---|---|---|
| 20 | **CSP 指令串正式纳入 `connect-src`** | §7.7 | 指令串定稿为：`default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self' {{FORM_ENDPOINT}}; form-action 'self' {{FORM_ENDPOINT}}; frame-ancestors 'self'`。**`connect-src` 与 `form-action` 同源同值**，原因是表单以 `fetch` 提交（`src/scripts/app.js` 的 `fetch(cfg.endpoint, {...})`），**缺该指令提交会被 CSP 拦截**。两条指令必须同源同值，改一条必须同时改另一条。依据：主理人核实 `src/scripts/app.js:458` 确认表单走 fetch 提交 |
| 21 | **语言包新增 `nav.main_nav_label`** | §5.5.2 | 页头 `<nav class="header-nav">` 缺无障碍名称属 WCAG 违规，该键为 `aria-label` 取值，**五语各一份、必填**（主理人已直接写入五个语言包，`src/components/header.mjs` 已在使用）。nav 键白名单允许值冻结为 **16 个**：`home` / `products` / `industries` / `about` / `quality` / `faq` / `contact` / `privacy` / `cta` / `lang_switch_label` / `main_nav_label` / `menu_open` / `menu_close` / `skip_to_content` / `breadcrumb_home` / `breadcrumb_collapse_label`。与 `src/build/contract.mjs` 的 `NAV_KEYS` 逐键一致 |
| 22 | **新增警告级校验 W17（og:image 品牌名绘制）** | §5.8.2 | 实现位置 `src/build/assets.mjs` 的 `checkOgBrandName`（供 `buildOgPng` 使用）。**触发前提**：`site.brand.short_name \|\| site.brand.name` 非占位符（占位状态不触发）。**条件 (a)**：`name.toUpperCase()` 含位图字体未收录字符（字体仅含大写字母 / 数字 / 空格 / `-` / `.` / `&`）→ 警告并列出**具体字符与 Unicode 码位**（风险：非 ASCII 品牌名被**静默渲染成空白**）。**条件 (b)**：`text.length * 48 > 1120` → 警告并给出**实际像素宽度**（风险：溢出 1200px 画布右边界**被裁切**）。**行为约束：只警告，不改变绘制行为**——不自动截断 / 缩放 / 换字体。编号与前端实现一致 |

### 本批未改动但需说明的两点

1. **V09 未改动**（`nav.main_nav_label` 不在 V09 判定范围）：V09 校验的是**语言包顶层键**白名单（`meta` / `nav` / `dict` / `home` / …），`nav.main_nav_label` 是 `nav` 的**子键**。真正引用 nav 键白名单的是 **V17**（`{{link:<key>}}` 令牌）与 **V19**（`site.nav[].key`）。**已裁决：不改 V09 / V17 / V19，白名单单一来源为 `src/build/contract.mjs` 的 `NAV_KEYS`**；本规格卡 §5.5.2 的 16 键冻结列表作为**契约定义**存在，与 `NAV_KEYS` 逐键一致，V17 / V19 引用该白名单而不各自内联一份列表。
2. **`W-CSP` 已批准纳入契约**：本批曾按「只改三处」未擅自补登记；**主理人随后批准纳入，并做了全量规则号比对**——实现中实际发出、而规格卡未登记的警告**共 4 条**（`W-ATTR` / `W-CAS` / `W-SPECV` / `W-CSP`），已在第五批全部补登，见文末第五批记录。

### 需转达 frontend-engineer 的确认

1. CSP 指令串以本规格卡 §7.7 为准，`connect-src` 与 `form-action` **必须同源同值**；`reports/csp-headers.txt` 中「待主理人裁决」的标注可移除。
2. `NAV_KEYS`（16 键）与 §5.5.2 白名单**逐键一致**，无需改动；`nav.main_nav_label` 已登记为必填。
3. W17 编号、条件与报告内容与 §5.8.2 一致；实现中的「只警告不改绘制行为」约束已写入契约。

---

## v3 契约变更记录 · 第五批（警告补登 + V10 判定条件扩展）

> **变更日期**：2026-12-16（同日第五批）
> **触发原因**：① 主理人对第四批的两点待决作出裁决（V09/V17/V19 不改、白名单单一来源为 `contract.mjs` 的 `NAV_KEYS`；`W-CSP` 批准纳入契约）；② 主理人把 `src/` 里**实际发出的全部规则号**与本规格卡 §5.8.2 做了**全量比对**，发现实现中存在、规格卡未登记的警告**共 4 条**（此前只发现 `W-CSP` 一条）；③ 前端用 **V10** 报「`product.<slug>.spec_value` 存在但结构不是对象」，属阻断级，实质是对 V10 判定条件的一次扩展。
> **变更范围**：§5.8.2（补登 4 条警告）、§5.8.1（V10 行补一句）、第四批记录（两处措辞按裁决更正）。**未触碰 `src/` 与 `content/`**（仅只读核对实现）。
> **页面总量**：**226**（不变）。

### 逐条变更

| # | 变更 | 落在哪节 | 关键决定 |
|---|---|---|---|
| 23 | **补登 4 条警告：W-ATTR / W-CAS / W-SPECV / W-CSP** | §5.8.2 | **编号一律沿用实现里实际发出的规则号，不得重新编号**（重新编号会让构建日志与规格卡对不上，排查时无从下手）。四条语义按主理人逐条核实的源码写入：<br>· **W-ATTR**（`validate.mjs:713`）：`product.<slug>.attributes` 覆盖键不在 `products.attributes` 的 10 键内 → 风险是拼写错误**静默失效**（回退全局标签，用户看不出）<br>· **W-CAS**（`validate.mjs:448`）：`cas` 最长不可断片段 > 11 字符 → 依据 design-spec §6.3 的 CAS 列宽 13%（1024px 下内容宽 103px）仅够 11 字符，超长会在**数字中间断开**<br>· **W-SPECV**（`validate.mjs:727 / 732 / 738 / 756`）：四类问题 ①覆盖键不是该产品 `specs[].item` 枚举值（静默失效）②覆盖值不是非空字符串（按未覆盖渲染）③**原值是数值型限值却被覆盖**（数值型必须保持 `specs[].value` 原样）④五语覆盖项集合与 `en.json` 不一致（缺项静默回退英文）——**同一行内用 ①②③④ 分列**<br>· **W-CSP**（`build.mjs:506`）：`site.form.endpoint` 仍是占位符 → CSP 的 `form-action` / `connect-src` 写的是占位域名，上线前必须替换 |
| 24 | **V10 判定条件扩展（不改编号，不新增 V44）** | §5.8.1 | V10 行补：「**v3 追加**：`product.<slug>.spec_value` 存在但不是对象（array / null / 非 object 类型）→ 阻断」。**不新增 V44** 的理由：V10 的语义是「语言包结构与键集合一致性」，`spec_value` 是 §5.5 已登记的可选键，其结构校验正落在该语义内；单独开 V44 会把同一语义拆成两个编号 |

### 阻断规则状态（精确表述）

**本批对 V10 做了一次判定条件扩展，编号与失败行为未变；除此之外 V01–V43 无任何增删改。**

- **未新增任何阻断规则**（无 V44）。
- **未删除任何阻断规则**。
- **未改写任何阻断规则的编号或失败行为**（V10 仍是阻断、仍 `exit 1`、仍不产出 `dist/`）。
- **唯一改动**：V10 的**判定条件**增加一条（`spec_value` 结构非对象）。
- 第四批记录中「V01–V43 阻断规则无任何增删改」一句**已加限定**为「本批（第四批）」，并指向本条记录——避免读者把第四批的声明误读为全篇现状。

### 警告清单现状（v3 冻结）

§5.8.2 现共 **21 条**：`W01`–`W17`（17 条编号型）+ `W-ATTR` / `W-CAS` / `W-SPECV` / `W-CSP`（4 条实现沿用编号）。

> **两类编号并存的原因**：`W01`–`W17` 是规格卡**先定义、后实现**的规则；`W-ATTR` / `W-CAS` / `W-SPECV` / `W-CSP` 是实现**先发出、后补登**的规则，为保证构建日志与契约可对照，**沿用实现里的原编号而不重排**。此后新增警告一律**先在规格卡编号、再实现**。
>
> **字母型编号同样适用「实现已有则沿用、不重编号」（第六批补记）**：`W-ATTR` / `W-CAS` / `W-SPECV` / `W-CSP` / **`CSP`** 一律沿用实现里实际发出的规则号，**不得**为统一风格而改写成 `V44` / `W18` 之类的顺序编号——`CSP` 是**阻断级**规则（见 §5.8.1 补登行），改号会让 `postErrors` 的输出与规格卡对不上，排查时无从下手。
>
> **与第五批「未新增任何阻断规则」的边界**：该句指的是**未新增 V 编号规则**（V01–V43 之外没有 V44）。第六批补登的 `CSP` 属**实现已有、契约补登**的阻断级规则——**规则本身与实现行为均未新增**，只是此前未登记在规格卡中。

### 需转达 frontend-engineer 的确认

1. 四条警告的编号、判定条件、报告内容与实现**逐条一致**，无需改动实现；规格卡已登记，**此后不得再出现「实现里有、契约里没有」的规则号**——新增规则请先要编号。
2. V10 的 `spec_value` 结构校验已作为**判定条件扩展**写入契约（非新编号），实现无需改动。
3. `NAV_KEYS` 仍是 nav 键白名单的**单一来源**，V09 / V17 / V19 均不改动。

---

## v3 契约变更记录 · 第七批（部署平台事实回写）

> **变更日期**：2026-12-16（同日第七批）
> **触发原因**：deploy-seo-engineer 在写 `deploy/` 配置时发现 **§7.7 有两处与 EdgeOne Pages 平台事实不符**（会导致配置交付了但不生效、以及线上故障），另报三个「规格没写、但上线会踩」的缺口。**部署侧未改 site-spec**，由本文档裁决并回写。
> **变更范围**：§7.6（缓存约束）、**§7.7（整节重写）**、§2.1（尾斜杠规则）、§5.7.1（尾斜杠说明）、§7.8（`deploy/` 目录树）、§8.3（SEO 基线新增实测项）、§8.4（安全基线新增 HSTS 与响应头生效性）、决策 2 与**新增决策 4**。**未触碰 `src/` 与 `content/`**（仅只读核对 `deploy/` 与 `dist/`）。
> **页面总量**：**226**（不变）。
> **阻断 / 警告规则状态**：本批**未改动任何校验规则**——V01–V43 / CSP / W01–W17 / W-ATTR / W-CAS / W-SPECV / W-CSP 全部保持原状。

### 逐条裁决

| # | 部署侧发现 | 裁决 | 落在哪节 | 关键决定 |
|---|---|---|---|---|
| 25 | **（严重）§7.7 要求 `deploy/headers` + `deploy/redirects` 两个独立文件，但 EdgeOne Pages 不读它们**——平台只读项目根目录的 `edgeone.json`，`headers` / `redirects` / `rewrites` 是该 JSON 内部的三个数组。按原规格交付，**响应头与重定向会一条都不生效**（CSP 不下发 = 表单提交被静默拦截、缓存策略全失效） | **采纳** | §7.7（整节重写）、§7.8（目录树）、决策 2 | **`deploy/edgeone.json` 是唯一生效配置**；`deploy/headers` + `deploy/redirects` 保留为 **Cloudflare / Netlify 备用格式**（让换平台变成只换文件名与格式的动作），并在规格中写明 **EdgeOne 部署时它们不参与生效**。同时登记平台约束：`nodeVersion` 只能填预装版本（本机 `v22.23.4` 不在列表，配置写 `22.21.1`）、`headers` 上限 30 条、`redirects` 上限 100 条、`source` 最多一个 `*` 且区分不了目录与文件 |
| 26 | **（会造成线上故障）§7.7 要求 `/images/*` 用 `immutable`，理由「文件名带哈希，内容变更即换名」——前提不成立**。实测 `dist/images/` 下 5 个文件名均不带哈希（`brand/logo.svg`、`brand/logo-dark.svg`、`abstract/hero-lattice.svg`、`abstract/empty-void.svg`、`og/default-og.png`），只有 `/assets/` 带哈希。按原规格配置后**改 logo 或换 og:image 访客一年内拿不到新图** | **采纳短缓存（选项 ①），不为图片加内容哈希** | §7.6、§7.7（缓存头表）、§7.8 | `/images/*` 定为 `public, max-age=86400, must-revalidate`。理由：① 只有 5 SVG + 1 PNG，加哈希收益极小；② 图片是品牌资产，改图换名反而制造运营负担（旧文件名残留、外部引用失效、og:image 路径变更需同步全站 meta）；③ 加哈希要改构建脚本，超出本次范围。**`immutable` 的前提是「内容变更即换名」，前提不成立时配 `immutable` 就是把用户的更新屏蔽一年**。将来若加哈希需重新裁决。同时补登 `/favicon.svg` = `public, max-age=604800` |
| 27 | **尾斜杠补全在 EdgeOne 上做不了**：`source` 最多含一个 `*` 且区分不了目录与文件，写 `/*` → `/:splat/` 会把 `/assets/app.<hash>.css` 重定向成 `…css/`（打断全部 CSS/JS/图片加载）；精确枚举需 45 路由 × 5 语 = **225 条** > `redirects` 上限 **100 条** | **接受降级** | §2.1（规则 2）、§5.7.1、§7.7（URL 规范化表）、§8.3（新增实测项）、决策 4 | `/products` → `/products/` 的 301 **从「必须」降级为「依赖平台目录索引规范化 + canonical 兜底」**。理由：① 225 vs 100 是**平台硬约束**，不是配置写法问题；② canonical 已实测 **225/225 全部指向自身语言版本**，重复内容风险被大幅收敛；③ 用通配规则换「表面合规」会打断全部静态资源加载，代价远大于收益。**明确标注「不是已确认没问题，而是未验证」**，上线前必须用 `verify-deploy.mjs` 实测；回退顺序：控制台规则引擎是否支持更高上限或目录级匹配（**未验证**）→ 靠 canonical 收敛并记为已知风险 |
| 28 | **404 状态码依赖平台默认行为，官方文档没写**。`src/serve.mjs` 本地正确返回 404，但平台是否以 200 返回 `404.html` 未验证；若是 200，搜索引擎会把错误页当正常页收录 | **采纳为硬性要求** | §7.7、§8.3 | 新增要求：**不存在的路径必须返回 404 状态码，不得返回 200 + `404.html` 内容**。回退方案：EdgeOne 控制台「规则引擎 → HTTP 应答」或「自定义错误页面」把 `dist/404.html` 配成 404 响应体。**上线前必须实测** |
| 29 | **HSTS 默认不启用**（部署侧放进 `deploy/optional/edgeone.hsts.json`）。原因：HSTS 一旦下发无法在 `max-age` 内撤销，`includeSubDomains` 会连带锁死所有子域，正式域名绑定并验证 HTTPS 之前启用有风险 | **采纳默认不启用**，并补齐启用条件 | §7.7（安全头表 + 说明）、§8.4、决策 4 | HSTS 从「通用安全头」改为**默认不启用**。**启用条件三条**：① 正式域名已绑定且 HTTPS 验证通过；② 用户确认子域清单；③ **建议先用 `max-age=300` 灰度一个发布周期**再升到 `max-age=31536000; includeSubDomains`。理由：不可逆的决定不能提前做 |
| 30 | 部署侧交叉核对：规格里写对、他们照做的四处 | **确认一致，无需改动** | §7.7 | CSP 串与 `reports/csp-headers.txt` **逐字一致**；`connect-src` 与 `form-action` 同源同值；HTML `no-cache`、`/assets/*` `immutable`；`X-Frame-Options: SAMEORIGIN` 与 CSP `frame-ancestors 'self'` 并存（两者不冲突） |

### 本批新增的上线前必测项（汇总）

| # | 必测项 | 不通过时的后果 | 回退方案 |
|---|---|---|---|
| 1 | **响应头是否真的下发**（`curl -I` 抽测首页 + 一个产品页） | CSP 不下发 → 表单提交被浏览器静默拦截；缓存策略全失效 | 确认平台读的是 `edgeone.json` 而非独立 `headers` 文件 |
| 2 | **无尾斜杠路径的响应**（`/products`、`/about`、`/es/products`、`/ar/contact`） | 返回 200 → 同一页面两个可访问 URL（重复内容） | 靠 canonical 收敛 + 记为已知风险；或控制台规则引擎（未验证） |
| 3 | **`/*/index.html` 通配是否跨 `/` 匹配** | 不匹配 → `/products/<slug>/index.html` 与 `/products/<slug>/` 同时可访问 | 改为精确枚举或依赖平台规范化 |
| 4 | **404 状态码**（不存在的路径） | 返回 200 + `404.html` → 搜索引擎把错误页当正常页收录 | 控制台「规则引擎 → HTTP 应答」/ 自定义错误页面 |
| 5 | **HTTP → HTTPS** | 未强制 → 明文访问可用 | 平台设置 |
| 6 | **`/images/*` 改图后是否生效** | 仍 `immutable` → 访客一年拿不到新图 | 确认配置为 `max-age=86400, must-revalidate` |

### 需转达其他成员

1. **frontend-engineer**：① 若将来换 Cloudflare / Netlify，`deploy/headers` / `deploy/redirects` 需复制进 `dist/`——`src/build.mjs` **当前不拷贝 `deploy/`**，需手工复制或加一步拷贝；② 若要给图片加内容哈希以恢复 `immutable`，属构建改动，**需先裁决**；③ `nodeVersion` 填 `22.21.1`（平台预装列表内），本机 `v22.23.4` 不在列表——构建脚本不得依赖 22.23 独有的特性。
2. **deploy-seo-engineer**：本批全部采纳，`deploy/` 现有实现**无需改动**；`deploy/README.md` 第 7 节「与规格的偏离」中，**偏离 1（配置文件形态）与偏离 2（`/images/*` 缓存）已转为规格正文**，可从「偏离」改为「与规格一致」；**HSTS 仍为默认不启用**，但启用条件已写入 §7.7 与 §8.4，不再是「规格未写」的自行决定。

---

## v3 契约变更记录 · 第七批补记（主理人下发口径对齐）

> **变更日期**：2026-12-16（同日，本条为第七批的补记）
> **触发原因**：主理人在第七批基础上**另行下发三条更正口径**（配置载体 / 图片缓存 / 尾斜杠）并**新增一条必测项**（`headers` 规则优先级）。本条把这四点补进 §7.7，并说明与此前已落地内容的关系。
> **变更范围**：**仅 §7.7**（1622–1700 一带）+ 本条补记。**CSP 指令串保持第六批定稿不变**；其它章节本轮未再改动。

### 本轮补进 §7.7 的四点

| # | 口径 | 落点 | 关键表述 |
|---|---|---|---|
| 31 | **配置载体**：主配置必须是**项目根目录 `edgeone.json`**；`deploy/headers` / `deploy/redirects` 降级为 Cloudflare Pages / Netlify 备用，规则与主配置一致 | §7.7 平台事实段 + 文件职责表 | 新增**交付动作（硬性）**：**`cp deploy/edgeone.json ./edgeone.json`**。理由：放在 `deploy/` 下**不会被平台读取**——这是本批最易犯的交付错误：文件写了、语法对、校验过，但一条都不生效 |
| 32 | **图片缓存**：改为 `max-age=86400, must-revalidate` | §7.7 缓存头表 | 原因（图片文件名无内容哈希，5 个文件逐个列出）+ **条件式说明：若将来给图片文件名加内容哈希，可改回 `immutable`**（前提是「内容变更即换名」成立） |
| 33 | **尾斜杠**：**删除**「用重定向规则补全尾斜杠」的要求，改为三条 | §7.7 URL 规范化说明 | ① 依赖平台默认行为；② 以每页 `canonical` 兜底（已实测 225/225 指向自身语言版本）；③ **部署后必须实测**——`deploy/verify-deploy.mjs` **已含相应断言**（`R-TS/products`、`R-TS/about`、`R-TS/es/products`、`R-TS/ar/contact`，判定「301 且 `Location` 以 `路径/` 结尾」） |
| 34 | **新增必测项**：`headers` 多条规则的优先级 | §7.7 新增说明段 | EdgeOne **未文档化**多条规则的优先级。当前配置**已通过让 `Cache-Control` 路径互不重叠规避**（`/*` 这条只放安全头、不放 `Cache-Control`），但**规避不等于确认** |

### 关于第 34 条的实测边界（只读核对 `deploy/verify-deploy.mjs` 后写入）

**脚本已覆盖**：首页**同时**含安全头与 `Cache-Control`（`H-*` / `CSP-1..8` / `C-HTML` 同取一个 `home` 响应）· `/assets/*` 为 `immutable`（`C-CSS` / `C-JS`）· `/images/*` **不是** `immutable`（`C-IMG`）· 404 状态码（`N-404` / `N-404-LANG`）· 无尾斜杠路径（`R-TS*`）· HTTP→HTTPS（`S-HTTP`）。

**脚本未覆盖、但经裁决判定「不要求断言」的部分**：脚本**没有断言静态资源路径（`/assets/*`、`/images/*`）上安全头是否仍然存在**。**主理人裁决：这不构成缺口**——CSP 与 `X-Frame-Options` **只对文档响应生效**，CSS / JS / 图片响应里有没有这两个头对安全没有任何影响（`X-Frame-Options` 防的是页面被嵌进 iframe，图片响应上这个头毫无意义）。因此**即使平台按「后规则覆盖前规则」把 `/*` 上的安全头在资源路径丢掉，后果是零**。

**真正必须断言的两件事，脚本均已覆盖**：① **文档响应**同时带安全头与 `Cache-Control`（`H-*` / `CSP-1..8` / `C-HTML`）—— 这条才是安全相关的；② **各资源路径**的 `Cache-Control` 正确（`C-CSS` / `C-JS` 为 `immutable`，`C-IMG` 非 `immutable`）—— 这条是性能与正确性相关的。

**优先级本身仍未文档化**：若部署后实测发现**文档响应**的安全头被覆盖，则属**真实缺陷**，须回退到控制台规则引擎处理。

### 与此前已落地内容的关系（重要）

本轮指令下达前，第七批已按 deploy-seo-engineer 的直接报告落地了**更广的范围**：§7.6（图片缓存）、§2.1（尾斜杠规则 2）、§5.7.1（尾斜杠说明）、§7.8（`deploy/` 目录树）、§8.3（URL 规范化实测必测项）、§8.4（HSTS 与响应头生效性）、决策 2 与新增决策 4。

**这些改动本轮未回退**，理由是**回退会造成规格自相矛盾**：若 §7.7 写「图片短缓存」而 §7.6 仍写「`/images/*` immutable」，同一份规格卡会给出两个冲突的缓存值；若 §7.7 写「尾斜杠不做 301」而 §2.1 仍写「必须 301」，前端与部署侧会拿到相反指令。**本轮的三条更正口径与这些章节内容方向一致**，无需回退。若主理人要求严格限定「只改 §7.7」，请指示，我会把 §7.6 / §2.1 / §5.7.1 / §7.8 / §8.3 / §8.4 / 决策 的对应条目改为**只保留指向 §7.7 的指针**（不留独立结论），以消除矛盾同时满足范围限定。

### 规则与总量状态

本轮**未改动任何校验规则**（V01–V43 / CSP / W01–W17 / W-ATTR / W-CAS / W-SPECV / W-CSP 全部原状）；**CSP 指令串保持第六批定稿不变**；页面总量 **226** 不变。本轮**不需要唤醒前端或部署工程师**（`deploy/` 现有实现与新口径一致，`verify-deploy.mjs` 的断言已覆盖尾斜杠与 404）。

---

## v3 契约变更记录 · 第八批（moq 枚举化 + canonical_base 回填）

> **变更日期**：2026-12-16（同日第八批）
> **触发原因**：用户提供第一批真实数据，触发两处契约变更——① `moq` 从自由文本改为枚举 + 字典（用户提供的 MOQ「整柜」若直接填会让五语页面全显示中文）；② `seo.canonical_base` / `contact.website` 由占位符回填为真实域名，V23 / V24 开始真实生效，主域方向确定为 www。
> **变更范围**：§5.4.1（`moq` 行）、§5.4.3（枚举来源 + `[TBD]` 迁移说明）、§5.5.1（硬规则 7）、§5.5.3（新增 `dict.moq` + 实现注意事项）、§5.8（V07 / V18 / W14 行）、§5.2（`contact.website` / `seo.canonical_base` 行）、§7.7（apex → www 两处）、§9（剩余占位符现状表 + §9.1 域名行）、决策 3 / 决策 4 / **新增决策 5**。
> **规则编号状态**：**本批不新增任何规则编号**——`dict.moq` 是既有机制（`DICT_OBJECT_KEYS`）的扩展，不是新规则；**V01–V43 / CSP / W01–W17 / W-ATTR / W-CAS / W-SPECV / W-CSP 的编号与失败行为一律未动**。
> **CSP 指令串**：保持第六批定稿不变。
> **页面总量**：**226**（不变）。

### 逐条变更

| # | 变更 | 落在哪节 | 关键决定 |
|---|---|---|---|
| 35 | **`moq` 从自由文本改为枚举 + 字典**（新增 `dict.moq`） | §5.4.1、§5.4.3、§5.5.1、§5.5.3、V07 / V18 / W14 | 纳入现有「`products.json` 存 `snake_case` 枚举 + 语言包 `dict.<type>` 存译文」机制，与 `appearance` / `grade` 同一套。**`DICT_OBJECT_KEYS` 由 `appearance` / `grade` / `spec_item` 扩展为加 `moq`**；`products[].moq` 成为新的枚举字段，**键集合由实际使用值决定，不写死白名单**（当前只有 `20gp`）；**V07 覆盖字段增加 `moq`**；**V18 / W14 的覆盖范围随 `DICT_OBJECT_KEYS` 自动扩展到 `dict.moq`**（规则本身不改）。**不再原样渲染**——原样渲染会让中文 MOQ 直接出现在五语页面上 |
| 36 | **`canonical_base` 已回填，V23 / V24 开始生效；主域方向确定为 www** | §5.2、§7.7、§9.1、决策 3 / 4 / 5 | `seo.canonical_base` 与 `contact.website` 回填为 `https://www.e-dochem.com`：**V23（两处必须相同）现已真实生效**（此前两处同为占位符，恒等不触发）；**V24 从「占位状态跳过」转为实际校验**（必须 `https://` 开头且不以 `/` 结尾）。**主域方向确定为 www**——原「方向待定」表述全部更新，`deploy/optional/edgeone.www.json` 的 **apex → www 301 已具备启用条件**（部署侧正在合并进主配置）。**新增决策 5 记录该决策已关闭**；合并配置时必须核对方向，方向与 `canonical_base` 不一致会让 canonical / sitemap / hreflang 全部指向被 301 走的地址 |
| 37 | **记录剩余占位符** | §9（新增「剩余占位符现状」表）、§9.1 | `flags.show_tbd_placeholder` **保持 `true`**。仍为占位：`contact.phone`（`{{PHONE}}`）、`contact.address`（`{{ADDRESS}}`）、`form.endpoint`（`{{FORM_ENDPOINT}}`，**正式构建阻断 V28** + 触发 W-CSP）、`facts` 10 项、30 条 `hs_code`（**用户明确「先不用展示」**，按 §5.4.4 整列隐藏）、`certifications` 空数组（**用户明确「认证暂无」**，质量页认证区块整块不渲染）。**`moq` 已不再是占位项** |

### 实现注意事项（两条都是「只改一半会崩」的陷阱，已写入 §5.5.3）

1. **`used` 集合必须与 `DICT_OBJECT_KEYS` 同步增加 `moq`**。V18 / W14 的实现是「遍历 `DICT_OBJECT_KEYS`，对每个 `type` 取 `used[type]` 做 `[...used[type]]` 与 `used[type].has(k)`」——**若只把 `moq` 加进 `DICT_OBJECT_KEYS` 而不同步在 `used` 里建 `moq` 键，`used['moq']` 为 `undefined`，`[...undefined]` 会直接抛 TypeError**（构建崩溃且没有可读的校验错误信息），而不是报「缺键」。**两处必须同一次改动完成。**
2. **两处渲染必须从原样输出改为查字典**：`src/components/spec.mjs`（属性速览）与 `src/components/product-table.mjs`（产品表）此前都是 `fmt(product.moq)` / `fmt(p.moq)` 原样渲染——枚举化后必须改为与 `appearance` / `grade` 一致的 `dict.html('moq', p.moq)`。**漏改任何一处，该处就会把 `20gp` 这类枚举码直接显示给访客**（比显示中文更糟：看起来像坏数据）。

### 迁移顺序与中间态风险（v3 补记）

**`moq` 枚举化后 `[TBD]` 不再是合法值**：`[TBD]` 不匹配 `^[a-z0-9]+(_[a-z0-9]+)*$`，**一旦 `moq` 纳入 V07 覆盖范围，30 条 `[TBD]` 会立即阻断构建**。因此顺序必须是：① 内容侧先填 `moq` 真实枚举 + 五语 `dict.moq`；② 前端再改 `used` 集合 + V07 字段列表 + 两处渲染。**顺序颠倒会在中间态触发 V07 与 V18 双重阻断。**

**个别产品 MOQ 确实未定时的出口**：使用**显式占位枚举** `tbd`（合法 `snake_case`），五语 `dict.moq.tbd` 提供本地化文案。**不要**用 `[TBD]`（撞 V07），也**不要**留空（`moq` 为必填）。

### 磁盘现状核对（2026-12-16 首核，与本批契约一致）

> `moq` 相关两行已按第二批真实数据回填后的磁盘实况刷新（`full_container` → `20gp`）；其余各行未重核。

| 项 | 现状 | 结论 |
|---|---|---|
| `content/products.json` | 30 条产品，`moq` 全部为 `20gp` | ✅ 与契约一致 |
| `content/locales/{en,es,ar,ja,ko}.json` | 五语均已有 `dict.moq` = `{"20gp": …}`（en `One 20GP container` / es `Un contenedor 20GP` / ar `حاوية 20GP واحدة` / ja `20GPコンテナ1本` / ko `20GP 컨테이너 1개`）；旧键 `full_container` **已删除** | ✅ 五语全覆盖，零死键 |
| `src/build/contract.mjs` | `DICT_OBJECT_KEYS = ['appearance','grade','spec_item','moq']` | ✅ 已扩展 |
| `src/build/validate.mjs` | `used` 含 `moq`（855 / 858 行）；V07 `enumFields` 含 `moq`（309 行） | ✅ 两处已同步，**未落入「只改一半」的陷阱** |
| `src/components/spec.mjs` / `product-table.mjs` | 均已改为 `dict.html('moq', …)` | ✅ 两处渲染已改 |
| `content/site.json` | `seo.canonical_base` = `contact.website` = `https://www.e-dochem.com` | ✅ V23 现为真实校验、V24 已实际生效 |
| 构建 | 构建结果引自 `reports/build-summary.txt`（前端构建）：HTML 总数 **226**、sitemap 225 条、警告 140 条、占位标记 50 处 | ✅ 与规格一致 |

> ~~**一条低优先级的显示观察**：构建日志同时打印「en：46 页（固定 7 / 行业 7 / 产品 30 / 隐私 1）」与「根 404：1 页」——en 的 46 已包含仅英文的根 404，**总数 226 正确**，但两处并列容易让审计者误读为 227。建议前端在报告里注明「en 的 46 含根 404」。~~
>
> **已解决（第十批）**：前端已在 `src/build/report.mjs` 的 `langSummaryLines` 中注明——en 行括号内动态算出并标注「根 404 1」，末尾另给一行「根 404：1 页（仅英文一份，已计入上面 en 那一行，不重复计数）」+ 各语言行合计校验。契约侧的页面总量口径已同步（§2.3 与第九批变更记录「口径说明」条）。

---

## v3 契约变更记录 · 第八批补记（渲染层白名单陷阱）

> **变更日期**：2026-12-16（同日，本条为第八批的补记）
> **触发原因**：前端在实现 `dict.moq` 时发现**第二个**「只改一半会崩」的陷阱——`src/build/dict.mjs` 的 `TYPE_KEY` 是**独立于** `contract.mjs` 的 `DICT_OBJECT_KEYS` 的**另一份硬编码白名单**。
> **变更范围**：§5.5.3（实现注意事项升级为「两条陷阱 + 一条通用规则 + 三层白名单表」）、§5.4.3（迁移说明补指向三层白名单）。**未新增任何规则编号**；CSP 与 V01–V43 / W01–W17 / 四条字母警告一律未动。

### 三层白名单（缺一不可）

| 层 | 位置 | 漏改的后果 |
|---|---|---|
| **契约** | `src/build/contract.mjs` 的 `DICT_OBJECT_KEYS` | V18 / W14 **不校验**该类型 → **静默漏检** |
| **校验** | `src/build/validate.mjs` 的 `used` 集合 | `used[type]` 为 `undefined`，`[...used[type]]` **抛 TypeError** |
| **渲染** | `src/build/dict.mjs` 的 `TYPE_KEY` | 校验全过，**渲染期抛「未知枚举类型 `<type>`」** |

> **通用规则（已写入 §5.5.3）**：**新增一个 `dict` 枚举类型时，契约 / 校验 / 渲染三层的白名单必须同步，漏改任何一层的失败模式都不同——静默漏检 / 抛异常 / 渲染期崩溃。** 第三种最误导人：**校验报告是干净的，崩在后面**。

### 验收标准（前端内存态验证已通过，契约侧记录为验收标准）

三处改齐后**阻断 0 条**；且三个负向场景必须**产出可读错误列表而非崩溃**：

| 负向场景 | 期望 |
|---|---|
| `moq = '[TBD]'` | 报 **V07**（非 `snake_case`），不崩溃 |
| 删掉任一语言的 `dict.moq` | 报 **V18**（缺枚举值），不崩溃 |
| `dict.moq` 多一个未使用的死键 | 报 **W14**（死键），不崩溃 |

### 磁盘现状核对

`src/build/dict.mjs` 的 `TYPE_KEY` 当前为 `{ appearance, grade, spec_item, moq }`，**三处白名单均已改齐**（`contract.mjs` 的 `DICT_OBJECT_KEYS`、`validate.mjs` 的 `used` 与 V07 `enumFields`、`dict.mjs` 的 `TYPE_KEY`），两处渲染已改为 `dict.html('moq', …)`。构建结果引自 `reports/build-summary.txt`（前端构建）：HTML 总数 **226**、sitemap 225 条、警告 140 条、占位标记 50 处。

---

## v3 契约变更记录 · 第九批（V32 判定条件扩展 + W-FAQ-COUNT 登记）

> **变更日期**：2026-12-16（同日第九批）
> **触发原因**：用户提供**钼酸钠的 COA，该 COA 只有「检验项目 / Standard / Result」三列、没有检验方法列**，而现有 30 个产品的规格表都是三列、方法列全部有值。用户选择「整列隐藏」，前端已实现条件式隐藏（`src/components/spec.mjs`：某产品 `specs[]` **全部** `method` 为空时，该产品页不输出方法列）。但这撞上 V32——`validate.mjs` 要求每条 `specs[].method` 非空，钼酸钠 12 条 specs 会产生 12 条阻断错误。
> **变更范围**：§3.3（规格表三列说明）、§5.4.1（`specs[].method` 字段定义）、§5.8.1（V32 行）、v2 记录（阻断规则汇总表 V32 行）、§5.8.2（**登记 `W-FAQ-COUNT`，本轮不实现**）。
> **规则编号状态**：**未新增任何规则编号**——V32 是**判定条件扩展**（与第五批 V10 扩展 `spec_value` 结构校验同类处理：契约照实写、编号沿用实现）；`W-FAQ-COUNT` 是**先在规格卡冻结编号、后实现**（符合 §5.8.2「此后新增警告一律先在规格卡编号、再实现」）。
> **CSP 指令串**：保持第六批定稿不变。**本批未跑构建**（内容侧与前端都在改）。

### 逐条变更

| # | 变更 | 落在哪节 | 关键决定 |
|---|---|---|---|
| 38 | **V32 判定条件扩展**：`specs[].method` 整产品全部为空时放行 | §5.8.1、v2 记录汇总表、§5.4.1、§3.3 | **整产品 `specs[].method` 全部为空 → 放行**（列会被隐藏，不存在「空列」）；**部分为空 → 仍阻断**（列保留但渲染空单元格，属数据缺失，维持现有严格度）。语义收窄为「**`method` 要么整产品都有，要么整产品都没有**」，与渲染层完全对齐。**措辞如实：这是语义收窄，不是放松约束**——不要写成「V32 已放宽」或「V32 例外」。**判定口径统一为 `trim()`**（纯空白算空）：校验层现状用 `s.method.trim() === ''`、渲染层现状用 `Boolean(s.method)`，**两者不一致会出漏洞**——12 条 method 全是 `'   '` 时 V32 放行但渲染层保留三列，出现「列在但内容全空」。**两边必须都用 `trim()`** |
| 39 | **登记 `W-FAQ-COUNT`（本轮不实现）** | §5.8.2 | `faq.items` 的条数不在 **8–12 条**契约范围内 → 警告。契约三处：§3.1 常见问题页、§5.5.9 `faq` 键、§9.5 待提供数据清单。**风险：第 13 条会静默越界**——构建不拦、页面照渲染、**FAQPage JSON-LD 也照收**。**实现时的判定口径**：以 `faq.items` 数组长度为准、五语各自判定；`industry.<slug>.faq.items` 的 3 条契约不在本规则范围（另一个键，缺失情形已由 W08 覆盖）。**本轮只冻结编号不实现**——交付前引入新规则有回归风险。登记来源：`docs/content-plan.md` §8 第 13 项，主理人批准为上线后待办 |

### 渲染层的三处必须同时省略（已写入 §3.3）

方法列隐藏时，`<col class="col-method">`、表头 `<th scope="col">`、每行 `<td class="col-method">` **三处必须同时省略**——只省其中一处会留下「表头有列宽、数据行无单元格」或反之的错位表格。**只要有一条有 method 就保留整列**（其余行渲染空单元格）。

### 磁盘现状核对（**只读，未跑构建**）

| 项 | 现状 | 结论 |
|---|---|---|
| `src/build/validate.mjs` 的 V32 | 仍为**逐条非空**（`typeof s.method !== 'string' \|\| s.method.trim() === ''` 即报错，348–352 行） | ⏳ **待前端按裁决扩展**（整产品全空放行 / 部分空阻断） |
| `src/components/spec.mjs` | `showMethod = specs.length === 0 \|\| specs.some((s) => Boolean(s.method))`（49 行）——**用 `Boolean`，未 `trim()`**；文件 30–38 行注释明确写着「判定口径与行内 `s.method` 的真值判断完全一致（**不做 `trim()`**）」 | ⏳ **与裁决不一致，待前端改为 `trim()` 口径**（注释亦需同步，否则后来人会照注释改回去） |
| `content/products.json` | **30 条**，无钼酸钠；**无任何产品的 `specs[].method` 为空**（全空与部分空均为 0 条） | 钼酸钠尚未录入；当前数据不会触发新判定 |
| `moq` | 30 条全部为 `20gp`（内容侧 10:07 已完成 `full_container` → `20gp` 同步） | ✅ 与契约一致，本批未重复改动 |

> **页面总量提示（钼酸钠录入后需重算）**：若钼酸钠作为**第 31 条产品**录入，**五语各 45 → 46 页**（7 固定 + 7 行业 + 31 产品 + 1 隐私）**+ 根 404 一份 = 231**（现为 **226**）；§5.5.7 的 seo page-key 总数 46 → **47**（五语合计 235 条 TDK）。**本批不预改这两个数字**——产品尚未录入，改了会与磁盘不符；录入时由内容侧同步。
>
> **口径说明（与 `reports/build-summary.txt` 的 `langSummaryLines` 一致）**：根 404 **只有英文一份**，渲染时 `lang = 'en'`、`type = 'notfound'`，**已计入 en 那一行的 total**（当前 en 46 = 固定 7 + 行业 7 + 产品 30 + 隐私 1 + 根 404 1），报告里单独再列的「根 404：1 页」**只是标注其存在、不额外增加总数**。因此**准确表述是「五语各 45/46 页 + 根 404 一份 = 226/231」**，不要写成「五语 225/230 + 根 404」——那会让审计者把两行相加误读成 227/232。

### 同类残留（**已获授权并处理**）

主理人授权后已补上两处，另新增一条判定口径一致性条款：

- **§5.4.7 校验清单**：改为「`specs[].value` 非空；**`specs[].method` 整产品全空放行、部分空阻断（V32）**」，并在其后新增判定口径一致性说明（见下）。
- **v2 记录第 3 项**：`method` 的「必填（V32）」后补「**（第九批：整产品全空时放行）**」。

> **新增条款（落在 §5.4.7 校验清单之后）**：**判定口径必须校验层与渲染层一致，且统一为 `trim()`（纯空白算空）。渲染层的实现注释若与本条冲突，以本条为准。**
>
> 理由：校验层用 `s.method.trim() === ''`、渲染层若用 `Boolean(s.method)`，则「12 条 method 全是 `'   '`」会让 V32 放行（视为全空）而渲染层保留三列（视为有值），出现**「列在但内容全空」**的错配——**口径不一致本身就是漏洞**，与具体阈值无关。`src/components/spec.mjs` 的实现注释现存「判定口径与行内 `s.method` 的真值判断完全一致（**不做 `trim()`**）」，**与本条冲突，以本条为准**；该注释须随判定逻辑一并修改，否则后来人照注释改回去会重新引入漏洞。

### 规则与总量状态

**未新增任何规则编号**；V32 的**编号与失败行为未变**（仍是阻断、`exit 1`、不产出 `dist/`），仅判定条件扩展；`W-FAQ-COUNT` 已登记未实现。页面总量 **226**（不变）。本批**未触碰 `src/`、`content/`、`deploy/`**，**未跑构建**。

---

## v3 契约变更记录 · 第十二批（表单端点从第三方服务改为自建函数）

> **变更日期**：2026-12-17 ～ 2026-12-18
> **触发原因**：用户拍板把询盘表单端点从「第三方表单服务」改为「EdgeOne Pages 自建函数 + Resend HTTP API 发信」。**这是端点实现方式变更，不是放宽约束**——零依赖不变，CSP 攻击面变小。
> **为什么必须换**：原计划用 nodemailer 直连企业邮箱 SMTP，但**边缘运行时不支持裸 TCP socket**（无法连 25 / 465 / 587），方案在部署侧被证伪；改用 HTTP API 是唯一可行路径，同时保住了零 npm 依赖。
> **变更范围**：§0.2、§0.3、§1.1、§3、§5.2（`form.*` 三行）、§5.6.2、§5.6.3、§5.6.4、§5.6.5、**§5.6.8（新增）**、§5.8.1（V28 行）、§5.8.2（W-CSP 行）、§7.1、§7.3、§7.7、§7.8、§9、§9.1。
> **规则编号状态**：**未新增、未重编任何规则编号**。V28 与 W-CSP 的**编号与失败行为均未变**，只是端点已回填导致当前不再触发。
> **历史批次处理**：第八批快照表与第二～第九批的变更记录**原文一律不改**——它们记录的是当时的真实状态，改写等于伪造历史。本批以「新增快照表 + 新增本节」的方式覆盖。

### 逐条变更

| # | 变更 | 落在哪节 | 关键决定 |
|---|---|---|---|
| 40 | **`form.provider` / `form.endpoint` 方案变更**：`"third-party"` → `"edgeone-functions"`；`{{FORM_ENDPOINT}}` → `/api/inquiry` | §0.3、§1.1、§3、§5.2、§5.6.4、§7.1 | 端点由外部服务改为**同域相对路径**。`form.provider` **构建不校验、渲染也不读**，它只是「方案身份标记」——但方案再变时必须同步改，否则读 `site.json` 的人会被误导。`form.notify_email` 语义同步变更：**不再是「仅作文档用途」**，运行期实际收件地址来自环境变量 `INQUIRY_TO_EMAIL`，不一致时以环境变量为准 |
| 41 | **新增 §5.6.8 函数端点契约** | §5.6.8（新增） | 此前契约只覆盖「浏览器 → 端点」，**端点背后由谁实现、凭据放哪、失败怎么办全部缺失**。本节补齐：运行时（Cloud Functions / Node.js v20.x，**不是 Edge Functions**）、出站调用、三个环境变量、安全处理六项、**明确不做的五件事**。**函数目录名 2026-12-21 已按官方文档定为 `cloud-functions/`**（此前猜测的 `node-functions/` 官方不存在，已从目录名中排除）；**待部署实测的是函数是否被自动构建加载**，而非目录名 |
| 42 | **§5.6.5 补齐函数实际发出的状态码** | §5.6.5 | 新增 400 / 405 / 413 / 415 / 500 / 502 六行。**同时写明 403 与 429 属「前端已实现、服务端未发出」**——函数不做反垃圾判定、不做速率限制。**不要因为契约里有这两行就认为服务端有这两层防护** |
| 43 | **§5.6.3 第四层兜底归属变更 + 已知缺口** | §5.6.3 | 第四层由第三方服务改为自建函数承担。**同时把实现缺口写进契约**：无服务端 IP 限流（多实例内存态计数不可靠，可靠方案需 KV → 打破零依赖）。当前滥用防护实际只有：前端 localStorage 限流（可绕过）、honeypot、Resend **每日 100 封**硬上限 |
| 44 | **CSP 指令串改为 `'self'`** | §7.7 | `connect-src 'self' {{FORM_ENDPOINT}}; form-action 'self' {{FORM_ENDPOINT}}` → **两条均为 `'self'`**。**这是净收益而非让步**：少一个可被利用的外联目标。反向风险写明：端点若退回第三方服务，**必须同时**把域名写回两条指令，否则表单被 CSP 静默拦死（JS 路径）或直接拒绝（无 JS 路径）。同时记录 `src/build/csp.mjs` 的实现陷阱：`new URL('/api/inquiry')` 抛异常落进 `catch` 会让 CSP 出现 `form-action 'self' /api/inquiry` 这种**语法无效**的值，浏览器忽略该指令等于没有防护——已加相对路径分支，**勿回退** |
| 45 | **§7.3 环境变量条款更正（本批最危险的一处）** | §7.3 | 原文「**唯一需要保密的凭据在第三方表单服务后台，站点不持有**」**已作废**——自建函数必须持有 `RESEND_API_KEY`。改为**区分构建期与运行期**：构建期仍不需任何环境变量（公开配置进 `content/site.json`）；运行期三个变量只存在于平台环境，**不进仓库、不进产物**。分界线一句话：**公开配置进 `content/`，保密凭据进平台环境变量** |
| 46 | **§9 / §9.1 现状更新** | §9、§9.1 | 第八批快照表**原文保留**，新增「第十二批更新」快照表；§9.1 逐项改为现状核对并更新勾选状态。**真正未完成的只有三项**：营业时间文案（5 语）、LinkedIn 链接、EdgeOne 环境变量（**转化致命**）。**剩余 38 处占位全部对访客不可见**：31 处 `hs_code`（整列隐藏）+ 5 处 `hours_value`（整行不输出）+ 2 处 `social`（守卫跳过） |
| 47 | **目录树补 `cloud-functions/` 与 `tools/`** | §7.8 | 补 `cloud-functions/api/inquiry.js`、`deploy/functions-inquiry.md`、`tools/`。**同时写明函数不属于构建产物**：不经 `npm run build`、不进 `dist/`、**不受 §5.8 构建期校验保护**——它是唯一没有自动校验的服务端代码，改动只能靠部署后必测项验证 |

### 磁盘现状核对（第十二批，2026-12-18）

| 项 | 现状 | 结论 |
|---|---|---|
| `cloud-functions/api/inquiry.js` | 11,677 B，零依赖，用 `onRequest`（非 POST 显式 405），`context.env` 与 `process.env` 双读 | ✅ 已落盘 |
| `content/site.json` → `form` | `provider: "edgeone-functions"`、`endpoint: "/api/inquiry"`、`notify_email: "info@e-dochem.com"` | ✅ 已回填 |
| `content/site.json` → `flags` | `show_tbd_placeholder: false`（**正式模式**） | ✅ 正式模式构建实测通过：阻断 0、231 页 HTML、sitemap 230 条、警告 142 条 |
| `src/build/csp.mjs` | 已有 `endpoint.startsWith('/')` 相对路径分支 → `origin = "'self'"` | ✅ 与 §7.7 一致 |
| `src/build.mjs` | `buildCsp` 与 W-CSP push 已**提前到校验摘要打印之前** | ✅ 修掉「同一次构建先报 142 再报 143」的口径不一致 |
| `deploy/edgeone.json` + `deploy/headers` | CSP 已同步为 `connect-src 'self'; form-action 'self'` | ✅ 与 §7.7 一致 |
| `deploy/functions-inquiry.md` | 8,390 B，含目录名三种可能、环境变量清单、部署后必测 6 项、限制与风险 | ✅ 已落盘；§8 已从错误的「已完成」更正为「未完成」 |
| 函数 24 项端到端测试 | 正常 200 / honeypot 零 fetch / 缺字段 422 / email 格式错 / consent=false / 开放重定向 4 种载荷全拦截 / HTML 注入已转义 / GET 405 / 错误 content-type 415 / urlencoded 303 / 缺环境变量 500 指名 / Resend 401→502 未泄露 key / fetch 抛异常→502 / 超长裁剪 / 请求体超大 413 | ✅ 全过 |
| EdgeOne 控制台环境变量 | **未配置** | ⏳ **待用户操作**，配完须重新部署 |
| 函数目录名 | **未实测** | ⏳ 部署时确认后回写 §5.6.8 与 §7.8 |

### 本批未解决 / 已知取舍（写下来是为了不被误当成已解决）

1. **无服务端速率限制**——见第 43 条。滥用防护依赖 Resend 每日 100 封硬上限。
2. **Resend 调用不重试，询盘会丢**——返回 502 时内容已随请求消失，不进任何队列。用户在页面看到错误提示与邮箱兜底，但**服务端没有留存**。
3. **函数目录名与「函数是否需进 `dist/`」均未实测**——首次部署的头号风险。
4. **平台自动识别 SPA 的风险未排除**——须实测 `/no-such-page/` 返回 404 而非 200 + 首页（本地预览服务器已实测通过，但**本地服务器 ≠ 生产平台**）。

### 规则与总量状态

**未新增、未重编任何规则编号**；V28 / W-CSP 的编号与失败行为均未变，仅因端点回填而当前不触发。页面总量 **231**（31 产品 × 5 语 + 根 404 一份）。本批改动限于 `docs/site-spec.md`、`deploy/functions-inquiry.md`、`cloud-functions/api/inquiry.js`（仅头部注释），**未触碰 `src/`、`content/`，未跑构建**。

> **2026-12-21 追加修正（同属第十二批，非新批次）**：查 EdgeOne 官方文档后发现**函数目录名 `node-functions/` 是错的**——官方 Cloud Functions（Node.js v20.x）目录是 `./cloud-functions/`，文件即路由，`onRequest(context)` 导出与本项目代码完全一致。已把目录改名并同步全部文档引用。**这是部署阻断级修正**：目录名错则平台不加载函数，表单提交必然 404。§5.6.8、§7.8、部署文档 §二/§三、变更记录第 41/47 条均已同步；**「目录名待实测」的表述已改为「官方已确认，待部署实测验证加载」**。

---

## v3 契约变更记录 · 第十三批（营销优化：首页精简 + WhatsApp 直达 + SEO/GEO + 五语选型指南）

> **变更日期**：2026-12-24
> **触发原因**：用户要求「首页网站的文字内容太多了，精简下，其次从客户的喜好度和网站的转化率角度以及谷歌的偏好，以及 Ai 工具搜索的热度去优化网站的内容，缺什么内容可以问我，一定要帮我做一个专业的化工品营销网站」。用户拍板：定位为**出口贸易商/供应商（不宣称自有工厂）**；首屏**加 WhatsApp 直达**；**新增选型/应用指南**；并勾选真实出口案例 / 真实图片素材 / 社交账号（**素材尚未提供，不得编造**）。
> **变更范围**：`src/build/pages/home.mjs`、`src/build/pages/guides.mjs`（新增）、`src/build.mjs`、`src/build/contract.mjs`、`src/build/validate.mjs`、`src/build/schema.mjs`、`src/build/seo.mjs`、`src/components/footer.mjs`、`src/styles/components.css`、`content/site.json`、`content/locales/{en,es,ar,ja,ko}.json`。
> **规则编号状态**：**未新增、未重编任何规则编号**；仅 `expectedSeoKeys` 与 `NAV_KEYS` / `LOCALE_TOP_KEYS` 白名单加入 `guides`，`guides` 成为五语必备键。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 48 | **首页区块从 10 压缩为 6** | `src/build/pages/home.mjs` | 顺序固定为 `hero → stats → industries → products → value-props → cta`。移除首页 `trustStrip` / `quality` / `process` / `markets` / `faq`，由各自内页承接，避免信息重复与文字过载。首页正文由约 7,000 字符降至 4,686（约 33% 精简） |
| 49 | **首屏 WhatsApp 直达** | `src/build/pages/home.mjs`、`src/styles/components.css`、`content/locales/*.json` | 由 `contact.whatsapp` 去非数字字符生成 `https://wa.me/8615301658758`，新增 `.btn--whatsapp` 与 `home.hero.cta_whatsapp`（五语）。**链接来源为真实配置，非硬编码**；无 whatsapp 配置时回退联系页 |
| 50 | **定位为出口贸易商/供应商** | `content/locales/*.json` → `home.h1`、`seo.home` | 英文 H1 `Basic chemicals supplied to your specification, exported from China`；title `Basic Chemicals Supplier & Exporter in China \| EDO`（50/60）；description 144/160。**不宣称自有工厂**；年产能 20,000 MT 如实表述为供货能力 |
| 51 | **Organization JSON-LD 增强（GEO）** | `src/build/schema.mjs` | 加入 `alternateName`、`description`、`foundingDate: 2023`、`knowsAbout`（13 项真实品类/行业词）、`sameAs`（仅真实社交链接，占位跳过——当前为空）。**不得填入未提供的社交账号或认证** |
| 52 | **新增 `dist/llms.txt`** | `src/build/seo.mjs` → `buildLlmsTxt(site, en)`、`src/build.mjs` | 遵循 llmstxt.org 约定，供 ChatGPT / Claude / Perplexity / Google AI 引用真实公司事实；明确写「we are a trading supplier, not a manufacturer」。**不参与 CSP 校验，为纯文本事实清单** |
| 53 | **新增五语 `/guides/` 选型与出口指南中心** | `src/build/pages/guides.mjs`（新增）、`content/site.json`、`content/locales/*.json`、`src/build/contract.mjs`、`src/build/validate.mjs`、`src/components/footer.mjs`、`src/styles/components.css` | 每语 3 篇指南文章 + 3 条组合型商业 FAQ + CTA；输出 `WebPage` + `FAQPage` + `BreadcrumbList` JSON-LD。`routes.guides` / `nav.guides` / `schema.pages.guides` / `seo.guides` 同步；页脚导航与 `NAV_KEYS` / `LOCALE_TOP_KEYS` / `expectedSeoKeys` 全部纳入 |
| 54 | **样式新增且保持零硬编码色值** | `src/styles/components.css` | 追加 `.btn--whatsapp`（`--color-accent` / `--color-accent-strong`）与 `.guide-toc*` / `.guide-article*`，全部引用现有 tokens，未引入新色值，CSP `style-src 'self'` 校验通过 |

### 磁盘现状核对（第十三批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build`（正式模式） | 阻断 **0** / HTML **236** / sitemap **235** / 警告 **143** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 首页结构 | 6 区块，`https://wa.me/8615301658758`，新 H1/title | ✅ 已核验 |
| `/guides/` | 3 篇 article + `FAQPage` JSON-LD | ✅ 已核验 |
| `dist/llms.txt` | 43 行 / 2,045 B | ✅ 已生成 |
| 38 处占位 | 31 `hs_code`（整列隐藏）+ 5 `hours_value`（整行不输出）+ 2 `social`（守卫跳过） | ✅ 全部对访客不可见 |
| 用户勾选的真实素材 | 出口案例 / 图片素材 / 社交账号 | ⏳ **待用户提供，严禁编造**；提供后补 `site.social` 使 `sameAs` 生效 |
| 营业时间五语文案 | 未补齐 | ⏳ 待用户提供 |

### 规则与总量状态

**未新增、未重编规则编号**；V28 / W-CSP 行为未变。页面总量由 **231 → 236**（+5 个 `/guides/` 页面：en 根 + 4 语），`sitemap.xml` 230 → **235**。警告 142 → **143**（新增 `/guides/` 与结构化数据扩展带来，未阻断），占位仍 **38**。提交 `913aeb5` 已推送 `origin/main`，待 EdgeOne 自动部署并完成公网验收。

---

## v3 契约变更记录 · 第十四批（真实 E-DO 品牌 logo 替换占位单晶标）

> **变更日期**：2026-12-24
> **触发原因**：用户提供公司正式 logo（E-DO，品牌蓝 + 青绿，1200×900 JPG 白底），要求集成到网站。此前页头/页脚/og:image/favicon 均为占位六边形单晶标（M3 抽象图形），与真实品牌不符。
> **变更范围**：`src/assets/brand/`（新增 3 个透明底 PNG）、`src/build/assets.mjs`、`content/site.json`、`src/build/seo.mjs`、`src/components/header.mjs`、`src/components/footer.mjs`、`src/styles/layout.css`、`edgeone.json` 与 `deploy/edgeone.json`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；CSP `img-src 'self' data:` 原已允许同源 PNG，无需改 CSP。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 55 | **真实 logo 三件套落地** | `src/assets/brand/logo-real.png`（480×443 彩色透明，128,723 B）、`logo-real-white.png`（480×443 纯白反白透明，28,794 B）、`favicon-real.png`（64×64 彩色透明，3,063 B） | 由用户 1200×900 JPG 裁掉白边（bbox 199,76–1007,821）+ 软抠白底（反解前景色消除白晕）+ 双线性缩放生成，零第三方依赖（sips 转 PNG + 自写 Node PNG 解码/编码）。**原始彩色版页头用，纯白反白版页脚深底用**（品牌蓝在 `#123C63` 深蓝底对比不足） |
| 56 | **资产映射与品牌路径更新** | `src/build/assets.mjs` → `dist/images/brand/logo.png`、`logo-white.png`、`dist/favicon.png`；`content/site.json` → `brand.logo` / `logo_dark` / `favicon` | Organization JSON-LD `logo` 同步指向 `https://www.e-dochem.com/images/brand/logo.png`；`<link rel="icon">` 的 `type` 按扩展名推导（`.png` → `image/png`，非硬编码 svg）。原占位 SVG 文件保留不删，避免破坏既有资产清单，但页面已不再引用 |
| 57 | **页头 / 页脚改为 `<img>` 真实 logo** | `src/components/header.mjs`、`src/components/footer.mjs`、`src/styles/layout.css` | 页头 `<img class="brand__logo" src="/images/brand/logo.png" alt="EDO" width="52" height="48" decoding="async">`，页脚用 `logo-white.png`；**移除 `.brand__name` / `.site-footer__brand-name` 文字品牌名**，因为真实 logo 已含「E-DO」字样，避免图文重复。桌面 52×48、移动端 44×40；`flex-shrink: 0` 防压缩。`alt` 与 `<a aria-label>` 均为品牌名 |
| 58 | **og:image 改用真实 logo** | `src/build/assets.mjs` → `buildOgPng` + 新增 `decodePngRgba` / `resizeRgba` | 由「深蓝底 + M3 单晶 + 位图字体品牌名」改为「白底 + 极淡 M1 晶格 + 居中 420px 真实彩色 logo + 底部 `BASIC CHEMICALS EXPORTER` 定位文案」。W17 守卫保留但当前不触发（品牌名已不靠位图字体绘制），注释已更正 |
| 59 | **favicon 缓存规则同步** | `edgeone.json`、`deploy/edgeone.json` | `/favicon.svg` → `/favicon.png`（`public, max-age=604800`），与 `brand.favicon` 一致；headers 仍 9 条、redirects 3 条 |

### 磁盘现状核对（第十四批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **236** / sitemap **235** / 警告 **143** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 首页 HTML | `.brand__logo` → `/images/brand/logo.png`；`.site-footer__logo` → `/images/brand/logo-white.png`；`<link rel="icon" ... type="image/png">` | ✅ 已核验 |
| `og:image` | `dist/images/og/default-og.png` 123,338 B，白底 + 真实 logo + 定位文案 | ✅ 已目视核验 |
| 零依赖约束 | `package.json` 无 dependencies；PNG 处理全用 Node 内置 `zlib` + `sips` | ✅ 未破坏 |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **236**、sitemap **235**、警告 **143**、占位 **38** 均不变；CSS 因布局规则变更换名为 `app.ab6ec486.css`（57,158 B）。`dist/images/*` 短缓存（`86400, must-revalidate`）保证 logo 更新可被访客及时获取。

> **2026-12-24 追加（同属第十四批，品牌资产收尾）**：用户要求把首页 H1 从长描述句换成「让客户记得住、简洁专业有创意」的公司 slogan。先试 `Precision in Every Gram.`，用户最终拍板采用 **`Chemistry You Can Count On.`**（`count on` 双关「可信赖」与「可计量」，简洁、专业、有记忆点）。五语 `home.h1` 最终值：en `Chemistry You Can Count On.` / es `Química en la que puede confiar.` / ar `كيمياء يمكنك الاعتماد عليها` / ja `頼れる化学を、確かな供給で。` / ko `믿을 수 있는 화학, 정확한 공급.`。**SEO 关键词不丢**：`seo.home.title`（`Basic Chemicals Supplier & Exporter in China | EDO`）、`seo.home.description` 与 `home.hero.sub` 均保持不变，继续承载 `supplier / exporter / China / specification / COA` 等高价值词；H1 专注品牌记忆点，符合国际 B2B 站「slogan 作 H1 + 关键词作 title」的通行分工。构建仍为 236 页 / 警告 143 / 占位 38 / 阻断 0。

---

## v3 契约变更记录 · 第十五批（新增第 8 个应用行业：油田钻井）

> **变更日期**：2026-12-24
> **触发原因**：用户要求「产品的用途分类增加一个油田钻井行业」。
> **变更范围**：`content/industries.json`、`src/build/contract.mjs`、`src/build/validate.mjs`、`src/build/seo.mjs`、`src/build/icons.mjs`、`content/locales/{en,es,ar,ja,ko}.json`、`docs/site-spec.md`。
> **规则编号状态**：**未新增、未重编任何规则编号**；V02 长度上限由硬编码 `7` 改为 `INDUSTRY_SLUGS.length`（当前 8），`expectedSeoKeys` 由 `industries` 动态派生故自动纳入 `industry.oilfield-drilling`。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 60 | **新增行业 `oilfield-drilling`（order 8 / icon `oilfield`）** | `content/industries.json`、`src/build/contract.mjs`（`INDUSTRY_SLUGS` + `INDUSTRY_ICONS`）、`src/build/validate.mjs` | V02 长度与 order 上限改读 `INDUSTRY_SLUGS.length`，避免下次扩类再漏改；W12 文案「7 个行业详情页」改为 `${industries.length}` 动态值 |
| 61 | **新增手写行业图标 `oilfield`** | `src/build/icons.mjs` → `INDUSTRY.oilfield` | 48×48 六边形底座 + 井架三角 + 横梁 + 入地钻杆 + 地层线，描边 2、`currentColor`，与前 7 个图标同风格；注释 `×7` → `×8` |
| 62 | **`llms.txt` 行业清单改为单一事实来源** | `src/build/seo.mjs` → `buildLlmsTxt` | 原先硬编码 7 个 slug 数组改为直接遍历 `INDUSTRY_SLUGS`，新行业自动进入 AI 搜索事实清单 |
| 63 | **五语内容同步** | `content/locales/*.json` | 每语 5 处「7→8」文案（`home.industries.cta`、`industries.intro`、`about.story.paragraphs[0]`、`seo.industries.title/description`）全部补充油田钻井；新增 `industry.oilfield-drilling` 完整块（name/h1/intro/applications/products/why_us/cta，其中 `why_us` 复用同语言铝工业的通用承诺）与 `seo["industry.oilfield-drilling"]` |

### 关键取舍（禁止编造）

- **产品归属暂不改动**：`content/products.json` 的 31 个产品 `industries[]` 均未挂 `oilfield-drilling`，因此该行业页渲染 `products.empty_state`、产品中心整组跳过、行业总览与首页卡片隐藏计数行（§3.2 / §5.5.6 空态能力），触发 W13 1 条（已登记、不阻断）。
- **文案不编造具体产品用途**：新行业的 `applications` 改为「采购方在下单前确认的参数」（流体系统参数、包装与现场搬运、采购单据），不声称具体产品已供油田钻井；`products.intro` 明确写「产品目录陆续补充中，请发规格与目的地确认」。
- **W08 保持现状**：与其余 7 个行业一致，`industry.oilfield-drilling.faq.items` 缺省（W08 由 35 → 40 条），FAQ 区块整块不渲染。

### 磁盘现状核对（第十五批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 页面增量 | 236 → **241**（+5 个五语 `/industries/oilfield-drilling/` 详情页） | ✅ 已核验 |
| 行业总览与首页卡片 | 8 张卡片，新 `oilfield` 图标已在 `dist/industries/index.html` 与 `dist/index.html` 渲染 | ✅ 已核验 |
| `dist/llms.txt` | 第 31 行含 `Oilfield Drilling` 链接 | ✅ 自动纳入 |
| 五语空态 | 5 语均正确渲染 `empty-state` | ✅ 已核验 |
| 待用户确认 | `products.json` 中哪些产品确实供油田钻井（如适用）→ 补 `industries[]` 后空态消失、W13 消除 | ⏳ 待用户提供，**严禁代填** |

---

## v3 契约变更记录 · 第十六批（About 页重写 + 全站移除成立年份）

> **变更日期**：2026-12-24
> **触发原因**：用户要求「About 内容重新整理优化，不要提到公司成立时间；团队在化工行业有近 20 年销售经验，如何在新公司介绍里写出更让客户信服的内容，重点从客户关注点出发重写」。
> **核心判断**：公司 2023 年成立，若把「20 年经验」写成公司历史即为虚假陈述；**经验必须归属团队/个人从业经历**，而非法人实体。据此把 About 叙事从「我们做什么」改为「你的五个采购关切 → 团队经验如何降低你的风险」。
> **变更范围**：`src/build/contract.mjs`、`src/build/validate.mjs`、`src/build/schema.mjs`、`src/build/seo.mjs`、`content/site.json`、`content/locales/{en,es,ar,ja,ko}.json`、`docs/site-spec.md`。
> **规则编号状态**：**未新增、未重编任何规则编号**；V21 的 `facts` 键数量改为读 `FACTS_KEYS.length`（10→9），文案同步动态化。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 64 | **全站移除公司成立年份** | `content/site.json` 删 `facts.founded_year`；`src/build/contract.mjs` `FACTS_KEYS` 10→9；`src/build/validate.mjs` V21 文案动态化；`src/build/schema.mjs` 删 `foundingDate`；`src/build/seo.mjs` `llms.txt` 删 `Founded:` 行改为 `- Team experience: close to 20 years in basic chemical sales and export`；五语 `about.facts.items` 删 `Founded` 项 | `dist/` 全量 grep `2023` / `Founded` / `foundingDate` = **0 命中**，避免 About 不提但结构化数据与 AI 摘要仍暴露 2023 的口径冲突 |
| 65 | **About 页五语重写（客户关切导向）** | `content/locales/*.json` → `about.h1` / `intro` / `story` / `facts.h2`+labels / `capabilities` / `cta` / `seo.about` | H1 改为「Experience behind every shipment」（五语对应）；intro 与 story 明确「近 20 年团队销售与出口经验」并归属团队而非公司；capabilities 由 4 条「我方怎么做」改为 4 个客户真实提问（规格是否匹配 / 单据能否通关 / 能否按期交付 / 出问题找谁），每条用经验与真实履约事实回答；保留「trading supplier, not a manufacturer」与「不虚报认证」的诚实边界 |
| 66 | **SEO 长度收敛** | `seo.about.description`（es / ar） | 初稿 es 171 / ar 165 超 160 上限触发 W04 各 1 条；缩短至 es 159 / ar 149，警告回到 150 条（与第十五批持平，无新增） |

### 磁盘现状核对（第十六批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 成立年份残留 | `dist/` 全量 grep `2023\|Founded\|foundingDate\|成立` = 0 | ✅ 已核验 |
| About facts 项 | 每语 5 项（`export_countries` / `annual_capacity` / `employees` / `main_ports` / `incoterms`），无 Founded | ✅ 已核验（en `dt`=5 / `dd`=5） |
| 五语 About H1 | en `Experience behind every shipment` / es `Experiencia detrás de cada envío` / ar `خبرة خلف كل شحنة` / ja `すべての出荷に、蓄積された経験を` / ko `모든 출하에 쌓아온 경험을` | ✅ 已核验 |
| `dist/llms.txt` | 含 `Team experience: close to 20 years...`，无 `Founded` | ✅ 已核验 |
| 真实性边界 | 未编造客户案例、认证、工厂实拍或具体客户名称；「近 20 年」严格归属团队经验 | ✅ 合规 |

### 规则与总量状态

**未新增、未重编规则编号**；V21 键集合 10→9。页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变；CSS 不变。

---

## v3 契约变更记录 · 第十七批（About 新增创始人背书区块）

> **变更日期**：2026-12-24
> **触发原因**：用户提供真实事实——创始人 Mr Wang 从事化工品进出口近 20 年，曾服务澳大利亚、泰国、印度尼西亚、德国、中东、墨西哥、新加坡等市场客户，据此创办 EDO；要求从客户更希望看到的角度写一段人物介绍，重点赢得信任。
> **变更范围**：`src/build/pages/about.mjs`、`src/styles/layout.css`、`content/locales/{en,es,ar,ja,ko}.json`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；`about.founder` 为可选区块（`A.founder ? ... : ''`），不破坏既有语言包契约。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 67 | **About 新增 `about.founder` 独立区块** | `src/build/pages/about.mjs`、`src/styles/layout.css`、`content/locales/*.json` | 位置在 `story` 与 `facts` 之间，class `.about-founder`（仅一条 `border-block-start: 1px solid var(--color-border)` 分隔，复用现有令牌、零硬编码色值）；每语 `about.founder = { h2, paragraphs[2] }`，渲染走 `fmt` + `P.resolveTokens`，与 `story` 一致 |
| 68 | **人物介绍文案（客户信任导向）** | `content/locales/*.json` → `about.founder` | 第 1 段陈述真实履历（近 20 年 + 7 个市场）并点出这些市场在等级、单据、商惯上的差异 = 经验含金量；第 2 段把经验翻译为客户价值（报价背后是处理过同类产品/同类市场的人、知道验收点/首关单据/易卡环节、对订单从询价到交付负责）。**绝不虚构客户名称、任职公司、具体年份、认证或成立年份**；与第十六批「全站无成立年份」保持一致 |

### 磁盘现状核对（第十七批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 五语 founder 区块 | 每语 `h2` + 2 段，均含 Mr Wang / 王（Wang）/ 왕(Wang) 与 7 个市场 | ✅ 已核验 |
| 成立年份残留 | 五语 About 页 `2023 / Founded / foundingDate` = 0 | ✅ 已核验 |
| CSS | 因新增 `.about-founder` 换名为 `app.4e2dbc89.css` | ✅ 陈旧 CSS 已自动移出产物目录 |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变；CSS 换名 `app.4e2dbc89.css`。

---

## v3 契约变更记录 · 第十八批（市场国家扩充）

> **变更日期**：2026-12-24
> **触发原因**：用户要求市场增加日本、韩国、孟加拉、巴基斯坦、新西兰、英国、坦桑尼亚、菲律宾、越南、沙特、土耳其、巴西等国家。
> **变更范围**：`content/site.json`、`content/locales/{en,es,ar,ja,ko}.json`、`src/build/pages/about.mjs`、`src/build/seo.mjs`、`src/styles/components.css`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；`about.markets.items[].countries` 为可选数组字段，旧结构兼容。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 69 | **事实条保持大区级简洁串** | `content/site.json` → `facts.export_countries` | 仅由 7 大区扩为 8 大区（新增 `Africa`）。`.facts-grid__value` 为大号强调数字样式，塞入 18 国长串会撑破版式，故具体国家不进事实条；V21 `FACTS_KEYS` 仍为 9 键不变 |
| 70 | **五语 About 市场分区扩为 8 组 / 18 国** | `content/locales/*.json` → `about.markets.items[]` | 每项结构 `{ region, countries[], text }`；8 组为东亚、南亚、东南亚、大洋洲、欧洲与土耳其、中东、非洲、美洲。18 国 = 用户本次新增 12 国（日本、韩国、孟加拉、巴基斯坦、新西兰、英国、坦桑尼亚、菲律宾、越南、沙特、土耳其、巴西）+ 创始人已服务 6 国（澳大利亚、泰国、印度尼西亚、德国、墨西哥、新加坡），与第十七批 founder 口径一致；「中东」及「中亚」保持大区级表述，不虚构未提供的具体国家名或客户案例 |
| 71 | **About 市场区块渲染国家行** | `src/build/pages/about.mjs`、`src/styles/components.css` | `.market__countries` 以 ` · ` 分隔、accent 色半粗，位于 `h3.market__region` 与 `.market__text` 之间；纯逻辑属性、无硬编码色值、无 `style=` |
| 72 | **`llms.txt` 派生具体国家清单** | `src/build/seo.mjs` → `buildLlmsTxt` | 新增 `- Countries served: ...`，从英文 `about.markets.items[].countries` 展平派生，与 About 页单一口径，供 AI 搜索引用；不新增 site.json 字段、不动 `FACTS_KEYS` |
| 73 | **同步 `home.markets.regions` 内容源** | `content/locales/*.json` | 五语大区清单补 `Africa`，与 `facts.export_countries` 一致（首页 6 区块当前不调用该组件，仅避免内容源分歧） |

### 磁盘现状核对（第十八批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 五语 About `.market__countries` | 每语 8 处、18 国 | ✅ 已核验 |
| `dist/llms.txt` | `- Export markets` 8 大区 + `- Countries served` 18 国 | ✅ 已核验 |
| CSS | 因新增 `.market__countries` 换名为 `app.4cc46595.css`（57,355 B） | ✅ 陈旧 CSS 已自动移出产物目录 |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变；CSS 换名 `app.4cc46595.css`。

---

## v3 契约变更记录 · 第十九批（首页去掉「EDO at a glance」标题栏 + 数字条改为客户信任硬指标）

> **变更日期**：2026-12-24
> **触发原因**：用户要求「首页去掉 EDO at a glance 一栏，可以增加公司的市场个数，拥有 20 年的经验，服务客户数量近 100 个」。
> **变更范围**：`src/components/blocks.mjs`、`src/styles/components.css`、`content/locales/{en,es,ar,ja,ko}.json`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；`home.stats.h2` 由必填改为可选（缺省则不渲染标题）。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 74 | **去掉「EDO at a glance」标题栏** | `src/components/blocks.mjs` → `statsBar`、`src/styles/components.css`、五语 `home.stats` | `statsBar` 改为 `stats?.h2 ? ... : ''`，五语 `home.stats.h2` 删除；`.stats-bar__title` 规则移除，新增 `.stats-bar { padding-block: var(--space-9); }`（特异性 0,2,0，覆盖 `.section + .section` 的 `padding-block-start: 0`，保证去标题后上下留白对称）。全站 `EDO at a glance` 及四语对应标题 0 残留 |
| 75 | **数字条改为 4 项客户信任硬指标** | 五语 `home.stats.items[]` | 由「年产能 / 31 产品 / 7 行业 / 4 港口」改为「18 国市场 / ~20 年团队经验 / ~100 客户 / 20000 MT 年产能」，桌面 4 列一行、移动 2×2，版式不变。真实性与口径边界：① `18` 与 `about.markets.items[].countries` 一致；② `~20` 明确归属**团队/创始人从业经验**，绝不写成公司成立年限（公司 2023 成立，延续第十六批口径）；③ `~100` 对应用户提供的「近 100 个客户」，用 `~` 不夸大；④ `20000` 继续走 `{{site.facts.annual_capacity}}` 令牌；⑤ 阿语数字继续由 `<span class="bidi-ltr" dir="ltr">` 隔离 |

### 磁盘现状核对（第十九批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 五语首页数字条 | 每语 4 项、0 处 `stats-bar__title` | ✅ 已核验 |
| CSS | 换名为 `app.95fed983.css`（57,316 B） | ✅ 陈旧 CSS 已自动移出产物目录 |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变；CSS 换名 `app.95fed983.css`。

---

## v3 契约变更记录 · 第二十批（首页行业场景图 + 首屏背景大图 + Countries served 30+）

> **变更日期**：2026-12-24
> **触发原因**：用户要求「8 个用途分类搜索对应场景的图片显示在首页进行展示，用简短的文字进行描述即可，不需要太多文字描述，首页也选择一张适合网站的大图做背景」；随后追加「Countries served 改成 30+」。图片来源经用户拍板为 **AI 生成统一风格图**（已告知积分消耗）。
> **变更范围**：`src/assets/scenes/*.jpg`（9 张）、`src/build/assets.mjs`、`src/components/blocks.mjs`、`src/build/pages/home.mjs`、`src/styles/components.css`、`content/locales/{en,es,ar,ja,ko}.json`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；`home.industries.captions` 为可选子对象，缺省时场景卡仅显示行业名。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 76 | **9 张原创行业场景图资产** | `src/assets/scenes/*.jpg` → `dist/images/scenes/*.jpg` | 8 张按行业 slug 命名（`feed-additives` / `food-additives` / `leather-processing` / `industrial-manufacturing` / `agriculture` / `water-treatment` / `aluminum-industry` / `oilfield-drilling`）+ 1 张首屏大图 `hero-bg.jpg`。统一「深蓝 + 青绿 + 白色粉末/晶体」工业极简摄影风格；右下角 AI 生成水印已统一裁净（1536×1024 → 1536×880），卡片图进一步缩至 1024 宽、JPEG q78，9 张共 1.6 MB。**诚信边界**：这些是行业场景**示意图**，非自有工厂/产品实拍、非客户现场，不冒充资质；`<img alt="">` 由行业标题承载语义，与「禁止虚假工厂实拍照」不冲突 |
| 77 | **首页行业卡片升级为场景卡** | `src/components/blocks.mjs` → 新增 `industrySceneCard`、`src/build/pages/home.mjs`、`src/styles/components.css` | 首页行业区由 `industryCard`（图标 + 较长 intro + 产品数 + CTA）改为 `industrySceneCard`（16:9 场景图 + 行业名 + 一句极简说明）；`.grid--4` 布局不变，8 张恰好两行铺满。行业详情页与总览页继续用 `industryCard`，不受影响 |
| 78 | **五语 8 行业极简说明** | `content/locales/*.json` → `home.industries.captions.<slug>` | 每语 8 句 3–6 词场景描述（如 en `Mineral nutrition for animal feed`），仅描述行业应用场景，不虚构客户/产品归属/自有产能 |
| 79 | **首屏全幅背景大图** | `src/build/pages/home.mjs` → `hero`、`src/styles/components.css` | 移除原 `.hero__figure` 抽象晶格图，改为 `.hero--visual` + `.hero__bg`（`background-image: url('/images/scenes/hero-bg.jpg')`，`background-size: cover`）；文字色改用 `var(--color-on-brand)` / `var(--color-on-brand-2)`，主按钮改 `.btn--on-brand`、次按钮新增 `.btn--hero-ghost`。照片功能遮罩左右两侧均 ≥0.86 深色，兼顾 LTR 与阿语 RTL 白字对比度，不触碰 `rtl.css` 白名单 |
| 80 | **Countries served 改 30+** | 五语 `home.stats.items[0].value` | 由 `18` 改为 `30+`（五语同步）。About 页 8 组 18 国为「重点市场代表清单」，与首页 `30+` 总口径不矛盾 |

### 磁盘现状核对（第二十批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 五语首页 | 每语 1 处 `hero__bg`、8 张场景图、1 处 `30+` | ✅ 已核验 |
| 图片总量 | `dist/images/scenes/` 9 张共 1.6 MB | ✅ 零水印、CSP `img-src 'self'` 合规 |
| CSS | 换名为 `app.217abef4.css`（59,142 B） | ✅ 陈旧 CSS 已自动移出产物目录 |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变；CSS 换名 `app.217abef4.css`。

---

## v3 契约变更记录 · 第二十一批（页脚联系栏升级为「图标 + 用途标签」）

> **变更日期**：2026-12-24
> **触发原因**：用户要求「最底部的公司联系信息参考 https://www.cccingredients.com.au/products/animal-nutrition-veterinary/」。
> **变更范围**：`src/build/icons.mjs`、`src/components/footer.mjs`、`src/styles/layout.css`、`content/locales/{en,es,ar,ja,ko}.json`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；页脚 `footer.contact_*_label` 为可选文案键，缺省时联系项仍渲染但不显示用途标签。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 81 | **新增 4 个联系清单图标** | `src/build/icons.mjs` → `UI` | `phone` / `mail` / `pin` / `clock`，24×24、描边 1.5、`currentColor`，复用 `uiIcon`/`socialIcon` 通道，无新色值、无 `style=` |
| 82 | **页脚联系栏升级** | `src/components/footer.mjs` | 参考 CCC「图标 + 用途标签」层次：邮箱带「General & sales enquiries」标签、电话带「Phone & WhatsApp」、WhatsApp 带标签、地址带「Head office」、办公时间带「Business hours」。每项 `<li class="site-footer__contact-item">` = 图标 + `<span class="site-footer__contact-text">`（用途标签 + 值）；办公时间从 `site.contact.business_hours_key` 取值，`[TBD]`/占位符/空时不渲染（当前营业时间仍待用户提供，故该项隐藏） |
| 83 | **页脚联系项样式** | `src/styles/layout.css` | 联系项改 `display:flex; gap; align-items:flex-start`，图标 `flex:0 0 auto` + `--color-on-brand-3`，用途标签 `--text-caption-size` 大写 + `letter-spacing:0.04em`，值色 `--color-on-brand`；全逻辑属性、零硬编码色值 |
| 84 | **五语用途标签文案** | `content/locales/*.json` → `footer.contact_*_label` | 每语 5 个键（email/phone/whatsapp/address/hours），如 ja `お問い合わせ・営業`、ar `الاستفسارات العامة والمبيعات` |

### 磁盘现状核对（第二十一批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 五语页脚联系栏 | 每语 4 项（邮箱/电话/WhatsApp/地址），各带图标 + 用途标签 | ✅ 已核验 |
| 办公时间 | `[TBD]` → 该项不渲染 | ✅ 符合预期，待用户提供真实营业时间 |
| CSS | 换名为 `app.6739cfd2.css`（59,730 B） | ✅ 陈旧 CSS 已自动移出产物目录 |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变；CSS 换名 `app.6739cfd2.css`。

---

## v3 契约变更记录 · 第二十二批（新增 WeChat 微信号 edochem）

> **变更日期**：2026-12-24
> **触发原因**：用户要求「把 WhatsApp 改成 WeChat edochem」，经确认采用**保留 WhatsApp + 新增 WeChat**方案（微信号无法生成一键加好友链接，故保留 WhatsApp 直达能力，同时新增微信渠道展示）。
> **变更范围**：`content/site.json`、`src/build/icons.mjs`、`src/build/pages/contact.mjs`、`src/components/footer.mjs`、`src/build/seo.mjs`、`content/locales/{en,es,ar,ja,ko}.json`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；`contact.wechat` 为可选字段（`contact` 无字段白名单校验，V23/V28 仅针对 email/website），`footer.contact_wechat_label` 为可选文案键。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 85 | **`contact.wechat` 字段 + social 更新** | `content/site.json` | 新增 `contact.wechat = "edochem"`；`social` 中占位 WhatsApp 项替换为 WeChat（`icon: "wechat"`，`href` 仍为 `{{WECHAT_URL}}` 占位）。微信号为纯文本展示，不生成 `wa.me`/`tel` 深链 |
| 86 | **新增 `wechat` 图标** | `src/build/icons.mjs` → `SOCIAL` | 两个叠加对话气泡的通用聊天图标（24×24、描边 1.5、`currentColor`），不画品牌 logo 精确形状 |
| 87 | **联系页新增 WeChat 渠道** | `src/build/pages/contact.mjs` | `contact.channels.wechat_label` + 微信号 `edochem` 纯文本（`bidi-ltr`），置于 WhatsApp 之后；联系页 WhatsApp 项原样保留 |
| 88 | **页脚新增 WeChat 联系项** | `src/components/footer.mjs` | 复用既有「图标 + 用途标签」结构，新增 WeChat 项（`wechat` 图标 + `footer.contact_wechat_label` 标签 + 微信号 `edochem` 值），置于 WhatsApp 之后；页脚 WhatsApp 项原样保留 |
| 89 | **`llms.txt` 补 WeChat** | `src/build/seo.mjs` | 新增 `- WeChat: edochem`，保留 `- WhatsApp / Phone: ...` |
| 90 | **五语 `wechat_label`** | `content/locales/*.json` | `contact.channels.wechat_label` 与 `footer.contact_wechat_label`：en/es `WeChat`、ar `وي تشات`、ja `WeChat（微信）`、ko `WeChat(위챗)` |

### 磁盘现状核对（第二十二批，2026-12-24）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 联系页渠道 | Email / Phone / WhatsApp / WeChat / Address 五项 | ✅ 已核验 |
| 五语页脚联系项 | 每语 5 项，含 `WeChat edochem` | ✅ 已核验 |
| 首页首屏按钮 | 仍为 `Chat on WhatsApp`（保留直达能力） | ✅ 符合方案 |
| `dist/llms.txt` | `- WeChat: edochem` 就位 | ✅ 已核验 |
| CSS | `app.6739cfd2.css`（本轮未改样式，哈希不变） | ✅ 无新 CSS |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变。

---

## v3 契约变更记录 · 第二十三批（页脚删除 WhatsApp 一栏）

> **变更日期**：2026-12-25
> **触发原因**：用户要求「把底部联系方式删除 WhatsApp 一栏」。
> **变更范围**：`src/components/footer.mjs`、`content/locales/{en,es,ar,ja,ko}.json`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；首页首屏「Chat on WhatsApp」按钮、联系页 WhatsApp 渠道、`site.json.contact.whatsapp` 均保留不变。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 91 | **页脚移除 WhatsApp 联系项** | `src/components/footer.mjs` | 删除 `wa` 分支与 `whatsappLabel`；页脚联系栏现为「邮箱 / Phone / WeChat / 地址 / 办公时间（TBD 隐藏）」 |
| 92 | **电话标签改回 Phone + 清理未用键** | 五语 `footer.contact_phone_label` | 由「Phone & WhatsApp」改为纯「Phone」（es/ar/ja/ko 同步），避免页脚残留 WhatsApp 字样；五语统一删除不再使用的 `footer.contact_whatsapp_label` 键 |

### 磁盘现状核对（第二十三批，2026-12-25）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 五语页脚联系项 | 每语 4 项（邮箱 / Phone / WeChat / 地址），0 处 WhatsApp | ✅ 已核验 |
| 首页首屏 / 联系页 | `Chat on WhatsApp` 按钮与联系页 `wa.me` 项仍在 | ✅ 符合范围 |
| CSS | `app.6739cfd2.css`（本轮未改样式，哈希不变） | ✅ 无新 CSS |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变。

---

## v3 契约变更记录 · 第二十四批（首屏性能优化）

> **变更日期**：2026-12-25
> **触发原因**：用户反馈「页面加载慢的话，帮我查查还有哪些能优化」。
> **变更范围**：`src/assets/scenes/*.jpg`、`src/assets/brand/logo-real*.png`、`src/components/blocks.mjs`、`src/build/seo.mjs`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**。

### 实测诊断（公网）

| 项 | 实测 | 结论 |
|---|---|---|
| Brotli 压缩 | 已启用（CSS 58 KB → br 10.5 KB；HTML 26 KB → br） | ✅ EdgeOne 已开，无需改 |
| CSS / JS 缓存 | `public, max-age=31536000, immutable` + 内容哈希文件名 | ✅ 已最优 |
| HTML 缓存 | `no-cache`，`EO-Cache-Status: Cache Hit` | ✅ 保证更新即时生效，保留 |
| JS 加载 | `defer` | ✅ 不阻塞渲染 |
| 字体 | 系统字体栈，无网络字体请求 | ✅ 无第三方阻塞 |
| 场景图 | `loading="lazy" decoding="async"` + 显式宽高 | ✅ 已防 CLS、非首屏懒加载 |
| **首屏背景图** | CSS `background-image`，376 KB，需等 CSS 解析后才被发现 | ⚠️ 主要瓶颈（LCP 晚发现 + 体积大） |
| **首屏 logo** | 480×443 PNG 128 KB，实际显示仅 52×48 | ⚠️ 体积过大 |
| 场景图总体积 | 8 张共 1.2 MB | ⚠️ 可压一档 |

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 93 | **首屏背景图压缩 + preload** | `src/assets/scenes/hero-bg.jpg`、`src/build/seo.mjs` | 1536×880 q82（376 KB）→ 1280×733 q72（214 KB），减 43%；`buildHead` 新增 `<link rel="preload" as="image" href="/images/scenes/hero-bg.jpg">`，仅命中五语首页 canonical（`LANGS` 派生），让浏览器在 CSS 解析前即开始下载，缩短 LCP；其它页不预加载避免浪费带宽 |
| 94 | **8 张场景图压缩** | `src/assets/scenes/*.jpg`、`src/components/blocks.mjs` | 1024×587 q78（共 1.2 MB）→ 880×504 q70（共 855 KB），减 29%；同步把 `industrySceneCard` 的 `width/height` 改为 `880/504` 保持显式尺寸防 CLS |
| 95 | **品牌 logo 缩放** | `src/assets/brand/logo-real.png`、`logo-real-white.png` | 480×443（128 KB / 29 KB）→ 208×192（35 KB / 14 KB），显示尺寸仍为 52×48，208px 约为 4x 屏余量，肉眼无损；页头首屏图减 73% |

### 磁盘现状核对（第二十四批，2026-12-25）

| 项 | 现状 | 结论 |
|---|---|---|
| `npm run build` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 五语首页 preload | 5 个首页各 1 处 `rel="preload" as="image"` | ✅ 已核验 |
| 首屏关键资源 | 约 560 KB → **376 KB**（未压缩计），Brotli 后更低 | ✅ 减约 33% |
| CSS | `app.6739cfd2.css`（本轮未改样式，哈希不变） | ✅ 无新 CSS |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变。

---

## v3 契约变更记录 · 第二十五批（Google / SEO / GEO / AI 搜索增强）

> **变更日期**：2026-12-25
> **触发原因**：用户要求「进行谷歌优化，SEO GEO安排，Ai工具上都能搜索到我的公司」。
> **变更范围**：`src/build/seo.mjs`、`src/build/schema.mjs`、`src/build.mjs`、`content/site.json`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**。
> **诊断结论**：公网 `robots.txt` / `sitemap.xml`（240 条）/ `llms.txt` / canonical / hreflang / Organization+WebSite JSON-LD 技术底子完整；但 `WebSearch` 查询 `site:e-dochem.com`、`"Shanghai E-DO International LLC"` 均未命中本站 —— **Google 尚未收录，瓶颈在站外收录与实体信源，不在站内技术结构**。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 96 | **robots.txt 显式放行主流 AI 检索爬虫** | `src/build/seo.mjs` · `buildRobots` | 在 `User-agent: * / Allow: /` 之后，为 GPTBot / OAI-SearchBot / ChatGPT-User / ClaudeBot / Claude-User / Claude-SearchBot / PerplexityBot / Perplexity-User / Google-Extended / Applebot-Extended / Bytespider / cohere-ai / Meta-ExternalAgent 逐条声明 `Allow: /`，明确欢迎 ChatGPT / Claude / Perplexity / Gemini 等 AI 引用；0 条 `Disallow` 保持不变 |
| 97 | **llms.txt 升级为生成式引擎可引用实体文档** | `src/build/seo.mjs` · `buildLlmsTxt(site, en, products = [])`、`src/build.mjs` | `build.mjs` 把 `products` 传入 `buildLlmsTxt`；新增 `## Overview`（法定名 + 品牌名 + trading supplier, not a manufacturer + 官网）、`## Products`（31 产品 + CAS + 详情页绝对 URL，从 `products` 与英文语言包派生，单一口径）、`## Buying guides`、`## Frequently asked questions`（取英文 `faq.items` 前 8 条 Q/A）、`## Citation note`（规范引用法定名与官方域名）；保留原公司事实、18 国清单、8 行业、联系信息、语言 |
| 98 | **Organization / WebSite JSON-LD 实体图谱增强** | `src/build/schema.mjs` | Organization 新增 `@id`（`canonical_base + '/#organization'`）、`contactPoint`（sales + 五语 `availableLanguage` + 真实 email/phone）、`areaServed`（从 `facts.export_countries` 派生 8 大区 `Place`），`knowsAbout` 补 `Oilfield drilling chemicals` 与 `Manganese sulfate`，description 明确「A trading supplier, not a manufacturer」；WebSite 新增 `@id`（`.../#website`）与 `publisher: { '@id': .../#organization }` 建立实体关联；不虚构认证、客户、成立年份 |
| 99 | **站点所有权验证 meta 钩子** | `content/site.json` · `seo`、`src/build/seo.mjs` · `buildHead` | `seo` 新增 `google_site_verification` / `bing_webmaster_verification` 两空位；填入 token 后 `buildHead` 分别输出 `<meta name="google-site-verification">` 与 `<meta name="msvalidate.01">`，当前为空故不输出；供用户在 Google Search Console / Bing Webmaster 完成域名所有权验证后回填 |

### 磁盘现状核对（第二十五批，2026-12-25）

| 项 | 现状 | 结论 |
|---|---|---|
| `node src/build.mjs` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| `dist/robots.txt` | `User-agent: *` + 13 条 AI 爬虫 `Allow: /` + Sitemap | ✅ 已核验，0 Disallow |
| `dist/llms.txt` | 110 行；含 Overview / 31 产品 / FAQ / Citation note | ✅ 已核验 |
| CSS | `app.6739cfd2.css`（本轮未改样式，哈希不变） | ✅ 无新 CSS |
| CSP | `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'self'` | ✅ 不变 |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变。

### 站外待办（非站内代码，需用户配合）

1. 用户取得 Google Search Console `google-site-verification` 与 Bing Webmaster `msvalidate.01` token → 写入 `content/site.json.seo` → 重建上线完成验证。
2. GSC / Bing 提交 `https://www.e-dochem.com/sitemap.xml`。
3. 建立真实实体信源：LinkedIn 公司主页、化工 B2B 目录与行业平台真实信息页（Europages / Kompass / Thomasnet / ChemicalBook 等）、真实外链与品牌引用，统一使用法定名 `Shanghai E-DO International LLC` 与 `www.e-dochem.com`。
4. 复测 `WebSearch` / Google 对 `"Shanghai E-DO International LLC"`、`site:e-dochem.com`、`info@e-dochem.com` 的收录与引用情况。

---

## v3 契约变更记录 · 第二十六批（首页品质核验视觉带 + 创始人 Profile 升级）

> **变更日期**：2026-12-27
> **触发原因**：用户上传一张「两名穿深蓝工装/白安全帽/白手套的技术人员手持白色粉末样品检验」的透明底 PNG，要求「这个图片设置在首页」；并要求「company 页面（About）内容更改，写一个有能量、有影响力的创始人 profile」。
> **变更范围**：`src/assets/scenes/quality-inspection.jpg`、`src/build/assets.mjs`、`src/components/blocks.mjs`、`src/build/pages/home.mjs`、`src/build/pages/about.mjs`、`src/styles/components.css`、`src/styles/layout.css`、`content/locales/{en,es,ar,ja,ko}.json`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**。

### 关键决定

1. **图片处理**：源图 664×480 RGBA 透明底 PNG（388 KB），边缘带浅色抠图光晕；合成至与 `--color-brand-tint`（#E8EFF6）完全一致的底色并转 JPEG q82（58 KB），光晕在该底色上不可见、与视觉带背景无缝融合。配图为示意图，非自有员工/工厂/实验室实拍，`alt=""` 由相邻 h2 承载语义（与 `industrySceneCard` 同口径），文案不声称自有质检团队或实验室。
2. **首页区块顺序**：hero → stats → **inspectionBand** → industries → products → valueProps → cta（6 区块 → 7 区块），新视觉带置于数字条之后、行业之前，视觉权重高；文案保持极简（1 标题 + 1 句 + 3 要点 + 1 链接），延续「首页减字」决策。
3. **创始人 Profile 升级**：`about.founder` 由 `{h2, paragraphs[2]}` 扩为 `{eyebrow, h2, quote, paragraphs[3], principles[3], signature}`，渲染器与样式对新增字段做可选降级；以主动语态、金句引言、三条经营原则与署名塑造成有能量、有影响力的创始人形象。真实性边界不变：Mr Wang 近 20 年化工品进出口经验、曾服务澳/泰/印尼/德/中东/墨/新市场、EDO 为出口贸易供应商非制造商、不写成立年份/虚构客户/认证/奖项。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 100 | **首页品质核验视觉带配图** | `src/assets/scenes/quality-inspection.jpg`、`src/build/assets.mjs` | 合成浅蓝底 JPEG 58 KB，映射至 `/images/scenes/quality-inspection.jpg` |
| 101 | **首页品质核验视觉带组件与样式** | `src/components/blocks.mjs` · `inspectionBand`、`src/build/pages/home.mjs`、`src/styles/components.css` | 桌面两栏（1.05fr 1fr）、移动堆叠；`.section--tint` 用 `--color-brand-tint`，`.section.inspection-band` 特异性 0,2,0 覆盖 `.section + .section` 的 padding；要点前青绿方点用逻辑属性适配 RTL |
| 102 | **About 创始人 Profile 升级** | `src/build/pages/about.mjs`、`src/styles/layout.css` | 新增 eyebrow / blockquote 引言 / 三原则列表 / 署名；引言左（RTL 右）青绿竖线；全用现有令牌、零硬编码色值 |
| 103 | **五语新增 `home.inspection` + 重写 `about.founder`** | `content/locales/{en,es,ar,ja,ko}.json` | 五语键名完全一致，地道本地化，零占位/上下标 |

### 磁盘现状核对（第二十六批，2026-12-27）

| 项 | 现状 | 结论 |
|---|---|---|
| `node src/build.mjs` | 阻断 **0** / HTML **241** / sitemap **240** / 警告 **150** / 占位 **38** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过，style= 与 <style> 0 次 |
| 五语首页 | 各 1 处 `inspection-band__img` + 1 处新视觉带 | ✅ 已核验 |
| 五语 About | 各含 eyebrow / quote / principles / signature 四元素 | ✅ 已核验 |
| 视觉核验 | Chrome headless 截图 en 首页 / en About / ar 首页 | ✅ 图片与底色融合、两栏对齐、阿语 RTL 镜像正确、无重叠 |
| CSS | `app.a83d4823.css`（61,983 bytes） | ✅ 换名生效 |
| CSP | `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'self'` | ✅ 不变 |

### 规则与总量状态

**未新增、未重编规则编号**；页面总量 **241**、sitemap **240**、警告 **150**、占位 **38** 均不变。

---

## v3 契约变更记录 · 第二十七批（饲料添加剂产品扩充 + 产品中心体积优化）

> **变更日期**：2026-12-28
> **触发原因**：用户要求「饲料添加剂里面去掉碳酸氢钠，增加甲酸钠、二甲酸钠、二甲酸钾、丙酸钙、甲酸、硫酸亚铁、硫酸锌、磷酸氢钙、碳酸钙、山梨酸钾」。
> **变更范围**：`content/products.json`、`content/locales/{en,es,ar,ja,ko}.json`、`src/components/product-table.mjs`、`src/styles/components.css`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；V34 包装长度、五语键集合、规格字典、SEO 长度及渲染后校验均沿用既有契约。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 104 | **饲料添加剂归属调整** | `content/products.json` | `sodium-bicarbonate` 移除 `feed-additives`，保留既有食品/工业归属；`sodium-formate` 新增 `feed-additives`；饲料分类最终 12 个 published 产品 |
| 105 | **新增 9 个饲料相关产品** | `content/products.json` | 新增 `sodium-diformate`、`potassium-diformate`、`calcium-propionate`、`formic-acid`、`ferrous-sulphate-monohydrate`、`zinc-sulphate-monohydrate`、`dicalcium-phosphate`、`calcium-carbonate`、`potassium-sorbate`；产品总数 31 → 40，order 32–40，默认 MOQ `20gp`，HS 继续 `[TBD]` 并整列隐藏；未擅自归属油田钻井 |
| 106 | **9 个新品五语完整内容** | 五语 `product.<slug>` 与 `dict` | 每语补齐名称、摘要、包装及详细包装、保质期、用途、CTA、SEO、外观/规格标签与通用详情区块；新增 3 个 appearance 枚举和 24 个 spec_item 键。规格为当前供货口径，最终以实际报价与批次 COA 为准，不虚构认证或检测典型值 |
| 107 | **甲酸包装摘要修复 V34** | 五语 `product.formic-acid.packaging` | en/es/ar 初稿分别 41/43/42 字符，超过 40 上限；缩短为 en `25/250 kg HDPE drum / 1200 kg IBC`、es `Bidón HDPE 25/250 kg / IBC 1200 kg`、ar `برميل HDPE 25/250 كغ / IBC 1200 كغ`，完整包装仍由 `packaging_detail` 承载 |
| 108 | **产品表去重复标记，守住 80 KiB 红线** | `src/components/product-table.mjs`、`src/styles/components.css` | 40 产品按行业展开为 76 行后，五语产品中心超过 80 KiB（最大 ar 97,761 B）；每行 CTA 由桌面/移动两条相同 `<a>` 合并为一条，以 CSS 切换文字链接/整行按钮；首列、第二列、末列改用稳定位置选择器，移除重复 class。`role="table"/"row"/"cell"/"columnheader"`、构建期 `data-label`、全部产品内容与行业分组均保留；优化后最大 ar 79,701 B |

### 磁盘现状核对（第二十七批，2026-12-28）

| 项 | 现状 | 结论 |
|---|---|---|
| `node src/build.mjs` / `npm run check` | 阻断 **0** / HTML **286** / sitemap **285** / 警告 **180** / 占位 **47** | ✅ 通过；渲染后 V35 / V41 / V27 / CSP 全过 |
| 产品与行业数量 | 40 产品、8 行业；饲料添加剂 12 个 | ✅ 碳酸氢钠移出，甲酸钠 + 9 新品就位 |
| 五语产品页 | 5 语 ×（甲酸钠 + 9 新品）= 50 页专项核验 | ✅ 详情页、行业链接、canonical 存在，阿语 RTL 正确，无 `[TBD]` 泄露 |
| 产品中心结构 | 每语 76 行；每行 7 个 role=cell、5 个移动标签、1 个产品名链接 + 1 个 CTA | ✅ 五语逐行断言通过，旧 `row-cta` class 0 残留 |
| 单页体积 | 最大 `dist/ar/products/index.html` **79,701 B**；其余产品中心 67,082–71,715 B | ✅ 全部低于 80 KiB（81,920 B）红线 |
| 视觉核验 | Chrome headless：英文 1440px 桌面表格、阿语 500px 移动卡片 | ✅ 表格列、移动标签、整行 CTA、RTL 均正常，无横向溢出 |
| CSS | `app.eff2c244.css`（61,996 bytes） | ✅ 仅产品表标记/选择器优化 |
| 公网 CI 部署 | ✅ 已验收（提交 `e723437`） | 五语相关页面 60/60 通过；饲料分类每语 12 产品；sitemap 285；llms.txt 40 产品；CSS `app.eff2c244.css` 生效。全站脚本 PASS 82 / FAIL 8，8 项均为既知裸域/重定向策略项，非本批回归 |

### 规则与总量状态

**未新增、未重编规则编号**；产品 31 → **40**，页面 241 → **286**，sitemap 240 → **285**。警告 150 → **180**、占位 38 → **47**，主要来自新增产品的 HS 待回填、文档按需提供与规格提示；油田钻井仍按真实空态保留 W13，不代填归属。

---

## v3 契约变更记录 · 第二十八批（行业目录完整重置 + 13 个新品）

> **变更日期**：2026-12-28
> **触发原因**：用户要求去掉食品添加剂类目，并按明确清单完整重置皮革、水处理、农业、工业、油田钻井产品，同时铝工业移除片碱；用户选择「按清单完整重置」，确认补建缺失产品并下架不再属于任何保留类目的旧产品。
> **变更范围**：`content/products.json`、`content/industries.json`、五语 `content/locales/*.json`、`src/build/contract.mjs`、`src/build/assets.mjs`、`src/build/schema.mjs`、`src/build.mjs`、`docs/`。
> **规则编号状态**：**未新增、未重编任何规则编号**；行业数量继续由 `INDUSTRY_SLUGS.length` 动态驱动，既有五语、SEO、CSP、产品与行业数据契约不变。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 109 | **删除食品添加剂行业** | `content/industries.json`、`src/build/contract.mjs`、`src/build/assets.mjs`、`src/build/schema.mjs`、五语行业与 SEO 文案 | `food-additives` 行业、icon 白名单、场景图构建映射及五语入口全部移除；行业由 8 个调整为 **7 个**，order 重排为 1–7；首页、About、页脚、行业总览、Organization description 同步为七行业且不含食品；**Organization.knowsAbout 同步去除 `Food additives`（`src/build/schema.mjs` 已修）** |
| 110 | **按用户清单完整重置行业归属** | `content/products.json` | 饲料 12、皮革 8、工业 5、农业 11、水处理 8、铝工业 3、油田钻井 8；跨行业展开共 **55 行**。水处理与油田中的 PAC / 聚合氯化铝统一映射 `polyaluminium-chloride`，PAM 保留阴离子与阳离子两个变体；二水与无水氯化钙均归属工业和油田；铝工业不再含片碱 |
| 111 | **新增 13 个 published 产品** | `content/products.json`、五语 `product.<slug>` 与 `dict` | 新增三水乙酸钠、二水草酸、冰醋酸、无水氯化铁、磷酸二氢钾、七水硫酸镁、五水硫酸铜、腐植酸钾、腐植酸钠、十水硼砂、氯化钠、六水氯化镁、氯化钾。产品总数 40 → **42**；默认 MOQ `20gp`，HS 继续 `[TBD]` 并隐藏，五语名称、用途、包装、保质期、CTA、SEO 与规格标签齐全 |
| 112 | **下架 11 个旧产品并清理旧 URL** | `content/products.json`、五语 `product.<slug>` 与对应 SEO | 下架 `cobalt-sulphate-heptahydrate`、`edta`、`eddha-fe-6`、`disodium-octaborate-tetrahydrate`、`sodium-hexametaphosphate`、`caustic-soda-flakes`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`soda-ash`、`sodium-bicarbonate`、`calcium-carbide`；构建产物不保留其 55 个五语详情页，食品行业 5 页亦不再生成，历史数据可由 Git 恢复 |
| 113 | **化学物质身份与宣传边界** | 13 个新品的 CAS / formula / molecular_weight / standard / specs | 三水乙酸钠 CAS `6131-90-4`、二水草酸 `6153-56-6`、无水氯化铁 `7705-08-0`、十水硼砂 `1303-96-4` 等均按具体水合物建档；腐植酸钾/钠按天然混合物写 `Complex organic mixture` 与 `Not applicable (mixture)`，不虚构固定分子式或分子量；硫酸铜仅写作物营养和肥料配方用途，不作农药功效宣传；规格最终以实际报价与批次 COA 为准 |
| 114 | **索引仅发布有效产品与行业** | `src/build.mjs`、sitemap、`llms.txt` | `buildLlmsTxt` 输入由全部产品改为 `publishedProducts`，避免未来 draft 产品进入 AI 索引；本批 sitemap 仅含 42 个发布产品及 7 个行业，`llms.txt` 同样为 42 个产品，不包含下架产品或食品行业旧链接 |
| 115 | **清理 SEO 与死字典警告** | 五语 `content/locales/*.json` | 英文行业 SEO description 与西语指南 SEO description 均缩至各语言上限内；按 `products.json` 实际使用的 appearance、grade、specs[].item 清理五语未使用字典键，不删除仍在用标签，W04 / W14 清零 |
| 116 | **五语行业正文与 SEO 去除旧产品自然语言残留** | 五语 `industry.<slug>`、`seo["industry.<slug>"]`、`docs/content-plan.md` | 独立复验发现旧产品不仅存在于 URL，也残留于行业 intro / applications / meta description。已按当前 products.json 重写五语七个行业范围与真实应用场景，清除碳酸氢钠、片碱、纯碱、EDTA、EDDHA、电石、八硼酸盐等下架产品，以及钾明矾、硫酸铝、氯化铵等错行业举例；检验方法中的合法 EDTA 与硼砂产品的辨别性对照不做机械删除。五语下架名称/别名及错行业产品扫描 failureCount=0，content-plan 的 295 条 TDK 与行业英文正文同步 |

### 磁盘现状核对（第二十八批，2026-12-28）

| 项 | 现状 | 结论 |
|---|---|---|
| `node src/build.mjs` / `npm run check` | 阻断 **0** / HTML **291** / sitemap **290** / 警告 **178** / 占位 **49** | ✅ 渲染后 V35 / V41 / V27 / CSP 全过；W04 / W14 均为 0。`npm run check:typical` 仅覆盖原源文档可映射的 17 节；13 个新品无 Typical result 源映射，另查其 products.json 与五语 product 子树 typical 字段/表述命中 0，最终仍须以报价与批次 COA 复核 |
| 产品与行业数量 | **42** 产品、**7** 行业、行业展开 **55** 行 | ✅ 七行业数量逐项与用户清单一致 |
| 新品五语页面 | 13 × 5 = **65** 页 | ✅ 全部生成，canonical、Product / BreadcrumbList JSON-LD、`lang/dir` 正确，阿语 RTL 正常，无 `[TBD]` 泄露 |
| 旧 URL 清理 | 11 × 5 = **55** 个下架产品页 + **5** 个食品行业页 | ✅ 全部不再生成；sitemap 与 `llms.txt` 无旧条目 |
| 内部链接 | 扫描 **291** 个 HTML 的站内 `href` | ✅ 死链 **0**；无下架产品或食品行业链接残留 |
| 产品中心体积 | en 56,226 / es 58,492 / ar 66,071 / ja 59,678 / ko 58,377 B | ✅ 五语均低于 80 KiB（81,920 B）红线，最大阿语页较上批进一步下降 |
| CSS | `app.eff2c244.css` | ✅ 本批无样式代码变更，CSP 不变 |
| 公网 CI 部署 | ✅ 已验收（提交 `6e45004`） | 65 个新品页全部 200；55 个旧产品页与 5 个食品行业页全部 404；35 个五语行业页及五语产品中心数量准确；sitemap 290、llms.txt 42 产品、五语首页无食品残留；CSP 与 HSTS `max-age=31536000` 正常，专项 failureCount=0 |

### 规则与总量状态

**未新增、未重编规则编号**；产品 40 → **42**，行业 8 → **7**，行业展开行 76 → **55**，页面 286 → **291**，sitemap 285 → **290**。HTML 增加 5 的净变化来自：新增 65 个产品页，移除 55 个旧产品页与 5 个食品行业页。

---

## v3 契约变更记录 · 第二十九批（食品行业与 4 产品恢复 + 新标语与四步规格确认流程）

> **变更日期**：2026-12-28
> **触发原因**：用户拍板新标语 `Your Spec. Our Standard.`、数字条「Years of team experience = `20+` / Customers served = `150+`」、以四步规格确认流程替换「Checked against your specification」图文核验带，并完整恢复食品添加剂行业与产品。
> **变更范围**：`docs/site-spec.md` **现行规范正文**（§1.1、§2.1–§2.3、§3.1–§3.3、§4.1、§5.3、§5.4.1–§5.4.8、§5.5.2–§5.5.7、§5.6、§7.7–§7.8、§8.3、§9.4、范围建议、最大风险、决策 3/4）。历史批次原文（含第二十八批删除食品行业的记录）**一律不改**。
> **精确口径来源**：磁盘 42 产品 / 7 行业（第二十八批现行状态）与 Git `e723437` 恢复项精确推导；target 为 **46 published 产品 / 8 行业 / 行业展开 67 行 / HTML 316 / sitemap 315 / SEO page-key 每语 64（合计 320 条 TDK）/ 占位 53 / JSON-LD 内容页 315 且无占位**。
> **规则编号状态**：**未新增、未重编任何校验规则编号**；行业数量仍由 `INDUSTRY_SLUGS.length` 动态驱动，V01–V43 / CSP / W01–W17 / 字母型警告全部沿用。

### 逐条变更

| # | 变更 | 落在哪节 / 文件 | 关键决定 |
|---|---|---|---|
| 117 | **恢复食品添加剂行业与全部关联映射** | §2.1、§3.1–§3.2、§5.3、§5.5.4、§8.3；`content/industries.json`、`src/build/contract.mjs`、`src/build/assets.mjs`、`src/build/schema.mjs` | `food-additives` 恢复为 order **2** / icon **`food`**，8 行业 order/icon 依次为 `feed1/feed`、`food2/food`、`leather3/leather`、`industrial4/industrial`、`agriculture5/agriculture`、`water6/water`、`aluminum7/aluminum`、`oilfield8/oilfield`；恢复 `/images/scenes/food-additives.jpg` 场景图映射、首页 8 张行业场景卡（桌面 4+4）与 Organization `description` / `knowsAbout` 中的 `Food additives` |
| 118 | **恢复 4 个食品产品并调整 3 个产品行业归属** | §1.1、§2.1、§3.3、§5.4.1、§5.4.7、§9.4；`content/products.json`、五语语言包 | 按 order 43–46 恢复 `sodium-hexametaphosphate`（`water-treatment` + `food-additives` + `industrial-manufacturing`）、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate`（后 3 个均为 `food-additives` + `industrial-manufacturing`）；`potash-alum` 增 `food-additives`（`leather-processing` + `food-additives`，**不恢复** `water-treatment`），`calcium-propionate` 与 `potassium-sorbate` 增 `food-additives`。产品 42 → **46**，行业展开 55 → **67 行**：feed 12 / food 7 / leather 8 / industrial 9 / agriculture 11 / water 9 / aluminum 3 / oilfield 8。第二十八批下架的其余旧产品**不恢复** |
| 119 | **页面总量与 TDK 口径重算** | §2.2–§2.3、§3.2–§3.3、§4.1、§5.5.7、§5.6、§7.7–§7.8、§8.3、范围建议 | 每语内容页 **63**（固定 8 含指南 1 + 行业 8 + 产品 46 + 隐私 1），5 语 315 + 根 404 = **HTML 316**、**sitemap 315**；SEO page-key 每语 **64**（含 `404`）、合计 **320 条 TDK**；尾斜杠精确枚举需求 290 → **315 条**（仍超 `redirects` 上限 100，维持平台降级 + canonical 兜底）；`llms.txt` 与 JSON-LD 同步为 46 产品 / 8 行业 / 315 内容页 |
| 120 | **首页新标语与数字条** | §3.1、§5.5.4 | H1 英文原文 **`Your Spec. Our Standard.`**（五语本地化对应文案归内容侧）；`home.stats.items[]` 第二项 `20+` Years of team experience（**归属团队 / 创始人从业经验，不写成公司成立年限**）、第三项 `150+` Customers served（按用户口径）；`30+` Countries served 与 `{{site.facts.annual_capacity}}` 不变 |
| 121 | **四步规格确认流程替换图文核验带** | §3.1、§5.5.4 | `home.inspection` 由 `{h2, text, points[], cta}` + `quality-inspection.jpg` 改为 `{h2, text, steps: [{title, text} × 4], cta}` 四步横向流程；`cta` 链到 `/contact/`；**首页不再加载 `quality-inspection.jpg`**（源资产 `src/assets/scenes/quality-inspection.jpg` 保留，但 **`dist/images/scenes/quality-inspection.jpg` 不产出**）。「Checked against your specification」及第二十六批图文带结构作废；首页由 9 区块精简为 **7 区块**（首屏 / stats / 四步流程 / 8 行业卡 / 主推产品 / `value_props` / CTA） |
| 122 | **占位、外观与非映射复核口径同步** | §5.4.1、§5.4.3、§5.4.4、§5.4.7、§5.4.8、§9.4、最大风险、决策 3 | 占位 **53 处** = 46 条 `hs_code` `[TBD]`（整列隐藏）+ 5 条 `hours_value` + 2 条 `social`（均不可见）；MOQ 46 条已录入（45 × `20gp` + 1 × `one_tonne`）；外观非白 / 非无色仍为 9 个、其余 37 个为白色 / 无色（恢复的 4 个食品产品均为白色 / 无色）；合规脚本未映射产品 23 → **27 个**（含第二十八批 13 个新品与第二十九批恢复的 4 个食品产品），**不得宣称 46 个产品全部通过** |
| 123 | **CSS 哈希与构建结果口径** | §9「剩余占位符现状」、本批磁盘核对表 | 前端随后重建并完成实测（引自 `reports/build-summary.txt`，生成时间 2026-12-28T13:41:29Z）：**阻断 0 / HTML 316 / sitemap 315 / 警告 195 / 占位 53 / CSS `app.b1b72365.css`**，315 页 canonical 与 JSON-LD 均无占位；第二十八批实测 291 / 290 / 178 仅作当时记录 |

### 磁盘现状核对（第二十九批，2026-12-28 21:38 核对时点）

> 首核时点 2026-12-28 21:38（前端与内容侧并行落盘中）；**下表已并入 21:41 重建后的实测结果与第 29 批公网验收结果（提交 `bedf3ec`）**（构建结果引自 `reports/build-summary.txt`，前端构建；独立复验由 v28-verifier 完成）。

| 项 | 现状 | 结论 |
|---|---|---|
| `content/industries.json` | **8 个行业**，order/icon 逐项与 §5.3 一致，`food-additives` order 2 / icon `food` 已恢复 | ✅ 与契约一致 |
| `content/products.json` | **46 个 published 产品**；行业展开 **67 行**（feed 12 / food 7 / leather 8 / industrial 9 / agriculture 11 / water 9 / aluminum 3 / oilfield 8）；4 个恢复产品 order 43–46；`potash-alum` 为 `leather-processing` + `food-additives`、`calcium-propionate` 与 `potassium-sorbate` 增 `food-additives` | ✅ 与契约一致 |
| 占位计数 | `content/*.json` + 五语 `content/locales/*.json` 共 **53 处**（46 `[TBD]` + 2 `{{UPPER_SNAKE}}` = 46 HS + 5 `hours_value` + 2 `social`）；`reports/tbd-report.txt` 占位标记总数 **53** | ✅ 与契约一致 |
| 五语 `seo` 键 | 每语 **64 个 page-key**（含 `404`） | ✅ 与契约一致 |
| 构建侧行业与资产映射 | `src/build/contract.mjs` 的 `INDUSTRY_SLUGS` 8 项 / `INDUSTRY_ICONS` 含 `food`；`src/build/assets.mjs` 含 `food-additives.jpg` 场景映射；`src/build/schema.mjs` 的 Organization `description` 与 `knowsAbout` 含 `Food additives`；`src/assets/scenes/food-additives.jpg` 已就位 | ✅ 与契约一致 |
| 首页五语文案 | 五语 `home.h1` 均为 `Your Spec. Our Standard.` 对应本地化；`home.stats.items[]` 均为 `30+ / 20+ / 150+ / {{site.facts.annual_capacity}}`；`home.inspection` 均为 `{h2, text, steps[4], cta}` | ✅ 按 §3.1 与 §5.5.4 落盘 |
| 首页四步流程与 8 卡片布局 | `src/build/pages/home.mjs` 实际拼装 **7 区块**：`hero + statsBar + specFlowBand + industries + products + valueProps + cta`；`dist/images/scenes/` 含 8 张行业场景图，不含 `quality-inspection.jpg` | ✅ 与 §3.1 一致 |
| 构建产物与 CSS 哈希 | `reports/build-summary.txt`（2026-12-28T13:41:29Z）：阻断 **0** / HTML **316** / sitemap **315** / 警告 **195** / CSS `app.b1b72365.css`；**315 页 canonical 全部指向自身语言版本，315 页 JSON-LD 含占位为 0** | ✅ 与契约一致 |
| HSTS / 品牌路径 | 沿用第二十八批已修状态：`Strict-Transport-Security: max-age=31536000`（不含 `includeSubDomains`）；`/images/brand/logo.png`、`logo-white.png`、`/favicon.png` | ✅ 按第 28 批已修状态保留，公网验收复测通过 |
| **公网 CI 部署** | **✅ 已验收（提交 `bedf3ec`）**：`/tmp/verify-v29-public.mjs` **failureCount=0**；五语首页 **5/5** 含新 H1 `Your Spec. Our Standard.`、`20+` / `150+`、四步流程、8 场景卡（含 `food-additives.jpg`）、无 `quality-inspection.jpg` / `inspection-band`；en `Organization.knowsAbout` 含 `Food additives`；**40/40** 行业页计数与 **67 行**目录正确；**20/20** 恢复产品页 200；sitemap **315**、llms.txt **46 产品**、CSS `app.b1b72365.css`、CSP 完整、HSTS `max-age=31536000` | ✅ 与契约一致 |

### 规则与总量状态

**未新增、未重编规则编号**；产品 42 → **46**，行业 7 → **8**，行业展开行 55 → **67**，每语内容页 58 → **63**，HTML 291 → **316**，sitemap 290 → **315**，SEO page-key 每语 59 → **64**（合计 295 → **320 条 TDK**），占位 49 → **53**，JSON-LD 内容页 290 → **315** 且正式模式含占位为 **0**。本批契约同步**仅修改 `docs/site-spec.md`，未自行提交 git、未执行构建**；上表构建与实测结果引自前端 `reports/build-summary.txt` 与 v28-verifier 独立复验，**第 29 批公网验收已通过（提交 `bedf3ec`，`/tmp/verify-v29-public.mjs` failureCount=0）**。
