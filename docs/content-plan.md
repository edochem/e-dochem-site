# 内容策划书 content-plan.md

> 由 `content-strategist`（字有物）产出。**每页文案都是可直接上线的最终稿**，五语语言包已同步落到 `content/locales/*.json`。
> 站点类型：B2B 基础化工品外贸进出口企业官网 ｜ 默认语言 en，五语 en / es / ar（RTL）/ ja / ko。
> 本文档的站点文案全部由 `content/locales/en.json` 生成，与语言包**逐字一致**；改文案请改语言包，不要改本文档。

## 0. 交付物与数据契约

### 0.1 产出文件

| 文件 | 内容 |
|---|---|
| `content/site.json` | 品牌与联系信息（**品牌名 / 法律主体全称 / 邮箱 / WhatsApp / 官网域名已回填真实值**；电话 / 地址 / 表单端点仍占位）、导航、路由、五语配置、表单 11 字段、schema 计划、素材目录、`facts`（10 键，9 项 `[TBD]` + `moq_default` = `20GP`）、`certifications`（空数组）、`legal`、`nav_cta`、`analytics`、`flags` |
| `content/industries.json` | 7 个行业：`slug` / `order` / `icon` |
| `content/products.json` | **30 条真实产品**（源文档 28 个产品 + 2 条变体拆分）：结构化非翻译字段（`industries[]` / `cas` / `hs_code` / `formula` / `molecular_weight` / `standard` / `appearance` / `grade` / `grades[]` / `specs[]` / `moq`（枚举）/ `shelf_life` / `order` / `featured` / `documents` / `status`） |
| `content/locales/en.json` | 英文母版语言包（51 个顶层键，1947 个叶子节点） |
| `content/locales/{es,ar,ja,ko}.json` | 与 `en.json` **key 结构完全一致**的完整翻译（叶子节点数 1947 / 1947 / 1947 / 1947） |

**产品数据规模**：30 条产品、269 行规格、146 个 `dict.spec_item` 枚举、24 个 `dict.appearance` 枚举、15 个 `dict.grade` 枚举、1 个 `dict.moq` 枚举、6 条 `featured`。

### 0.2 语言包顶层键（51 个，五语完全一致）

`meta` `nav` `dict` `home` `products` `industries` `about` `quality` `faq` `contact` `privacy` `notfound` `footer` `seo`
＋ 7 个扁平行业键 `industry.<slug>` ＋ 30 个扁平产品键 `product.<slug>`

- **`industry.<slug>` / `product.<slug>` 是字面量扁平键**，不是嵌套对象。写成 `"industry": { "feed-additives": {...} }` 会导致构建失败。
- `seo` 是扁平对象，page-key 直接取契约值：`seo["home"]`、`seo["industry.feed-additives"]`、`seo["product.calcium-formate"]`。共 **46 个 page-key**（1 首页 + 1 产品中心 + 1 行业总览 + 7 行业页 + 30 产品页 + 关于 / 质量 / FAQ / 联系 / 隐私 / 404）。
- `dict` 承载**结构化字段的翻译**：`dict.appearance.*`（24 项）、`dict.grade.*`（15 项）、`dict.moq.*`（1 项）、`dict.spec_item.*`（146 项）、`dict.spec_unit_note`、`dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`（规格表三列表头）。
- **`dict.packaging` 已删除**（V33 阻断）。包装文案改由 `product.<slug>.packaging`（短，≤ 40 字符，用于产品表列）与 `product.<slug>.packaging_detail`（完整描述，用于详情属性区）承担。
- **`products.spec_table` 不存在**（V42 阻断）。三列表头在 `dict.spec_col_*`。
- `products.attributes`（10 键）与 `products.documents`（4 键）是**全局键**，不挂 `product.<slug>`。

### 0.3 前端必须知道的九条渲染约定

1. **`products.json` 里的 `appearance` / `grade` / `grades[]` / `moq` / `specs[].item` 存的是 key，不是文案。** 渲染时用 `dict.appearance[key]`、`dict.grade[key]`、`dict.moq[key]`、`dict.spec_item[item]` 查表。五语共用一份结构化数据，不重复翻译。**`moq` 不得原样渲染**——它是枚举值 `20gp`，直接输出会让非中文页面显示英文标识符。
2. **规格表是三列**：行标签 `dict.spec_item[specs[].item]` / 限值 `specs[].value` / 方法 `specs[].method`，表头 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`。**限值只放限值本身，单位在行标签里**（源文档 Test item 自带单位）。
3. **六个字段不翻译、五语页面显示完全相同**：`cas` / `hs_code` / `formula` / `molecular_weight` / `standard` / `specs[].method`。在 RTL 页面里这六项需要 `dir="ltr"`。
4. **`[TBD]` 是机器标记，不是展示文案。** 占位模式下渲染 `[TBD]` 文本并加 `is-tbd` class（`flags.show_tbd_placeholder = true`），同时计入 `reports/tbd-report.txt`。正式模式（`false`）下页面可见文本中出现 `[TBD]` 即阻断（V27）。
5. **HS 编码列是条件渲染（site-spec §5.4.4）。** 30 条 `hs_code` 全为 `[TBD]` → 产品表**不渲染 HS 列**、产品详情**不渲染 HS 项**；标签键 `products.table.hs_code` / `products.attributes.hs_code` / `product.<slug>.attributes.hs_code` **保留不删**，仅渲染时跳过。任一产品回填真实 HS 后整列立即出现。**因此文案不得声称「产品页显示 HS 编码」**——五语正文已改为「HS 编码在报价时确认」。
6. **品牌名不织进句子；法律主体全称只在固定的四处出现。** 所有语言包正文用 we / our company / 当公司 / 当社 / 당사 表述。`site.json` 里有**两个不同用途的名字**，不得混用：

| 字段 | 值 | 落点 |
|---|---|---|
| `brand.name` / `brand.short_name` | `EDO`（品牌名） | 页头品牌区 `header.mjs:50,52`、页脚品牌区 `footer.mjs:61`、`og:site_name`（`seo.mjs:49`）、WebSite JSON-LD `name`（`schema.mjs:35`）、favicon / 素材文件名（`assets.mjs:185,296`） |
| `brand.legal_name` | `SHANGHAI E-DO INTERNATIONAL LLC`（法律主体全称） | ① `contact.form.consent`（询盘表单同意勾选）② `privacy.controller_note`（数据控制者声明）③ `footer.copyright`（版权行）——三处都走 `{{site.brand.legal_name}}` 令牌；④ Organization / ContactPage 的 JSON-LD `name`（`schema.mjs:19`、`:143`） |

> 隐私页与版权行**本来就该是法律主体全称**，不是品牌简称。`legal_name` 是拉丁专有名词，**实测在阿语页安全**（连字符与空格都夹在两个 L 之间，整串保持一个 LTR 片段，见 §8.1 的 bidi 实测表）。
7. **语言包内禁止 `{{UPPER_SNAKE}}`、禁止硬编码邮箱 / 电话 / 域名 / 品牌名。** 联系信息全部从 `site.json` 读，语言包里只有标签。
8. **所有数字与商务条款走 `{{site.facts.<key>}}`。** 成立年份、出口国家数、产能、员工数、交期、样品政策、付款方式、Incoterms、装运港、起订量——语言包里一个数字都不自己写。
9. **`{{count}}` / `{{product}}` / `{{industry}}` 是小写运行时占位符**，`{{link:<key>}}` 与 `{{site.<path>}}` 是构建期令牌。**大写双花括号一律禁止**（会被 UPPER_SNAKE 校验拦截）。

### 0.4 `facts` 与 `certifications`（严禁编造）

`site.json` 的 `facts` 恰好 10 个键。**已回填 5 项**（`founded_year` / `lead_time` / `incoterms` / `main_ports` / `moq_default`），**其余 5 项仍为 `[TBD]`**：

| key | 含义 | 页面落点（实际引用位置） |
|---|---|---|
| `founded_year` | 成立年份 | `about.facts.items[0]` |
| `export_countries` | 出口国家 / 地区数 | `home.hero.trust_strip[0]` ＋ `about.facts.items[1]` |
| `annual_capacity` | 年产能 | `about.facts.items[2]` |
| `employees` | 员工数 | `about.facts.items[3]` |
| `lead_time` | 典型交期 | `home.hero.trust_strip[1]` |
| `sample_policy` | 样品政策 | `faq.items[0].a` |
| `payment_terms` | 付款方式 | `home.hero.trust_strip[3]` |
| `incoterms` | 贸易条款（Incoterms） | `about.facts.items[5]` |
| `main_ports` | 主要装运港 | `about.facts.items[4]` |
| `moq_default` | 默认起订量 | `home.hero.trust_strip[2]` |

10 个键**全部**在语言包中被引用（无孤儿键），客户回填 `site.json` 后无需改任何语言包即可生效。

`site.json` 的 `certifications` 是**空数组 `[]`**——因此质量页的认证清单区块**结构上不渲染**，而不是用话术绕过去。质量页 `certifications.intro` 与 FAQ 第 11 条（认证）的写法是「告诉我们你的市场要求什么认证，我们确认该产品能提供什么」，不声称持有任何认证。

### 0.5 数据来源与不公开项声明

> **产品数据来自用户提供的真实技术资料，不是示例清单。** `flags.sample_product_list = false`。

**数据源**：`content/source/product-technical-documentation-en.md`（文档编号 **TDS-SDS-2026-01 Rev 1.0**，259 KB / 4234 行）。该文档 §1.0 汇总表列出 28 个产品，§1.1–§1.28 为逐产品资料页，§3.1 列出 24 项依据标准，§3.2 为发布前检查清单，§3.3 为免责声明。

**产品数 28 → 30 的原因**：源文档 §1.5 聚丙烯酰胺与 §1.13 氯化钙各含**两套完全独立的规格表**（不同指标限值、不同检验方法）。合并进同一个 `specs[]` 会违反 V08（同一产品内检测项不重复）导致构建失败，因此按用户拍板拆成 4 个独立产品：

| 原条目 | 拆成 | slug | CAS | 分子量 | 化学式 |
|---|---|---|---|---|---|
| `polyacrylamide` | 阴离子型 | `polyacrylamide-anionic` | `9003-05-8` | `Polymer — not applicable` | `(C₃H₅NO)ₙ` |
| | 阳离子型 | `polyacrylamide-cationic` | `9003-05-8` | `Polymer — not applicable` | `(C₃H₅NO)ₙ` |
| `calcium-chloride` | 二水片状 | `calcium-chloride-dihydrate` | `10035-04-8` | `147.0` | `CaCl₂·2H₂O` |
| | 无水 | `calcium-chloride-anhydrous` | `10043-52-4` | `111.0` | `CaCl₂` |

**CAS 不推测、不编造**：聚丙烯酰胺源文档只给了一个 CAS，两个变体共用；氯化钙源文档明确给了两个 CAS，按变体分配。原父条目 `polyacrylamide` 与 `calcium-chloride` **不保留**。

**两项用户决定的不公开项（硬约束）**：

| 项 | 决定 | 依据 | 落地方式 |
|---|---|---|---|
| **Typical result（典型值）一律不公开** | 源文档 §3.3 明确说明典型值是行业参考数值、**不构成批次保证** | 用户决定 | COA 表只录 **Test item / Specification / Test method** 三列，Typical result 列**整列不录入**；`specs[].value` 只放限值本身 |
| **SDS 不上线** | 源文档 §3.2 说明 SDS 是参考模板，需填入公司信息并由具备资质的安全专业人员签字 | 用户决定 | 30 条产品的 `documents[]` **全部保持空数组**；产品页文档区块只显示 `documents.available_on_request` 这句说明，不渲染任何文档卡、不出现死链 |

**数据录入说明（供日后复核）**：

- `hs_code`：**30 条全部 `[TBD]`**（源文档不含 HS 列）→ 触发 §5.4.4，HS 列整列隐藏。
- `moq`：**30 条全部为枚举 `20gp`**（用户回填「其他产品 MOQ 是 20GP」）。源文档不含起订量；该值由用户提供，**不是**源文档原文。显示文案走 `dict.moq.20gp`，五语各一条。**钼酸钠（用户提到的「高价值新品」）不在源文档里，拿到 COA 之前不建任何条目**——限值必须逐行来自 COA，不得凭行业惯例编规格。
- `shelf_life`：源文档有真实值（4 种：`12 months` / `24 months` / `36 months` / `12 months, dry and sealed`），已录入，并在语言包提供五语本地化覆盖 `product.<slug>.shelf_life`。
- `standard`：源文档 §1 各产品的 Specification standard 字段原文录入；`calcium-chloride-*` 为 `HG/T 2327—2004`。
- **等级为「依据标准推导」的两处**：`calcium-chloride-dihydrate` / `calcium-chloride-anhydrous` 与 `caustic-soda-flakes` 的源文档标题行**没有等级词**，填入的 `industrial_grade` 是**依据其标准推导**（`HG/T 2327—2004` 与 `GB/T 209—2018` 均为工业用标准），不是源文档原文。源文档称氯化钙两个变体为 "Two grades"（Type IV 74% / Type I 94%），但**不新增等级枚举**——Type IV / 74% 与 Type I / 94% 写进产品名与 summary。
- **多等级产品的主等级选择**：源文档标题行第 4 字段混装等级词与形态 / 含量描述（如 `Solid, 30% Al₂O₃`、`Flakes, 99%`、`Type I, first grade`），不做正则抽取；标题行未写等级时，取源文档 §3.1 中该标准的标题等级。**主等级选择需用户确认**。
- **`industries[]` 由内容侧按源文档 Applications 原文判定**（1–3 个，第一个为主行业），**需用户确认**。错判会让采购方在错误的行业页找不到货。

## 1. SEO 关键词地图

### 1.1 英文主词与长尾词（一词一页）

| 页 | 主词 | 长尾词（2–4） | 搜索意图 | 落点（哪个区块承接） |
|---|---|---|---|---|
| 首页 `/` | basic chemical exporter | basic chemicals for export、chemical supplier for feed and food、industrial chemical export company | 找服务 | H1 + 信任条 + 文件区块 |
| 产品中心 `/products/` | basic chemical product list | list of basic chemicals、chemical products by application、industrial chemicals catalogue | 找信息 | H1 + 导语 + 行业锚点导航 + 产品表 |
| 应用行业 `/industries/` | chemical industries we supply | chemicals by industry、industrial chemical applications、chemical supplier industries | 找信息 | H1 + 导语 + 7 张行业卡 |
| 行业页 `/industries/feed-additives/` | feed additives supplier | feed grade calcium formate supplier、feed grade manganese sulphate、sodium bicarbonate for animal feed | 找服务 | H1 + intro + applications + why_us |
| 行业页 `/industries/food-additives/` | food additives supplier | food grade citric acid monohydrate、trisodium citrate dihydrate supplier、potash alum food grade | 找服务 | H1 + intro + applications + why_us |
| 行业页 `/industries/leather-processing/` | leather chemicals supplier | leather bating acid supplier、potash alum for leather tanning、ammonium chloride for leather dyeing | 找服务 | H1 + intro + applications + why_us |
| 行业页 `/industries/industrial-manufacturing/` | industrial chemicals supplier | caustic soda flakes supplier、soda ash supplier、calcium chloride flakes supplier | 找服务 | H1 + intro + applications + why_us |
| 行业页 `/industries/agriculture/` | fertiliser raw materials supplier | chelated iron fertiliser supplier、EDDHA Fe 6 supplier、manganese sulphate fertiliser grade | 找服务 | H1 + intro + applications + why_us |
| 行业页 `/industries/water-treatment/` | water treatment chemicals supplier | anionic polyacrylamide supplier、polyaluminium chloride supplier、activated carbon coconut shell supplier | 找服务 | H1 + intro + applications + why_us |
| 行业页 `/industries/aluminum-industry/` | aluminium industry chemicals | synthetic cryolite supplier、potassium fluoroaluminate supplier、potassium fluoroborate supplier | 找服务 | H1 + intro + applications + why_us |
| 产品页 `/products/<slug>/` × 30 | 产品英文名 + CAS（见 §1.2） | `<产品名> CAS <号>`、`<产品名> specification`、`<产品名> supplier` | 找信息 → 找服务 | H1（产品名）+ 规格表 + CTA |
| 关于我们 `/about/` | about basic chemical export company | how we work with buyers、chemical supplier company profile | 找品牌 | H1 + story + capabilities + markets |
| 质量与文件 `/quality/` | chemical quality documents | COA MSDS TDS supplier、certificate of analysis chemical export、export documents for chemicals | 找信息 | H1 + documents 区块 + testing 区块 |
| FAQ `/faq/` | chemical supplier FAQ | chemical sample policy、minimum order quantity chemicals、chemical export payment terms | 找信息 | H1 + 12 条问答 |
| 联系询盘 `/contact/` | request chemical quotation | chemical inquiry form、get quote for chemicals、contact chemical supplier | 找服务 | H1 + 表单 |
| 隐私政策 `/privacy/` | privacy policy inquiry form | how we handle inquiry data、contact form data retention | 找信息 | H1 + 5 节正文 |

**去重校验**：30 个产品主词各不相同（产品名 + CAS 组合天然唯一；聚丙烯酰胺两个变体共用 CAS `9003-05-8`，靠 `Anionic` / `Cationic` 区分）；行业主词与产品主词不重叠（行业页打「行业 + supplier」，产品页打「产品名 + CAS」）；`water treatment chemicals supplier` 只出现在水处理行业页，首页不抢这个词。

**行业长尾词已按真实产品线重写**：旧版行业长尾词指向的 `basic chromium sulfate`、`TCCA` / `SDIC`、`titanium dioxide`、`MAP` / `DAP`、`borax`、`calcined alumina`、`aluminium fluoride` 等**均不在本次真实产品线内**，已全部替换为实际在售产品。

### 1.2 产品页主词表（30 条）

| slug | 主词（title 承载） |
|---|---|
| `calcium-formate` | Calcium Formate \| CAS 544-17-2 |
| `potassium-formate` | Potassium Formate \| CAS 590-29-4 |
| `sodium-formate` | Sodium Formate \| CAS 141-53-7 |
| `potassium-tetraoxalate-dihydrate` | Potassium Tetraoxalate \| CAS 6100-20-5 |
| `polyacrylamide-anionic` | Anionic Polyacrylamide \| CAS 9003-05-8 |
| `polyacrylamide-cationic` | Cationic Polyacrylamide \| CAS 9003-05-8 |
| `polyaluminium-chloride` | Polyaluminium Chloride \| CAS 1327-41-9 |
| `potassium-fluoroborate` | Potassium Fluoroborate \| CAS 14075-53-7 |
| `synthetic-cryolite` | Synthetic Cryolite \| CAS 15096-52-3 |
| `potassium-fluoroaluminate` | Potassium Fluoroaluminate \| CAS 13775-52-5 |
| `manganese-sulphate-monohydrate` | Manganese Sulphate Monohydrate \| CAS 10034-96-5 |
| `cobalt-sulphate-heptahydrate` | Cobalt Sulphate Heptahydrate \| CAS 10026-24-1 |
| `potassium-carbonate` | Potassium Carbonate \| CAS 584-08-7 |
| `calcium-chloride-dihydrate` | Calcium Chloride Dihydrate \| CAS 10035-04-8 |
| `calcium-chloride-anhydrous` | Calcium Chloride Anhydrous \| CAS 10043-52-4 |
| `citric-acid-chelated-iron` | Citric Acid Chelated Iron \| CAS 3522-50-7 |
| `edta` | EDTA \| CAS 60-00-4 |
| `eddha-fe-6` | EDDHA-Fe 6% \| CAS 16455-61-1 |
| `disodium-octaborate-tetrahydrate` | Disodium Octaborate \| CAS 12280-03-4 |
| `sodium-hexametaphosphate` | Sodium Hexametaphosphate \| CAS 10124-56-8 |
| `caustic-soda-flakes` | Caustic Soda Flakes \| CAS 1310-73-2 |
| `aluminium-sulphate` | Aluminium Sulphate \| CAS 10043-01-3 |
| `potash-alum` | Potash Alum \| CAS 7784-24-9 |
| `citric-acid-monohydrate` | Citric Acid Monohydrate \| CAS 5949-29-1 |
| `trisodium-citrate-dihydrate` | Trisodium Citrate Dihydrate \| CAS 6132-04-3 |
| `soda-ash` | Soda Ash \| CAS 497-19-8 |
| `sodium-bicarbonate` | Sodium Bicarbonate \| CAS 144-55-8 |
| `ammonium-chloride` | Ammonium Chloride \| CAS 12125-02-9 |
| `activated-carbon-coconut-shell` | Coconut Shell Activated Carbon \| CAS 7440-44-0 |
| `calcium-carbide` | Calcium Carbide \| CAS 75-20-7 |

> 产品页主词 = `product.<slug>.name` 的检索形态 + CAS。CAS 在五语完全一致，是本站最可靠的跨语言锚点。

### 1.3 其余四语每页核心词

| 页 | es | ar | ja | ko |
|---|---|---|---|---|
| 首页 | exportador de químicos básicos | مصدر مواد كيميائية أساسية | 基礎化学品 輸出 | 기초화학품 수출 |
| 产品中心 | lista de productos químicos básicos | قائمة المنتجات الكيميائية الأساسية | 基礎化学品 製品リスト | 기초화학품 제품 목록 |
| 应用行业 | industrias químicas que suministramos | القطاعات التي نورّدها | 供給業界 | 공급 산업 |
| feed-additives | aditivos para alimentación animal | إضافات الأعلاف | 飼料添加物 | 사료 첨가제 |
| food-additives | aditivos alimentarios | الإضافات الغذائية | 食品添加物 | 식품 첨가제 |
| leather-processing | químicos para cuero | مواد كيميائية للجلود | 皮革用化学品 | 가죽용 화학품 |
| industrial-manufacturing | químicos industriales | مواد كيميائية صناعية | 工業用化学品 | 공업용 화학품 |
| agriculture | químicos agrícolas | مواد كيميائية زراعية | 農業用化学品 | 농업용 화학품 |
| water-treatment | químicos para tratamiento de agua | مواد كيميائية لمعالجة المياه | 水処理用化学品 | 수처리용 화학품 |
| aluminum-industry | químicos para la industria del aluminio | مواد كيميائية لصناعة الألمنيوم | アルミニウム工業用化学品 | 알루미늄 산업용 화학품 |
| 产品页（30） | 产品名 + CAS | اسم المنتج + CAS | 製品名 + CAS番号 | 제품명 + CAS 번호 |
| 关于我们 | empresa de exportación de químicos | شركة تصدير مواد كيميائية أساسية | 基礎化学品輸出企業 | 기초화학품 수출 기업 |
| 质量与文件 | calidad y documentos | الجودة والمستندات | 品質と書類 | 품질 및 서류 |
| FAQ | preguntas frecuentes | الأسئلة الشائعة | よくある質問 | 자주 묻는 질문 |
| 联系询盘 | solicitar cotización | اطلب عرض سعر | 見積依頼 | 견적 요청 |
| 隐私政策 | política de privacidad | سياسة الخصوصية | プライバシーポリシー | 개인정보 처리방침 |

> 产品名与行业名的四语译法见 §4 术语对照表。**产品名 + CAS 是唯一跨语言稳定的主词结构**——CAS 号在五语里完全一致，这是这个站最可靠的跨语言锚点。

## 2. 逐页英文母版文案

> 下列文案全部取自 `content/locales/en.json`，与语言包逐字一致。信息层级是给前端的排版顺序建议。

### 2.1 首页 `/`

- **title**：`Basic Chemical Exporter | Feed, Food, Water Treatment`
- **description**：`We supply powder and crystalline basic chemicals for feed, food, leather, agriculture, water treatment and aluminium. COA, MSDS and TDS on request.`
- **H1**：Basic chemicals supplied to specification, with export documentation.
- **主词**：basic chemical exporter
- **长尾词**：basic chemicals for export、chemical supplier for feed and food、industrial chemical export company

**区块 1：首屏**（信息层级：先说「按你的规格供」→ 再说覆盖哪些行业 → 再说文件 → 最后给两个动作）

- H1：Basic chemicals supplied to specification, with export documentation.
- 副标题：We supply powder and crystalline basic chemicals for animal feed, food processing, leather, industrial manufacture, agriculture, water treatment and aluminium. Every quotation is built against your grade and packaging, and COA, MSDS and TDS are provided on request.
- 主按钮：**Send a product inquiry** → 跳转 `/contact/`
- 次按钮：**Browse the product list** → 跳转 `/products/`

**区块 2：信任条**（不是形容词，是「每份报价里有什么」；数值全部走 `{{site.facts.*}}`）

| value | label |
|---|---|
| `{{site.facts.export_countries}}` | Countries and regions we export to |
| `{{site.facts.lead_time}}` | Lead time after payment (days) |
| `{{site.facts.moq_default}}` | Typical minimum order quantity |
| `{{site.facts.payment_terms}}` | Payment terms |

**区块 3：代表性产品**

- 标题：Representative products
- 导语：A selection from the product list. Each product page shows CAS number, appearance, packaging and the specification points we confirm before quoting.
- 承接：6 条 `featured: true` 产品卡（v15 用户拍板）：`calcium-formate`、`sodium-formate`、`polyacrylamide-anionic`、`polyacrylamide-cationic`、`polyaluminium-chloride`、`manganese-sulphate-monohydrate`
- **显示顺序 = `order` 升序**（`src/build.mjs:113` 的 `sortProducts = (a, b) => (a.order - b.order) || a.slug.localeCompare(b.slug)`，`featuredProducts` 从已排序的 `publishedProducts` 里 filter）。**`order` 字段一个都不改**——它同时决定产品中心页 30 个产品的列表顺序，为首页排序去动它会牵动全站。

| 位置 | slug | order | 显示名 |
|---|---|---|---|
| 1 | `calcium-formate` | 1 | Calcium Formate |
| 2 | `sodium-formate` | 3 | Sodium Formate |
| 3 | `polyacrylamide-anionic` | 5 | Polyacrylamide (Anionic) |
| 4 | `polyacrylamide-cationic` | 6 | Polyacrylamide (Cationic) |
| 5 | `polyaluminium-chloride` | 7 | Polyaluminium Chloride |
| 6 | `manganese-sulphate-monohydrate` | 11 | Manganese Sulphate Monohydrate |

- 两条聚丙烯酰胺变体 `order` 相邻（5 / 6），在 3 列网格里并排出现，读起来是一对；两个甲酸盐也在最前两位（1 / 3）。**这个顺序恰好是化学上连贯的分组，不需要改 `order`。**
- **被移出推荐位的 3 个**（`synthetic-cryolite` / `caustic-soda-flakes` / `sodium-bicarbonate`）仍在产品中心页与各自行业页里，只是不上首页。**不做任何补偿动作**（不加提示、不改文案）。
- ⚠️ **一个覆盖面的后果**：新 6 条只覆盖 **5 个行业**（`agriculture` / `feed-additives` / `industrial-manufacturing` / `leather-processing` / `water-treatment`），**`aluminum-industry` 与 `food-additives` 不再有代表产品上首页**。这是用户选品的直接结果，不是错误——首页另有「Applications by industry」区块承载全部 7 个行业入口，所以这两个行业的访客仍能从首页进入。**契约侧无约束**：`featured` 只有 V06（数量 ≤ 6）一条规则，没有行业覆盖要求。
- 链接：**See the full product list** → `/products/`

**区块 4：应用行业**

- 标题：Applications by industry
- 导语：Products are grouped by the industry they are used in, so you can find the grade you need without reading a full catalogue.
- 承接：7 张行业卡（图标 + `industry.<slug>.name` + `intro` 截断）
- 链接：**See all seven industries** → `/industries/`

**区块 5：文件（这是这个站最关键的转化区块）**

- 标题：The paperwork your QA and customs teams ask for
- 导语：We treat documentation as part of the delivery, not as a follow-up request.

| title | text |
|---|---|
| COA — Certificate of Analysis | Batch-specific results for assay and the impurity parameters in the agreed specification. |
| MSDS / SDS — Safety Data Sheet | Issued on request with your quotation, in the language and format your destination requires. |
| TDS — Technical Data Sheet | Physical properties, specification limits, handling and storage guidance. |
| Invoice, packing list, bill of lading | Standard export documents prepared for each shipment. |

- 链接：**See how we handle documents** → `/quality/`

**区块 6：询盘到发货的流程**

- 标题：How an inquiry becomes a shipment

| 步 | title | text |
|---|---|---|
| 1 | Send your specification | Tell us the product, grade, assay, packaging and destination port. |
| 2 | Receive a quotation | We reply with price, MOQ, lead time and the document set available for that grade. |
| 3 | Confirm the grade | Samples can be arranged before the first order so your lab can verify the material. |
| 4 | Production and packing | Material is prepared against the agreed specification, packed and inspected before loading. |
| 5 | Documents and departure | The final document set is issued and sent with the shipment. |

**区块 7：常见问题摘录**

- 标题：Common questions
- 承接：取 `faq.items` 前 3–4 条
- 链接：**See all questions** → `/faq/`

**区块 8：收尾 CTA**

- 标题：Tell us what you are buying
- 正文：Send the product name, grade, quantity and destination. We will come back with a quotation and the document list for that grade.
- 按钮：**Request a quotation** → 跳转 `/contact/`

**需要用户替换处**：信任条四个 `value` 全部是 `{{site.facts.*}}` 令牌，客户回填 `site.json` 的 `facts` 后自动生效，无需改语言包。

### 2.2 产品中心 `/products/`

- **title**：`Product List | Basic Chemicals by Application`
- **description**：`Browse our basic chemical product list by industry. Each product page shows CAS number, appearance, packaging and specification points.`
- **H1**：Basic chemical product list
- **主词**：basic chemical product list
- **长尾词**：list of basic chemicals、chemical products by application、industrial chemicals catalogue

**区块 1：标题区**（信息层级：先说这是按行业分组的产品表 → 再说每行能看到什么）

- H1：Basic chemical product list
- 导语：Products are grouped by application industry. Each product page lists CAS number, appearance, grade and packaging, together with the specification points we confirm before quoting. The HS code and any value shown as pending are confirmed per grade at quotation.

**区块 2：行业筛选器**

- 标签：Filter by industry
- 承接：7 个行业筛选项 + 「全部」；选中后 URL 带 `?industry=<slug>`

**区块 3：产品表**（表头文案来自 `products.table.*`）

| 表头 key | 文案 |
|---|---|
| `product` | Product |
| `cas` | CAS No. |
| `hs_code` | HS Code |
| `appearance` | Appearance |
| `grade` | Grade |
| `moq` | MOQ |
| `packaging` | Packaging |
| `action` | Details |

- 行内按钮：**View details** → 跳转 `/products/<slug>/`
- 计数模板：`{{count}} products`（`{{count}}` 由前端填充）

**区块 4：收尾 CTA**（承接「没找到的牌号」这类询盘）

- 标题：Looking for a grade that is not listed?
- 正文：Send us the product name and specification. We will tell you whether we can supply it and quote against your parameters.
- 按钮：**Send a specification inquiry** → 跳转 `/contact/`

### 2.3 应用行业 `/industries/`

- **title**：`Industries We Supply | Seven Application Areas`
- **description**：`Seven industries, one supply route: feed, food, leather, industrial, agriculture, water treatment and aluminium. See which products fit your process.`
- **H1**：Industries we supply
- **主词**：chemical industries we supply
- **长尾词**：chemicals by industry、industrial chemical applications、chemical supplier industries

**区块 1：标题区**

- H1：Industries we supply
- 导语：Seven application areas. Each page explains what the chemicals are used for, which products we supply for that use, and which specification points buyers normally confirm first.

**区块 2：7 张行业卡**（每张：图标 + `industry.<slug>.name` + `intro` + 产品数 + 按钮）

| slug | name | intro | 按钮 |
|---|---|---|---|
| `feed-additives` | Feed Additives | Feed-grade minerals and salts used as nutrient sources, buffers and carriers in compound feed, premixes and mineral blocks. | View products for this industry |
| `food-additives` | Food Additives | Food-grade acidulants, preservatives, buffering salts and nutrients used in beverages, bakery, dairy, confectionery and preserved foods. | View products for this industry |
| `leather-processing` | Leather Processing | Unhairing agents, tanning agents, masking salts and bleaching agents used in beamhouse, tanning and retanning operations. | View products for this industry |
| `industrial-manufacturing` | Industrial Manufacturing | Alkalis, salts, builders and pigments used as raw materials and process aids in chemical manufacture, glass, detergents, textiles, paper and coatings. | View products for this industry |
| `agriculture` | Agriculture | Straight fertilisers, phosphate raw materials and secondary nutrients used in fertiliser manufacture, fertigation, foliar application and trace element blending. | View products for this industry |
| `water-treatment` | Water Treatment | Disinfectants, coagulants and dechlorinating agents used in drinking water, wastewater, swimming pool and industrial cooling water treatment. | View products for this industry |
| `aluminum-industry` | Aluminium Industry | Fluorides, fluxes and alumina-based materials used in aluminium smelting, casting, ceramics, refractories and abrasive manufacture. | View products for this industry |

- 计数模板：`{{count}} products`

**区块 3：收尾 CTA**

- 标题：Not sure which grade fits your process?
- 正文：Describe the application and the parameters you need. We will point you to the right product and grade.
- 按钮：**Ask about an application** → 跳转 `/contact/`

### 2.4 行业页（7 页）

#### `/industries/feed-additives/` — Feed Additives

- **title**：Feed Additives | Acidifiers, Trace Elements
- **description**：Calcium formate, manganese sulphate and sodium bicarbonate for compound feed and premixes. Feed-grade lines quoted against your assay and heavy-metal limits.
- **H1**：Chemicals for animal feed and premixes
- **name（面包屑 / 卡片 / 表头）**：Feed Additives
- **intro（导语）**：Feed-grade acidifiers, trace-element sources and buffers used in compound feed, premixes and mineral blocks.
- **该行业产品（3 条）**：`calcium-formate`、`manganese-sulphate-monohydrate`、`sodium-bicarbonate`

**applications.h2**：Typical applications

| title | text |
|---|---|
| Compound feed formulation | Acidifiers and preservatives that lower feed pH and support gut health, quoted against your assay and moisture. |
| Premix and trace element blending | Manganese and other trace-element sources with heavy-metal limits confirmed per grade. |
| Ruminant diet buffering | Sodium bicarbonate for rumen buffering, supplied from a separate feed-grade line. |

**products.h2**：Products for this industry
**products.intro**：The products below are supplied for Feed Additives. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**why_us.h2**：Why buyers work with us

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**faq**：缺省（不渲染该区块，见 §8 开放问题）

**CTA**：h2「Send us your feed specification」／text「Tell us the assay, particle size and packaging your mill works with. We will quote against them.」／button「Request a Feed Additives quote」→ `/contact/?industry=feed-additives`

---

#### `/industries/food-additives/` — Food Additives

- **title**：Food Additives | Citric Acid, Citrate, Bicarbonate
- **description**：Citric acid monohydrate, trisodium citrate, sodium hexametaphosphate, potash alum and sodium bicarbonate for food processing. Food grade quoted separately.
- **H1**：Chemicals for food and beverage processing
- **name（面包屑 / 卡片 / 表头）**：Food Additives
- **intro（导语）**：Acidulants, buffering salts and sequestrants for beverages, dairy, confectionery and processed foods, supplied from dedicated food-grade lines.
- **该行业产品（5 条）**：`sodium-hexametaphosphate`、`potash-alum`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate`

**applications.h2**：Typical applications

| title | text |
|---|---|
| Beverage and juice processing | Citric acid and trisodium citrate for acidification and buffering, quoted against your assay and pH. |
| Dairy and processed cheese | Trisodium citrate as an emulsifying salt, and sodium bicarbonate for buffering and leavening. |
| Preserves, confectionery and bakery | Acidulants and leavening agents, with food-grade lines supplied separately from the industrial grades listed. |

**products.h2**：Products for this industry
**products.intro**：The products below are supplied for Food Additives. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**why_us.h2**：Why buyers work with us

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**faq**：缺省（不渲染该区块，见 §8 开放问题）

**CTA**：h2「Tell us the food-grade parameters you need」／text「Send the standard you buy against and the packaging. We will confirm whether we can supply that grade and quote it.」／button「Request a Food Additives quote」→ `/contact/?industry=food-additives`

---

#### `/industries/leather-processing/` — Leather Processing

- **title**：Leather Chemicals | Bating, Tanning, Dyeing
- **description**：Potassium formate, sodium formate, potash alum and ammonium chloride for leather bating, tanning and dyeing. Quoted against your assay and moisture.
- **H1**：Chemicals for leather beamhouse and tanning
- **name（面包屑 / 卡片 / 表头）**：Leather Processing
- **intro（导语）**：Bating acids, tanning salts and dyeing auxiliaries used in beamhouse, tanning and leather dyeing operations.
- **该行业产品（4 条）**：`potassium-formate`、`sodium-formate`、`potash-alum`、`ammonium-chloride`

**applications.h2**：Typical applications

| title | text |
|---|---|
| Bating and deliming | Potassium formate and sodium formate as bating acids, quoted against your assay and moisture. |
| Tanning | Potash alum for leather tanning, with potassium aluminium sulphate content confirmed per grade. |
| Dyeing and leather processing | Ammonium chloride for dyeing and leather processing, supplied in the grade your process requires. |

**products.h2**：Products for this industry
**products.intro**：The products below are supplied for Leather Processing. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**why_us.h2**：Why buyers work with us

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**faq**：缺省（不渲染该区块，见 §8 开放问题）

**CTA**：h2「Send us your leather process requirements」／text「Tell us the assay, form and packaging you work with. We will quote against them.」／button「Request a Leather Processing quote」→ `/contact/?industry=leather-processing`

---

#### `/industries/industrial-manufacturing/` — Industrial Manufacturing

- **title**：Industrial Chemicals | Alkalis, Salts, Process Aids
- **description**：Caustic soda, soda ash, formates, calcium chloride, EDTA and calcium carbide for chemical manufacture, glass, detergents, textiles and metallurgy.
- **H1**：Basic chemicals for industrial manufacture
- **name（面包屑 / 卡片 / 表头）**：Industrial Manufacturing
- **intro（导语）**：Alkalis, salts, acids and process aids used as raw materials in chemical manufacture, glass, detergents, textiles, paper, metallurgy and welding.
- **该行业产品（26 条）**：`calcium-formate`、`potassium-formate`、`sodium-formate`、`potassium-tetraoxalate-dihydrate`、`polyacrylamide-anionic`、`polyacrylamide-cationic`、`polyaluminium-chloride`、`potassium-fluoroborate`、`synthetic-cryolite`、`potassium-fluoroaluminate`、`cobalt-sulphate-heptahydrate`、`potassium-carbonate`、`calcium-chloride-dihydrate`、`calcium-chloride-anhydrous`、`edta`、`disodium-octaborate-tetrahydrate`、`sodium-hexametaphosphate`、`caustic-soda-flakes`、`aluminium-sulphate`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`soda-ash`、`sodium-bicarbonate`、`ammonium-chloride`、`activated-carbon-coconut-shell`、`calcium-carbide`

**applications.h2**：Typical applications

| title | text |
|---|---|
| Chemical manufacture | Formates, oxalates, carbonates and chlorides as raw materials, quoted against your assay and impurity limits. |
| Glass, detergents and textiles | Soda ash, caustic soda, potassium carbonate and EDTA for glass melting, detergent building and textile processing. |
| Metallurgy, welding and paper | Calcium carbide for acetylene and steel desulphurisation, fluorides for brazing flux, and process aids for paper. |

**products.h2**：Products for this industry
**products.intro**：The products below are supplied for Industrial Manufacturing. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**why_us.h2**：Why buyers work with us

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**faq**：缺省（不渲染该区块，见 §8 开放问题）

**CTA**：h2「Send us your process specification」／text「Tell us the product, the assay and the packaging your plant uses. We will quote against them.」／button「Request an Industrial Manufacturing quote」→ `/contact/?industry=industrial-manufacturing`

---

#### `/industries/agriculture/` — Agriculture

- **title**：Agriculture Chemicals | Chelated Iron, Boron, Salts
- **description**：EDDHA-Fe 6%, citric acid chelated iron, disodium octaborate, manganese sulphate and ammonium chloride for fertiliser manufacture, fertigation and foliar use.
- **H1**：Fertiliser raw materials and soil nutrients
- **name（面包屑 / 卡片 / 表头）**：Agriculture
- **intro（导语）**：Chelated micronutrients, boron sources and straight fertiliser salts used in fertiliser manufacture, fertigation and foliar application.
- **该行业产品（7 条）**：`potassium-formate`、`manganese-sulphate-monohydrate`、`potassium-carbonate`、`citric-acid-chelated-iron`、`eddha-fe-6`、`disodium-octaborate-tetrahydrate`、`ammonium-chloride`

**applications.h2**：Typical applications

| title | text |
|---|---|
| Fertiliser manufacture | Ammonium chloride, potassium carbonate and manganese sulphate as raw materials for fertiliser production. |
| Fertigation and foliar use | EDDHA-Fe 6% and citric acid chelated iron for alkaline and calcareous soils, with solubility confirmed. |
| Trace element blending | Disodium octaborate tetrahydrate as a soluble boron source, and manganese sulphate for micronutrient blends. |

**products.h2**：Products for this industry
**products.intro**：The products below are supplied for Agriculture. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**why_us.h2**：Why buyers work with us

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**faq**：缺省（不渲染该区块，见 §8 开放问题）

**CTA**：h2「Tell us the nutrient analysis you need」／text「Send the analysis, particle size and packaging. We will quote against them.」／button「Request an Agriculture quote」→ `/contact/?industry=agriculture`

---

#### `/industries/water-treatment/` — Water Treatment

- **title**：Water Treatment Chemicals | Coagulants, Flocculants
- **description**：Polyaluminium chloride, polyacrylamide, aluminium sulphate, EDTA and activated carbon for drinking water, wastewater and cooling water.
- **H1**：Chemicals for water and wastewater treatment
- **name（面包屑 / 卡片 / 表头）**：Water Treatment
- **intro（导语）**：Coagulants, flocculants, scale inhibitors and adsorbents used in drinking water, wastewater, industrial effluent and cooling water treatment.
- **该行业产品（10 条）**：`polyacrylamide-anionic`、`polyacrylamide-cationic`、`polyaluminium-chloride`、`edta`、`sodium-hexametaphosphate`、`caustic-soda-flakes`、`aluminium-sulphate`、`potash-alum`、`soda-ash`、`activated-carbon-coconut-shell`

**applications.h2**：Typical applications

| title | text |
|---|---|
| Coagulation and flocculation | Polyaluminium chloride, aluminium sulphate and potash alum for clarification, with polyacrylamide for sludge dewatering. |
| Scale and corrosion control | Sodium hexametaphosphate and EDTA as scale inhibitors and sequestrants in cooling water and boilers. |
| pH adjustment and adsorption | Caustic soda and soda ash for pH control, and coconut shell activated carbon for colour, odour and organics removal. |

**products.h2**：Products for this industry
**products.intro**：The products below are supplied for Water Treatment. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**why_us.h2**：Why buyers work with us

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**faq**：缺省（不渲染该区块，见 §8 开放问题）

**CTA**：h2「Send us your dosing requirements」／text「Tell us the plant type, the active content you dose and the destination. We will quote against it.」／button「Request a Water Treatment quote」→ `/contact/?industry=water-treatment`

---

#### `/industries/aluminum-industry/` — Aluminium Industry

- **title**：Aluminium Industry Chemicals | Cryolite, Fluxes
- **description**：Synthetic cryolite, potassium fluoroborate, potassium fluoroaluminate and caustic soda for aluminium smelting, casting, brazing and abrasive manufacture.
- **H1**：Chemicals for aluminium smelting and processing
- **name（面包屑 / 卡片 / 表头）**：Aluminium Industry
- **intro（导语）**：Fluorides, fluxes and alkalis used in aluminium smelting, casting, brazing, abrasive manufacture and alumina production.
- **该行业产品（4 条）**：`potassium-fluoroborate`、`synthetic-cryolite`、`potassium-fluoroaluminate`、`caustic-soda-flakes`

**applications.h2**：Typical applications

| title | text |
|---|---|
| Aluminium smelting | Synthetic cryolite as flux and electrolyte component, quoted against fluorine content and cryolite ratio. |
| Casting, brazing and welding | Potassium fluoroborate and potassium fluoroaluminate as fluxes for casting, brazing and soldering. |
| Abrasives and alumina production | Fluorides as active fillers in resin-bonded abrasives, and caustic soda for alumina production. |

**products.h2**：Products for this industry
**products.intro**：The products below are supplied for Aluminium Industry. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**why_us.h2**：Why buyers work with us

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**faq**：缺省（不渲染该区块，见 §8 开放问题）

**CTA**：h2「Send us your flux or bath requirement」／text「Tell us the fluorine content, ratio or assay your process needs. We will quote against it.」／button「Request an Aluminium Industry quote」→ `/contact/?industry=aluminum-industry`

---

### 2.5 产品页（30 页）

##### 30 条产品 name / summary / applications

> 每页的 H1 = `product.<slug>.name`。`summary` 用于列表与首屏；`applications.items` 为 3–5 条 string。`attributes` / `specs` / `documents` / `order` / `related` / `cta` 为全站共用模板（按语言各一份），见本节末尾的区块说明。

| # | slug | 行业（主行业在前） | 产品名（H1） | summary | applications.items[] |
|---|---|---|---|---|---|
| 1 | `calcium-formate` | `feed-additives` / `industrial-manufacturing` | **Calcium Formate** | White crystalline powder used as a feed acidifier and as an early-strength accelerator in cement and mortar. | Feed acidifier and preservative ／ Early-strength accelerator for cement and mortar ／ Tile adhesive formulation ／ Concrete admixture |
| 2 | `potassium-formate` | `industrial-manufacturing` / `agriculture` / `leather-processing` | **Potassium Formate** | White crystalline powder or flakes for drilling fluids, de-icing, cement acceleration, leather bating and fertiliser. | Oilfield drilling and completion fluids ／ Environmentally friendly de-icing agent ／ Cement slurry accelerator ／ Leather bating ／ Foliar fertiliser |
| 3 | `sodium-formate` | `industrial-manufacturing` / `leather-processing` | **Sodium Formate** | White powder, crystals or granules for formic and oxalic acid production, leather bating and dyeing. | Raw material for formic acid, oxalic acid and sodium hydrosulphite ／ Leather bating acid ／ Reducing agent in dyeing and printing ／ Heavy-metal precipitation |
| 4 | `potassium-tetraoxalate-dihydrate` | `industrial-manufacturing` | **Potassium Tetraoxalate Dihydrate** | White crystals used for rust and ink-stain removal, metal polishing, marble finishing and as a pH reference. | Rust and ink-stain removal ／ Metal polishing ／ Marble finishing ／ pH reference substance ／ Mordant in textile finishing |
| 5 | `polyacrylamide-anionic` | `water-treatment` / `industrial-manufacturing` | **Polyacrylamide (PAM), Anionic** | Anionic white granules or powder, 12 million molecular weight, for wastewater flocculation and sludge dewatering. | Municipal and industrial wastewater flocculation ／ Sludge dewatering ／ Paper retention and strength aid ／ Oilfield drilling and enhanced oil recovery ／ Mineral processing |
| 6 | `polyacrylamide-cationic` | `water-treatment` / `industrial-manufacturing` | **Polyacrylamide (PAM), Cationic** | Cationic white granules or powder, 40% ionicity, for wastewater flocculation, sludge dewatering and paper retention. | Municipal and industrial wastewater flocculation ／ Sludge dewatering ／ Paper retention and strength aid ／ Oilfield drilling and enhanced oil recovery ／ Mineral processing |
| 7 | `polyaluminium-chloride` | `water-treatment` / `industrial-manufacturing` | **Polyaluminium Chloride (PAC)** | Yellow to brownish-yellow powder used as a coagulant in water and wastewater treatment and paper sizing. | Industrial water and wastewater treatment ／ Sludge conditioning ／ Paper sizing and retention ／ Textile effluent decolourisation |
| 8 | `potassium-fluoroborate` | `aluminum-industry` / `industrial-manufacturing` | **Potassium Fluoroborate** | White powder or crystals used as a flux in aluminium casting, brazing and as an abrasive filler. | Flux in aluminium and magnesium casting ／ Brazing and soldering flux ／ Active filler for resin-bonded abrasives ／ Raw material for boron trifluoride |
| 9 | `synthetic-cryolite` | `aluminum-industry` / `industrial-manufacturing` | **Synthetic Cryolite** | White powder used as a flux in aluminium electrolysis, an abrasive filler and an opacifier for enamels and glass. | Flux in aluminium electrolysis ／ Active filler for resin-bonded abrasives ／ Opacifier for enamels and glass ／ Mould powder for casting ／ Welding flux |
| 10 | `potassium-fluoroaluminate` | `aluminum-industry` / `industrial-manufacturing` | **Potassium Fluoroaluminate** | White or light grey powder used as a brazing flux for aluminium alloys and as a filler in grinding wheels. | Brazing flux for aluminium and aluminium alloys ／ Active filler for resin-bonded grinding wheels ／ Friction materials ／ Glass and ceramics |
| 11 | `manganese-sulphate-monohydrate` | `feed-additives` / `agriculture` | **Manganese Sulphate Monohydrate** | Slightly pink crystalline powder used as a manganese source in animal feed and as a micronutrient fertiliser. | Feed additive — manganese source ／ Micronutrient fertiliser ／ Raw material for electrolytic manganese and other manganese salts ／ Catalyst and drier |
| 12 | `cobalt-sulphate-heptahydrate` | `industrial-manufacturing` | **Cobalt Sulphate Heptahydrate** | Rose-red crystals used as a cathode precursor, in ceramic glazes and pigments, and in electroplating. | Ternary cathode precursor material ／ Ceramic glaze and pigment ／ Electroplating electrolyte ／ Catalyst ／ Feed additive (separate grade) |
| 13 | `potassium-carbonate` | `industrial-manufacturing` / `agriculture` | **Potassium Carbonate** | White granules or powder used in optical and electronic glass, potassium salts, pharmaceuticals and fertilisers. | Optical glass and electronic glass ／ Raw material for potassium salts, pharmaceuticals and pesticides ／ Carbon dioxide absorption ／ Rubber additives ／ Food additive (separate grade) |
| 14 | `calcium-chloride-dihydrate` | `industrial-manufacturing` | **Calcium Chloride Dihydrate (Type IV, 74%)** | White to off-white flakes, 74% CaCl₂, used for de-icing, dust suppression, desiccation and refrigeration brine. | Road and runway de-icing ／ Dust suppression ／ Desiccant and dehydrating agent ／ Refrigeration, ice-making and oilfield brines ／ Concrete accelerator and antifreeze |
| 15 | `calcium-chloride-anhydrous` | `industrial-manufacturing` | **Calcium Chloride Anhydrous (Type I, 94%)** | White granules, powder or lumps, 94% CaCl₂, used for de-icing, dust suppression and as a desiccant. | Road and runway de-icing ／ Dust suppression ／ Desiccant and dehydrating agent ／ Refrigeration, ice-making and oilfield brines ／ Concrete accelerator and antifreeze |
| 16 | `citric-acid-chelated-iron` | `agriculture` | **Citric Acid Chelated Iron** | Green to reddish-brown powder used as an iron source in water-soluble and foliar fertilisers. | Water-soluble fertiliser and foliar feed iron source ／ Correction of iron chlorosis in citrus, grape and vegetables ／ Hydroponic nutrient solution ／ Soil application |
| 17 | `edta` | `water-treatment` / `industrial-manufacturing` | **EDTA (Ethylenediaminetetraacetic Acid)** | White crystalline powder used as a chelating agent in water treatment, textiles, paper, electroplating and detergents. | Chelating agent in water treatment and boiler cleaning ／ Textile and paper processing ／ Electroplating and metal finishing ／ Detergent builder ／ Raw material for EDTA salts and chelated micronutrients |
| 18 | `eddha-fe-6` | `agriculture` | **EDDHA-Fe 6%** | Dark red-brown to black micro-granules used as a high-stability iron chelate for alkaline and calcareous soils. | Correction of iron chlorosis in citrus, grape, stone fruit, avocado and ornamentals ／ Fertigation and soil application in calcareous soils ／ Turf and nursery production |
| 19 | `disodium-octaborate-tetrahydrate` | `agriculture` / `industrial-manufacturing` | **Disodium Octaborate Tetrahydrate** | White crystalline powder used as a soluble boron source for foliar and fertigation, and in wood preservation. | Boron fertiliser for foliar spray and fertigation ／ Correction of boron deficiency in oilseed rape, cotton and fruit trees ／ Wood preservation and insect control ／ Flame retardant and glass formulation |
| 20 | `sodium-hexametaphosphate` | `water-treatment` / `food-additives` / `industrial-manufacturing` | **Sodium Hexametaphosphate** | White powder or granules for scale inhibition and dispersing. Food use is supplied from a separate food-grade line. | Scale and corrosion inhibition in cooling water and boilers ／ Dispersant in ceramics, drilling mud and paper coating ／ Sequestrant in textile processing ／ Food additive (separate food-grade line) |
| 21 | `caustic-soda-flakes` | `industrial-manufacturing` / `water-treatment` / `aluminum-industry` | **Caustic Soda Flakes** | White flakes used for pH control, saponification, alumina production, water treatment and pulp and paper. | Neutralisation and pH control ／ Soap and detergent saponification ／ Alumina and metallurgical processing ／ Pulp, paper and textile mercerising ／ Water treatment and ion-exchange regeneration |
| 22 | `aluminium-sulphate` | `water-treatment` / `industrial-manufacturing` | **Aluminium Sulphate** | White to light yellow flakes, granules or powder used for water coagulation, paper sizing and textile dyeing. | Drinking-water and wastewater coagulation ／ Paper rosin sizing and retention ／ Fire-fighting foam concentrates ／ Titanium dioxide and catalyst manufacture ／ Textile dyeing and printing |
| 23 | `potash-alum` | `water-treatment` / `food-additives` / `leather-processing` | **Potash Alum** | Colourless or white crystals for water clarification, paper sizing, textile mordant, leather tanning and food use. | Water clarification and decolourisation ／ Paper rosin sizing ／ Mordant in textile dyeing and printing ／ Leather tanning ／ Food additive (food-grade line) |
| 24 | `citric-acid-monohydrate` | `food-additives` / `industrial-manufacturing` | **Citric Acid Monohydrate** | Colourless or white crystals for beverages, detergents and metal descaling. Food use needs a separate food-grade line. | Acidulant in beverages, confectionery and preserves ／ Chelating and buffering agent in detergents and cleaners ／ Descaling and passivation of metal surfaces ／ Pharmaceutical and cosmetic formulation ／ Concrete retarder |
| 25 | `trisodium-citrate-dihydrate` | `food-additives` / `industrial-manufacturing` | **Trisodium Citrate Dihydrate** | White crystalline powder or granules used as a buffering agent in beverages, dairy and processed cheese. | Buffering agent in beverages and dairy ／ Emulsifying salt in processed cheese ／ Chelating and builder agent in detergents ／ Rust and scale removal ／ Photography, electroplating and pharmaceutical formulation |
| 26 | `soda-ash` | `industrial-manufacturing` / `water-treatment` | **Soda Ash (Sodium Carbonate)** | White powder or granules used in glass, detergents, metallurgy, water softening and chemical synthesis. | Flat and container glass ／ Detergent and soap manufacture ／ Alumina and non-ferrous metallurgy ／ Water softening and pH adjustment ／ Sodium silicate and phosphate production |
| 27 | `sodium-bicarbonate` | `food-additives` / `feed-additives` / `industrial-manufacturing` | **Sodium Bicarbonate** | White crystalline powder for food, feed and industrial use. Food and feed uses come from separate grade lines. | Food leavening and buffering (food-grade line) ／ Animal feed supplement (feed-grade line) ／ Flue-gas desulphurisation ／ Detergent and personal-care products ／ Pharmaceutical antacid |
| 28 | `ammonium-chloride` | `industrial-manufacturing` / `agriculture` / `leather-processing` | **Ammonium Chloride** | White crystals used in dry-cell batteries, metal treatment, soldering flux, fertiliser, dyeing and leather processing. | Zinc-carbon battery electrolyte ／ Galvanising and metal surface treatment ／ Flux for soldering and tinning ／ Ammonium chloride fertiliser (agricultural grade) ／ Dyeing and leather processing |
| 29 | `activated-carbon-coconut-shell` | `water-treatment` / `industrial-manufacturing` | **Activated Carbon (Coconut Shell)** | Black granules or powder used for water purification, decolourisation, air purification and gold recovery. | Drinking-water and wastewater purification ／ Decolourisation of sugar, citric acid and pharmaceuticals ／ Air and gas purification ／ Gold recovery from cyanide leach liquor ／ Solvent recovery and catalyst support |
| 30 | `calcium-carbide` | `industrial-manufacturing` | **Calcium Carbide** | Grey to brownish lumps used for acetylene production in welding and chemical synthesis, and in steelmaking. | Acetylene production for welding, cutting and chemical synthesis ／ Desulphurisation and deoxidation in steelmaking ／ Production of calcium cyanamide |

**食品 / 饲料用途的等级限定文案（合规风险控制）**

下列产品的 `industries[]` 含 `food-additives` 或 `feed-additives`，但 `grades[]` **不含** `food_grade` / `feed_grade`。其 `product.<slug>.summary` 已明确写出「该用途使用单独等级线」，五语同步，避免采购商误以为页面所列等级即为食品级 / 饲料级：

| slug | `industries[]` | `grades[]` | 依据 |
|---|---|---|---|
| `sodium-bicarbonate` | `food-additives` / `feed-additives` / `industrial-manufacturing` | `industrial_grade` / `premium_grade` | 源文档未标食品级 / 饲料级等级线 |
| `sodium-hexametaphosphate` | `water-treatment` / `food-additives` / `industrial-manufacturing` | `industrial_grade` / `first_grade` | 源文档 Applications 含食品用途但未标等级 |
| `citric-acid-monohydrate` | `food-additives` / `industrial-manufacturing` | `premium_grade` | 源文档 Applications 含食品用途但未标等级 |

> 对照组（源文档有明确等级证据、**不需要**限定文案）：`trisodium-citrate-dihydrate`（`food_grade`，GB 1886.25）、`potash-alum`（`food_grade`）、`manganese-sulphate-monohydrate`（`feed_grade`，GB 34468）、`calcium-formate`（`feed_grade`，GB 7300.806）。

每个产品页的结构完全一致，文案来自 `product.<slug>.*` 与 `products.json`。以 `calcium-formate` 为例：

- **title**：`Calcium Formate | CAS 544-17-2`
- **description**：`Calcium formate for feed acidifying and as a cement set accelerator. Quoted against your assay, moisture and particle size.`
- **H1**：Calcium Formate（取 `product.<slug>.name`）
- **summary**：White crystalline powder used as a feed acidifier and as an early-strength accelerator in cement and mortar.

**区块 1：属性速览**（标签取 `product.<slug>.attributes.<key>` → 回退 `products.attributes.<key>`；`products.attributes` 固定 10 键）

| 属性 | 标签文案（en） | 值来源 | 是否渲染 |
|---|---|---|---|
| `appearance` | Appearance | `dict.appearance[products.appearance]` | 是 |
| `grade` | Grade | `dict.grade[products.grade]`（`grades[]` 多等级时主等级在前，其余作为 chip 追加） | 是 |
| `cas` | CAS No. | `products.cas`（非翻译） | 是 |
| `hs_code` | HS Code | `products.hs_code` | **否**（30 条全 `[TBD]`，§5.4.4 条件渲染；键保留） |
| `formula` | Chemical formula | `products.formula`（非翻译，含 Unicode 下标） | 是 |
| `molecular_weight` | Molecular weight | `products.molecular_weight`（非翻译） | 是 |
| `standard` | Standard | `products.standard`（非翻译） | 是 |
| `moq` | MOQ | `dict.moq[products.moq]`（当前全部 `20gp`） | 是 |
| `packaging` | Packaging | `product.<slug>.packaging_detail` | 是 |
| `shelf_life` | Shelf life | `product.<slug>.shelf_life`（本地化覆盖）→ 回退 `products.shelf_life` | 是 |

**区块 2：规格表（三列）**（信息层级：先给表 → 再说明数值口径）

- 标题：`product.<slug>.specs.h2` = Specifications
- 脚注：`product.<slug>.specs.note` = Values are confirmed per grade at quotation. Send us your required assay and impurity limits and we will quote against them.
- 表头：`dict.spec_col_item` = Test item ／ `dict.spec_col_value` = Specification ／ `dict.spec_col_method` = Test method
- 行：标签 `dict.spec_item[specs[].item]` ／ 限值 `specs[].value`（或 `product.<slug>.spec_value[item]` 本地化覆盖）／ 方法 `specs[].method`
- 全局脚注：`dict.spec_unit_note` = Values are confirmed per grade at quotation; the COA of the shipped batch prevails.
- **规格表保留 `item = appearance` 行**（源文档 COA 确有 Appearance 行，采购商正是拿页面与 COA 逐行核对；与属性速览的外观项语义不同：属性速览是外观速查，规格表首行是「检验项目：外观 / 检验方法：Visual」）。30 条产品共 30 行 Appearance，触发 W15 提示，属预期。
- **整条 `specs[]` 为空 → 规格表区块不渲染**（不是渲染一张空表）

**区块 3：应用**

- 标题：Applications
- 条目：见上表 `applications.items[]`（3–5 条 string）

**区块 4：文件**

- 标题：Documents
  - `coa`：COA — Certificate of Analysis
  - `msds`：MSDS — Safety Data Sheet
  - `tds`：TDS — Technical Data Sheet
  - 说明：COA, MSDS and TDS are provided on request with your quotation. Tell us the format and language your destination requires.
- 渲染规则：`documents[]` 为空数组时**只渲染 `available_on_request` 这句说明**，不渲染三张空文档卡。**当前 30 条产品 `documents[]` 全部为空数组**（SDS 不上线、COA 典型值不公开，见 §0.5）。
- 全局键（`products.documents`，4 键，当前不渲染，为将来用户提供正式文件时不返工）：`download` = Download ／ `updated_label` = Updated ／ `status_template` = Reference template — not a final document ／ `count_template` = {{count}} documents

**区块 5：下单流程**

- 标题：How ordering works

| 步 | title | text |
|---|---|---|
| 1 | Send your specification | Tell us the product, grade, assay, packaging and destination port. |
| 2 | Receive a quotation | We reply with price, MOQ, lead time and the document set available for that grade. |
| 3 | Confirm the grade | Samples can be arranged before the first order so your lab can verify the material. |
| 4 | Production and packing | Material is prepared against the agreed specification, packed and inspected before loading. |
| 5 | Documents and departure | The final document set is issued and sent with the shipment. |

**区块 6：相关产品**

- 标题：Related products
- 承接：与本产品 `industries[]` 有任一交集的其他 `published` 产品，按「共同行业数降序 → `order` 升序」取前 4 条，排除自身；无交集产品时不渲染该区块

**区块 7：收尾 CTA**

- 标题：Need a quotation for Calcium Formate?
- 正文：Send us the grade, quantity, packaging and destination. We reply with price, MOQ, lead time and the document set available for that grade.
- 按钮：**Request a quote for Calcium Formate** → 跳转 `/contact/?product=<slug>`（自动预选产品下拉项）

**30 条产品的 name / summary / applications / title / description** 见 §3 TDK 表与 §4 术语表。

### 2.6 关于我们 `/about/`

- **title**：`About Us | Basic Chemical Export Company`
- **description**：`How we work: specification-first quoting, export documentation, and supply to buyers in East Asia, the Middle East, South America, Europe and Oceania.`
- **H1**：How we work with buyers
- **主词**：about basic chemical export company
- **长尾词**：how we work with buyers、chemical supplier company profile

**区块 1：标题区**（信息层级：先说怎么跟买家打交道 → 再说做什么 → 再说事实 → 再说市场）

- H1：How we work with buyers
- 导语：We supply basic chemicals for industrial and agricultural use, and we organise the work around the specification, the documents and the destination. This page explains what we do, how we quote and what you can expect from an order.

**区块 2：What we do**

- 标题：What we do
- We source and supply basic chemicals in powder and crystalline form for seven application areas: animal feed, food processing, leather, industrial manufacture, agriculture, water treatment and aluminium. Our role is to match the grade to the buyer's specification, arrange packaging and export documentation, and deliver to the agreed destination.
- The product list on this site is a sample range used to show how we organise supply by application. Send us your specification and we will confirm what we can supply for it.

**区块 3：Company facts**（数值全部走 `{{site.facts.*}}`，客户回填后自动生效）

- 标题：Company facts

| value | label |
|---|---|
| `{{site.facts.founded_year}}` | Founded |
| `{{site.facts.export_countries}}` | Countries and regions served |
| `{{site.facts.annual_capacity}}` | Annual capacity (tonnes) |
| `{{site.facts.employees}}` | Employees |
| `{{site.facts.main_ports}}` | Main loading ports |
| `{{site.facts.incoterms}}` | Incoterms supported |

**区块 4：How we work**

- 标题：How we work

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| No claims we cannot document | We do not publish certifications, capacity figures or customer references we cannot support. Where a figure is not confirmed, we say so and confirm it at quotation. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**区块 5：Markets we serve**（5 个目标市场，逐一说明买家关注什么）

- 标题：Markets we serve

| region | text |
|---|---|
| East Asia | Japan and Korea — buyers who compare specification detail and document formats closely. |
| Middle East | Importers and distributors supplying water treatment, agriculture and industrial users. |
| South America | Feed, agriculture and leather buyers working on container-load volumes. |
| Europe | Buyers with documentation, labelling and registration requirements to satisfy. |
| Oceania | Agriculture, water treatment and industrial buyers on mixed-container orders. |

**区块 6：收尾 CTA**

- 标题：Start with a specification
- 正文：Send us the product, grade, quantity and destination. We will come back with a quotation and the document set available for that grade.
- 按钮：**Request a quotation** → 跳转 `/contact/`

**需要用户替换处**：`about.facts.items` 的 6 个 `value` 均为 `{{site.facts.*}}` 令牌；**成立年份、出口国家数、产能、员工数、装运港、贸易条款一律不得由内容侧填写**。

### 2.7 质量与文件 `/quality/`

- **title**：`Quality & Documents | COA, MSDS, TDS on Request`
- **description**：`See which documents we can provide with each shipment: certificate of analysis, safety data sheet, technical data sheet, packing list and origin certificate.`
- **H1**：Documents and specification control
- **主词**：chemical quality documents
- **长尾词**：COA MSDS TDS supplier、certificate of analysis chemical export、export documents for chemicals

**区块 1：标题区**（信息层级：先说文件与规格控制 → 再说认证口径 → 再说数值怎么确认 → 再说能提供哪些文件）

- H1：Documents and specification control
- 导语：Buyers of basic chemicals judge a supplier by the specification and the paperwork. This page sets out which documents we can provide and how specification values are confirmed.

**区块 2：认证与注册**（**本区块在 `certifications: []` 时不渲染**）

- 标题：Certification and registration
- 导语：Certification and registration requirements differ by product and by market, so we do not list certifications on this site as a general claim. Tell us what your market requires — for example a food additive registration, a feed additive registration or a REACH-related requirement — and we will confirm what is available for the product you are buying.
- 渲染规则：`site.json` 的 `certifications` 为空数组 → 整个区块隐藏。当前即为空数组。
- **口径**：不声称持有 ISO / HACCP / Halal / Kosher / REACH 等任何认证；文案只说明「认证要求因产品与市场而异，告诉我们你的市场要求什么，我们确认该产品能提供什么」。

**区块 3：规格数值怎么确认**

- 标题：How specification values are confirmed

| title | text |
|---|---|
| Assay and active content | The main component content, expressed on the basis the buyer uses. |
| Moisture and loss on drying | Important for products that cake or react with water. |
| Impurity limits | Chloride, sulfate, iron, heavy metals and other limits set by the application or the destination. |
| Particle size and bulk density | Affecting flow, dosing, dissolution and blending behaviour. |

**区块 4：能提供的文件（COA / MSDS / TDS）**

- 标题：Documents we can provide

| title | text |
|---|---|
| COA — Certificate of Analysis | Batch-specific results for assay and the impurity parameters in the agreed specification. |
| MSDS / SDS — Safety Data Sheet | Issued on request with your quotation, in the language and format the destination requires. |
| TDS — Technical Data Sheet | Physical properties, specification limits, handling and storage guidance. |

**区块 5：从询盘到文件集**

- 标题：From inquiry to document set
- 正文：The specification is agreed before production or allocation, so the documents issued at shipment match what was ordered.

**区块 6：收尾 CTA**

- 标题：Ask which documents come with your grade
- 正文：Tell us the product and destination, and we will confirm the document set available for that grade.
- 按钮：**Ask about documents** → 跳转 `/contact/`

### 2.8 FAQ `/faq/`

- **title**：`FAQ | Samples, MOQ, Packaging, Export Terms`
- **description**：`Answers on samples, COA and MSDS, minimum order quantity, packaging, payment, lead time and export markets for our basic chemical products.`
- **H1**：Frequently asked questions
- **主词**：chemical supplier FAQ
- **长尾词**：chemical sample policy、minimum order quantity chemicals、chemical export payment terms

**区块 1：标题区**

- H1：Frequently asked questions
- 导语：The questions buyers ask most often about samples, documents, commercial terms and export. Where a figure depends on the product or the order, we confirm it in the quotation.

**区块 2：12 条问答**（覆盖样品、COA/MSDS、起订量、包装、付款、交期、定制、出口市场、认证、文件）

| # | q | a |
|---|---|---|
| 1 | Can you supply samples? | Yes. Samples can be arranged for grade verification before a first order. Sample quantity, cost and dispatch time are confirmed at inquiry. Tell us the grade you want and the address the sample should go to. Our standard sample policy: {{site.facts.sample_policy}}. |
| 2 | Do you provide a certificate of analysis (COA)? | Yes. A certificate of analysis is issued per batch against the specification we quote. If you need a specific format, or a third-party laboratory report instead of our own, tell us at inquiry. Third-party testing is arranged at the buyer's request and cost. |
| 3 | Do you provide an MSDS or SDS? | Yes, on request. A safety data sheet is issued with your quotation for the grade you are buying. Tell us the language and the format your destination requires, for example an EU-format SDS, so we can send the right version. |
| 4 | What is your minimum order quantity? | MOQ depends on the product, the grade and the packaging. We confirm MOQ in the quotation, together with price and lead time, so you can plan the first order. |
| 5 | What packaging do you offer? | Standard options include 25 kg and 50 kg bags, lined bags for moisture-sensitive products, and 25 kg drums. Palletised and full-container arrangements are available. Packaging is agreed before order confirmation. |
| 6 | What payment terms do you accept? | Commonly used export terms such as T/T and L/C can be discussed. The final terms depend on the order value, the destination and our mutual agreement. |
| 7 | What are your lead times? | Lead time depends on the product, the quantity and the packaging, and on whether the material is in stock or produced to order. Most products are in stock and ship within about a week after payment is received. We state the lead time in the quotation and update you if it changes. |
| 8 | Which countries do you export to? | We work with buyers in East Asia, the Middle East, South America, Europe and Oceania. Tell us your destination port and we will confirm the shipping route, the documents and any destination requirements. |
| 9 | Can you supply a custom grade or specification? | Yes. Send us the specification you need, including assay, impurity limits, particle size and packaging. We will tell you whether we can meet it and quote against it. Custom grades may affect MOQ and lead time. |
| 10 | Which export documents can you provide? | Standard export documents include a commercial invoice, packing list, bill of lading, certificate of origin and the product documents (COA, MSDS, TDS) issued for the grade you buy. Additional documents required by the destination are confirmed at inquiry. |
| 11 | Are your products certified (ISO, HACCP, Halal, Kosher, REACH)? | Certification depends on the product and the grade. We do not make general certification claims on this site. Tell us which certification or registration your market requires and we will confirm what is available for that product. |
| 12 | Do you sell directly or through distributors? | Both. We supply end users and distributors. If you are a distributor, tell us the market you cover and the volume you expect, and we will discuss terms. If you are an end user, we can quote directly. |

**区块 3：收尾 CTA**

- 标题：Still have a question?
- 正文：Send it through the inquiry form. If it concerns a specific product, include the grade and destination so we can answer precisely.
- 按钮：**Ask a question** → 跳转 `/contact/`

> **商务条款口径**：付款方式、交期、贸易条款、装运港一律「在报价中确认」，不写具体数值。需要具体数字时用 `{{site.facts.*}}` 令牌，不在语言包里写死。**起订量是例外**——用户已回填「其他产品 MOQ 是 20GP」，产品表与产品页显示 `dict.moq.20gp`（五语各一条）。
>
> **`faq.items[3]` 已回退原文**（v14，主理人撤回 v13 改写指令）。原文「MOQ depends on the product, the grade and the packaging. We confirm MOQ in the quotation…」的理由：用户原话是「**其他**产品 MOQ 是 20GP」，钼酸钠 1 吨是差异项，所以「取决于产品 / 等级 / 包装」这句成立。
>
> ⚠️ **但这条口径目前还没有数据支撑，需在钼酸钠落地后回头复核。** 现状是 30/30 条产品全部 `20gp`，站上**不存在 1 吨起订的产品**；而 v13 版本里「Selected products are available in smaller quantities」同样是对一个尚不存在的产品做承诺。两个版本各有问题，回退原文是两者中更保守的选择。**钼酸钠进产品库时必须重新评估这条 FAQ 的口径。**
>
> **`faq.items[6]` 已追加现货说明**（v14）：用户原话「大部分产品现货，款到后一周左右」无法语言中立化（填 `In stock` 会让西 / 阿 / 日 / 韩页面显示英文，且在信任条会折行），因此放进五语本地化的 FAQ。**未新增第 13 条**——`docs/site-spec.md` 在 `:158`、`:1075`、`:1989` 三处把 `faq.items` 定为 **8–12 条**，当前 12 条已到上限，加一条会越界。改为在现有交期条目里补一句（主理人给的两个方案中的第二个）。
>
> - 现货句插在「取决于…」与「报价中确认」之间，读序为：一般规律 → 典型情况 → 以报价为准。
> - 五语现货句均含「款到后」（en `after payment is received` / es `después de recibir el pago` / ar `بعد استلام الدفع` / ja `入金後` / ko `입금 후`），与信任条标签口径一致。
> - `home.hero.trust_strip[2]` 的令牌 `{{site.facts.moq_default}}` **未改**，值 `20GP`（主理人推断，**待用户确认**）。标签无需加单位。
> - `faq.items[3].q` / `faq.items[6].q`（问题）五语**未改**；其余 10 条 FAQ 未改。`faq.items[8]`（「Custom grades may affect MOQ and lead time」）与两条口径都一致，不需改。

### 2.9 联系询盘 `/contact/`

- **title**：`Contact & Inquiry | Request a Quotation`
- **description**：`Send us the product, grade and quantity you need. We reply with a quotation covering price, MOQ, lead time and the documents available for that grade.`
- **H1**：Send us your specification
- **主词**：request chemical quotation
- **长尾词**：chemical inquiry form、get quote for chemicals、contact chemical supplier

**区块 1：标题区**（信息层级：先说要给什么信息 → 再说会得到什么 → 再给表单）

- H1：Send us your specification
- 导语：Tell us the product, grade, quantity and destination. We reply with a quotation covering price, MOQ, lead time and the document set available for that grade.

**区块 2：询盘表单**（11 个字段，字段名冻结，见 §0.1 `site.json`）

| 分组 | key | 文案 |
|---|---|---|
| 字段标签 | `name` | Your name |
| 字段标签 | `company` | Company |
| 字段标签 | `country` | Country |
| 字段标签 | `email` | Email |
| 字段标签 | `phone_or_whatsapp` | Phone or WhatsApp |
| 字段标签 | `product` | Product |
| 字段标签 | `quantity` | Quantity |
| 字段标签 | `grade_or_spec` | Grade or specification |
| 字段标签 | `message` | Message |
| 字段标签 | `consent` | I agree that {{site.brand.legal_name}} may contact me regarding this inquiry. See our {{link:privacy}}. |
| 字段标签 | `honeypot_label` | Leave this field empty |
| 占位符 | `product_placeholder` | Select a product |
| 占位符 | `quantity_placeholder` | e.g. 25 MT |
| 占位符 | `grade_or_spec_placeholder` | e.g. feed grade, assay on request |
| 占位符 | `message_placeholder` | Destination port, packaging preference, documents required, and anything else we should know. |
| 辅助说明 | `quantity_hint` | An approximate quantity is enough for a first quotation. |
| 辅助说明 | `grade_or_spec_hint` | If you have a specification or a COA from a previous supplier, describe the key parameters. |
| 按钮与状态 | `submit` | Send inquiry |
| 按钮与状态 | `submitting` | Sending… |
| 按钮与状态 | `required_mark` | * |
| 按钮与状态 | `optional_mark` | (optional) |
| 按钮与状态 | `product_none` | No product selected |
| 成功与通用错误 | `success` | Thank you. Your inquiry has been sent. We will reply by email. |
| 成功与通用错误 | `error_generic` | The form service could not process your inquiry. Please try again, or contact us by email. |
| 成功与通用错误 | `error_network` | Your inquiry could not be sent because the connection failed. Please check your connection and try again. |
| 成功与通用错误 | `error_validation` | Please check the highlighted fields and try again. |
| 成功与通用错误 | `error_rejected` | Your inquiry was not accepted. Please review the form and try again, or contact us by email. |
| 成功与通用错误 | `error_rate_limit` | You have already sent an inquiry recently. Please wait a minute before sending another. |
| 成功与通用错误 | `error_honeypot` | Thank you. Your inquiry has been sent. |
| 成功与通用错误 | `error_too_fast` | Please take a moment to complete the form, then send it again. |
| 字段级错误 | `error_name` | Please enter your name (2–80 characters). |
| 字段级错误 | `error_company` | Please enter your company name (2–120 characters). |
| 字段级错误 | `error_country` | Please enter your country (2–60 characters). |
| 字段级错误 | `error_email` | Please enter a valid email address. |
| 字段级错误 | `error_phone` | Please enter a valid phone number, or leave the field empty. |
| 字段级错误 | `error_message` | Please enter a message of at least 10 characters. |
| 字段级错误 | `error_consent` | Please confirm that we may contact you regarding this inquiry. |

- **按钮**：**Send inquiry** → 提交到 `site.form.endpoint`（`{{FORM_ENDPOINT}}`，第三方表单服务）
- **提交中**：Sending…
- **成功**：Thank you. Your inquiry has been sent. We will reply by email.（跳回 `site.form.success_redirect`）
- **honeypot**：`website` 字段视觉隐藏，非空即拦截并对外显示 `error_honeypot`（与成功文案一致，不暴露机制）
- **consent**：含 `{{site.brand.legal_name}}` 与 `{{link:privacy}}` 两个令牌

**区块 3：其他联系方式**

- 标题：Other ways to reach us

| 项 | 标签 | 值来源 |
|---|---|---|
| `email_label` | Email | `site.contact.email`（`{{EMAIL}}`） |
| `phone_label` | Phone | `site.contact.phone`（`{{PHONE}}`） |
| `whatsapp_label` | WhatsApp | `site.contact.whatsapp`（`{{WHATSAPP}}`，为空则不渲染） |
| `address_label` | Address | `site.contact.address`（`{{ADDRESS}}`） |
| `hours_label` | Business hours | `contact.channels.hours_value`（当前 `[TBD]`） |

- 响应说明：Inquiries are answered by email. We confirm the response time for your inquiry.

**区块 4：提交后会发生什么**

- 标题：What happens after you send

| 步 | title | text |
|---|---|---|
| 1 | We read your specification | We check which grade fits the parameters you sent. |
| 2 | We send a quotation | Price, MOQ, lead time and the document set available for that grade. |
| 3 | We arrange samples and shipping | Samples before the first order if you need them; documents and shipping confirmed at order confirmation. |

**需要用户替换处**：`{{FORM_ENDPOINT}}`、`{{PHONE}}`、`{{ADDRESS}}` 三个占位仍在 `site.json`；`contact.channels.hours_value` 是 `[TBD]`。`{{EMAIL}}` 与 `{{WHATSAPP}}` 已回填（`info@e-dochem.com` / `+86 153 0165 8758`），`{{WEBSITE}}` 已回填（`https://www.e-dochem.com`）。

### 2.10 隐私政策 `/privacy/`

- **title**：`Privacy Policy | How We Handle Inquiry Data`
- **description**：`What personal data we collect through the inquiry form, why we collect it, how long we keep it, which processors are involved and what rights you have.`
- **H1**：Privacy Policy
- 导语：This policy explains what personal data we collect through the inquiry form, why we collect it, how long we keep it and what rights you have.

| # | h2 |
|---|---|
| 1 | Data we collect |
| 2 | Why we collect it |
| 3 | How long we keep it |
| 4 | Third-party processors |
| 5 | Your rights |

- `controller_label`：Data controller
- `controller_note`：{{site.brand.legal_name}} is the data controller for the information submitted through this site. Contact details are listed on our contact page.

> **口径**：隐私文本用中性表述，**不声称任何具体法域的合规资质**（不写 GDPR / CCPA / 个人信息保护法 等合规声明）。若用户最终否决隐私页，用 `site.json` 的 `legal.privacy_page = false` 关闭，不影响语言包。

### 2.11 404 页

- **title**：`Page Not Found`
- **description**：`The page you requested does not exist or has moved. Use the links on this page to return to the site.`
- **H1**：Page not found
- 正文：The page you requested does not exist or has moved. Use the links below to get back to the site.
- 按钮：**Back to home** → 跳转 `/`
- 语言切换标签：Choose a language

---

## 3. 五语 TDK 表

### 3.1 长度约束（site-spec §5.5.7）

| 语言 | title 上限 | description 上限 | 口径 |
|---|---|---|---|
| en / es / ar | 60 字符 | 160 字符 | 半角字符数 |
| ja | 35 全角 | 120 全角 | 全角字符数 |
| ko | 40 | 140 | 字符数 |

**校验结果**：五语 46 个 page-key 共 230 条 TDK，**0 条超限、0 条含 `[TBD]`**（脚本校验）。

#### English（`en`，og_locale `en_US`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | `/` | Basic Chemical Exporter \| Feed, Food, Water Treatment | We supply powder and crystalline basic chemicals for feed, food, leather, agriculture, water treatment and aluminium. COA, MSDS and TDS on request. |
| `products` | `/products/` | Product List \| Basic Chemicals by Application | Browse our basic chemical product list by industry. Each product page shows CAS number, appearance, packaging and specification points. |
| `industries` | `/industries/` | Industries We Supply \| Seven Application Areas | Seven industries, one supply route: feed, food, leather, industrial, agriculture, water treatment and aluminium. See which products fit your process. |
| `about` | `/about/` | About Us \| Basic Chemical Export Company | How we work: specification-first quoting, export documentation, and supply to buyers in East Asia, the Middle East, South America, Europe and Oceania. |
| `quality` | `/quality/` | Quality & Documents \| COA, MSDS, TDS on Request | See which documents we can provide with each shipment: certificate of analysis, safety data sheet, technical data sheet, packing list and origin certificate. |
| `faq` | `/faq/` | FAQ \| Samples, MOQ, Packaging, Export Terms | Answers on samples, COA and MSDS, minimum order quantity, packaging, payment, lead time and export markets for our basic chemical products. |
| `contact` | `/contact/` | Contact & Inquiry \| Request a Quotation | Send us the product, grade and quantity you need. We reply with a quotation covering price, MOQ, lead time and the documents available for that grade. |
| `privacy` | `/privacy/` | Privacy Policy \| How We Handle Inquiry Data | What personal data we collect through the inquiry form, why we collect it, how long we keep it, which processors are involved and what rights you have. |
| `industry.feed-additives` | `/industries/feed-additives/` | Feed Additives \| Acidifiers, Trace Elements | Calcium formate, manganese sulphate and sodium bicarbonate for compound feed and premixes. Feed-grade lines quoted against your assay and heavy-metal limits. |
| `industry.food-additives` | `/industries/food-additives/` | Food Additives \| Citric Acid, Citrate, Bicarbonate | Citric acid monohydrate, trisodium citrate, sodium hexametaphosphate, potash alum and sodium bicarbonate for food processing. Food grade quoted separately. |
| `industry.leather-processing` | `/industries/leather-processing/` | Leather Chemicals \| Bating, Tanning, Dyeing | Potassium formate, sodium formate, potash alum and ammonium chloride for leather bating, tanning and dyeing. Quoted against your assay and moisture. |
| `industry.industrial-manufacturing` | `/industries/industrial-manufacturing/` | Industrial Chemicals \| Alkalis, Salts, Process Aids | Caustic soda, soda ash, formates, calcium chloride, EDTA and calcium carbide for chemical manufacture, glass, detergents, textiles and metallurgy. |
| `industry.agriculture` | `/industries/agriculture/` | Agriculture Chemicals \| Chelated Iron, Boron, Salts | EDDHA-Fe 6%, citric acid chelated iron, disodium octaborate, manganese sulphate and ammonium chloride for fertiliser manufacture, fertigation and foliar use. |
| `industry.water-treatment` | `/industries/water-treatment/` | Water Treatment Chemicals \| Coagulants, Flocculants | Polyaluminium chloride, polyacrylamide, aluminium sulphate, EDTA and activated carbon for drinking water, wastewater and cooling water. |
| `industry.aluminum-industry` | `/industries/aluminum-industry/` | Aluminium Industry Chemicals \| Cryolite, Fluxes | Synthetic cryolite, potassium fluoroborate, potassium fluoroaluminate and caustic soda for aluminium smelting, casting, brazing and abrasive manufacture. |
| `product.calcium-formate` | `/products/calcium-formate/` | Calcium Formate \| CAS 544-17-2 | Calcium formate for feed acidifying and as a cement set accelerator. Quoted against your assay, moisture and particle size. |
| `product.potassium-formate` | `/products/potassium-formate/` | Potassium Formate \| CAS 590-29-4 | Potassium formate for drilling fluids, de-icing, cement acceleration and leather bating. Quoted against your assay and moisture. |
| `product.sodium-formate` | `/products/sodium-formate/` | Sodium Formate \| CAS 141-53-7 | Sodium formate for formic acid production, leather bating and dyeing. Quoted against your assay and impurity limits. |
| `product.potassium-tetraoxalate-dihydrate` | `/products/potassium-tetraoxalate-dihydrate/` | Potassium Tetraoxalate \| CAS 6100-20-5 | Potassium tetraoxalate dihydrate for rust removal, metal polishing and pH reference use. Quoted against your assay. |
| `product.polyacrylamide-anionic` | `/products/polyacrylamide-anionic/` | Anionic Polyacrylamide \| CAS 9003-05-8 | Anionic polyacrylamide, 12 million molecular weight, for wastewater flocculation and sludge dewatering. Quoted against viscosity. |
| `product.polyacrylamide-cationic` | `/products/polyacrylamide-cationic/` | Cationic Polyacrylamide \| CAS 9003-05-8 | Cationic polyacrylamide, 40% ionicity, for wastewater flocculation and sludge dewatering. Quoted against ionicity and viscosity. |
| `product.polyaluminium-chloride` | `/products/polyaluminium-chloride/` | Polyaluminium Chloride \| CAS 1327-41-9 | Polyaluminium chloride for water and wastewater coagulation and paper sizing. Quoted against your Al2O3 content and basicity. |
| `product.potassium-fluoroborate` | `/products/potassium-fluoroborate/` | Potassium Fluoroborate \| CAS 14075-53-7 | Potassium fluoroborate for aluminium casting and brazing flux. Quoted against your assay, moisture and particle size. |
| `product.synthetic-cryolite` | `/products/synthetic-cryolite/` | Synthetic Cryolite \| CAS 15096-52-3 | Synthetic cryolite for aluminium electrolysis, abrasives and enamel opacifiers. Quoted against fluorine content and cryolite ratio. |
| `product.potassium-fluoroaluminate` | `/products/potassium-fluoroaluminate/` | Potassium Fluoroaluminate \| CAS 13775-52-5 | Potassium fluoroaluminate for aluminium brazing flux and grinding wheel fillers. Quoted against your assay and particle size. |
| `product.manganese-sulphate-monohydrate` | `/products/manganese-sulphate-monohydrate/` | Manganese Sulphate Monohydrate \| CAS 10034-96-5 | Manganese sulphate monohydrate for feed premixes and micronutrient fertilisers. Quoted against manganese content and heavy metals. |
| `product.cobalt-sulphate-heptahydrate` | `/products/cobalt-sulphate-heptahydrate/` | Cobalt Sulphate Heptahydrate \| CAS 10026-24-1 | Cobalt sulphate heptahydrate for battery cathode precursors, ceramic glazes and electroplating. Quoted against cobalt content. |
| `product.potassium-carbonate` | `/products/potassium-carbonate/` | Potassium Carbonate \| CAS 584-08-7 | Potassium carbonate for optical glass, potassium salts and fertilisers. Quoted against your assay, chloride and sulphate limits. |
| `product.calcium-chloride-dihydrate` | `/products/calcium-chloride-dihydrate/` | Calcium Chloride Dihydrate \| CAS 10035-04-8 | Calcium chloride dihydrate, 74% CaCl2, for de-icing, dust control and desiccant use. Quoted against your assay and impurity limits. |
| `product.calcium-chloride-anhydrous` | `/products/calcium-chloride-anhydrous/` | Calcium Chloride Anhydrous \| CAS 10043-52-4 | Anhydrous calcium chloride, 94% CaCl2, for de-icing, dust control and desiccant use. Quoted against your assay and impurity limits. |
| `product.citric-acid-chelated-iron` | `/products/citric-acid-chelated-iron/` | Citric Acid Chelated Iron \| CAS 3522-50-7 | Citric acid chelated iron for water-soluble and foliar fertilisers. Quoted against iron content, solubility and particle size. |
| `product.edta` | `/products/edta/` | EDTA \| CAS 60-00-4 | EDTA for water treatment, textile, paper, electroplating and detergent use. Quoted against your assay, pH and chelation value. |
| `product.eddha-fe-6` | `/products/eddha-fe-6/` | EDDHA-Fe 6% \| CAS 16455-61-1 | EDDHA-Fe 6% iron chelate for alkaline and calcareous soils. Quoted against chelated iron content and ortho-ortho isomer. |
| `product.disodium-octaborate-tetrahydrate` | `/products/disodium-octaborate-tetrahydrate/` | Disodium Octaborate \| CAS 12280-03-4 | Disodium octaborate tetrahydrate for foliar boron fertilisers, wood preservation and flame retardants. Quoted against your assay. |
| `product.sodium-hexametaphosphate` | `/products/sodium-hexametaphosphate/` | Sodium Hexametaphosphate \| CAS 10124-56-8 | Sodium hexametaphosphate for scale inhibition, dispersing and textile sequestering. Food use supplied from a separate grade line. |
| `product.caustic-soda-flakes` | `/products/caustic-soda-flakes/` | Caustic Soda Flakes \| CAS 1310-73-2 | Caustic soda flakes for pH control, saponification, alumina and water treatment. Quoted against NaOH content and carbonate. |
| `product.aluminium-sulphate` | `/products/aluminium-sulphate/` | Aluminium Sulphate \| CAS 10043-01-3 | Aluminium sulphate for water coagulation, paper sizing and textile dyeing. Quoted against Al2O3 content and basicity. |
| `product.potash-alum` | `/products/potash-alum/` | Potash Alum \| CAS 7784-24-9 | Potash alum for water clarification, paper sizing, textile mordant and leather tanning. Food use from a separate grade line. |
| `product.citric-acid-monohydrate` | `/products/citric-acid-monohydrate/` | Citric Acid Monohydrate \| CAS 5949-29-1 | Citric acid monohydrate for beverages, detergents and metal descaling. Food use requires a separate food-grade line. |
| `product.trisodium-citrate-dihydrate` | `/products/trisodium-citrate-dihydrate/` | Trisodium Citrate Dihydrate \| CAS 6132-04-3 | Trisodium citrate dihydrate for beverage buffering, processed cheese and detergents. Quoted against your assay and pH. |
| `product.soda-ash` | `/products/soda-ash/` | Soda Ash \| CAS 497-19-8 | Soda ash for glass, detergents, metallurgy and water softening. Quoted against total alkali, chloride and sulphate limits. |
| `product.sodium-bicarbonate` | `/products/sodium-bicarbonate/` | Sodium Bicarbonate \| CAS 144-55-8 | Sodium bicarbonate for food, feed, flue-gas and detergent use. Food and feed supplied from separate grade lines. |
| `product.ammonium-chloride` | `/products/ammonium-chloride/` | Ammonium Chloride \| CAS 12125-02-9 | Ammonium chloride for dry cells, galvanising, soldering flux, fertiliser and leather processing. Quoted against your assay. |
| `product.activated-carbon-coconut-shell` | `/products/activated-carbon-coconut-shell/` | Coconut Shell Activated Carbon \| CAS 7440-44-0 | Coconut shell activated carbon for water purification, decolourisation and gold recovery. Quoted against iodine adsorption value. |
| `product.calcium-carbide` | `/products/calcium-carbide/` | Calcium Carbide \| CAS 75-20-7 | Calcium carbide for acetylene production and steel desulphurisation. Quoted against gas yield and fines content. |
| `404` | `/404.html` | Page Not Found | The page you requested does not exist or has moved. Use the links on this page to return to the site. |

#### Español（`es`，og_locale `es_ES`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | `/` | Exportador de químicos básicos \| Piensos, alimentos, agua | Suministramos químicos básicos en polvo y cristalinos para alimentación animal, alimentos, cuero, agricultura, agua y aluminio. COA, MSDS y TDS a petición. |
| `products` | `/products/` | Lista de productos \| Químicos básicos por aplicación | Consulte nuestra lista de productos químicos básicos por industria. Cada ficha muestra número CAS, aspecto, embalaje y parámetros de especificación. |
| `industries` | `/industries/` | Industrias a las que suministramos \| Siete áreas | Siete industrias y una sola vía de suministro: alimentación animal, alimentos, cuero, industrial, agricultura, agua y aluminio. |
| `about` | `/about/` | Quiénes somos \| Empresa de exportación de químicos | Cómo trabajamos: cotización según la especificación, documentación de exportación y suministro a compradores de Asia Oriental, Oriente Medio y Sudamérica. |
| `quality` | `/quality/` | Calidad y documentos \| COA, MSDS, TDS a petición | Documentos que facilitamos con cada embarque: certificado de análisis, hoja de datos de seguridad, hoja técnica, lista de embalaje y certificado de origen. |
| `faq` | `/faq/` | Preguntas frecuentes \| Muestras, mínimo y exportación | Respuestas sobre muestras, COA y MSDS, cantidad mínima de pedido, embalaje, pago, plazo y mercados de exportación de nuestros químicos básicos. |
| `contact` | `/contact/` | Contacto y consulta \| Solicitar una cotización | Envíenos el producto, el grado y la cantidad que necesita. Respondemos con cotización de precio, cantidad mínima, plazo y documentos para ese grado. |
| `privacy` | `/privacy/` | Política de privacidad \| Cómo tratamos los datos de consulta | Qué datos personales recogemos en el formulario de consulta, por qué los recogemos, cuánto tiempo los conservamos y qué derechos tiene. |
| `industry.feed-additives` | `/industries/feed-additives/` | Aditivos para pienso \| Acidulantes y oligoelementos | Formiato de calcio, sulfato de manganeso y bicarbonato de sodio para pienso compuesto y premezclas. Cotizados según su ensayo y límites de metales pesados. |
| `industry.food-additives` | `/industries/food-additives/` | Aditivos alimentarios \| Ácido cítrico y citrato | Ácido cítrico monohidrato, citrato trisódico, hexametafosfato de sodio, alumbre potásico y bicarbonato para alimentos. Grado alimentario aparte. |
| `industry.leather-processing` | `/industries/leather-processing/` | Químicos para cuero \| Encalado, curtido, tintura | Formiato de potasio, formiato de sodio, alumbre potásico y cloruro de amonio para encalado, curtido y tintura de cuero. Cotizados según su ensayo y humedad. |
| `industry.industrial-manufacturing` | `/industries/industrial-manufacturing/` | Químicos industriales \| Álcalis, sales y coadyuvantes | Sosa cáustica, sosa calcinada, formiatos, cloruro de calcio, EDTA y carburo de calcio para fabricación química, vidrio, detergentes, textiles y metalurgia. |
| `industry.agriculture` | `/industries/agriculture/` | Químicos agrícolas \| Hierro quelado, boro y sales | EDDHA-Fe 6 %, hierro quelado con ácido cítrico, octaborato de disodio, sulfato de manganeso y cloruro de amonio para fertilizantes y fertirrigación. |
| `industry.water-treatment` | `/industries/water-treatment/` | Químicos para tratamiento de agua \| Coagulantes | Cloruro de polialuminio, poliacrilamida, sulfato de aluminio, EDTA y carbón activado para agua potable, aguas residuales y refrigeración. |
| `industry.aluminum-industry` | `/industries/aluminum-industry/` | Químicos para aluminio \| Criolita y fundentes | Criolita sintética, fluoroborato de potasio, fluoroaluminato de potasio y sosa cáustica para electrólisis de aluminio, fundición, soldadura fuerte y abrasivos. |
| `product.calcium-formate` | `/products/calcium-formate/` | Formiato de calcio \| CAS 544-17-2 | Formiato de calcio para acidificar pienso y como acelerador de fraguado del cemento. Cotizado según ensayo, humedad y granulometría. |
| `product.potassium-formate` | `/products/potassium-formate/` | Formiato de potasio \| CAS 590-29-4 | Formiato de potasio para fluidos de perforación, deshielo, aceleración de cemento y curtido. Cotizado según ensayo y humedad. |
| `product.sodium-formate` | `/products/sodium-formate/` | Formiato de sodio \| CAS 141-53-7 | Formiato de sodio para producir ácido fórmico, para curtido de cuero y tintura. Cotizado según ensayo y límites de impurezas. |
| `product.potassium-tetraoxalate-dihydrate` | `/products/potassium-tetraoxalate-dihydrate/` | Tetraoxalato de potasio \| CAS 6100-20-5 | Tetraoxalato de potasio dihidrato para desoxidado, pulido de metales y referencia de pH. Cotizado según su ensayo. |
| `product.polyacrylamide-anionic` | `/products/polyacrylamide-anionic/` | Poliacrilamida aniónica \| CAS 9003-05-8 | Poliacrilamida aniónica de 12 millones de peso molecular para floculación de aguas residuales y deshidratación de lodos. |
| `product.polyacrylamide-cationic` | `/products/polyacrylamide-cationic/` | Poliacrilamida catiónica \| CAS 9003-05-8 | Poliacrilamida catiónica con 40 % de ionicidad para floculación de aguas residuales y deshidratación de lodos. |
| `product.polyaluminium-chloride` | `/products/polyaluminium-chloride/` | Cloruro de polialuminio \| CAS 1327-41-9 | Cloruro de polialuminio para coagulación de agua y aguas residuales y encolado de papel. Cotizado según Al2O3 y basicidad. |
| `product.potassium-fluoroborate` | `/products/potassium-fluoroborate/` | Fluoroborato de potasio \| CAS 14075-53-7 | Fluoroborato de potasio como fundente de fundición de aluminio y soldadura fuerte. Cotizado según ensayo, humedad y granulometría. |
| `product.synthetic-cryolite` | `/products/synthetic-cryolite/` | Criolita sintética \| CAS 15096-52-3 | Criolita sintética para electrólisis de aluminio, abrasivos y opacificantes de esmalte. Cotizada según flúor y relación de criolita. |
| `product.potassium-fluoroaluminate` | `/products/potassium-fluoroaluminate/` | Fluoroaluminato de potasio \| CAS 13775-52-5 | Fluoroaluminato de potasio como fundente de soldadura fuerte de aluminio y carga de muelas. Cotizado según ensayo y granulometría. |
| `product.manganese-sulphate-monohydrate` | `/products/manganese-sulphate-monohydrate/` | Sulfato de manganeso \| CAS 10034-96-5 | Sulfato de manganeso monohidrato para premezclas de pienso y fertilizantes micronutrientes. Cotizado según manganeso y metales pesados. |
| `product.cobalt-sulphate-heptahydrate` | `/products/cobalt-sulphate-heptahydrate/` | Sulfato de cobalto \| CAS 10026-24-1 | Sulfato de cobalto heptahidrato para precursores de cátodo, esmaltes cerámicos y galvanoplastia. Cotizado según contenido de cobalto. |
| `product.potassium-carbonate` | `/products/potassium-carbonate/` | Carbonato de potasio \| CAS 584-08-7 | Carbonato de potasio para vidrio óptico, sales de potasio y fertilizantes. Cotizado según ensayo, cloruro y sulfato. |
| `product.calcium-chloride-dihydrate` | `/products/calcium-chloride-dihydrate/` | Cloruro de calcio dihidrato \| CAS 10035-04-8 | Cloruro de calcio dihidrato al 74 % de CaCl2 para deshielo, control de polvo y desecante. Cotizado según ensayo e impurezas. |
| `product.calcium-chloride-anhydrous` | `/products/calcium-chloride-anhydrous/` | Cloruro de calcio anhidro \| CAS 10043-52-4 | Cloruro de calcio anhidro al 94 % de CaCl2 para deshielo, control de polvo y desecante. Cotizado según ensayo e impurezas. |
| `product.citric-acid-chelated-iron` | `/products/citric-acid-chelated-iron/` | Hierro quelado cítrico \| CAS 3522-50-7 | Hierro quelado con ácido cítrico para fertilizantes solubles y foliares. Cotizado según contenido de hierro y solubilidad. |
| `product.edta` | `/products/edta/` | EDTA \| CAS 60-00-4 | EDTA para tratamiento de agua, textil, papel, galvanoplastia y detergentes. Cotizado según ensayo, pH y valor de quelación. |
| `product.eddha-fe-6` | `/products/eddha-fe-6/` | EDDHA-Fe 6 % \| CAS 16455-61-1 | Quelato de hierro EDDHA-Fe 6 % para suelos alcalinos y calcáreos. Cotizado según hierro quelado e isómero orto-orto. |
| `product.disodium-octaborate-tetrahydrate` | `/products/disodium-octaborate-tetrahydrate/` | Octaborato de disodio \| CAS 12280-03-4 | Octaborato de disodio tetrahidrato para fertilizantes de boro, conservación de madera y retardantes. Cotizado según su ensayo. |
| `product.sodium-hexametaphosphate` | `/products/sodium-hexametaphosphate/` | Hexametafosfato de sodio \| CAS 10124-56-8 | Hexametafosfato de sodio para inhibición de incrustaciones, dispersión y textil. Uso alimentario en línea de grado aparte. |
| `product.caustic-soda-flakes` | `/products/caustic-soda-flakes/` | Sosa cáustica en escamas \| CAS 1310-73-2 | Sosa cáustica en escamas para control de pH, saponificación, alúmina y tratamiento de agua. Cotizada según NaOH y carbonato. |
| `product.aluminium-sulphate` | `/products/aluminium-sulphate/` | Sulfato de aluminio \| CAS 10043-01-3 | Sulfato de aluminio para coagulación de agua, encolado de papel y tintura textil. Cotizado según Al2O3 y basicidad. |
| `product.potash-alum` | `/products/potash-alum/` | Alumbre potásico \| CAS 7784-24-9 | Alumbre potásico para clarificación de agua, encolado de papel, mordiente textil y curtido. Uso alimentario en línea aparte. |
| `product.citric-acid-monohydrate` | `/products/citric-acid-monohydrate/` | Ácido cítrico monohidrato \| CAS 5949-29-1 | Ácido cítrico monohidrato para bebidas, detergentes y desincrustación de metales. El uso alimentario exige línea de grado aparte. |
| `product.trisodium-citrate-dihydrate` | `/products/trisodium-citrate-dihydrate/` | Citrato trisódico \| CAS 6132-04-3 | Citrato trisódico dihidrato para tampón de bebidas, queso fundido y detergentes. Cotizado según ensayo y pH. |
| `product.soda-ash` | `/products/soda-ash/` | Sosa calcinada \| CAS 497-19-8 | Sosa calcinada para vidrio, detergentes, metalurgia y ablandamiento de agua. Cotizada según álcali total, cloruro y sulfato. |
| `product.sodium-bicarbonate` | `/products/sodium-bicarbonate/` | Bicarbonato de sodio \| CAS 144-55-8 | Bicarbonato de sodio para uso alimentario, de pienso, gases y detergentes. Uso alimentario y de pienso en líneas de grado aparte. |
| `product.ammonium-chloride` | `/products/ammonium-chloride/` | Cloruro de amonio \| CAS 12125-02-9 | Cloruro de amonio para pilas secas, galvanizado, fundente de soldadura, fertilizante y cuero. Cotizado según su ensayo. |
| `product.activated-carbon-coconut-shell` | `/products/activated-carbon-coconut-shell/` | Carbón activado de coco \| CAS 7440-44-0 | Carbón activado de cáscara de coco para purificación de agua, decoloración y recuperación de oro. Cotizado según índice de yodo. |
| `product.calcium-carbide` | `/products/calcium-carbide/` | Carburo de calcio \| CAS 75-20-7 | Carburo de calcio para producción de acetileno y desulfuración del acero. Cotizado según rendimiento de gas y contenido de finos. |
| `404` | `/404.html` | Página no encontrada | La página solicitada no existe o se ha movido. Use los enlaces de esta página para volver al sitio. |

#### العربية（`ar`，og_locale `ar_AE`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | `/` | مصدّر مواد كيميائية أساسية \| أعلاف، أغذية، مياه | نورّد مواد كيميائية أساسية مسحوقة وبلورية لقطاعات الأعلاف والأغذية والجلود والزراعة والمياه والألمنيوم. شهادة تحليل وورقة سلامة وورقة فنية عند الطلب. |
| `products` | `/products/` | قائمة المنتجات \| مواد كيميائية أساسية حسب التطبيق | تصفّح قائمة منتجاتنا من المواد الكيميائية الأساسية حسب القطاع. تعرض كل صفحة رقم CAS والمظهر والتعبئة ومعايير المواصفة. |
| `industries` | `/industries/` | القطاعات التي نورّدها \| سبعة مجالات تطبيق | سبعة قطاعات ومسار توريد واحد: الأعلاف والأغذية والجلود والصناعة والزراعة ومعالجة المياه والألمنيوم. تعرّف على المنتجات المناسبة لعمليتك. |
| `about` | `/about/` | من نحن \| شركة تصدير مواد كيميائية أساسية | كيف نعمل: تسعير قائم على المواصفة، ومستندات تصدير، وتوريد للمشترين في شرق آسيا والشرق الأوسط وأمريكا الجنوبية وأوروبا وأوقيانوسيا. |
| `quality` | `/quality/` | الجودة والمستندات \| شهادة تحليل وورقة سلامة عند الطلب | تعرّف على المستندات التي يمكننا توفيرها مع كل شحنة: شهادة التحليل وورقة بيانات السلامة وورقة البيانات الفنية وقائمة التعبئة وشهادة المنشأ. |
| `faq` | `/faq/` | الأسئلة الشائعة \| عينات، حد أدنى، تعبئة، تصدير | إجابات حول العينات وشهادة التحليل وورقة بيانات السلامة والحد الأدنى للطلب والتعبئة والدفع ومدة التسليم وأسواق التصدير لمنتجاتنا الكيميائية الأساسية. |
| `contact` | `/contact/` | اتصل بنا واطلب عرض سعر | أرسل المنتج والدرجة والكمية التي تحتاجها. نردّ بعرض سعر يغطي السعر والحد الأدنى للطلب ومدة التسليم والمستندات المتاحة لتلك الدرجة. |
| `privacy` | `/privacy/` | سياسة الخصوصية \| كيف نتعامل مع بيانات الاستفسار | ما البيانات الشخصية التي نجمعها عبر نموذج الاستفسار، ولماذا نجمعها، ومدة الاحتفاظ بها، وأي جهات تعالجها، وما حقوقك. |
| `industry.feed-additives` | `/industries/feed-additives/` | إضافات الأعلاف \| محمّضات وعناصر نزرة | فورمات الكالسيوم وكبريتات المنغنيز وبيكربونات الصوديوم للأعلاف المركبة والخلطات. تسعير وفق نسبة المادة الفعالة وحدود المعادن الثقيلة. |
| `industry.food-additives` | `/industries/food-additives/` | مضافات غذائية \| حمض الستريك وسترات الصوديوم | حمض الستريك أحادي الهيدرات وسترات ثلاثي الصوديوم وهيكساميتافوسفات الصوديوم وشب البوتاسيوم وبيكربونات الصوديوم لتصنيع الأغذية. خطوط درجة غذائية منفصلة. |
| `industry.leather-processing` | `/industries/leather-processing/` | مواد كيميائية للجلود \| دباغة وصباغة | فورمات البوتاسيوم وفورمات الصوديوم وشب البوتاسيوم وكلوريد الأمونيوم لإزالة الشعر ودباغة الجلود وصباغتها. تسعير وفق نسبة المادة الفعالة والرطوبة. |
| `industry.industrial-manufacturing` | `/industries/industrial-manufacturing/` | مواد كيميائية صناعية \| قلويات وأملاح | صودا كاوية وصودا جافة وفورمات وكلوريد الكالسيوم وEDTA وكربيد الكالسيوم للتصنيع الكيميائي والزجاج والمنظفات والمنسوجات والمعادن. |
| `industry.agriculture` | `/industries/agriculture/` | مواد كيميائية زراعية \| حديد مخلب وبورون | EDDHA-Fe 6% وحديد مخلب بحمض الستريك وأوكتaborات ثنائي الصوديوم وكبريتات المنغنيز وكلوريد الأمونيوم لتصنيع الأسمدة والتسميد بالري والرش الورقي. |
| `industry.water-treatment` | `/industries/water-treatment/` | مواد كيميائية لمعالجة المياه \| مخثِّرات وندّافات | كلوريد بولي الألمنيوم وبولي أكريلاميد وكبريتات الألمنيوم وهيكساميتافوسفات الصوديوم وEDTA وكربون منشط لمعالجة مياه الشرب والمياه العادمة ومياه التبريد. |
| `industry.aluminum-industry` | `/industries/aluminum-industry/` | مواد كيميائية للألمنيوم \| كريوليت وصهارات | كريوليت اصطناعي وفلوروبورات البوتاسيوم وفلورو ألومينات البوتاسيوم وصودا كاوية للتحليل الكهربائي للألمنيوم والسبك واللحام القوي والمواد الكاشطة. |
| `product.calcium-formate` | `/products/calcium-formate/` | فورمات الكالسيوم \| CAS 544-17-2 | فورمات الكالسيوم لتحميض الأعلاف وكمسرّع لبلوغ قوة الأسمنت. التسعير وفق نسبة المادة الفعالة والرطوبة وحجم الحبيبات. |
| `product.potassium-formate` | `/products/potassium-formate/` | فورمات البوتاسيوم \| CAS 590-29-4 | فورمات البوتاسيوم لسوائل الحفر وإزالة الجليد وتسريع الأسمنت ودباغة الجلود. التسعير وفق نسبة المادة الفعالة والرطوبة. |
| `product.sodium-formate` | `/products/sodium-formate/` | فورمات الصوديوم \| CAS 141-53-7 | فورمات الصوديوم لإنتاج حمض الفورميك ودباغة الجلود والصباغة. التسعير وفق نسبة المادة الفعالة وحدود الشوائب. |
| `product.potassium-tetraoxalate-dihydrate` | `/products/potassium-tetraoxalate-dihydrate/` | تيترا أوكسالات البوتاسيوم \| CAS 6100-20-5 | تيترا أوكسالات البوتاسيوم ثنائي الهيدرات لإزالة الصدأ وتلميع المعادن وكمادة مرجعية للأس الهيدروجيني. التسعير وفق نسبة المادة الفعالة. |
| `product.polyacrylamide-anionic` | `/products/polyacrylamide-anionic/` | بولي أكريلاميد أنيوني \| CAS 9003-05-8 | بولي أكريلاميد أنيوني بوزن جزيئي 12 مليون لندف مياه الصرف وتجفيف الحمأة. التسعير وفق اللزوجة. |
| `product.polyacrylamide-cationic` | `/products/polyacrylamide-cationic/` | بولي أكريلاميد كاتيوني \| CAS 9003-05-8 | بولي أكريلاميد كاتيوني بأيونية 40% لندف مياه الصرف وتجفيف الحمأة. التسعير وفق الأيونية واللزوجة. |
| `product.polyaluminium-chloride` | `/products/polyaluminium-chloride/` | كلوريد بولي الألمنيوم \| CAS 1327-41-9 | كلوريد بولي الألمنيوم لتخثير المياه ومياه الصرف وتحجيم الورق. التسعير وفق محتوى Al2O3 والقاعدية. |
| `product.potassium-fluoroborate` | `/products/potassium-fluoroborate/` | فلوروبورات البوتاسيوم \| CAS 14075-53-7 | فلوروبورات البوتاسيوم كصهارة لسبك الألمنيوم وللحام القوي. التسعير وفق نسبة المادة الفعالة والرطوبة وحجم الحبيبات. |
| `product.synthetic-cryolite` | `/products/synthetic-cryolite/` | كريوليت اصطناعي \| CAS 15096-52-3 | كريوليت اصطناعي للتحليل الكهربائي للألمنيوم والمواد الكاشطة ومعتمات المينا. التسعير وفق محتوى الفلور ونسبة الكريوليت. |
| `product.potassium-fluoroaluminate` | `/products/potassium-fluoroaluminate/` | فلورو ألومينات البوتاسيوم \| CAS 13775-52-5 | فلورو ألومينات البوتاسيوم كصهارة لحام قوي للألمنيوم وحشوة لأحجار الجلخ. التسعير وفق نسبة المادة الفعالة وحجم الحبيبات. |
| `product.manganese-sulphate-monohydrate` | `/products/manganese-sulphate-monohydrate/` | كبريتات المنغنيز \| CAS 10034-96-5 | كبريتات المنغنيز أحادية الهيدرات لخلطات الأعلاف وأسمدة العناصر الصغرى. التسعير وفق محتوى المنغنيز والمعادن الثقيلة. |
| `product.cobalt-sulphate-heptahydrate` | `/products/cobalt-sulphate-heptahydrate/` | كبريتات الكوبالت \| CAS 10026-24-1 | كبريتات الكوبالت سباعية الهيدرات لسلائف الكاثود وطلاءات السيراميك والطلاء الكهربائي. التسعير وفق محتوى الكوبالت. |
| `product.potassium-carbonate` | `/products/potassium-carbonate/` | كربونات البوتاسيوم \| CAS 584-08-7 | كربونات البوتاسيوم للزجاج البصري وأملاح البوتاسيوم والأسمدة. التسعير وفق نسبة المادة الفعالة والكلوريد والكبريتات. |
| `product.calcium-chloride-dihydrate` | `/products/calcium-chloride-dihydrate/` | كلوريد الكالسيوم ثنائي الهيدرات \| CAS 10035-04-8 | كلوريد الكالسيوم ثنائي الهيدرات بنسبة 74% CaCl2 لإزالة الجليد وكبت الغبار والتجفيف. التسعير وفق نسبة المادة الفعالة والشوائب. |
| `product.calcium-chloride-anhydrous` | `/products/calcium-chloride-anhydrous/` | كلوريد الكالسيوم اللامائي \| CAS 10043-52-4 | كلوريد الكالسيوم اللامائي بنسبة 94% CaCl2 لإزالة الجليد وكبت الغبار والتجفيف. التسعير وفق نسبة المادة الفعالة والشوائب. |
| `product.citric-acid-chelated-iron` | `/products/citric-acid-chelated-iron/` | حديد مخلب بالستريك \| CAS 3522-50-7 | حديد مخلب بحمض الستريك للأسمدة الذائبة في الماء والأسمدة الورقية. التسعير وفق محتوى الحديد والذوبانية وحجم الحبيبات. |
| `product.edta` | `/products/edta/` | EDTA \| CAS 60-00-4 | EDTA لمعالجة المياه والمنسوجات والورق والطلاء الكهربائي والمنظفات. التسعير وفق نسبة المادة الفعالة والأس الهيدروجيني وقيمة الخلب. |
| `product.eddha-fe-6` | `/products/eddha-fe-6/` | EDDHA-Fe 6% \| CAS 16455-61-1 | مخلّب الحديد EDDHA-Fe 6% للتربة القلوية والكلسية. التسعير وفق محتوى الحديد المخلب والأيزومر أورتو-أورتو. |
| `product.disodium-octaborate-tetrahydrate` | `/products/disodium-octaborate-tetrahydrate/` | أوكتaborات ثنائي الصوديوم \| CAS 12280-03-4 | أوكتaborات ثنائي الصوديوم رباعية الهيدرات لأسمدة البورون وحفظ الأخشاب ومثبطات اللهب. التسعير وفق نسبة المادة الفعالة. |
| `product.sodium-hexametaphosphate` | `/products/sodium-hexametaphosphate/` | هيكساميتافوسفات الصوديوم \| CAS 10124-56-8 | هيكساميتافوسفات الصوديوم لمنع التكلس والتشتيت وفي المنسوجات. الاستخدام الغذائي يُورَّد من خط درجة منفصل. |
| `product.caustic-soda-flakes` | `/products/caustic-soda-flakes/` | صودا كاوية قشور \| CAS 1310-73-2 | صودا كاوية قشور لضبط الأس الهيدروجيني والتصبّن والألومينا ومعالجة المياه. التسعير وفق محتوى NaOH والكربونات. |
| `product.aluminium-sulphate` | `/products/aluminium-sulphate/` | كبريتات الألمنيوم \| CAS 10043-01-3 | كبريتات الألمنيوم لتخثير المياه وتحجيم الورق والصباغة النسيجية. التسعير وفق محتوى Al2O3 والقاعدية. |
| `product.potash-alum` | `/products/potash-alum/` | شب البوتاسيوم \| CAS 7784-24-9 | شب البوتاسيوم لتصفية المياه وتحجيم الورق والتثبيت النسيجي ودباغة الجلود. الاستخدام الغذائي من خط درجة منفصل. |
| `product.citric-acid-monohydrate` | `/products/citric-acid-monohydrate/` | حمض الستريك أحادي الهيدرات \| CAS 5949-29-1 | حمض الستريك أحادي الهيدرات للمشروبات والمنظفات وإزالة تكلس المعادن. الاستخدام الغذائي يتطلب خط درجة غذائية منفصلًا. |
| `product.trisodium-citrate-dihydrate` | `/products/trisodium-citrate-dihydrate/` | سترات ثلاثي الصوديوم \| CAS 6132-04-3 | سترات ثلاثي الصوديوم ثنائية الهيدرات كمنظّم للمشروبات والأجبان المطبوخة والمنظفات. التسعير وفق نسبة المادة الفعالة. |
| `product.soda-ash` | `/products/soda-ash/` | الصودا الكاوية الجافة \| CAS 497-19-8 | كربونات الصوديوم للزجاج والمنظفات والمعادن وتليين المياه. التسعير وفق القلوي الكلي والكلوريد والكبريتات. |
| `product.sodium-bicarbonate` | `/products/sodium-bicarbonate/` | بيكربونات الصوديوم \| CAS 144-55-8 | بيكربونات الصوديوم للاستخدام الغذائي والعلفي والصناعي. الاستخدامان الغذائي والعلفي يُورَّدان من خطي درجة منفصلين. |
| `product.ammonium-chloride` | `/products/ammonium-chloride/` | كلوريد الأمونيوم \| CAS 12125-02-9 | كلوريد الأمونيوم للبطاريات الجافة والجلفنة وصهارة اللحام والأسمدة والجلود. التسعير وفق نسبة المادة الفعالة. |
| `product.activated-carbon-coconut-shell` | `/products/activated-carbon-coconut-shell/` | كربون منشط من جوز الهند \| CAS 7440-44-0 | كربون منشط من قشرة جوز الهند لتنقية المياه وإزالة اللون واسترجاع الذهب. التسعير وفق قيمة امتزاز اليود. |
| `product.calcium-carbide` | `/products/calcium-carbide/` | كربيد الكالسيوم \| CAS 75-20-7 | كربيد الكالسيوم لإنتاج الأسيتيلين وإزالة الكبريت من الفولاذ. التسعير وفق كمية الغاز المتصاعدة ونسبة الحبيبات الدقيقة. |
| `404` | `/404.html` | الصفحة غير موجودة | الصفحة التي طلبتها غير موجودة أو تم نقلها. استخدم الروابط في هذه الصفحة للعودة إلى الموقع. |

#### 日本語（`ja`，og_locale `ja_JP`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | `/` | 基礎化学品輸出 \| 飼料・食品・水処理向け供給 | 飼料、食品、皮革、農業、水処理、アルミニウム向けの粉末・結晶状の基礎化学品を供給。COA・MSDS・TDS をご請求により提出します。 |
| `products` | `/products/` | 製品リスト \| 用途別の基礎化学品 | 業界別に基礎化学品の製品リストをご覧いただけます。各製品ページに CAS番号、外観、包装、仕様項目を掲載。 |
| `industries` | `/industries/` | 供給業界 \| 7つの用途分野 | 飼料、食品、皮革、工業、農業、水処理、アルミニウムの7業界に同一ルートで供給。工程に合う製品をご覧いただけます。 |
| `about` | `/about/` | 会社概要 \| 基礎化学品輸出企業 | 取引の進め方：仕様に基づく見積、輸出書類、東アジア・中東・南米・欧州・オセアニアの買い手への供給。 |
| `quality` | `/quality/` | 品質と書類 \| COA・MSDS・TDS をご請求により提出 | 出荷ごとに提出できる書類：分析証明書、安全データシート、技術データシート、パッキングリスト、原産地証明書。 |
| `faq` | `/faq/` | よくある質問 \| サンプル・最小発注量・包装・輸出 | サンプル、COA・MSDS、最小発注量、包装、支払、納期、輸出市場に関する質問への回答。 |
| `contact` | `/contact/` | お問い合わせ・見積依頼 | 必要な製品、グレード、数量をお送りください。価格、最小発注量、納期、そのグレードで提出できる書類を含む見積をご回答します。 |
| `privacy` | `/privacy/` | プライバシーポリシー｜問い合わせデータの取り扱い | 問い合わせフォームで収集する個人データ、その目的、保管期間、関与する処理事業者、およびお客様の権利について説明します。 |
| `industry.feed-additives` | `/industries/feed-additives/` | 飼料添加物 \| 酸味料・微量元素 | 配合飼料とプレミックス向けのギ酸カルシウム、硫酸マンガン、炭酸水素ナトリウム。純度と重金属限度に合わせて見積します。 |
| `industry.food-additives` | `/industries/food-additives/` | 食品添加物 \| クエン酸・クエン酸ナトリウム | 食品加工向けのクエン酸一水和物、クエン酸三ナトリウム、ヘキサメタリン酸ナトリウム、カリミョウバン、炭酸水素ナトリウム。食品用グレードは別ラインで供給。 |
| `industry.leather-processing` | `/industries/leather-processing/` | 皮革用化学品 \| ベイティング・鞣し・染色 | 皮革のベイティング、鞣し、染色向けのギ酸カリウム、ギ酸ナトリウム、カリミョウバン、塩化アンモニウム。純度と水分に合わせて見積します。 |
| `industry.industrial-manufacturing` | `/industries/industrial-manufacturing/` | 工業用化学品 \| アルカリ・塩類・プロセス助剤 | 化学工業、ガラス、洗剤、繊維、冶金向けの苛性ソーダ、ソーダ灰、ギ酸塩、塩化カルシウム、EDTA、炭化カルシウム。 |
| `industry.agriculture` | `/industries/agriculture/` | 農業用化学品 \| キレート鉄・ホウ素・肥料塩 | 肥料製造、灌水施肥、葉面散布向けのEDDHA-Fe 6%、クエン酸キレート鉄、四ホウ酸二ナトリウム、硫酸マンガン、塩化アンモニウム。 |
| `industry.water-treatment` | `/industries/water-treatment/` | 水処理用化学品 \| 凝集剤・フロック形成剤 | 上水、排水、冷却水処理向けのポリ塩化アルミニウム、ポリアクリルアミド、硫酸アルミニウム、ヘキサメタリン酸ナトリウム、EDTA、活性炭。 |
| `industry.aluminum-industry` | `/industries/aluminum-industry/` | アルミニウム工業用化学品 \| クライオライト・フラックス | アルミニウムの電解、鋳造、ろう付け、研削材製造向けの合成クライオライト、テトラフルオロホウ酸カリウム、ヘキサフルオロアルミン酸カリウム、苛性ソーダ。 |
| `product.calcium-formate` | `/products/calcium-formate/` | ギ酸カルシウム \| CAS 544-17-2 | 飼料用酸味料・保存剤、セメントの初期強度促進剤として使用。純度、水分、粒度に合わせて見積します。 |
| `product.potassium-formate` | `/products/potassium-formate/` | ギ酸カリウム \| CAS 590-29-4 | 掘削流体、融雪剤、セメント促進剤、皮革の石灰漬けに使用。純度と水分に合わせて見積します。 |
| `product.sodium-formate` | `/products/sodium-formate/` | ギ酸ナトリウム \| CAS 141-53-7 | ギ酸製造の原料、皮革の石灰漬け、染色・捺染の還元剤に使用。純度と不純物限度に合わせて見積します。 |
| `product.potassium-tetraoxalate-dihydrate` | `/products/potassium-tetraoxalate-dihydrate/` | テトラオキザレートカリウム \| CAS 6100-20-5 | さび除去、金属研磨、pH標準物質として使用されるテトラオキザレートカリウム二水和物。純度に合わせて見積。 |
| `product.polyacrylamide-anionic` | `/products/polyacrylamide-anionic/` | ポリアクリルアミド アニオン型 \| CAS 9003-05-8 | 分子量1200万のアニオン型。下水・産業排水の凝集と汚泥脱水に使用。粘度に合わせて見積します。 |
| `product.polyacrylamide-cationic` | `/products/polyacrylamide-cationic/` | ポリアクリルアミド カチオン型 \| CAS 9003-05-8 | イオン化度40%のカチオン型。下水・産業排水の凝集と汚泥脱水に使用。イオン化度と粘度に合わせて見積。 |
| `product.polyaluminium-chloride` | `/products/polyaluminium-chloride/` | ポリ塩化アルミニウム \| CAS 1327-41-9 | 水・排水処理の凝集剤、紙のサイズ剤として使用。Al2O3含有量と塩基度に合わせて見積します。 |
| `product.potassium-fluoroborate` | `/products/potassium-fluoroborate/` | テトラフルオロホウ酸カリウム \| CAS 14075-53-7 | アルミニウム鋳造とろう付けのフラックスとして使用。純度、水分、粒度に合わせて見積します。 |
| `product.synthetic-cryolite` | `/products/synthetic-cryolite/` | 合成クライオライト \| CAS 15096-52-3 | アルミニウム電解、研削材、ほうろうの乳白剤として使用。フッ素含有量とクライオライト比に合わせて見積。 |
| `product.potassium-fluoroaluminate` | `/products/potassium-fluoroaluminate/` | ヘキサフルオロアルミン酸カリウム \| CAS 13775-52-5 | アルミニウム合金のろう付けフラックス、砥石のフィラーとして使用。純度と粒度に合わせて見積します。 |
| `product.manganese-sulphate-monohydrate` | `/products/manganese-sulphate-monohydrate/` | 硫酸マンガン一水和物 \| CAS 10034-96-5 | 飼料用プレミックスと微量要素肥料に使用。マンガン含有量と重金属に合わせて見積します。 |
| `product.cobalt-sulphate-heptahydrate` | `/products/cobalt-sulphate-heptahydrate/` | 硫酸コバルト七水和物 \| CAS 10026-24-1 | 正極材前駆体、陶磁器の釉薬・顔料、電気めっきに使用。コバルト含有量に合わせて見積します。 |
| `product.potassium-carbonate` | `/products/potassium-carbonate/` | 炭酸カリウム \| CAS 584-08-7 | 光学ガラス、カリウム塩、肥料に使用。純度、塩化物、硫酸塩の限度に合わせて見積します。 |
| `product.calcium-chloride-dihydrate` | `/products/calcium-chloride-dihydrate/` | 塩化カルシウム二水和物 \| CAS 10035-04-8 | CaCl2 74%。融雪、砂塵抑制、乾燥剤として使用。純度と不純物限度に合わせて見積します。 |
| `product.calcium-chloride-anhydrous` | `/products/calcium-chloride-anhydrous/` | 無水塩化カルシウム \| CAS 10043-52-4 | CaCl2 94%。融雪、砂塵抑制、乾燥剤として使用。純度と不純物限度に合わせて見積します。 |
| `product.citric-acid-chelated-iron` | `/products/citric-acid-chelated-iron/` | クエン酸キレート鉄 \| CAS 3522-50-7 | 水溶性肥料・葉面散布肥料の鉄源として使用。鉄含有量、溶解性、粒度に合わせて見積します。 |
| `product.edta` | `/products/edta/` | EDTA \| CAS 60-00-4 | 水処理、繊維、紙、電気めっき、洗剤用のキレート剤。純度、pH、キレート値に合わせて見積します。 |
| `product.eddha-fe-6` | `/products/eddha-fe-6/` | EDDHA-Fe 6% \| CAS 16455-61-1 | アルカリ性・石灰質土壌向けの高安定性鉄キレート。キレート鉄含有量とオルト体比率に合わせて見積。 |
| `product.disodium-octaborate-tetrahydrate` | `/products/disodium-octaborate-tetrahydrate/` | 四ホウ酸二ナトリウム \| CAS 12280-03-4 | 葉面散布用ホウ素肥料、木材保存、難燃剤に使用される四ホウ酸二ナトリウム四水和物。純度に合わせて見積。 |
| `product.sodium-hexametaphosphate` | `/products/sodium-hexametaphosphate/` | ヘキサメタリン酸ナトリウム \| CAS 10124-56-8 | スケール抑制、分散、繊維の金属イオン封鎖に使用。食品用途は別ラインの食品用グレードで供給します。 |
| `product.caustic-soda-flakes` | `/products/caustic-soda-flakes/` | 苛性ソーダ フレーク \| CAS 1310-73-2 | pH調整、けん化、アルミナ、水処理に使用。NaOH含有量と炭酸塩に合わせて見積します。 |
| `product.aluminium-sulphate` | `/products/aluminium-sulphate/` | 硫酸アルミニウム \| CAS 10043-01-3 | 水の凝集、紙のサイジング、繊維染色に使用。Al2O3含有量と塩基度に合わせて見積します。 |
| `product.potash-alum` | `/products/potash-alum/` | カリミョウバン \| CAS 7784-24-9 | 水の清澄化、紙のサイジング、繊維の媒染、皮革のなめしに使用。食品用途は別ラインで供給します。 |
| `product.citric-acid-monohydrate` | `/products/citric-acid-monohydrate/` | クエン酸一水和物 \| CAS 5949-29-1 | 飲料、洗剤、金属の脱スケールに使用。食品用途は別ラインの食品用グレードが必要です。 |
| `product.trisodium-citrate-dihydrate` | `/products/trisodium-citrate-dihydrate/` | クエン酸三ナトリウム \| CAS 6132-04-3 | 飲料の緩衝剤、プロセスチーズの乳化塩、洗剤に使用。純度とpHに合わせて見積します。 |
| `product.soda-ash` | `/products/soda-ash/` | ソーダ灰 \| CAS 497-19-8 | ガラス、洗剤、冶金、水の軟化に使用。総アルカリ、塩化物、硫酸塩の限度に合わせて見積します。 |
| `product.sodium-bicarbonate` | `/products/sodium-bicarbonate/` | 炭酸水素ナトリウム \| CAS 144-55-8 | 食品、飼料、排煙脱硫、洗剤に使用。食品用途と飼料用途はそれぞれ別グレードのラインで供給します。 |
| `product.ammonium-chloride` | `/products/ammonium-chloride/` | 塩化アンモニウム \| CAS 12125-02-9 | 乾電池、亜鉛めっき、はんだフラックス、肥料、皮革加工に使用。純度に合わせて見積します。 |
| `product.activated-carbon-coconut-shell` | `/products/activated-carbon-coconut-shell/` | 活性炭 ヤシ殻 \| CAS 7440-44-0 | 水の浄化、脱色、金の回収に使用されるヤシ殻活性炭。ヨウ素吸着性能に合わせて見積します。 |
| `product.calcium-carbide` | `/products/calcium-carbide/` | 炭化カルシウム \| CAS 75-20-7 | アセチレン製造と製鋼の脱硫に使用。ガス発生量と微粉含有量に合わせて見積します。 |
| `404` | `/404.html` | ページが見つかりません | お探しのページは存在しないか、移動した可能性があります。このページのリンクからサイトへお戻りください。 |

#### 한국어（`ko`，og_locale `ko_KR`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | `/` | 기초화학품 수출 \| 사료·식품·수처리 공급 | 사료, 식품, 가죽, 농업, 수처리, 알루미늄 분야에 분말 및 결정 형태의 기초화학품을 공급합니다. COA·MSDS·TDS는 요청 시 제출. |
| `products` | `/products/` | 제품 목록 \| 적용 분야별 기초화학품 | 산업별로 기초화학품 제품 목록을 확인하세요. 각 제품 페이지에 CAS 번호, 외관, 포장, 사양 항목이 있습니다. |
| `industries` | `/industries/` | 공급 산업 \| 7개 적용 분야 | 사료, 식품, 가죽, 산업, 농업, 수처리, 알루미늄의 7개 산업에 하나의 공급 경로로 대응합니다. 공정에 맞는 제품을 확인하세요. |
| `about` | `/about/` | 회사 소개 \| 기초화학품 수출 기업 | 거래 방식: 사양 기반 견적, 수출 서류, 동아시아·중동·남미·유럽·오세아니아 구매자 공급. |
| `quality` | `/quality/` | 품질 및 서류 \| COA·MSDS·TDS 요청 시 제출 | 출하마다 제출 가능한 서류: 분석성적서, 물질안전보건자료, 기술자료, 패킹리스트, 원산지증명서. |
| `faq` | `/faq/` | 자주 묻는 질문 \| 샘플·최소주문수량·포장·수출 | 기초화학품의 샘플, COA·MSDS, 최소주문수량, 포장, 결제, 납기, 수출 시장에 대한 답변. |
| `contact` | `/contact/` | 문의 및 견적 요청 | 필요한 제품, 등급, 수량을 보내 주십시오. 가격, 최소주문수량, 납기, 해당 등급에서 제출 가능한 서류를 담은 견적을 회신합니다. |
| `privacy` | `/privacy/` | 개인정보 처리방침 \| 문의 데이터 처리 방식 | 문의 양식에서 수집하는 개인정보, 수집 목적, 보관 기간, 관여하는 처리 사업자 및 귀하의 권리에 대해 설명합니다. |
| `industry.feed-additives` | `/industries/feed-additives/` | 사료 첨가물 \| 산미제·미량원소 | 배합사료와 프레믹스용 포름산칼슘, 황산망간, 탄산수소나트륨. 함량과 중금속 한계에 맞춰 견적합니다. |
| `industry.food-additives` | `/industries/food-additives/` | 식품 첨가물 \| 시트르산·시트르산나트륨 | 식품 가공용 시트르산 일수화물, 시트르산삼나트륨, 헥사메타인산나트륨, 칼륨 명반, 탄산수소나트륨. 식품용 등급은 별도 라인으로 공급. |
| `industry.leather-processing` | `/industries/leather-processing/` | 가죽용 화학품 \| 베이팅·무두질·염색 | 가죽 베이팅, 무두질, 염색용 포름산칼륨, 포름산나트륨, 칼륨 명반, 염화암모늄. 함량과 수분에 맞춰 견적합니다. |
| `industry.industrial-manufacturing` | `/industries/industrial-manufacturing/` | 공업용 화학품 \| 알칼리·염류·공정 조제 | 화학 공업, 유리, 세제, 섬유, 야금용 가성소다, 소다회, 포름산염, 염화칼슘, EDTA, 탄화칼슘. |
| `industry.agriculture` | `/industries/agriculture/` | 농업용 화학품 \| 킬레이트 철·붕소·비료염 | 비료 제조, 관비, 엽면 시용용 EDDHA-Fe 6%, 시트르산 킬레이트 철, 사붕산이나트륨, 황산망간, 염화암모늄. |
| `industry.water-treatment` | `/industries/water-treatment/` | 수처리용 화학품 \| 응집제·플록 형성제 | 상수, 폐수, 냉각수 처리용 폴리염화알루미늄, 폴리아크릴아미드, 황산알루미늄, 헥사메타인산나트륨, EDTA, 활성탄. |
| `industry.aluminum-industry` | `/industries/aluminum-industry/` | 알루미늄 공업용 화학품 \| 빙정석·플럭스 | 알루미늄 전해, 주조, 브레이징, 연마재 제조용 합성 빙정석, 테트라플루오로붕산칼륨, 헥사플루오로알루민산칼륨, 가성소다. |
| `product.calcium-formate` | `/products/calcium-formate/` | 포름산칼슘 \| CAS 544-17-2 | 사료용 산미제·보존제, 시멘트 초기 강도 촉진제로 사용. 함량, 수분, 입도에 맞춰 견적합니다. |
| `product.potassium-formate` | `/products/potassium-formate/` | 포름산칼륨 \| CAS 590-29-4 | 굴착 유체, 융설제, 시멘트 촉진제, 가죽 베이팅에 사용. 함량과 수분에 맞춰 견적합니다. |
| `product.sodium-formate` | `/products/sodium-formate/` | 포름산나트륨 \| CAS 141-53-7 | 포름산 제조 원료, 가죽 베이팅, 염색·날염 환원제로 사용. 함량과 불순물 한계에 맞춰 견적합니다. |
| `product.potassium-tetraoxalate-dihydrate` | `/products/potassium-tetraoxalate-dihydrate/` | 테트라옥살산칼륨 \| CAS 6100-20-5 | 녹 제거, 금속 연마, pH 표준 물질로 사용되는 테트라옥살산칼륨 이수화물. 함량에 맞춰 견적합니다. |
| `product.polyacrylamide-anionic` | `/products/polyacrylamide-anionic/` | 폴리아크릴아미드 음이온형 \| CAS 9003-05-8 | 분자량 1200만 음이온형. 하수·산업 폐수 응집과 슬러지 탈수에 사용. 점도에 맞춰 견적합니다. |
| `product.polyacrylamide-cationic` | `/products/polyacrylamide-cationic/` | 폴리아크릴아미드 양이온형 \| CAS 9003-05-8 | 이온화도 40% 양이온형. 하수·산업 폐수 응집과 슬러지 탈수에 사용. 이온화도와 점도에 맞춰 견적합니다. |
| `product.polyaluminium-chloride` | `/products/polyaluminium-chloride/` | 폴리염화알루미늄 \| CAS 1327-41-9 | 수처리·폐수 처리 응집제, 제지 사이징에 사용. Al2O3 함량과 염기도에 맞춰 견적합니다. |
| `product.potassium-fluoroborate` | `/products/potassium-fluoroborate/` | 테트라플루오로붕산칼륨 \| CAS 14075-53-7 | 알루미늄 주조와 브레이징 플럭스로 사용. 함량, 수분, 입도에 맞춰 견적합니다. |
| `product.synthetic-cryolite` | `/products/synthetic-cryolite/` | 합성 빙정석 \| CAS 15096-52-3 | 알루미늄 전해, 연마재, 법랑 유백제에 사용. 불소 함량과 빙정석 비율에 맞춰 견적합니다. |
| `product.potassium-fluoroaluminate` | `/products/potassium-fluoroaluminate/` | 헥사플루오로알루민산칼륨 \| CAS 13775-52-5 | 알루미늄 합금 브레이징 플럭스, 연마 숫돌 충진제로 사용. 함량과 입도에 맞춰 견적합니다. |
| `product.manganese-sulphate-monohydrate` | `/products/manganese-sulphate-monohydrate/` | 황산망간 일수화물 \| CAS 10034-96-5 | 사료용 프레믹스와 미량요소 비료에 사용. 망간 함량과 중금속에 맞춰 견적합니다. |
| `product.cobalt-sulphate-heptahydrate` | `/products/cobalt-sulphate-heptahydrate/` | 황산코발트 칠수화물 \| CAS 10026-24-1 | 양극재 전구체, 세라믹 유약·안료, 전기 도금에 사용. 코발트 함량에 맞춰 견적합니다. |
| `product.potassium-carbonate` | `/products/potassium-carbonate/` | 탄산칼륨 \| CAS 584-08-7 | 광학 유리, 칼륨염, 비료에 사용. 함량, 염화물, 황산염 한계에 맞춰 견적합니다. |
| `product.calcium-chloride-dihydrate` | `/products/calcium-chloride-dihydrate/` | 염화칼슘 이수화물 \| CAS 10035-04-8 | CaCl2 74%. 융설, 분진 억제, 건조제로 사용. 함량과 불순물 한계에 맞춰 견적합니다. |
| `product.calcium-chloride-anhydrous` | `/products/calcium-chloride-anhydrous/` | 무수 염화칼슘 \| CAS 10043-52-4 | CaCl2 94%. 융설, 분진 억제, 건조제로 사용. 함량과 불순물 한계에 맞춰 견적합니다. |
| `product.citric-acid-chelated-iron` | `/products/citric-acid-chelated-iron/` | 시트르산 킬레이트 철 \| CAS 3522-50-7 | 수용성 비료·엽면 시비용 철원으로 사용. 철 함량, 용해성, 입도에 맞춰 견적합니다. |
| `product.edta` | `/products/edta/` | EDTA \| CAS 60-00-4 | 수처리, 섬유, 제지, 전기 도금, 세제용 킬레이트제. 함량, pH, 킬레이트 값에 맞춰 견적합니다. |
| `product.eddha-fe-6` | `/products/eddha-fe-6/` | EDDHA-Fe 6% \| CAS 16455-61-1 | 알칼리성·석회질 토양용 고안정성 철 킬레이트. 킬레이트 철 함량과 오르토 이성체에 맞춰 견적합니다. |
| `product.disodium-octaborate-tetrahydrate` | `/products/disodium-octaborate-tetrahydrate/` | 사붕산이나트륨 \| CAS 12280-03-4 | 엽면 살포용 붕소 비료, 목재 보존, 난연제에 사용되는 사붕산이나트륨 사수화물. 함량에 맞춰 견적합니다. |
| `product.sodium-hexametaphosphate` | `/products/sodium-hexametaphosphate/` | 헥사메타인산나트륨 \| CAS 10124-56-8 | 스케일 억제, 분산, 섬유 금속 이온 봉쇄에 사용. 식품용은 별도 등급 라인으로 공급합니다. |
| `product.caustic-soda-flakes` | `/products/caustic-soda-flakes/` | 가성소다 플레이크 \| CAS 1310-73-2 | pH 조절, 비누화, 알루미나, 수처리에 사용. NaOH 함량과 탄산염에 맞춰 견적합니다. |
| `product.aluminium-sulphate` | `/products/aluminium-sulphate/` | 황산알루미늄 \| CAS 10043-01-3 | 수처리 응집, 제지 사이징, 섬유 염색에 사용. Al2O3 함량과 염기도에 맞춰 견적합니다. |
| `product.potash-alum` | `/products/potash-alum/` | 칼륨 명반 \| CAS 7784-24-9 | 수질 정화, 제지 사이징, 섬유 매염, 가죽 무두질에 사용. 식품용은 별도 라인으로 공급합니다. |
| `product.citric-acid-monohydrate` | `/products/citric-acid-monohydrate/` | 시트르산 일수화물 \| CAS 5949-29-1 | 음료, 세제, 금속 탈스케일에 사용. 식품용은 별도의 식품용 등급 라인이 필요합니다. |
| `product.trisodium-citrate-dihydrate` | `/products/trisodium-citrate-dihydrate/` | 시트르산삼나트륨 \| CAS 6132-04-3 | 음료 완충제, 가공 치즈 유화염, 세제에 사용. 함량과 pH에 맞춰 견적합니다. |
| `product.soda-ash` | `/products/soda-ash/` | 소다회 \| CAS 497-19-8 | 유리, 세제, 야금, 수질 연화에 사용. 총 알칼리, 염화물, 황산염 한계에 맞춰 견적합니다. |
| `product.sodium-bicarbonate` | `/products/sodium-bicarbonate/` | 탄산수소나트륨 \| CAS 144-55-8 | 식품, 사료, 배연 탈황, 세제에 사용. 식품용과 사료용은 각각 별도 등급 라인으로 공급합니다. |
| `product.ammonium-chloride` | `/products/ammonium-chloride/` | 염화암모늄 \| CAS 12125-02-9 | 건전지, 아연 도금, 납땜 플럭스, 비료, 가죽 가공에 사용. 함량에 맞춰 견적합니다. |
| `product.activated-carbon-coconut-shell` | `/products/activated-carbon-coconut-shell/` | 활성탄 야자각 \| CAS 7440-44-0 | 수질 정화, 탈색, 금 회수에 사용되는 야자각 활성탄. 요오드 흡착가에 맞춰 견적합니다. |
| `product.calcium-carbide` | `/products/calcium-carbide/` | 탄화칼슘 \| CAS 75-20-7 | 아세틸렌 제조와 제강 탈황에 사용. 가스 발생량과 미분 함량에 맞춰 견적합니다. |
| `404` | `/404.html` | 페이지를 찾을 수 없습니다 | 요청하신 페이지가 존재하지 않거나 이동되었습니다. 이 페이지의 링크를 이용해 사이트로 돌아가십시오. |

## 4. 化学与行业术语对照表

本表是五语一致性的唯一依据。翻译新内容时**必须**沿用本表译法，不要另起译名。

#### A. 产品名（30 条）

| slug | CAS | HS | en | es | ar | ja | ko |
|---|---|---|---|---|---|---|---|
| `calcium-formate` | 544-17-2 | [TBD] | Calcium Formate | Formiato de calcio | فورمات الكالسيوم | ギ酸カルシウム | 포름산칼슘 |
| `potassium-formate` | 590-29-4 | [TBD] | Potassium Formate | Formiato de potasio | فورمات البوتاسيوم | ギ酸カリウム | 포름산칼륨 |
| `sodium-formate` | 141-53-7 | [TBD] | Sodium Formate | Formiato de sodio | فورمات الصوديوم | ギ酸ナトリウム | 포름산나트륨 |
| `potassium-tetraoxalate-dihydrate` | 6100-20-5 | [TBD] | Potassium Tetraoxalate Dihydrate | Tetraoxalato de potasio dihidrato | تيترا أوكسالات البوتاسيوم ثنائي الهيدرات | テトラオキザレートカリウム二水和物 | 테트라옥살산칼륨 이수화물 |
| `polyacrylamide-anionic` | 9003-05-8 | [TBD] | Polyacrylamide (PAM), Anionic | Poliacrilamida (PAM) aniónica | بولي أكريلاميد (PAM) أنيوني | ポリアクリルアミド（PAM）アニオン型 | 폴리아크릴아미드(PAM) 음이온형 |
| `polyacrylamide-cationic` | 9003-05-8 | [TBD] | Polyacrylamide (PAM), Cationic | Poliacrilamida (PAM) catiónica | بولي أكريلاميد (PAM) كاتيوني | ポリアクリルアミド（PAM）カチオン型 | 폴리아크릴아미드(PAM) 양이온형 |
| `polyaluminium-chloride` | 1327-41-9 | [TBD] | Polyaluminium Chloride (PAC) | Cloruro de polialuminio (PAC) | كلوريد بولي الألمنيوم (PAC) | ポリ塩化アルミニウム（PAC） | 폴리염화알루미늄(PAC) |
| `potassium-fluoroborate` | 14075-53-7 | [TBD] | Potassium Fluoroborate | Fluoroborato de potasio | فلوروبورات البوتاسيوم | テトラフルオロホウ酸カリウム | 테트라플루오로붕산칼륨 |
| `synthetic-cryolite` | 15096-52-3 | [TBD] | Synthetic Cryolite | Criolita sintética | كريوليت اصطناعي | 合成クライオライト | 합성 빙정석 |
| `potassium-fluoroaluminate` | 13775-52-5 | [TBD] | Potassium Fluoroaluminate | Fluoroaluminato de potasio | فلورو ألومينات البوتاسيوم | ヘキサフルオロアルミン酸カリウム | 헥사플루오로알루민산칼륨 |
| `manganese-sulphate-monohydrate` | 10034-96-5 | [TBD] | Manganese Sulphate Monohydrate | Sulfato de manganeso monohidrato | كبريتات المنغنيز أحادية الهيدرات | 硫酸マンガン一水和物 | 황산망간 일수화물 |
| `cobalt-sulphate-heptahydrate` | 10026-24-1 | [TBD] | Cobalt Sulphate Heptahydrate | Sulfato de cobalto heptahidrato | كبريتات الكوبالت سباعية الهيدرات | 硫酸コバルト七水和物 | 황산코발트 칠수화물 |
| `potassium-carbonate` | 584-08-7 | [TBD] | Potassium Carbonate | Carbonato de potasio | كربونات البوتاسيوم | 炭酸カリウム | 탄산칼륨 |
| `calcium-chloride-dihydrate` | 10035-04-8 | [TBD] | Calcium Chloride Dihydrate (Type IV, 74%) | Cloruro de calcio dihidrato (Tipo IV, 74 %) | كلوريد الكالسيوم ثنائي الهيدرات (النوع IV، 74%) | 塩化カルシウム二水和物（IV型、74%） | 염화칼슘 이수화물(IV형, 74%) |
| `calcium-chloride-anhydrous` | 10043-52-4 | [TBD] | Calcium Chloride Anhydrous (Type I, 94%) | Cloruro de calcio anhidro (Tipo I, 94 %) | كلوريد الكالسيوم اللامائي (النوع I، 94%) | 無水塩化カルシウム（I型、94%） | 무수 염화칼슘(I형, 94%) |
| `citric-acid-chelated-iron` | 3522-50-7 | [TBD] | Citric Acid Chelated Iron | Hierro quelado con ácido cítrico | حديد مخلب بحمض الستريك | クエン酸キレート鉄 | 시트르산 킬레이트 철 |
| `edta` | 60-00-4 | [TBD] | EDTA (Ethylenediaminetetraacetic Acid) | EDTA (ácido etilendiaminotetraacético) | EDTA (حمض إيثيلين ثنائي أمين رباعي الأسيتيك) | EDTA（エチレンジアミン四酢酸） | EDTA (에틸렌디아민사아세트산) |
| `eddha-fe-6` | 16455-61-1 | [TBD] | EDDHA-Fe 6% | EDDHA-Fe 6 % | EDDHA-Fe 6% | EDDHA-Fe 6% | EDDHA-Fe 6% |
| `disodium-octaborate-tetrahydrate` | 12280-03-4 | [TBD] | Disodium Octaborate Tetrahydrate | Octaborato de disodio tetrahidrato | أوكتaborات ثنائي الصوديوم رباعية الهيدرات | 四ホウ酸二ナトリウム四水和物 | 사붕산이나트륨 사수화물 |
| `sodium-hexametaphosphate` | 10124-56-8 | [TBD] | Sodium Hexametaphosphate | Hexametafosfato de sodio | هيكساميتافوسفات الصوديوم | ヘキサメタリン酸ナトリウム | 헥사메타인산나트륨 |
| `caustic-soda-flakes` | 1310-73-2 | [TBD] | Caustic Soda Flakes | Sosa cáustica en escamas | صودا كاوية قشور | 苛性ソーダ（フレーク） | 가성소다 플레이크 |
| `aluminium-sulphate` | 10043-01-3 | [TBD] | Aluminium Sulphate | Sulfato de aluminio | كبريتات الألمنيوم | 硫酸アルミニウム | 황산알루미늄 |
| `potash-alum` | 7784-24-9 / 10043-67-1 (anhydrous) | [TBD] | Potash Alum | Alumbre potásico | شب البوتاسيوم | カリミョウバン | 칼륨 명반 |
| `citric-acid-monohydrate` | 5949-29-1 / 77-92-9 (anhydrous) | [TBD] | Citric Acid Monohydrate | Ácido cítrico monohidrato | حمض الستريك أحادي الهيدرات | クエン酸一水和物 | 시트르산 일수화물 |
| `trisodium-citrate-dihydrate` | 6132-04-3 / 68-04-2 (anhydrous) | [TBD] | Trisodium Citrate Dihydrate | Citrato trisódico dihidrato | سترات ثلاثي الصوديوم ثنائية الهيدرات | クエン酸三ナトリウム二水和物 | 시트르산삼나트륨 이수화물 |
| `soda-ash` | 497-19-8 | [TBD] | Soda Ash (Sodium Carbonate) | Carbonato de sodio (sosa calcinada) | كربونات الصوديوم (الصودا الكاوية الجافة) | ソーダ灰（炭酸ナトリウム） | 소다회 (탄산나트륨) |
| `sodium-bicarbonate` | 144-55-8 | [TBD] | Sodium Bicarbonate | Bicarbonato de sodio | بيكربونات الصوديوم | 炭酸水素ナトリウム | 탄산수소나트륨 |
| `ammonium-chloride` | 12125-02-9 | [TBD] | Ammonium Chloride | Cloruro de amonio | كلوريد الأمونيوم | 塩化アンモニウム | 염화암모늄 |
| `activated-carbon-coconut-shell` | 7440-44-0 / 64365-11-3 | [TBD] | Activated Carbon (Coconut Shell) | Carbón activado (cáscara de coco) | كربون منشط (قشرة جوز الهند) | 活性炭（ヤシ殻） | 활성탄 (야자각) |
| `calcium-carbide` | 75-20-7 | [TBD] | Calcium Carbide | Carburo de calcio | كربيد الكالسيوم | 炭化カルシウム | 탄화칼슘 |

> HS 编码 30 条全部 `[TBD]`（源文档不含 HS 列）→ 触发 §5.4.4，HS 列整列隐藏；标签键保留。

#### B. 行业名（7 个）

| slug | icon | en | es | ar | ja | ko |
|---|---|---|---|---|---|---|
| `feed-additives` | `feed` | Feed Additives | Aditivos para alimentación animal | إضافات الأعلاف | 飼料添加物 | 사료 첨가제 |
| `food-additives` | `food` | Food Additives | Aditivos alimentarios | الإضافات الغذائية | 食品添加物 | 식품 첨가제 |
| `leather-processing` | `leather` | Leather Processing | Curtido de cuero | معالجة الجلود | 皮革処理 | 가죽 가공 |
| `industrial-manufacturing` | `industrial` | Industrial Manufacturing | Manufactura industrial | التصنيع الصناعي | 工業製造 | 산업 제조 |
| `agriculture` | `agriculture` | Agriculture | Agricultura | الزراعة | 農業 | 농업 |
| `water-treatment` | `water` | Water Treatment | Tratamiento de agua | معالجة المياه | 水処理 | 수처리 |
| `aluminum-industry` | `aluminum` | Aluminium Industry | Industria del aluminio | صناعة الألمنيوم | アルミニウム工業 | 알루미늄 산업 |

#### C. 规格项（146 项，`dict.spec_item`）

> 标签**含单位**（源文档 Test item 自带单位）。含化学式的项**保留 Unicode 下标原样**，构建期统一转 `<sub>`；手动转换会触发 V40 阻断。

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `acidity_or_alkalinity` | Acidity or alkalinity | Acidez o alcalinidad | الحموضة أو القلوية | 酸性またはアルカリ性 | 산성 또는 알칼리성 |
| `alkalinity_as_ca_oh_2_pct` | Alkalinity (as Ca(OH)₂), % | Alcalinidad (como Ca(OH)₂), % | القلوية (محسوبة كـ Ca(OH)₂)، % | アルカリ度（Ca(OH)₂として）、% | 알칼리도 (Ca(OH)₂ 기준), % |
| `aluminium_al_pct` | Aluminium (Al), % | Aluminio (Al), % | الألمنيوم (Al)، % | アルミニウム（Al）、% | 알루미늄 (Al), % |
| `aluminium_oxide_al2o3_pct` | Aluminium oxide (Al₂O₃), % | Óxido de aluminio (Al₂O₃), % | أكسيد الألمنيوم (Al₂O₃)، % | 酸化アルミニウム（Al₂O₃）、% | 산화알루미늄 (Al₂O₃), % |
| `ammoniacal_nitrogen_as_n_pct` | Ammoniacal nitrogen (as N), % | Nitrógeno amoniacal (como N), % | النيتروجين الأمونياكي (محسوباً كـ N)، % | アンモニア性窒素（Nとして）、% | 암모니아성 질소 (N 기준), % |
| `ammonium_chloride_nh4cl_dry_basis_pct` | Ammonium chloride (NH₄Cl, dry basis), % | Cloruro de amonio (NH₄Cl, base seca), % | كلوريد الأمونيوم (NH₄Cl، على أساس جاف)، % | 塩化アンモニウム（NH₄Cl、乾燥基準）、% | 염화암모늄 (NH₄Cl, 건조 기준), % |
| `apparent_density_g_ml` | Apparent density, g/mL | Densidad aparente, g/mL | الكثافة الظاهرية، g/mL | 見掛け密度、g/mL | 겉보기 밀도, g/mL |
| `appearance` | Appearance | Aspecto | المظهر | 外観 | 외관 |
| `arsenic_as_mg_kg` | Arsenic (As), mg/kg | Arsénico (As), mg/kg | الزرنيخ (As)، mg/kg | ヒ素（As）、mg/kg | 비소 (As), mg/kg |
| `arsenic_as_pct` | Arsenic (As), % | Arsénico (As), % | الزرنيخ (As)، % | ヒ素（As）、% | 비소 (As), % |
| `ash_pct` | Ash, % | Cenizas, % | الرماد، % | 灰分、% | 회분, % |
| `assay_c10h16n2o8_pct` | Assay (C₁₀H₁₆N₂O₈), % | Riqueza (C₁₀H₁₆N₂O₈), % | المحتوى (C₁₀H₁₆N₂O₈)، % | 含量（C₁₀H₁₆N₂O₈）、% | 함량 (C₁₀H₁₆N₂O₈), % |
| `assay_kh3_c2o4_2_2h2o_pct` | Assay KH₃(C₂O₄)₂·2H₂O, % | Riqueza KH₃(C₂O₄)₂·2H₂O, % | المحتوى KH₃(C₂O₄)₂·2H₂O، % | 含量 KH₃(C₂O₄)₂·2H₂O、% | 함량 KH₃(C₂O₄)₂·2H₂O, % |
| `assay_na2b8o13_4h2o_pct` | Assay (Na₂B₈O₁₃·4H₂O), % | Riqueza (Na₂B₈O₁₃·4H₂O), % | المحتوى (Na₂B₈O₁₃·4H₂O)، % | 含量（Na₂B₈O₁₃·4H₂O）、% | 함량 (Na₂B₈O₁₃·4H₂O), % |
| `assay_on_dry_basis_pct` | Assay (on dry basis), % | Riqueza (sobre base seca), % | المحتوى (على أساس جاف)، % | 含量（乾燥基準）、% | 함량 (건조 기준), % |
| `attached_moisture_pct` | Attached moisture, % | Humedad adherida, % | الرطوبة الملتصقة، % | 付着水分、% | 부착 수분, % |
| `basicity` | Basicity | Basicidad | القاعدية | 塩基度 | 염기성 |
| `basicity_pct` | Basicity, % | Basicidad, % | القاعدية، % | 塩基度、% | 염기성, % |
| `boric_oxide_equivalent_b2o3_pct` | Boric oxide equivalent (B₂O₃), % | Equivalente en óxido bórico (B₂O₃), % | المكافئ بأكسيد البوريك (B₂O₃)، % | 酸化ホウ素換算（B₂O₃）、% | 산화붕소 환산량 (B₂O₃), % |
| `boron_b_pct` | Boron (B), % | Boro (B), % | البورون (B)، % | ホウ素（B）、% | 붕소 (B), % |
| `bulk_density_g_ml` | Bulk density, g/mL | Densidad a granel, g/mL | الكثافة الحجمية، g/mL | 嵩密度、g/mL | 벌크 밀도, g/mL |
| `cadmium_cd_mg_kg` | Cadmium (Cd), mg/kg | Cadmio (Cd), mg/kg | الكادميوم (Cd)، mg/kg | カドミウム（Cd）、mg/kg | 카드뮴 (Cd), mg/kg |
| `cadmium_cd_pct` | Cadmium (Cd), % | Cadmio (Cd), % | الكادميوم (Cd)، % | カドミウム（Cd）、% | 카드뮴 (Cd), % |
| `calcium_ca_pct` | Calcium (Ca), % | Calcio (Ca), % | الكالسيوم (Ca)، % | カルシウム（Ca）、% | 칼슘 (Ca), % |
| `calcium_chloride_cacl2_pct` | Calcium chloride (CaCl₂), % | Cloruro de calcio (CaCl₂), % | كلوريد الكالسيوم (CaCl₂)، % | 塩化カルシウム（CaCl₂）、% | 염화칼슘 (CaCl₂), % |
| `calcium_formate_pct` | Calcium formate, % | Formiato de calcio, % | فورمات الكالسيوم، % | ギ酸カルシウム、% | 포름산칼슘, % |
| `calcium_oxide_cao_pct` | Calcium oxide (CaO), % | Óxido de calcio (CaO), % | أكسيد الكالسيوم (CaO)، % | 酸化カルシウム（CaO）、% | 산화칼슘 (CaO), % |
| `calcium_salt_g_100_g` | Calcium salt, g/100 g | Sal de calcio, g/100 g | ملح الكالسيوم، g/100 g | カルシウム塩、g/100 g | 칼슘염, g/100 g |
| `calcium_salt_pct` | Calcium salt, % | Sal de calcio, % | ملح الكالسيوم، % | カルシウム塩、% | 칼슘염, % |
| `chelated_iron_fe_pct` | Chelated iron (Fe), % | Hierro quelado (Fe), % | الحديد المخلب (Fe)، % | キレート鉄（Fe）、% | 킬레이트 철 (Fe), % |
| `chelation_value_mg_caco3_g` | Chelation value (mg CaCO₃/g) | Valor de quelación (mg CaCO₃/g) | قيمة الاستخلاب (mg CaCO₃/g) | キレート価（mg CaCO₃/g） | 킬레이트 값 (mg CaCO₃/g) |
| `chloride_as_cl_pct` | Chloride (as Cl), % | Cloruro (como Cl), % | الكلوريد (محسوباً كـ Cl)، % | 塩化物（Clとして）、% | 염화물 (Cl 기준), % |
| `chloride_as_kcl_pct` | Chloride (as KCl), % | Cloruro (como KCl), % | الكلوريد (محسوباً كـ KCl)، % | 塩化物（KClとして）、% | 염화물 (KCl 기준), % |
| `chloride_as_nacl_dry_basis_pct` | Chloride (as NaCl, dry basis), % | Cloruro (como NaCl, base seca), % | الكلوريد (محسوباً كـ NaCl، على أساس جاف)، % | 塩化物（NaClとして、乾燥基準）、% | 염화물 (NaCl 기준, 건조 기준), % |
| `chloride_cl_pct` | Chloride (Cl), % | Cloruro (Cl), % | الكلوريد (Cl)، % | 塩化物（Cl）、% | 염화물 (Cl), % |
| `chloride_g_100_g` | Chloride, g/100 g | Cloruro, g/100 g | الكلوريد، g/100 g | 塩化物、g/100 g | 염화물, g/100 g |
| `chloride_pct` | Chloride, % | Cloruro, % | الكلوريد، % | 塩化物、% | 염화물, % |
| `chromium_cr_pct` | Chromium (Cr), % | Cromo (Cr), % | الكروم (Cr)، % | クロム（Cr）、% | 크롬 (Cr), % |
| `citric_acid_content_g_100_g` | Citric acid content, g/100 g | Contenido de ácido cítrico, g/100 g | محتوى حمض الستريك، g/100 g | クエン酸含量、g/100 g | 시트르산 함량, g/100 g |
| `cobalt_co_pct` | Cobalt (Co), % | Cobalto (Co), % | الكوبالت (Co)، % | コバルト（Co）、% | 코발트 (Co), % |
| `copper_cu_pct` | Copper (Cu), % | Cobre (Cu), % | النحاس (Cu)، % | 銅（Cu）、% | 구리 (Cu), % |
| `cryolite_ratio_naf_alf3` | Cryolite ratio (NaF / AlF₃) | Relación de criolita (NaF / AlF₃) | نسبة الكريوليت (NaF / AlF₃) | 氷晶石比（NaF / AlF₃） | 빙정석 비율 (NaF / AlF₃) |
| `degree_of_hydrolysis_pct` | Degree of hydrolysis, % | Grado de hidrólisis, % | درجة التحلل المائي، % | 加水分解度、% | 가수분해도, % |
| `dissolution_time_min` | Dissolution time, min | Tiempo de disolución, min | زمن الذوبان، min | 溶解時間、min | 용해 시간, min |
| `dissolution_time_standard_type_min` | Dissolution time (standard type), min | Tiempo de disolución (tipo estándar), min | زمن الذوبان (النوع القياسي)، min | 溶解時間（標準型）、min | 용해 시간 (표준형), min |
| `easy_carbonisable_substances` | Easy carbonisable substances | Sustancias fácilmente carbonizables | المواد سهلة التفحم | 易炭化性物質 | 탄화되기 쉬운 물질 |
| `effective_ph_range` | Effective pH range | Intervalo de pH efectivo | نطاق الأس الهيدروجيني الفعال | 有効pH範囲 | 유효 pH 범위 |
| `fineness_through_250_um_sieve_pct` | Fineness (through 250 μm sieve), % | Finura (a través de tamiz de 250 μm), % | النعومة (عبر منخل 250 μm)، % | 細かさ（250 μmふるい通過）、% | 미세도 (250 μm 체 통과분), % |
| `fines_below_2_5_mm_pct` | Fines (below 2.5 mm), % | Finos (inferiores a 2,5 mm), % | الدقائق (أقل من 2.5 mm)، % | 微粉（2.5 mm未満）、% | 미분 (2.5 mm 미만), % |
| `fluorine_f_pct` | Fluorine (F), % | Flúor (F), % | الفلور (F)، % | フッ素（F）、% | 불소 (F), % |
| `formate_hcoo_pct` | Formate (HCOO⁻), % | Formiato (HCOO⁻), % | الفورمات (HCOO⁻)، % | ギ酸イオン（HCOO⁻）、% | 포르메이트 (HCOO⁻), % |
| `free_boric_acid_h3bo3_pct` | Free boric acid (H₃BO₃), % | Ácido bórico libre (H₃BO₃), % | حمض البوريك الحر (H₃BO₃)، % | 遊離ホウ酸（H₃BO₃）、% | 유리 붕산 (H₃BO₃), % |
| `gas_yield_20_deg_c_101_3_kpa_l_kg` | Gas yield (20 °C, 101.3 kPa), L/kg | Rendimiento de gas (20 °C, 101,3 kPa), L/kg | إنتاج الغاز (20 °C، 101.3 kPa)، L/kg | ガス発生量（20 °C、101.3 kPa）、L/kg | 가스 발생량 (20 °C, 101.3 kPa), L/kg |
| `hardness_strength_pct` | Hardness (strength), % | Dureza (resistencia), % | الصلابة (المتانة)، % | 硬度（強度）、% | 경도 (강도), % |
| `heavy_metals_as_pb_pct` | Heavy metals (as Pb), % | Metales pesados (como Pb), % | المعادن الثقيلة (محسوبة كـ Pb)، % | 重金属（Pbとして）、% | 중금속 (Pb 기준), % |
| `hydrogen_sulphide_in_acetylene_pct_v_v` | Hydrogen sulphide in acetylene, % (v/v) | Sulfuro de hidrógeno en acetileno, % (v/v) | كبريتيد الهيدروجين في الأسيتيلين، % (v/v) | アセチレン中の硫化水素、%（v/v） | 아세틸렌 중 황화수소, % (v/v) |
| `ignition_residue_pct` | Ignition residue, % | Residuo de ignición, % | متبقي الحرق، % | 強熱残分、% | 강열 잔분, % |
| `inactive_phosphate_as_p2o5_pct` | Inactive phosphate (as P₂O₅), % | Fosfato inactivo (como P₂O₅), % | الفوسفات غير النشط (محسوباً كـ P₂O₅)، % | 不活性リン酸（P₂O₅として）、% | 비활성 인산염 (P₂O₅ 기준), % |
| `iodine_adsorption_value_mg_g` | Iodine adsorption value, mg/g | Índice de adsorción de yodo, mg/g | قيمة امتزاز اليود، mg/g | ヨウ素吸着量、mg/g | 요오드 흡착가, mg/g |
| `ionicity_pct` | Ionicity, % | Ionicidad, % | الأيونية، % | イオン度、% | 이온화도, % |
| `iron_content_fe_pct` | Iron content (Fe), % | Contenido de hierro (Fe), % | محتوى الحديد (Fe)، % | 鉄含量（Fe）、% | 철 함량 (Fe), % |
| `iron_fe2o3_pct` | Iron (Fe₂O₃), % | Hierro (Fe₂O₃), % | الحديد (Fe₂O₃)، % | 鉄（Fe₂O₃）、% | 철 (Fe₂O₃), % |
| `iron_fe_dry_basis_pct` | Iron (Fe, dry basis), % | Hierro (Fe, base seca), % | الحديد (Fe، على أساس جاف)، % | 鉄（Fe、乾燥基準）、% | 철 (Fe, 건조 기준), % |
| `iron_fe_pct` | Iron (Fe), % | Hierro (Fe), % | الحديد (Fe)، % | 鉄（Fe）、% | 철 (Fe), % |
| `iron_mg_kg` | Iron, mg/kg | Hierro, mg/kg | الحديد، mg/kg | 鉄、mg/kg | 철, mg/kg |
| `iron_oxide_fe2o3_pct` | Iron oxide (Fe₂O₃), % | Óxido de hierro (Fe₂O₃), % | أكسيد الحديد (Fe₂O₃)، % | 酸化鉄（Fe₂O₃）、% | 산화철 (Fe₂O₃), % |
| `iron_salt_mg_kg` | Iron salt, mg/kg | Sal de hierro, mg/kg | ملح الحديد، mg/kg | 鉄塩、mg/kg | 철염, mg/kg |
| `lead_pb_mg_kg` | Lead (Pb), mg/kg | Plomo (Pb), mg/kg | الرصاص (Pb)، mg/kg | 鉛（Pb）、mg/kg | 납 (Pb), mg/kg |
| `lead_pb_pct` | Lead (Pb), % | Plomo (Pb), % | الرصاص (Pb)، % | 鉛（Pb）、% | 납 (Pb), % |
| `light_transmittance_pct` | Light transmittance, % | Transmitancia de luz, % | نفاذية الضوء، % | 透過率、% | 투과율, % |
| `loss_on_drying_pct` | Loss on drying, % | Pérdida por desecación, % | الفقد بالتجفيف، % | 乾燥減量、% | 건조 감량, % |
| `loss_on_heating_pct` | Loss on heating, % | Pérdida por calentamiento, % | الفقد بالتسخين، % | 加熱減量、% | 가열 감량, % |
| `loss_on_ignition_550_deg_c_30_min_pct` | Loss on ignition (550 °C, 30 min), % | Pérdida por ignición (550 °C, 30 min), % | الفقد بالحرق (550 °C، 30 min)، % | 強熱減量（550 °C、30 min）、% | 강열 감량 (550 °C, 30 min), % |
| `loss_on_ignition_pct` | Loss on ignition, % | Pérdida por ignición, % | الفقد بالحرق، % | 強熱減量、% | 강열 감량, % |
| `magnesium_mg_pct` | Magnesium (Mg), % | Magnesio (Mg), % | المغنيسيوم (Mg)، % | マグネシウム（Mg）、% | 마그네슘 (Mg), % |
| `manganese_mn_pct` | Manganese (Mn), % | Manganeso (Mn), % | المنغنيز (Mn)، % | マンガン（Mn）、% | 망간 (Mn), % |
| `manganese_sulphate_mnso4_h2o_pct` | Manganese sulphate (MnSO₄·H₂O), % | Sulfato de manganeso (MnSO₄·H₂O), % | كبريتات المنغنيز (MnSO₄·H₂O)، % | 硫酸マンガン（MnSO₄·H₂O）、% | 황산망간 (MnSO₄·H₂O), % |
| `melting_point_deg_c` | Melting point, °C | Punto de fusión, °C | نقطة الانصهار، °C | 融点、°C | 융점, °C |
| `mercury_hg_pct` | Mercury (Hg), % | Mercurio (Hg), % | الزئبق (Hg)، % | 水銀（Hg）、% | 수은 (Hg), % |
| `methylene_blue_adsorption_value_mg_g` | Methylene blue adsorption value, mg/g | Índice de adsorción de azul de metileno, mg/g | قيمة امتزاز أزرق الميثيلين، mg/g | メチレンブルー吸着量、mg/g | 메틸렌블루 흡착가, mg/g |
| `moisture_free_water_pct` | Moisture (free water), % | Humedad (agua libre), % | الرطوبة (الماء الحر)، % | 水分（遊離水）、% | 수분 (유리수), % |
| `moisture_g_100_g` | Moisture, g/100 g | Humedad, g/100 g | الرطوبة، g/100 g | 水分、g/100 g | 수분, g/100 g |
| `moisture_h2o_pct` | Moisture (H₂O), % | Humedad (H₂O), % | الرطوبة (H₂O)، % | 水分（H₂O）、% | 수분 (H₂O), % |
| `moisture_loss_on_drying_pct` | Moisture (loss on drying), % | Humedad (pérdida por desecación), % | الرطوبة (الفقد بالتجفيف)، % | 水分（乾燥減量）、% | 수분 (건조 감량), % |
| `moisture_pct` | Moisture, % | Humedad, % | الرطوبة، % | 水分、% | 수분, % |
| `nickel_ni_pct` | Nickel (Ni), % | Níquel (Ni), % | النيكل (Ni)، % | ニッケル（Ni）、% | 니켈 (Ni), % |
| `nitrate_no3_pct` | Nitrate (NO₃), % | Nitrato (NO₃), % | النترات (NO₃)، % | 硝酸塩（NO₃）、% | 질산염 (NO₃), % |
| `ortho_ortho_isomer_o_o_pct` | Ortho-ortho isomer (o-o), % | Isómero orto-orto (o-o), % | أيزومر أورتو-أورتو (o-o)، % | オルト-オルト異性体（o-o）、% | 오르토-오르토 이성체 (o-o), % |
| `oxalate_g_100_g` | Oxalate, g/100 g | Oxalato, g/100 g | الأوكسالات، g/100 g | シュウ酸塩、g/100 g | 옥살산염, g/100 g |
| `oxalate_pct` | Oxalate, % | Oxalato, % | الأوكسالات، % | シュウ酸塩、% | 옥살산염, % |
| `particle_size_25_50_mm_pct` | Particle size (25 – 50 mm), % | Tamaño de partícula (25 – 50 mm), % | حجم الحبيبات (25 – 50 mm)، % | 粒度（25 – 50 mm）、% | 입도 (25 – 50 mm), % |
| `particle_size_2_00_0_63_mm_pct` | Particle size (2.00 – 0.63 mm), % | Tamaño de partícula (2,00 – 0,63 mm), % | حجم الحبيبات (2.00 – 0.63 mm)، % | 粒度（2.00 – 0.63 mm）、% | 입도 (2.00 – 0.63 mm), % |
| `particle_size_2_4_mm_granule_pct` | Particle size (2 – 4 mm granule), % | Tamaño de partícula (gránulo de 2 – 4 mm), % | حجم الحبيبات (حبيبات 2 – 4 mm)، % | 粒度（2 – 4 mm粒状）、% | 입도 (2 – 4 mm 입자), % |
| `particle_size_residue_on_180_um_sieve_pct` | Particle size (residue on 180 μm sieve), % | Tamaño de partícula (residuo en tamiz de 180 μm), % | حجم الحبيبات (المتبقي على منخل 180 μm)، % | 粒度（180 μmふるい残留）、% | 입도 (180 μm 체 잔류분), % |
| `particle_size_retained_on_1_00_mm_pct` | Particle size (retained on 1.00 mm), % | Tamaño de partícula (retenido en 1,00 mm), % | حجم الحبيبات (المحتجز على 1.00 mm)، % | 粒度（1.00 mm残留）、% | 입도 (1.00 mm 잔류분), % |
| `particle_size_through_0_5_mm_sieve_pct` | Particle size (through 0.5 mm sieve), % | Tamaño de partícula (a través de tamiz de 0,5 mm), % | حجم الحبيبات (عبر منخل 0.5 mm)، % | 粒度（0.5 mmふるい通過）、% | 입도 (0.5 mm 체 통과분), % |
| `ph_10_g_l_solution` | pH (10 g/L solution) | pH (disolución de 10 g/L) | الأس الهيدروجيني (محلول 10 g/L) | pH（10 g/L溶液） | pH (10 g/L 용액) |
| `ph_10_pct_solution` | pH (10% solution) | pH (disolución al 10 %) | الأس الهيدروجيني (محلول 10 %) | pH（10%溶液） | pH (10% 용액) |
| `ph_12_6_g_l_25_deg_c` | pH (12.6 g/L, 25 °C) | pH (12,6 g/L, 25 °C) | الأس الهيدروجيني (12.6 g/L، 25 °C) | pH（12.6 g/L、25 °C） | pH (12.6 g/L, 25 °C) |
| `ph_1_pct_aqueous_solution` | pH (1% aqueous solution) | pH (disolución acuosa al 1 %) | الأس الهيدروجيني (محلول مائي 1 %) | pH（1%水溶液） | pH (1% 수용액) |
| `ph_200_g_l_solution` | pH (200 g/L solution) | pH (disolución de 200 g/L) | الأس الهيدروجيني (محلول 200 g/L) | pH（200 g/L溶液） | pH (200 g/L 용액) |
| `ph_50_g_l_solution` | pH (50 g/L solution) | pH (disolución de 50 g/L) | الأس الهيدروجيني (محلول 50 g/L) | pH（50 g/L溶液） | pH (50 g/L 용액) |
| `ph_aqueous_solution` | pH (aqueous solution) | pH (disolución acuosa) | الأس الهيدروجيني (محلول مائي) | pH（水溶液） | pH (수용액) |
| `ph_saturated_solution` | pH (saturated solution) | pH (disolución saturada) | الأس الهيدروجيني (محلول مشبع) | pH（飽和溶液） | pH (포화 용액) |
| `ph_suspension` | pH (suspension) | pH (suspensión) | الأس الهيدروجيني (معلق) | pH（懸濁液） | pH (현탁액) |
| `phosphine_in_acetylene_pct_v_v` | Phosphine in acetylene, % (v/v) | Fosfina en acetileno, % (v/v) | الفوسفين في الأسيتيلين، % (v/v) | アセチレン中のホスフィン、%（v/v） | 아세틸렌 중 포스핀, % (v/v) |
| `phosphorus_pentoxide_p2o5_pct` | Phosphorus pentoxide (P₂O₅), % | Pentóxido de fósforo (P₂O₅), % | خماسي أكسيد الفوسفور (P₂O₅)، % | 五酸化リン（P₂O₅）、% | 오산화인 (P₂O₅), % |
| `potassium_aluminium_sulphate_pct` | Potassium aluminium sulphate, % | Sulfato de potasio y aluminio, % | كبريتات البوتاسيوم والألمنيوم، % | 硫酸カリウムアルミニウム、% | 황산알루미늄칼륨, % |
| `potassium_carbonate_k2co3_pct` | Potassium carbonate (K₂CO₃), % | Carbonato de potasio (K₂CO₃), % | كربونات البوتاسيوم (K₂CO₃)، % | 炭酸カリウム（K₂CO₃）、% | 탄산칼륨 (K₂CO₃), % |
| `potassium_fluoroaluminate_k3alf6_pct` | Potassium fluoroaluminate (K₃AlF₆), % | Fluoroaluminato de potasio (K₃AlF₆), % | فلورو ألومينات البوتاسيوم (K₃AlF₆)، % | ヘキサフルオロアルミン酸カリウム（K₃AlF₆）、% | 플루오로알루민산칼륨 (K₃AlF₆), % |
| `potassium_fluoroborate_kbf4_pct` | Potassium fluoroborate (KBF₄), % | Fluoroborato de potasio (KBF₄), % | فلوروبورات البوتاسيوم (KBF₄)، % | ホウフッ化カリウム（KBF₄）、% | 플루오로붕산칼륨 (KBF₄), % |
| `potassium_formate_dry_basis_pct` | Potassium formate (dry basis), % | Formiato de potasio (base seca), % | فورمات البوتاسيوم (على أساس جاف)، % | ギ酸カリウム（乾燥基準）、% | 포름산칼륨 (건조 기준), % |
| `potassium_hydroxide_koh_pct` | Potassium hydroxide (KOH), % | Hidróxido de potasio (KOH), % | هيدروكسيد البوتاسيوم (KOH)، % | 水酸化カリウム（KOH）、% | 수산화칼륨 (KOH), % |
| `potassium_k_pct` | Potassium (K), % | Potasio (K), % | البوتاسيوم (K)، % | カリウム（K）、% | 칼륨 (K), % |
| `residual_acrylamide_monomer_pct` | Residual acrylamide monomer, % | Monómero de acrilamida residual, % | مونومر الأكريلاميد المتبقي، % | 残留アクリルアミドモノマー、% | 잔류 아크릴아미드 단량체, % |
| `sieve_residue_325_mesh_pct` | Sieve residue (325 mesh), % | Residuo de tamiz (325 mallas), % | متبقي المنخل (325 mesh)، % | ふるい残分（325メッシュ）、% | 체 잔류분 (325 메시), % |
| `silica_sio2_pct` | Silica (SiO₂), % | Sílice (SiO₂), % | السيليكا (SiO₂)، % | シリカ（SiO₂）、% | 실리카 (SiO₂), % |
| `silicon_si_pct` | Silicon (Si), % | Silicio (Si), % | السيليكون (Si)، % | ケイ素（Si）、% | 규소 (Si), % |
| `sodium_carbonate_na2co3_pct` | Sodium carbonate (Na₂CO₃), % | Carbonato de sodio (Na₂CO₃), % | كربونات الصوديوم (Na₂CO₃)، % | 炭酸ナトリウム（Na₂CO₃）、% | 탄산나트륨 (Na₂CO₃), % |
| `sodium_chloride_nacl_pct` | Sodium chloride (NaCl), % | Cloruro de sodio (NaCl), % | كلوريد الصوديوم (NaCl)، % | 塩化ナトリウム（NaCl）、% | 염화나트륨 (NaCl), % |
| `sodium_formate_pct` | Sodium formate, % | Formiato de sodio, % | فورمات الصوديوم، % | ギ酸ナトリウム、% | 포름산나트륨, % |
| `sodium_hydroxide_naoh_pct` | Sodium hydroxide (NaOH), % | Hidróxido de sodio (NaOH), % | هيدروكسيد الصوديوم (NaOH)، % | 水酸化ナトリウム（NaOH）、% | 수산화나트륨 (NaOH), % |
| `sodium_na_pct` | Sodium (Na), % | Sodio (Na), % | الصوديوم (Na)، % | ナトリウム（Na）、% | 나트륨 (Na), % |
| `solid_content_pct` | Solid content, % | Contenido de sólidos, % | محتوى المواد الصلبة، % | 固形分、% | 고형분, % |
| `solubility_in_water` | Solubility in water | Solubilidad en agua | الذوبانية في الماء | 水に対する溶解性 | 물에 대한 용해도 |
| `solubility_test` | Solubility test | Ensayo de solubilidad | اختبار الذوبانية | 溶解性試験 | 용해성 시험 |
| `specific_surface_area_m2_g` | Specific surface area, m²/g | Superficie específica, m²/g | المساحة السطحية النوعية، m²/g | 比表面積、m²/g | 비표면적, m²/g |
| `sulphate_as_so4_pct` | Sulphate (as SO₄), % | Sulfato (como SO₄), % | الكبريتات (محسوبة كـ SO₄)، % | 硫酸塩（SO₄として）、% | 황산염 (SO₄ 기준), % |
| `sulphate_g_100_g` | Sulphate, g/100 g | Sulfato, g/100 g | الكبريتات، g/100 g | 硫酸塩、g/100 g | 황산염, g/100 g |
| `sulphate_pct` | Sulphate, % | Sulfato, % | الكبريتات، % | 硫酸塩、% | 황산염, % |
| `sulphate_so4_pct` | Sulphate (SO₄), % | Sulfato (SO₄), % | الكبريتات (SO₄)، % | 硫酸塩（SO₄）、% | 황산염 (SO₄), % |
| `sulphated_ash_g_100_g` | Sulphated ash, g/100 g | Cenizas sulfatadas, g/100 g | الرماد الكبريتي، g/100 g | 硫酸灰分、g/100 g | 황산 회분, g/100 g |
| `sulphide_as_na2s_pct` | Sulphide (as Na₂S), % | Sulfuro (como Na₂S), % | الكبريتيد (محسوباً كـ Na₂S)، % | 硫化物（Na₂Sとして）、% | 황화물 (Na₂S 기준), % |
| `sulphur_compounds_as_k2so4_pct` | Sulphur compounds (as K₂SO₄), % | Compuestos de azufre (como K₂SO₄), % | مركبات الكبريت (محسوبة كـ K₂SO₄)، % | 硫黄化合物（K₂SO₄として）、% | 황 화합물 (K₂SO₄ 기준), % |
| `total_alkali_as_na2co3_dry_basis_pct` | Total alkali (as Na₂CO₃, dry basis), % | Álcali total (como Na₂CO₃, base seca), % | القلوي الكلي (محسوباً كـ Na₂CO₃، على أساس جاف)، % | 総アルカリ（Na₂CO₃として、乾燥基準）、% | 총 알칼리 (Na₂CO₃ 기준, 건조 기준), % |
| `total_alkali_as_na2co3_wet_basis_pct` | Total alkali (as Na₂CO₃, wet basis), % | Álcali total (como Na₂CO₃, base húmeda), % | القلوي الكلي (محسوباً كـ Na₂CO₃، على أساس رطب)، % | 総アルカリ（Na₂CO₃として、湿基準）、% | 총 알칼리 (Na₂CO₃ 기준, 습윤 기준), % |
| `total_alkali_as_nahco3_pct` | Total alkali (as NaHCO₃), % | Álcali total (como NaHCO₃), % | القلوي الكلي (محسوباً كـ NaHCO₃)، % | 総アルカリ（NaHCO₃として）、% | 총 알칼리 (NaHCO₃ 기준), % |
| `total_alkali_chlorides_as_nacl_pct` | Total alkali chlorides (as NaCl), % | Cloruros de álcali total (como NaCl), % | كلوريدات القلوي الكلي (محسوبة كـ NaCl)، % | 総アルカリ塩化物（NaClとして）、% | 총 알칼리 염화물 (NaCl 기준), % |
| `total_arsenic_as_mg_kg` | Total arsenic (As), mg/kg | Arsénico total (As), mg/kg | الزرنيخ الكلي (As)، mg/kg | 総ヒ素（As）、mg/kg | 총 비소 (As), mg/kg |
| `total_magnesium_as_mgcl2_pct` | Total magnesium (as MgCl₂), % | Magnesio total (como MgCl₂), % | المغنيسيوم الكلي (محسوباً كـ MgCl₂)، % | 総マグネシウム（MgCl₂として）、% | 총 마그네슘 (MgCl₂ 기준), % |
| `total_phosphate_as_p2o5_pct` | Total phosphate (as P₂O₅), % | Fosfato total (como P₂O₅), % | الفوسفات الكلي (محسوباً كـ P₂O₅)، % | 総リン酸（P₂O₅として）、% | 총 인산염 (P₂O₅ 기준), % |
| `viscosity_average_molecular_weight` | Viscosity-average molecular weight | Peso molecular medio en viscosidad | الوزن الجزيئي المتوسط اللزوجة | 粘度平均分子量 | 점도 평균 분자량 |
| `water_insoluble_matter` | Water-insoluble matter | Materia insoluble en agua | المواد غير الذائبة في الماء | 水不溶分 | 수불용분 |
| `water_insoluble_matter_pct` | Water-insoluble matter, % | Materia insoluble en agua, % | المواد غير الذائبة في الماء، % | 水不溶分、% | 수불용분, % |
| `water_pct` | Water, % | Agua, % | الماء، % | 水分、% | 수분, % |
| `zinc_zn_pct` | Zinc (Zn), % | Zinc (Zn), % | الزنك (Zn)، % | 亜鉛（Zn）、% | 아연 (Zn), % |

#### D. 外观（`dict.appearance`，24 项）

> 枚举**不假设全站白色**：含黑色颗粒（活性炭）、灰黑块状（电石）、玫瑰红（硫酸钴）、绿至红棕色（柠檬酸螯合铁）、深红棕至黑（EDDHA-Fe）等。**抽象图形不参与外观表达**（site-spec §5.4.3 v3 裁决），外观信息由 `dict.appearance` 文字承担。

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `black_granules_or_powder` | Black granules or powder | Gránulos o polvo negro | حبيبات أو مسحوق أسود | 黒色の粒状または粉末 | 검은색 입상 또는 분말 |
| `colourless_or_white_crystals` | Colourless or white crystals | Cristales incoloros o blancos | بلورات عديمة اللون أو بيضاء | 無色または白色の結晶 | 무색 또는 백색 결정 |
| `colourless_or_white_crystals_or_crystalline_powder` | Colourless or white crystals or crystalline powder | Cristales incoloros o blancos, o polvo cristalino | بلورات عديمة اللون أو بيضاء أو مسحوق بلوري | 無色または白色の結晶もしくは結晶性粉末 | 무색 또는 백색 결정 또는 결정성 분말 |
| `dark_red_brown_to_black_micro_granules_or_powder` | Dark red-brown to black micro-granules or powder | Microgránulos o polvo de rojo pardusco oscuro a negro | حبيبات دقيقة أو مسحوق من الأحمر البني الداكن إلى الأسود | 暗赤褐色から黒色の微粒状または粉末 | 암적갈색에서 흑색의 미세 입상 또는 분말 |
| `green_to_reddish_brown_crystalline_powder` | Green to reddish-brown crystalline powder | Polvo cristalino de verde a pardo rojizo | مسحوق بلوري من الأخضر إلى البني المحمر | 緑色から赤褐色の結晶性粉末 | 녹색에서 적갈색의 결정성 분말 |
| `grey_to_brownish_lumps` | Grey to brownish lumps | Terrones de grises a parduscos | كتل من الرمادي إلى البني | 灰色から褐色の塊状 | 회색에서 갈색의 덩어리 |
| `rose_red_crystals` | Rose-red crystals | Cristales rojo rosado | بلورات حمراء وردية | 薔薇赤色の結晶 | 장미적색 결정 |
| `slightly_pink_crystalline_powder` | Slightly pink crystalline powder | Polvo cristalino ligeramente rosado | مسحوق بلوري وردي قليلاً | わずかに桃色を帯びた結晶性粉末 | 약간 분홍빛을 띤 결정성 분말 |
| `white_crystalline_powder` | White crystalline powder | Polvo cristalino blanco | مسحوق بلوري أبيض | 白色の結晶性粉末 | 백색 결정성 분말 |
| `white_crystalline_powder_or_flakes` | White crystalline powder or flakes | Polvo cristalino blanco o escamas | مسحوق بلوري أبيض أو قشور | 白色の結晶性粉末またはフレーク | 백색 결정성 분말 또는 플레이크 |
| `white_crystalline_powder_or_granules` | White crystalline powder or granules | Polvo cristalino blanco o gránulos | مسحوق بلوري أبيض أو حبيبات | 白色の結晶性粉末または粒状 | 백색 결정성 분말 또는 입상 |
| `white_crystals_or_crystalline_powder` | White crystals or crystalline powder | Cristales blancos o polvo cristalino | بلورات بيضاء أو مسحوق بلوري | 白色の結晶または結晶性粉末 | 백색 결정 또는 결정성 분말 |
| `white_flakes` | White flakes | Escamas blancas | قشور بيضاء | 白色のフレーク | 백색 플레이크 |
| `white_granules_or_powder` | White granules or powder | Gránulos o polvo blancos | حبيبات أو مسحوق أبيض | 白色の粒状または粉末 | 백색 입상 또는 분말 |
| `white_granules_powder_or_lumps` | White granules, powder or lumps | Gránulos, polvo o terrones blancos | حبيبات أو مسحوق أو كتل بيضاء | 白色の粒状、粉末または塊状 | 백색 입상, 분말 또는 덩어리 |
| `white_off_white_flakes` | White, off-white flakes | Escamas blancas a blanco apagado | قشور بيضاء إلى بيضاء مائلة للاصفرار | 白色からオフホワイトのフレーク | 백색에서 미백색 플레이크 |
| `white_or_light_grey_powder` | White or light grey powder | Polvo blanco o gris claro | مسحوق أبيض أو رمادي فاتح | 白色または淡灰色の粉末 | 백색 또는 담회색 분말 |
| `white_powder_crystals_or_granules` | White powder, crystals or granules | Polvo, cristales o gránulos blancos | مسحوق أو بلورات أو حبيبات بيضاء | 白色の粉末、結晶または粒状 | 백색 분말, 결정 또는 입자 |
| `white_powder_or_crystalline_granules` | White powder or crystalline granules | Polvo blanco o gránulos cristalinos | مسحوق أبيض أو حبيبات بلورية | 白色の粉末または結晶性粒状 | 백색 분말 또는 결정성 입자 |
| `white_powder_or_crystals` | White powder or crystals | Polvo blanco o cristales | مسحوق أبيض أو بلورات | 白色の粉末または結晶 | 백색 분말 또는 결정 |
| `white_powder_or_dense_granules` | White powder or dense granules | Polvo blanco o gránulos densos | مسحوق أبيض أو حبيبات كثيفة | 白色の粉末または高密度粒状 | 백색 분말 또는 고밀도 입자 |
| `white_powder_or_granules` | White powder or granules | Polvo blanco o gránulos | مسحوق أبيض أو حبيبات | 白色の粉末または粒状 | 백색 분말 또는 입자 |
| `white_to_light_yellow_flakes_granules_or_powder` | White to light yellow flakes, granules or powder | Escamas, gránulos o polvo de blanco a amarillo claro | قشور أو حبيبات أو مسحوق من الأبيض إلى الأصفر الفاتح | 白色から淡黄色のフレーク、粒状または粉末 | 백색에서 담황색의 플레이크, 입자 또는 분말 |
| `yellow_to_brownish_yellow_powder` | Yellow to brownish-yellow powder | Polvo de amarillo a amarillo pardusco | مسحوق من الأصفر إلى الأصفر البني | 黄色から黄褐色の粉末 | 황색에서 황갈색의 분말 |

#### E. 等级（`dict.grade`，15 项）

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `agricultural_grade` | Agricultural grade | Grado agrícola | درجة زراعية | 農業用グレード | 농업용 등급 |
| `anionic` | Anionic | Aniónico | أنيوني | アニオン型 | 음이온성 |
| `battery_grade` | Battery grade | Grado para baterías | درجة للبطاريات | 電池用グレード | 전지용 등급 |
| `cationic` | Cationic | Catiónico | كاتيوني | カチオン型 | 양이온성 |
| `feed_grade` | Feed grade | Grado para alimentación animal | درجة علفية | 飼料用グレード | 사료용 등급 |
| `first_grade` | First grade | Primera calidad | درجة أولى | 1級品 | 1급품 |
| `food_grade` | Food grade | Grado alimentario | درجة غذائية | 食品用グレード | 식품용 등급 |
| `industrial_grade` | Industrial grade | Grado industrial | درجة صناعية | 工業用グレード | 공업용 등급 |
| `premium_grade` | Premium grade | Calidad superior | درجة ممتازة | 特級品 | 특급품 |
| `reagent_grade` | Reagent grade | Grado reactivo | درجة كاشفة | 試薬グレード | 시약 등급 |
| `refined_grade` | Refined grade | Grado refinado | درجة مكررة | 精製グレード | 정제 등급 |
| `special_grade` | Special grade | Calidad especial | درجة خاصة | 特殊グレード | 특수 등급 |
| `water_purification_grade` | Water-purification grade | Grado para purificación de agua | درجة لتنقية المياه | 浄水用グレード | 정수용 등급 |
| `water_treatment_grade` | Water-treatment grade | Grado para tratamiento de agua | درجة لمعالجة المياه | 水処理用グレード | 수처리용 등급 |
| `welding_grade` | Welding grade | Grado para soldadura | درجة للحام | 溶接用グレード | 용접용 등급 |

> `anionic` / `cationic` 是聚丙烯酰胺两个变体的专用等级（源文档标题行原文 `Anionic 12 million / Cationic 40 ionicity`）。`industrial_grade` 用于 `calcium-chloride-dihydrate` / `calcium-chloride-anhydrous` / `caustic-soda-flakes` 时为**依据标准推导**（见 §0.5）。

#### F. 起订量（`dict.moq`，1 项）

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `20gp` | One 20GP container | Un contenedor 20GP | حاوية 20GP واحدة | 20GPコンテナ1本 | 20GP 컨테이너 1개 |

> `moq` 是**枚举**不是文案（与 `appearance` / `grade` 同一套自校验机制）。30 条产品全部为 `20gp`（`20gp` 符合 V07 的 `^[a-z0-9]+(_[a-z0-9]+)*$`，允许数字开头）。前端**不得原样渲染** `products.json` 的 `moq` 字段。
>
> 旧键 `full_container` **已删除、不保留**——留着会被 W14 判成死键。五语 `dict.moq` 键集合与 `products.json` 实际使用值严格相等。
>
> **阿语页实测安全**：`حاوية 20GP واحدة` 里的 `20GP`（EN 接 L）在 RTL 段落中同处 level 2，渲染为一个完整 LTR 片段，不会被拆开（见 §8.1 的 bidi 实测表）。

#### G. 规格表三列表头（`dict.spec_col_*`）

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `spec_col_item` | Test item | Ensayo | بند الفحص | 検査項目 | 검사항목 |
| `spec_col_value` | Specification | Especificación | المواصفة | 規格値 | 규격치 |
| `spec_col_method` | Test method | Método de ensayo | طريقة الفحص | 試験方法 | 시험방법 |

> 英文用源文档 COA 原词（`Test item` / `Specification` / `Test method`）——采购与技术评估人认这套词。`dict.spec_col_method` 同时是窄屏 `<1024px` 降级时方法行的 `data-label`（复用同一个键，不新增键）。
> **`dict.packaging` 已删除**（V33 阻断）：包装文案改由 `product.<slug>.packaging` / `packaging_detail` 承担。

#### H. 规格表脚注（`dict.spec_unit_note`）

| en | es | ar | ja | ko |
|---|---|---|---|---|
| Values are confirmed per grade at quotation; the COA of the shipped batch prevails. | Los valores se confirman por grado en la cotización; prevalece el COA del lote enviado. | تُؤكَّد القيم لكل درجة عند عرض السعر، وتكون شهادة التحليل الخاصة بالتشغيلة المشحونة هي المرجع. | 規格値はグレードごとに見積時に確定します。出荷ロットの COA が優先します。 | 기준값은 등급별로 견적 시 확정하며, 출하 로트의 COA가 우선합니다. |

#### I. 表单字段标签（`contact.form.*`，38 键）

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `name` | Your name | Su nombre | الاسم | お名前 | 성함 |
| `company` | Company | Empresa | الشركة | 会社名 | 회사명 |
| `country` | Country | País | الدولة | 国 | 국가 |
| `email` | Email | Correo electrónico | البريد الإلكتروني | メールアドレス | 이메일 |
| `phone_or_whatsapp` | Phone or WhatsApp | Teléfono o WhatsApp | الهاتف أو واتساب | 電話番号または WhatsApp | 전화번호 또는 WhatsApp |
| `product` | Product | Producto | المنتج | 製品 | 제품 |
| `quantity` | Quantity | Cantidad | الكمية | 数量 | 수량 |
| `grade_or_spec` | Grade or specification | Grado o especificación | الدرجة أو المواصفة | グレードまたは仕様 | 등급 또는 사양 |
| `message` | Message | Mensaje | الرسالة | メッセージ | 메시지 |
| `consent` | I agree that {{site.brand.legal_name}} may contact me regarding this inquiry. See our {{link:privacy}}. | Acepto que {{site.brand.legal_name}} se ponga en contacto conmigo en relación con esta consulta. Consulte nuestra {{link:privacy}}. | أوافق على أن يتواصل معي {{site.brand.legal_name}} بخصوص هذا الاستفسار. اطّلع على {{link:privacy}}. | {{site.brand.legal_name}} が本問い合わせについて私に連絡することに同意します。{{link:privacy}} をご覧ください。 | {{site.brand.legal_name}}이 본 문의와 관련하여 저에게 연락하는 것에 동의합니다. {{link:privacy}}을(를) 확인하십시오. |
| `honeypot_label` | Leave this field empty | Deje este campo vacío | اترك هذا الحقل فارغًا | この項目は空欄のままにしてください | 이 항목은 비워 두십시오 |
| `product_placeholder` | Select a product | Seleccione un producto | اختر منتجًا | 製品を選択してください | 제품을 선택하세요 |
| `quantity_placeholder` | e.g. 25 MT | p. ej. 25 TM | مثال: 25 طنًا متريًا | 例：25 MT | 예: 25 MT |
| `grade_or_spec_placeholder` | e.g. feed grade, assay on request | p. ej. grado alimenticio para animales, ensayo a consultar | مثال: درجة علفية، نسبة المادة الفعالة عند الطلب | 例：飼料グレード、純度は別途確認 | 예: 사료 등급, 함량은 별도 확인 |
| `message_placeholder` | Destination port, packaging preference, documents required, and anything else we should know. | Puerto de destino, preferencia de embalaje, documentos requeridos y cualquier otra información que debamos saber. | ميناء الوجهة، تفضيل التعبئة، المستندات المطلوبة، وأي معلومات أخرى ينبغي أن نعرفها. | 仕向港、包装のご希望、必要な書類、その他当社が把握しておくべき事項。 | 목적항, 포장 희망 사항, 필요한 서류, 그 밖에 알려 주실 내용. |
| `quantity_hint` | An approximate quantity is enough for a first quotation. | Una cantidad aproximada es suficiente para una primera cotización. | الكمية التقريبية تكفي للحصول على عرض سعر أولي. | 初回の見積にはおおよその数量で十分です。 | 첫 견적에는 대략적인 수량이면 충분합니다. |
| `grade_or_spec_hint` | If you have a specification or a COA from a previous supplier, describe the key parameters. | Si tiene una especificación o un COA de un proveedor anterior, describa los parámetros principales. | إذا كانت لديك مواصفة أو شهادة تحليل من مورّد سابق، اذكر المعايير الرئيسية. | 仕様書や以前の供給元の COA をお持ちの場合は、主な項目をお知らせください。 | 사양서나 이전 공급자의 COA가 있으시면 주요 항목을 알려 주십시오. |
| `submit` | Send inquiry | Enviar consulta | أرسل الاستفسار | 問い合わせを送信 | 문의 보내기 |
| `submitting` | Sending… | Enviando… | جارٍ الإرسال… | 送信中… | 전송 중… |
| `required_mark` | * | * | * | * | * |
| `optional_mark` | (optional) | (opcional) | (اختياري) | （任意） | (선택) |
| `product_none` | No product selected | Ningún producto seleccionado | لم يتم اختيار منتج | 製品が選択されていません | 선택된 제품이 없습니다 |
| `success` | Thank you. Your inquiry has been sent. We will reply by email. | Gracias. Su consulta ha sido enviada. Le responderemos por correo electrónico. | شكرًا لك. تم إرسال استفسارك. سنردّ عبر البريد الإلكتروني. | ありがとうございます。問い合わせを受け付けました。メールで回答いたします。 | 감사합니다. 문의가 전송되었습니다. 이메일로 답변드리겠습니다. |
| `error_generic` | The form service could not process your inquiry. Please try again, or contact us by email. | El servicio de formularios no ha podido procesar su consulta. Inténtelo de nuevo o escríbanos por correo electrónico. | تعذّر على خدمة النماذج معالجة استفسارك. يرجى المحاولة مرة أخرى أو مراسلتنا عبر البريد الإلكتروني. | フォームサービスで問い合わせを処理できませんでした。再度お試しいただくか、メールでお問い合わせください。 | 양식 서비스에서 문의를 처리하지 못했습니다. 다시 시도하시거나 이메일로 문의해 주십시오. |
| `error_network` | Your inquiry could not be sent because the connection failed. Please check your connection and try again. | No se ha podido enviar su consulta porque falló la conexión. Compruebe su conexión e inténtelo de nuevo. | تعذّر إرسال استفسارك بسبب فشل الاتصال. يرجى التحقق من الاتصال والمحاولة مرة أخرى. | 通信に失敗したため、問い合わせを送信できませんでした。接続を確認して再度お試しください。 | 연결에 실패하여 문의를 전송하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주십시오. |
| `error_validation` | Please check the highlighted fields and try again. | Revise los campos marcados e inténtelo de nuevo. | يرجى مراجعة الحقول المميزة والمحاولة مرة أخرى. | 強調された項目を確認し、再度お試しください。 | 표시된 항목을 확인한 뒤 다시 시도해 주십시오. |
| `error_rejected` | Your inquiry was not accepted. Please review the form and try again, or contact us by email. | Su consulta no ha sido aceptada. Revise el formulario e inténtelo de nuevo, o escríbanos por correo electrónico. | لم يتم قبول استفسارك. يرجى مراجعة النموذج والمحاولة مرة أخرى، أو مراسلتنا عبر البريد الإلكتروني. | 問い合わせが受け付けられませんでした。フォームを確認して再度お試しいただくか、メールでお問い合わせください。 | 문의가 접수되지 않았습니다. 양식을 확인한 뒤 다시 시도하시거나 이메일로 문의해 주십시오. |
| `error_rate_limit` | You have already sent an inquiry recently. Please wait a minute before sending another. | Ya ha enviado una consulta hace poco. Espere un minuto antes de enviar otra. | لقد أرسلت استفسارًا قبل قليل. يرجى الانتظار دقيقة قبل إرسال آخر. | 先ほど問い合わせを送信されています。1分ほど待ってから再度送信してください。 | 방금 문의를 보내셨습니다. 1분 정도 기다린 뒤 다시 전송해 주십시오. |
| `error_honeypot` | Thank you. Your inquiry has been sent. | Gracias. Su consulta ha sido enviada. | شكرًا لك. تم إرسال استفسارك. | ありがとうございます。問い合わせを受け付けました。 | 감사합니다. 문의가 전송되었습니다. |
| `error_too_fast` | Please take a moment to complete the form, then send it again. | Tómese un momento para completar el formulario y envíelo de nuevo. | يرجى تخصيص لحظة لإكمال النموذج ثم إرساله مرة أخرى. | フォームの入力に少し時間をかけてから、もう一度送信してください。 | 양식 작성에 잠시 시간을 들인 뒤 다시 전송해 주십시오. |
| `error_name` | Please enter your name (2–80 characters). | Introduzca su nombre (2–80 caracteres). | يرجى إدخال الاسم (2–80 حرفًا). | お名前を入力してください（2〜80文字）。 | 성함을 입력해 주십시오(2~80자). |
| `error_company` | Please enter your company name (2–120 characters). | Introduzca el nombre de su empresa (2–120 caracteres). | يرجى إدخال اسم الشركة (2–120 حرفًا). | 会社名を入力してください（2〜120文字）。 | 회사명을 입력해 주십시오(2~120자). |
| `error_country` | Please enter your country (2–60 characters). | Introduzca su país (2–60 caracteres). | يرجى إدخال الدولة (2–60 حرفًا). | 国を入力してください（2〜60文字）。 | 국가를 입력해 주십시오(2~60자). |
| `error_email` | Please enter a valid email address. | Introduzca una dirección de correo electrónico válida. | يرجى إدخال عنوان بريد إلكتروني صحيح. | 有効なメールアドレスを入力してください。 | 올바른 이메일 주소를 입력해 주십시오. |
| `error_phone` | Please enter a valid phone number, or leave the field empty. | Introduzca un número de teléfono válido o deje el campo vacío. | يرجى إدخال رقم هاتف صحيح أو ترك الحقل فارغًا. | 有効な電話番号を入力するか、空欄のままにしてください。 | 올바른 전화번호를 입력하거나 항목을 비워 두십시오. |
| `error_message` | Please enter a message of at least 10 characters. | Escriba un mensaje de al menos 10 caracteres. | يرجى كتابة رسالة لا تقل عن 10 أحرف. | 10文字以上のメッセージを入力してください。 | 10자 이상의 메시지를 입력해 주십시오. |
| `error_consent` | Please confirm that we may contact you regarding this inquiry. | Confirme que podemos ponernos en contacto con usted en relación con esta consulta. | يرجى تأكيد موافقتك على تواصلنا معك بخصوص هذا الاستفسار. | 本問い合わせについて当社が連絡してよいことを確認してください。 | 본 문의와 관련하여 당사가 연락해도 된다는 점을 확인해 주십시오. |
| `send_another` | Send another inquiry | Enviar otra consulta | إرسال استفسار آخر | もう一件問い合わせる | 다른 문의 보내기 |

## 5. 素材与图片清单

### 5.1 总原则

- **全站不使用真实照片。** 视觉方向是工业极简 + 抽象晶体 / 粉末图形。**没有工厂照片、没有实验室照片、没有产品实拍、没有人物照片。**
- 原因：本次交付没有真实素材，任何实拍都会构成「看起来像真的但不是」的风险，与「严禁编造事实」冲突。
- 真实素材（工厂、实验室、仓库、团队）**必须由用户提供后**才能上站；在用户提供前，宁可只有抽象图形。

### 5.2 清单

| # | 位置 | 用途 | 尺寸 / 比例 | 内容描述 | 真实素材？ |
|---|---|---|---|---|---|
| 1 | 全站 header | 品牌 logo | SVG，高 40px 基准，矢量 | 抽象晶体六边形 + 文字标；深色底另出 `logo-dark.svg` | 否 — 设计稿 |
| 2 | 浏览器标签 | favicon | SVG，32×32 基准 | 与 logo 同形的单色简化标 | 否 — 设计稿 |
| 3 | 首页首屏背景 | 首屏氛围图 | 2400×1200，2:1，`/images/abstract/` | 抽象晶体 / 粉末颗粒渐变纹理，低对比度，不抢文字 | 否 — 可先用占位 |
| 4 | 首页「文件」区块 | 文档类型图标 ×3 | SVG，64×64 | COA / MSDS / TDS 三个抽象文档图标 | 否 — 图标 |
| 5 | 首页流程区块 | 流程图标 ×4 | SVG，48×48 | 询盘 → 报价 → 生产/备货 → 发货 的抽象线性图标 | 否 — 图标 |
| 6 | 行业卡 ×7 | 行业图标 | SVG，48px 渲染（源文件 `viewBox 0 0 48 48`，描边 2，安全区 4px；桌面 48px / 移动 40px），`/images/icons/` | `feed` / `food` / `leather` / `industrial` / `agriculture` / `water` / `aluminum` 七个抽象线性图标，与 `industries.json` 的 `icon` 字段一一对应 | 否 — 图标 |
| 7 | 产品页属性区 | 属性图标 ×9 | SVG，24×24 | 外观 / 等级 / CAS / 化学式 / 分子量 / 依据标准 / MOQ / 包装 / 保质期的极简线性图标。**HS 编码项当前不渲染（§5.4.4），不为其准备图标**；用户回填 HS 后补第 10 个 | 否 — 图标 |
| 8 | 产品页首屏 | 抽象结构示意 | SVG，320×320 | 按产品类别生成抽象结构示意（无精确结构式，避免错误化学式）。**不得按 `appearance` 着色、不得画成白色晶体**（§5.4.3 v3 裁决）——外观信息由 `dict.appearance` 文字承担 | 否 — 可先用占位 |
| 9 | 行业页头图 ×7 | 行业抽象插画 | 1200×400，3:1，`/images/abstract/` | 每个行业一张抽象纹理（饲料颗粒 / 食品结晶 / 皮革纹理 / 工业几何 / 农业叶脉 / 水波 / 铝电解槽），统一低饱和配色 | 否 — 可先用占位 |
| 10 | 关于页 | 抽象纹理背景 | 1600×600，8:3 | 抽象晶体纹理，无文字 | 否 — 可先用占位 |
| 11 | 质量页 | 文件流程示意 | SVG，800×300 | 从规格确认到文件集的抽象流程图 | 否 — 示意图 |
| 12 | 社交分享卡 | OG image | 1200×630（`site.seo.og_image_size`） | 品牌标 + 站点一句话 + 抽象纹理；**五语各出一张**（含 RTL 版） | 否 — 设计稿 |
| 13 | 联系页 | 表单区装饰 | SVG，400×400 | 抽象信封 / 文档线性图形 | 否 — 可先用占位 |
| 14 | 404 页 | 空状态插画 | SVG，480×320 | 抽象「找不到」图形，与站点风格一致 | 否 — 可先用占位 |

### 5.3 「可先用占位图」与「必须真实素材」的界线

| 类别 | 判断 | 原因 |
|---|---|---|
| 抽象图形、图标、示意图、纹理背景 | **可先用占位图** | 不承载事实信息，替换不影响内容真实性 |
| 工厂 / 实验室 / 仓库 / 团队实拍 | **必须真实素材，否则不如不放** | 摆拍或图库图等于虚构企业实况 |
| 产品实拍（粉末 / 晶体外观） | **必须真实素材，否则不如不放** | 外观是买家验货依据；用抽象图形代替，不放假照片 |
| 证书扫描件 | **必须真实素材，否则不如不放** | 当前无任何认证，不得放任何证书图 |
| 客户 logo / 案例图 | **必须真实素材，否则不如不放** | 无客户授权与真实案例，不得出现 |

> 结论：**本次交付全站 14 项素材全部是抽象图形 / 图标 / 示意图**，没有一项需要真实照片，因此不存在「用假照片撑场面」的风险。真实素材留待用户提供。

## 6. 结构化数据与分享信息

### 6.1 Schema 类型（来自 `site.json` 的 `schema`）

| 页面 | Schema 类型 | 关键字段 |
|---|---|---|
| `home` | `Organization`、`WebSite` | `name` `url` `logo` `email` `telephone` `address`（Organization）+ `WebSite`（含 `SearchAction` 可选） |
| `products` | `CollectionPage`、`ItemList`、`BreadcrumbList` | `CollectionPage` + `ItemList`（**30 项**，项名取 `product.<slug>.name`）+ `BreadcrumbList` |
| `product_detail` | `Product`、`BreadcrumbList` | `Product`：`name` `description`（取 `summary`）`sku`（取 slug）`mpn`/`cas`（自定义属性）+ `BreadcrumbList`。**不输出 `offers` / `price`**（无价格数据）。**不输出 `additionalProperty` 中的 HS 编码**（30 条全 `[TBD]`，输出即编造） |
| `industries` | `CollectionPage`、`ItemList`、`BreadcrumbList` | `CollectionPage` + `ItemList`（7 项）+ `BreadcrumbList` |
| `industry_detail` | `CollectionPage`、`BreadcrumbList` | `CollectionPage` + `BreadcrumbList` |
| `about` | `AboutPage`、`BreadcrumbList` | `AboutPage` + `BreadcrumbList` |
| `quality` | `WebPage`、`BreadcrumbList` | `WebPage` + `BreadcrumbList` |
| `faq` | `FAQPage`、`BreadcrumbList` | `FAQPage`（12 条 `Question` / `AcceptedAnswer`，与页面文案逐字一致）+ `BreadcrumbList` |
| `contact` | `ContactPage`、`BreadcrumbList` | `ContactPage` + `BreadcrumbList` |
| `privacy` | `WebPage` | `WebPage` |

### 6.2 硬性约束

- **`Product` 不得输出 `offers` / `price` / `availability`**：本次没有任何价格与库存数据，输出即编造。
- **`FAQPage` 的问答必须与页面可见文案逐字一致**（Google 要求），且不得包含页面上不显示的问答。
- **正式模式（`flags.show_tbd_placeholder = false`）下 JSON-LD 中不得出现 `[TBD]`**（V27）。占位模式下允许。
- `Organization` 的 `email` / `telephone` / `address` 取自 `site.json`，占位状态下正式构建阻断（V 规则见 site-spec §5.8）。

### 6.3 社交分享卡

| 项 | 值 |
|---|---|
| `og:image` | `/images/og/default-og.png` |
| 尺寸 | `1200x630` |
| `twitter:card` | `summary_large_image` |
| `og:title` / `og:description` | **与该页 TDK 完全一致**（不做独立维护，避免与 TDK 漂移） |
| `og:url` | canonical |
| `og:locale` | `meta.og_locale`（`en_US` / `es_ES` / `ar_AE` / `ja_JP` / `ko_KR`） |
| `og:locale:alternate` | 其余四语 `og_locale` |
| 图片语言版本 | **五语各一张**，含 ar 的 RTL 版（文字镜像 / 右对齐） |

### 6.4 hreflang 与 canonical

- 每页输出 **5 个 alternate + x-default**，且**自引用**（当前语言也要出现在 alternates 里）。
- `x-default` 指向 `en` 版本。
- canonical 为当前语言的绝对 URL（`{{WEBSITE}}` + 语言前缀 + 路径），统一**带尾斜杠**。
- URL 规则：`/`、`/products/`、`/industries/`、`/industries/<slug>/`、`/products/<slug>/`、`/about/`、`/quality/`、`/faq/`、`/contact/`、`/privacy/`；其余四语加前缀 `/es/`、`/ar/`、`/ja/`、`/ko/`。

## 7. 上线前内容检查表

| # | 检查项 | 判定标准 | 当前状态 |
|---|---|---|---|
| 1 | 产品清单真实性 | 30 条来自用户提供的 TDS-SDS-2026-01 Rev 1.0，`flags.sample_product_list = false` | ✅ 已落地 |
| 2 | CAS 号复核 | 30 条 CAS 与源文档逐条一致；变体拆分不编造 CAS | ✅ 已按源文档录入，**待用户复核** |
| 3 | HS 编码 | 30 条全部 `[TBD]` → §5.4.4 整列隐藏；文案不得声称页面显示 HS | ✅ 已落地（隐藏 + 文案已改） |
| 4 | 规格限值 | 269 行规格全部来自源文档 Specification 列，**Typical result 整列未录入** | ✅ 已落地，**待用户确认限值是否可公开** |
| 5 | SDS 不上线 | 30 条 `documents[]` 全为空数组；无 `type: "msds"` 条目（V37） | ✅ 已落地 |
| 6 | 行业归属 | 7 个行业全部 ≥ 2 条产品；`leather-processing` = 4 条 | ✅ 已落地，**待用户确认映射** |
| 7 | 食品 / 饲料等级限定 | 3 条产品的 `summary` 写明单独等级线，五语同步 | ✅ 已落地 |
| 8 | MOQ | 30 条全部为枚举 `20gp`，五语 `dict.moq` 齐全 | ✅ 已落地（用户回填「其他产品 MOQ 是 20GP」） |
| 9 | facts 回填 | 10 个键全部有真实值 | ⚠️ **已回填 5 项**（`founded_year` `2023` / `lead_time` `7` / `incoterms` / `main_ports` / `moq_default` `20GP`）；其余 5 项 `[TBD]` |
| 10 | 认证清单 | 有真实证书才填 `certifications[]`（含编号 / 发证机构 / 有效期） | ⚪ 空数组（区块不渲染） |
| 11 | 品牌与联系信息 | `site.json` 的 `brand` / `contact` / `form.endpoint` 全部替换 | ⚠️ 品牌名 `EDO` / 法律主体 `SHANGHAI E-DO INTERNATIONAL LLC` / 邮箱 / WhatsApp / 域名已回填；**电话 / 地址 / 表单端点仍占位** |
| 12 | 营业时间 | `contact.channels.hours_value` 有真实值 | ❌ `[TBD]` |
| 13 | 表单端点联调 | 第三方表单服务真实可用，收件邮箱正确 | ❌ 未配置 |
| 14 | 五语 key 一致 | 五语叶子键集合完全相同 | ✅ 零差异（脚本校验） |
| 15 | 五语 TDK 长度 | 230 条 TDK 全部在限内且不含 `[TBD]` | ✅ 0 超限 |
| 16 | 令牌合规 | 无 `{{UPPER_SNAKE}}`、无硬编码邮箱 / 电话 / 域名 | ✅ 全通过 |
| 17 | dict 枚举覆盖 | `products.json` 用到的每个枚举值五语都有键（V18） | ✅ 全覆盖（appearance 24 / grade 15 / moq 1 / spec_item 146），零死键 |
| 18 | 非拉丁语种无英文残留 | es / ar / ja / ko 无非术语英文单词（六个非翻译技术字段除外） | ✅ 0 残留 |
| 19 | 隐私页文案法务确认 | 5 节正文由用户法务或负责人确认 | ⚠️ 待确认 |
| 20 | 示例产品声明 | `flags.sample_product_list = false`，页脚不再声明「示例清单」 | ✅ 已落地 |

> **上线判定**：第 9–13 项全部完成前，**站点不具备对外发布条件**（技术可交付 ≠ 可上线）。第 2 / 4 / 6 项需用户确认，但不阻断构建。

## 8. 开放问题（需主理人 / 用户裁决）

| # | 问题 | 影响 | 我的建议 |
|---|---|---|---|
| 1 | `products.spec_table` vs `dict.spec_col_*`：主理人第一版指令要求加 `products.spec_table`（3 键），随后 site-spec v3 §5.5.3 / §5.5.5 / V42 **删除该键并阻断其存在**，把三列表头移到 `dict.spec_col_item` / `spec_col_value` / `spec_col_method`；主理人第三条消息已确认采纳设计侧方案 | 若前端按旧键名取值会取不到表头 | **已按 site-spec v3 落地 `dict.spec_col_*`，五语齐全，`products.spec_table` 不存在**。请主理人确认前端按 `dict.spec_col_*` 取值 |
| 2 | `spec_value` 是我为「含文字的限值」加的**可选**键（site-spec §5.5.6 允许），用于让非英文页面不出现英文散文（如 `Conforms to grade`、`White or off-white crystalline powder`） | 若前端不实现该键，非英文页面的规格表会回退到 `products.json` 的英文限值 | 前端按 `product.<slug>.spec_value[item]` → `specs[].value` 的顺序取值 |
| 3 | `industry.<slug>.faq.items` 未写（契约中为可选，缺失只触发 W08 警告） | 行业页少一个长尾承载区块 | 上线后按真实询盘问题补写，比现在凭空编问题更有价值 |
| 4 | 认证口径：`certifications: []`（区块不渲染）vs. 逐条列出真实证书 | 决定质量页是否渲染认证区块 | 保持空数组直到用户提供真实证书编号 / 发证机构 / 有效期；**不要为了填满页面而写「我们已通过 ISO」** |
| 5 | HS 编码位数口径（6 位 / 8 位 / 10 位）未确认 | 采购方按错误编码清关会构成实质性商业风险；当前 30 条全缺，HS 列整列隐藏 | 由用户确认口径后统一补全；回填任一条即整列出现 |
| 6 | 每条产品的 `industries[]` 行业归属需用户确认 | 错判会让采购方在错误的行业页找不到货 | 已按源文档 Applications 原文判定；请用户逐条核对 30 条映射（见 §2.5 与 §2.4） |
| 7 | 每条产品的 `grades[]` 主等级选择需用户确认 | 影响首页与产品表的默认展示 | 源文档标题行未写等级时取标准标题等级；`calcium-chloride-*` 与 `caustic-soda-flakes` 为依据标准推导（见 §0.5） |
| 8 | 规格限值是否可公开 | 源文档 Specification 列是**可对外的规格限值**（非典型值），但仍属商业信息 | 已按用户「典型值不公开、限值可公开」的决定录入；请用户最终确认 |
| 9 | 源文档 Applications 的 6 条用途超过规格卡 3–5 条上限 | 氯化钙两个变体的 `oilfield brines` 被合并进第 4 条 | 已合并为「Refrigeration, ice-making and oilfield brines」，不丢弃用途 |
| 10 | `faq.items[3]` 的 MOQ 口径**待钼酸钠落地后复核** | 现状 30/30 条都是 `20gp`，站上没有 1 吨起订的产品，「取决于产品 / 等级 / 包装」缺数据支撑；v13 的「部分产品可更小批量」则承诺了一个尚不存在的产品 | v14 已按主理人指令**回退原文**（两者中更保守）。**钼酸钠进产品库时必须重新评估这条 FAQ** |
| 11 | ~~`home.hero.trust_strip[2]` 仍显示 `[TBD]`~~ | — | ✅ **已回填** `facts.moq_default` = `20GP`（主理人依据 30/30 条产品推断，**待用户确认**；若用户说典型起订量不是 20GP，改一个值即可）。令牌与标签未改，值语言中立、无需加单位 |
| 12 | **`site.facts` 是单语字段**：`content/site.json` 只有一份，`{{site.facts.*}}` 令牌只从 `site.json` 取值、不查语言包，10 个键回填后**五语页面显示同一串** | 首页信任条 4 项 + 关于页 6 项 + FAQ 1 项共 55 处引用；4 个 prose 键会在 es / ar / ja / ko 页面显示英文，`sample_policy` 还嵌在句子中间 | 见 **§8.1 专题**：方案 A（英文回填 + 口径约束，零代码）或方案 B（`dict.facts` 本地化覆盖，需先改规格卡）。**建议先 A，瓶颈在商业条款译文需用户确认** |
| 13 | **契约缺口：`faq.items` 条数（8–12）无代码校验** | `docs/site-spec.md` 在 `:158` / `:1075` / `:1989` 三处把 `faq.items` 定为 **8–12 条**，但 `src/build/validate.mjs` 没有对应规则——**第 13 条会静默越界**，构建不拦、页面照渲染、FAQPage JSON-LD 也照单全收 | **本轮不加校验**（交付前引入新规则有回归风险）。上线后补一条警告级规则 `W-FAQ-COUNT`。与已补登的 `W-ATTR` / `W-CAS` / `W-SPECV` / `W-CSP` 属同一类「契约有、代码无」。**编号须先在 `site-spec.md` §5.8.2 登记再实现**（该文件约定「此后新增警告一律先在规格卡编号、再实现」），属 `requirement-architect` 改动面 |

### 8.1 专题：`site.facts` 是单语字段，五语页面会渲染同一串

**问题**：`content/site.json` 只有一份、不分语言，而 `{{site.facts.*}}` 令牌在 `src/build/i18n.mjs` 的 `resolveTokens` 里**只从 `site.json` 取值**（`getPath(site, p)`），从不查语言包。因此 10 个 facts 键一旦回填，**五个语言站会显示完全相同的字符串**。这与 `moq` 踩的是同一个坑——`moq` 已用 `dict.moq` 解决，`facts` 还没有。

**实际影响面比「首页 4 项」更大**：10 个 facts 键全部被引用，五语合计 **55 处引用、11 个不同落点、3 类页面**。

| facts 键 | 落点 | 当前值 | 是否语言中立 |
|---|---|---|---|
| `export_countries` | `home.hero.trust_strip[0]` + `about.facts.items[1]` | `[TBD]` | ✅ 填数字即可（如 `40+`） |
| `lead_time` | `home.hero.trust_strip[1]` | `7` | ✅ **已中立化**（纯数字；单位与「款到后」在五语标签里） |
| `moq_default` | `home.hero.trust_strip[2]` | `20GP`（待确认） | ✅ 已中立化（国际通用缩写） |
| `payment_terms` | `home.hero.trust_strip[3]` | `[TBD]` | ⚠️ 部分（`T/T`、`L/C` 全球通用，但「30% deposit」需译） |
| `founded_year` | `about.facts.items[0]` | `2023` | ✅ **已回填**（纯数字） |
| `annual_capacity` | `about.facts.items[2]` | `[TBD]` | ✅ 数字（单位已在标签里：`Annual capacity (tonnes)`） |
| `employees` | `about.facts.items[3]` | `[TBD]` | ✅ 数字 |
| `main_ports` | `about.facts.items[4]` | `Shanghai, Qingdao, Ningbo, Tianjin` | ✅ **已回填**（英文港口名；字母间逗号实测安全） |
| `incoterms` | `about.facts.items[5]` | `EXW, FOB, CFR, CIF` | ✅ **已回填**（国际通用贸易术语；字母间逗号实测安全） |
| `sample_policy` | `faq.items[0].a`（**嵌在句子中间**） | `[TBD]` | ❌ 需译，且句中插英文最刺眼 |

**关键结论（已按主理人裁决收紧）**：口径不是「6 个中立 + 4 个英文残留」，而是**10 个值尽量全部填成「数字 / 专有名词 / 国际通用缩写」，把单位与说明移到已经五语本地化的标签里**。按此口径，真正会残留英文的只剩 `sample_policy` 一项（以及 `payment_terms` 若含比例描述）。`sample_policy` 最麻烦——它不是独立值，而是嵌在 `faq.items[0].a` 的句子里（`Our standard sample policy: {{site.facts.sample_policy}}.`），英文插进阿语 / 日韩语句子中间比独立一行更刺眼。

**`sample_policy` 采用候选 2（本地化 dict 键），不走候选 1**（主理人裁决）。理由：候选 1 只把值从「句中插入」改成「句末独立成句」，但那句英文**仍然嵌在阿语段落里**——英文句子的标点与数字会被 bidi 解析到段落方向，双向文本问题一样存在，它只解决了「句中插入」的观感；候选 2 让 FAQ 直接引用一个五语本地化键，阿语页面就是阿语文本，**语言与排版两个问题一次解决**。

> **本轮不改语言包**——用户还没给这个值。等值到了由主理人一次性下发，届时需架构侧先在规格卡里登记这个 `dict` 字符串键（`contract.mjs` 的 `DICT_STRING_KEYS`）。已确认 `site.facts.sample_policy` 变成未引用键**不会触发任何规则**（`validate.mjs:110-118` 的 V21 只校验 `site.facts` 的键集合，没有 facts 孤儿键校验）。

#### 方案 A：`facts` 统一英文回填，五语接受显示英文

| 改动面 | 文件 | 责任方 | 工作量 |
|---|---|---|---|
| 回填 10 个值 | `content/site.json` → `facts` | 用户提供 / 内容侧录入 | 10 个值 |
| 约束回填口径 | 约定：6 个语言中立键只填数字 / 专有名词 / 标准术语 | 主理人 → 用户 | — |
| 代码 | **无** | — | 0 |
| 语言包 | **无** | — | 0 |

- 优点：零代码改动、零返工风险，用户只需给一份数据。
- 代价：4 个 prose 键在 es / ar / ja / ko 页面显示英文；`sample_policy` 句中插英文。
- **降低代价的做法**：要求用户把 6 个中立键填成纯数字 / 专有名词 / 标准术语（`40+`、`2008`、`120,000`、`180`、`Shanghai, Ningbo`、`FOB, CIF, CFR`），把英文残留压到 4 项。

#### 方案 A 的落地口径：每个键的推荐回填形态

**原则**：值只放「数字 / 专有名词 / 国际通用缩写」；**单位与说明一律移到标签**，因为标签本身是五语本地化的。

| 键 | 落点 | 推荐回填形态（示例） | 标签是否需改 | 备注 |
|---|---|---|---|---|
| `founded_year` | `about.facts.items[0]`（Founded） | `2023` | 否 | ✅ **已回填**。纯数字 |
| `export_countries` | `home.hero.trust_strip[0]` + `about.facts.items[1]` | `40+` | 否 | 纯数字，标签已含「Countries and regions」 |
| `annual_capacity` | `about.facts.items[2]` | `120000`（**不得写千分位逗号**） | **已含 `(tonnes)`** | ⏸ 待用户给值。单位已在标签里；**若用户给的不是吨，标签五语需同步改**。**千分位逗号会让阿语页渲染成 `000,120`**（见下节实测表） |
| `employees` | `about.facts.items[3]` | `180` | 否 | 纯数字 |
| `main_ports` | `about.facts.items[4]` | `Shanghai, Qingdao, Ningbo, Tianjin` | 否 | ✅ **已回填**。**必须用英文港口名**——单语字段，填中文会让西 / 阿 / 日 / 韩页面全显示中文。字母间逗号**实测安全**（不反转），见下节 |
| `incoterms` | `about.facts.items[5]` | `EXW, FOB, CFR, CIF` | 否 | ✅ **已回填**。国际通用贸易术语；字母间逗号**实测安全**，见下节 |
| `lead_time` | `home.hero.trust_strip[1]` | `7` | **已改**（五语补「款到后」+ `(days)`） | ✅ **已回填**。值只放数字，单位与「款到后」移到标签；标签五语已改（见下） |
| `moq_default` | `home.hero.trust_strip[2]` | `20GP` | 否 | ✅ **已回填**（主理人推断，待用户确认）。国际通用缩写；标签已本地化；**实测阿语页安全**（单一 LTR 片段） |
| `payment_terms` | `home.hero.trust_strip[3]` | `T/T, L/C` | 否 | **只写结算方式缩写**；若含「30% deposit」这类比例描述才需翻译 |
| `sample_policy` | `faq.items[0].a`（**句中**） | 完整英文短句 | — | **唯一无法中立化**，见本节末的候选句式 |

**标签改动清单（`lead_time` 已改；`annual_capacity` 待值）**

| 标签路径 | 改前（en） | 改后（en） | 五语 | 状态 |
|---|---|---|---|---|
| `home.hero.trust_strip[1].label` | `Typical lead time` | `Lead time after payment (days)` | es `Plazo de entrega tras el pago (días)` ／ ar `مدة التسليم بعد الدفع (أيام)` ／ ja `入金後の納期（日数）` ／ ko `입금 후 납기(일)` | ✅ **已改**（v14）。值 `7`，单位与「款到后」进标签 |
| `about.facts.items[2].label` | `Annual capacity (tonnes)` | 视单位而定 | 同步五语 | ⏸ 待用户给值 |

- **单位必须与值一致**：若用户将来把交期改成「2–3 weeks」，标签就改 `(weeks)`，不能写 `(days)`。
- **排版（设计侧 v8 已确认）**：`.trust-strip__label` 有 `max-width: 22ch`（`src/styles/components.css:189`，≈171px）。`Lead time after payment (days)` 是 **30 字符**（主理人记为 29，实测 30）≈192px，**会折 2 行**；设计侧已确认「2 行是常态不是缺陷」，且折行不破坏 value 顶对齐。**不要为了缩短标签牺牲「after payment」**——采购商看「7」必须知道是「款到后 7 天」。
- 五语标签实测长度：**en 30 / es 36 / ar 28 / ja 10 / ko 10** 字符。`.facts-grid__label` 无 `max-width` 限制。

#### 一个必须同步解决的前端问题：语言中立 ≠ 排版中立

「值填成拉丁缩写 / 数字」解决了**语言**问题，但没解决**双向文本**问题。已读 `src/` 确认：

- `src/components/blocks.mjs:77-90` 的 `trustStrip` / `factsGrid` 把值渲染进 `<dd class="trust-strip__value">` / `<dd class="facts-grid__value">`，**只调 `fmt()`，没有 `dir="ltr"`**。
- `src/styles/components.css:177-199` 的 `.trust-strip__value` / `.facts-grid__value` **没有 `direction: ltr; unicode-bidi: isolate`**。
- 对比：同文件里 `.product-table .cas`（:292）、`.spec-table .method-text`（:459）、`.attr-item__value .cas`（:536）、`.std-no`（`base.css:102`）**都已经做了 isolate**——所以这是**一致性缺口，不是新模式**。

**后果**：在阿语（RTL）页面上，值内部的中性分隔符可能被 bidi 解析到段落方向，导致视觉顺序反转。

**实测更正（我按 UAX#9 逐条实现了 W1–W7 / N1–N2 / I1–I2 / L1–L2 跑了一遍，结论与上一版有出入）**：

| 值 | 阿语页实际渲染 | 判定 |
|---|---|---|
| `FCL`、`2008`、`180`、`20GP` | 原样 | ✅ 安全（单一 LTR 片段） |
| `40+` | `40+` | ✅ 安全——W5 把与数字相邻的 `+`（ES）并入数字，整体成为一个 EN 片段 |
| `T/T, L/C`、`FOB, CIF, CFR`、`Shanghai, Ningbo`、`FOB/CIF/CFR` | 原样 | ✅ 安全——`,` `/` 是 CS，W6 转 ON，N1 在两侧都是 L 时判为 L，整串仍是一个 LTR 片段 |
| `SHANGHAI E-DO INTERNATIONAL LLC` | 原样 | ✅ 安全——连字符与空格都夹在两个 L 之间 |
| `15-20`（ASCII 连字符 U+002D） | `15-20` | ✅ 安全——W4 把夹在两个数字之间的 ES 并入数字 |
| **`15–20`（en dash U+2013）** | **`20–15`** | ❌ **反转**——en dash 是 ON，N1 在两侧都是数字时按 R 解析 |
| **`120,000` / `1,200`（千分位逗号）** | **`000,120` / `200,1`** | ❌ **反转**——逗号是 CS，W6 转 ON 后夹在两个数字之间 → 按 R 解析 |

**规律**：只有「**中性符夹在两个数字之间**」会反转；字母之间的任何分隔符都安全。

- `lead_time` 若填区间，**必须用 ASCII 连字符 `15-20`**，不要用 en dash `15–20`。
- `annual_capacity` 若填千分位，**必须去掉逗号（`120000`）**——这一项我上一版**漏了**，而产能是最可能写成千分位的字段。
- `dict.moq.20gp` 的阿语译文 `حاوية 20GP واحدة` 与三处 `legal_name` 令牌**实测均安全**（`20GP` 的 EN 与 L 同处 level 2，渲染为一个完整 LTR 片段）。

**两个解法（二选一，建议后者）**

1. **值侧规避**：只对「数字之间的分隔符」有效（用 ASCII 连字符、去掉千分位逗号）。**但采购方会自然写下 `15–20` 和 `120,000` 这两种形式，靠改值规避不可靠。**
2. **前端补 isolate（推荐）**：给 `.trust-strip__value` 与 `.facts-grid__value` 加 `direction: ltr; unicode-bidi: isolate;`（CSS 2 处），或在 `blocks.mjs` 的两个 `<dd>` 上加 `dir="ltr"`。与现有 `.cas` / `.std-no` 做法一致，改动 2–4 行。

> 这是 `frontend-engineer` 的改动面。**本轮我未改 `src/`，也未改语言包**，仅记录在此供主理人下发。

#### `sample_policy` 的候选句式改造方案（只写方案，未改语言包）

现状：`faq.items[0].a` 尾句为 `Our standard sample policy: {{site.facts.sample_policy}}.`——值被本地化句子包围，英文插在中间最刺眼。三个候选：

**候选 1（~~推荐~~ · 零代码 · 零新键 · **未采纳**）**：把尾句从「句中插入」改为「句末独立成句」，并要求用户把值写成**可独立成句的英文短句**。

- 现：`… Tell us the grade you want and the address the sample should go to. Our standard sample policy: {{site.facts.sample_policy}}.`
- 改：`… Tell us the grade you want and the address the sample should go to. {{site.facts.sample_policy}}`
- 五语本地化句尾相应去掉 `Our standard sample policy:` 前缀与句末句号。
- 效果：非英文页面上是一句独立英文，视觉上像引用块，不再被本地化句子切断。
- **前提**：值必须是完整句（首字母大写、句末带句号），不能是短语。**句式取决于用户给的值是短语还是整句，所以拿到值之前无法定稿。**

**候选 2（本地化 · 需先改规格卡 · ✅ **主理人裁决采纳**）**：在 `dict` 下新增字符串键承载五语样品政策，FAQ 答案改为引用该本地化键。

- 需改：`docs/site-spec.md`（`dict` 字符串键白名单 + 新增校验）、`src/build/contract.mjs` 的 `DICT_STRING_KEYS` 加 `sample_policy_note`、五语语言包各加一条。
- `site.facts.sample_policy` 保留但不再被引用——**已确认不会触发任何规则**：`validate.mjs:110-118` 的 V21 只校验 `site.facts` 的**键集合**，不校验是否被引用，没有 facts 孤儿键校验。
- 优点：**彻底消除英文残留，且 bidi 问题一并消失**——阿语页面就是阿语文本，不存在「英文句子插在阿语段落里」这回事。这是它胜过候选 1 的决定性理由。
- 代价：需先改规格卡（`contract.mjs` 注释写明「改动需先改规格卡」）；且样品政策是对外承诺，**四语译文需用户确认**，不能由内容侧单方面定。

**候选 3（结构性 · 超出本轮，不建议）**：把样品政策从 FAQ 句子中移除，改为 `quality` 页或 `contact` 页的独立区块。需新 locale 键 + 页面模板改动。

> 三个候选都要求**先拿到用户给的值**才能定稿。**已裁决走候选 2**，因此句式不再是变量——FAQ 只需改成引用本地化键，值本身五语各一条。**本轮未改语言包。**

#### 方案 B：`facts` 加本地化覆盖（语言包优先，回落 `site.json`）

| # | 改动 | 文件 | 责任方 | 工作量 |
|---|---|---|---|---|
| 1 | 规格卡增补：`facts` 本地化覆盖条款、`dict` 子对象白名单加 `facts`、新增校验规则 | `docs/site-spec.md` §5.2.1 / §5.5.3 / §5.8 | requirement-architect | 1 处修订（`contract.mjs` 注释写明「改动需先改规格卡」） |
| 2 | `resolveTokens` 的 `{{site.*}}` 分支改为「先查 `locale` 的 `dict.facts.<key>`，缺失回落 `site.facts.<key>`」 | `src/build/i18n.mjs`（约 10–15 行） | frontend-engineer | 半天 |
| 3 | 新增校验：`site.facts.<key>` 非占位时，五语 `dict.facts` 要么齐全、要么整键缺省（不允许半缺） | `src/build/validate.mjs` | frontend-engineer | 半天 |
| 4 | 五语新增 `dict.facts` 对象 | `content/locales/{en,es,ar,ja,ko}.json` | content-strategist | 4 个 prose 键 × 5 语 = 20 个叶子节点（6 个中立键留空走回落） |
| 5 | `site.json` 的 `facts` 仍需英文兜底值 | `content/site.json` | 用户 / 内容侧 | 10 个值 |
| 6 | 术语表新增 `dict.facts` 小节 | `docs/content-plan.md` §4 | content-strategist | 1 节 |

**两个必须提醒的实现陷阱**（已读 `src/build/` 确认）：

1. **不能把 `facts` 加进 `DICT_OBJECT_KEYS`**。`src/build/validate.mjs:855` 的 `used` 集合是硬编码的 `{appearance, grade, spec_item, moq}`，全部来自 `products.json`；`validateEnums` 会对 `DICT_OBJECT_KEYS` 的每个 type 取 `used[type]`，`facts` 不在其中会直接 `TypeError`，即使不报错也会把 10 个键全判成 W14 死键。**`dict.facts` 需要独立的校验路径。**
2. **不能新增语言包顶层键**。`src/build/contract.mjs:31` 的 `LOCALE_TOP_KEYS` 是 14 键白名单，`validate.mjs:541-546` 会阻断白名单外的顶层键。所以本地化值只能放进已白名单化的 `dict` 下面，不能新开 `facts` 顶层键。

- 优点：符合五语站质量基线，`sample_policy` 这类句中插入的英文可以彻底消除。
- 代价：需先改规格卡（`contract.mjs` 明确「改动需先改规格卡」），涉及 3 个角色、6 处改动。
- **隐性成本**：`lead_time` / `payment_terms` / `sample_policy` / `moq_default` 是**对外商业承诺**，译成阿语 / 日韩语属于承诺表述，**需用户确认译法**，不能由内容侧单方面定。这是方案 B 真正的瓶颈，不是代码量。

#### 我的建议

走 **方案 A**，并按主理人裁决收紧口径：**10 个值尽量全部填成「数字 / 专有名词 / 国际通用缩写」，单位与说明移到已五语本地化的标签里**（见上表）。`sample_policy` 是唯一无法中立化的键，**已裁决走候选 2（本地化 dict 键）**——不走候选 1，因为候选 1 只解决「句中插入」的观感、不解决 bidi；候选 2 一次解决语言与排版。

**三个前置条件**：① `sample_policy` 的 `dict` 字符串键需架构侧先在规格卡登记，等用户给值后由主理人一次性下发，**本轮未改语言包**；② 标签的单位改动 **已落定**（v14）——`lead_time` = `7`，五语标签已改为「款到后 + `(days)`」；③ 前端仍需给 `.trust-strip__value` / `.facts-grid__value` 补 `direction: ltr; unicode-bidi: isolate`。

**关于第 ③ 项的优先级**：已回填的 5 个值**实测全部 bidi 安全**（`2023`、`7`、`20GP`、`Shanghai, Qingdao, Ningbo, Tianjin`、`EXW, FOB, CFR, CIF`），所以这个修复**现在不阻塞上线**。但它仍是必要的兜底——`annual_capacity` 还没给值，而产能是最可能写成千分位（`120,000`）的字段，那正是唯一实测会反转的形态。


## 9. 变更记录

| 版本 | 变更 | 原因 |
|---|---|---|
| v1 | 交付首版：`content/` 五语语言包（种子契约结构，518 叶子键）+ 173 KB `content-plan.md` | 初始任务 |
| v2 | **按 `docs/site-spec.md` 全量重构**：语言包改为扁平 `industry.<slug>` / `product.<slug>` + `dict` 字典；新增 `privacy` / `notfound`；`contact.form` 补齐 38 键；`site.json` 补 `facts` / `certifications` / `legal` / `nav_cta` / `analytics`；令牌全部改为 `{{site.*}}` / `{{link:*}}` | site-spec 是唯一事实来源 |
| v3 | 修复自检发现的 4 处真实缺陷（`ja` / `ko` 版权行英文残留、FAQ 悬空 `[TBD]`、`facts.sample_policy` 孤儿键、自检脚本两处误报） | 自检 143 项全通过 |
| v4 | 补 5 个固定名语言包键（`contact.form.send_another`、`contact.context.product_template` / `industry_template`、`products.empty_state`、`nav.breadcrumb_collapse_label`）；`products.industry_nav_label` 改为锚点跳转语义；行业图标尺寸 64×64 → 48px | Phase 3 前的 P0 补齐 |
| v5 | **用用户提供的真实产品线（30 条）整体替换 35 条示例产品**：删除全部旧 `product.<slug>` 与 `seo.product.<slug>`；`industry`（string）→ `industries[]`；新增 `formula` / `molecular_weight` / `standard` / `grades[]` / `specs[].method`；删除 `packaging` 枚举与 `dict.packaging`；`dict.spec_item` 重建为 146 项、`dict.appearance` 24 项、`dict.grade` 15 项；7 个行业文案按新产品线重写（35 条行业条目）；`flags.sample_product_list` → `false` | 用户提供 TDS-SDS-2026-01 Rev 1.0，典型值不公开、SDS 不上线 |
| v6 | 聚丙烯酰胺与氯化钙**拆成 4 个独立产品**（28 → 30）；`specs[].variant` 字段不产生（V43）；三列表头落在 `dict.spec_col_*`，`products.spec_table` 不存在（V42）；`products.attributes` 定为 10 键；`products.documents` 4 键五语齐全 | 用户拍板拆分；site-spec v3 |
| v7 | 皮革行业归属更正（4 条产品）；3 条产品的食品 / 饲料等级限定文案；**HS 编码文案修正**——五语 `products.intro` / `home.products.intro` / 7 条 `industry.<slug>.products.intro` / `seo.products.description` 不再声称页面显示 HS 编码，改为「报价时确认」；氯化钙两个变体产品名补 Type IV / 74% 与 Type I / 94%；氯化钙应用项合并 `oilfield brines` | §5.4.4 条件渲染与文案一致性；主理人指令 |
| v8 | **SDS 与典型值文案修正**——五语 `home.quality.points[1]` / `quality.documents.items[1]` / `faq.items[2]` 由「每个产品都提供 SDS」改为「按需随报价签发」；`home.quality.points[2]` / `quality.documents.items[2]` 的 TDS 内容描述去掉 `typical values`、改为 `specification limits`；`faq.items[9]` 明确产品文件「按所购等级签发」 | 源文档 §3.2（SDS 需安全专业人员签字）与 §3.3（典型值不构成批次保证）；与「典型值不公开、SDS 不上线」两条硬约束保持一致 |
| v9 | 缩短 5 条超限的行业 SEO description（en / es 各 2–3 条，原 161–176 字符 → 135–155 字符）；`content-plan.md` §0.1–§0.5 / §1.1–§1.3 / §2.4–§2.5 / §3 / §4 / §5.2 / §6.1 / §7–§9 与结尾三节按 30 条真实产品线全量重建 | TDK 长度校验；文档与语言包逐字一致 |
| v10 | **页脚示例声明移除**——五语 `footer.legal_note` 原文仍写「本产品清单为示例范围」，与 `flags.sample_product_list = false` 及真实产品线直接矛盾，已改为只保留「规格、供货与商务条款在报价时确认」；阿拉伯语 `disodium-octaborate-tetrahydrate` 译名中的拉丁字母混排（`أوكتaborات` → `أوكتابورات`，7 处）修正 | 产品线已换成用户真实资料，页脚继续声明「示例」会让采购商质疑整站真实性 |
| v11 | **第一批真实数据回填**：`site.json` 的 `brand.name` / `short_name` / `legal_name` = `EDO`、`contact.email` 与 `form.notify_email` = `info@e-dochem.com`、`contact.whatsapp` = `+86 153 0165 8758`、`contact.website` 与 `seo.canonical_base` = `https://www.e-dochem.com`；`products.json` 30 条 `moq` 由 `[TBD]` 改为枚举 `full_container`；五语新增 `dict.moq.full_container` | 用户提供第一批真实数据 |
| v12 | **第二批真实数据回填 + §8.1 裁决与 bidi 更正**：① `brand.legal_name` = `SHANGHAI E-DO INTERNATIONAL LLC`（`brand.name` / `short_name` 保持 `EDO` 不动）；② `products.json` 30 条 `moq` 由 `full_container` 改为 **`20gp`**；③ 五语 `dict.moq` **键改名** `full_container` → `20gp`（旧键不保留，避免 W14 死键），译文 en `One 20GP container` / es `Un contenedor 20GP` / ar `حاوية 20GP واحدة` / ja `20GPコンテナ1本` / ko `20GP 컨테이너 1개`；④ `facts.moq_default` = `20GP`（**主理人推断，待用户确认**）；⑤ §8.1 结论补记 **`sample_policy` 采用候选 2**（候选 1 只解决「句中插入」观感、不解决 bidi；候选 2 一次解决语言与排版）；⑥ §8.1 bidi 风险表按 UAX#9 实测**更正**——`40+` 与字母间分隔符（`T/T, L/C`、`FOB, CIF, CFR`、`Shanghai, Ningbo`）实测安全，**新增漏项 `120,000` 千分位逗号会反转**；⑦ `faq.items[3]` 与 `home.hero.trust_strip[2]` **未改动**（矛盾已自然解除）；⑧ **未创建任何钼酸钠条目**（等 COA） | 用户补充三条数据；主理人裁决 |
| v13 | **`faq.items[3]` 五语改写（⚠️ 已被 v14 回退）+ `site-spec.md` 9 行过期值刷新**：① 五语 `faq.items[3].a` 由「MOQ depends on the product, the grade and the packaging…」改为「标准 MOQ = 一个 20GP 整柜；部分产品可更小批量，以产品页为准；最终以报价为准」（en `Our standard MOQ is one 20GP container. Selected products are available in smaller quantities — the product page states the MOQ for each item. We confirm the final MOQ in the quotation, together with price and lead time.`），问题与其它 11 条未动；② `docs/site-spec.md` 9 行 `full_container` 过期表述按磁盘实况刷新为 `20gp`（含 `:2456-2457`「磁盘现状核对」两行事实错误）；③ 确认 **ar / ja 的 `faq.items[3]` 原本就存在**（五语各 12 条，ar `ما الحد الأدنى للطلب لديكم؟` / ja `最小発注量はいくらですか。`），不存在五语内容不对等 | 采购商在产品页看到 `One 20GP container`、在 FAQ 看到「取决于产品/等级/包装」，口径打架 |
| v14 | **第三批真实数据回填 + 现货说明 + `faq.items[3]` 回退**：① `site.json` 四项 facts 回填——`founded_year` = `2023`、`main_ports` = `Shanghai, Qingdao, Ningbo, Tianjin`、`incoterms` = `EXW, FOB, CFR, CIF`、`lead_time` = `7`（**值全部语言中立**，单位与说明移到标签）；② 五语 `home.hero.trust_strip[1].label` 由 `Typical lead time` 改为「款到后 + `(days)`」口径（en `Lead time after payment (days)` 30 字符 / es `Plazo de entrega tras el pago (días)` / ar `مدة التسليم بعد الدفع (أيام)` / ja `入金後の納期（日数）` / ko `입금 후 납기(일)`），令牌 `{{site.facts.lead_time}}` 未动；③ 五语 `faq.items[6].a` 追加现货说明「大部分产品现货，款到后约一周发货」——**未新增第 13 条**，因 `site-spec.md:158` / `:1075` / `:1989` 三处把 `faq.items` 定为 8–12 条，当前 12 条已到上限；④ **`faq.items[3].a` 按主理人撤回指令回退原文**（v13 改写作废），并留「钼酸钠落地后需复核」备注；⑤ 五语叶子键集合仍零差异（1947 × 5），`faq.items` 仍 12 条 | 用户第三批数据；主理人裁决 |
| v15 | **`featured` 推荐位换血（用户拍板）**：新增 `sodium-formate` / `polyacrylamide-anionic` / `polyacrylamide-cationic`；移出 `synthetic-cryolite` / `caustic-soda-flakes` / `sodium-bicarbonate`；`calcium-formate` / `polyaluminium-chloride` / `manganese-sulphate-monohydrate` 保持不变。**恰好 6 条，V06 通过**（`featured.length > 6` 才阻断）。**`order` 字段 30 条一个未改**——首页推荐位顺序由 `order` 升序决定（`build.mjs:113`），改它会牵动产品中心页的 30 条列表顺序。移出的 3 个仍在产品中心页与行业页，不做补偿动作。新 6 条覆盖 5 个行业，`aluminum-industry` / `food-additives` 不再有首页代表产品（契约无行业覆盖要求） | 用户在「7 选 6」中决定去掉甲酸钾 |
| v16 | **记录契约缺口 `W-FAQ-COUNT`（不改代码）**：`site-spec.md:158` / `:1075` / `:1989` 三处把 `faq.items` 定为 8–12 条，但 `validate.mjs` 无对应校验，第 13 条会静默越界。本轮**不加校验**（交付前引入新规则有回归风险），已在 §8 第 13 项登记为上线后待办；编号须先在 `site-spec.md` §5.8.2 登记再实现 | 主理人要求记录，不改代码 |

## 文案关键取舍

1. **不写形容词，写文件与参数。** 全站没有「优质」「专业」「领先」「可靠」这类词。信任感靠三样东西建立：能提供哪些文件（COA / MSDS / TDS）、按你的规格报价、报价里写明价格 / MOQ / 交期 / 付款条件。这是化工采购方真正用来判断供应商的依据。
2. **宁可空着，不编数字。** HS 编码 **30 条全部**是 `[TBD]`；`facts` 十项里 9 项是 `[TBD]`；认证清单是**空数组**（区块结构上不渲染）。质量页与 FAQ 第 11 条写成「告诉我们你的市场要求什么认证，我们确认该产品能提供什么」，而不是含糊地暗示「我们各种认证都有」。**钼酸钠在拿到 COA 之前不建任何条目**——宁可少一个产品页，也不给一份编出来的规格表。
3. **源文档有真实值的字段就写真实值。** 保质期、依据标准、规格限值、检验方法、包装全部来自源文档原文，不做「看起来更专业」的改写。**限值只放限值本身，单位留在行标签里**——这是采购商与 COA 逐行核对的读法。
4. **典型值与 SDS 坚决不上线。** 源文档 §3.3 说明典型值不构成批次保证，§3.2 说明 SDS 需安全专业人员签字。规格表因此只有三列（检验项目 / 规格限值 / 检验方法），文档区块只有一句「可按需提供」。少一个字段比给一个不能兑现的承诺好。
5. **HS 编码不在页面上出现，但要说清楚去哪问。** 30 条全缺 → §5.4.4 整列隐藏。文案不写「页面显示 HS 编码」（那会让采购商找不到），改写为「HS 编码在报价时确认」，把缺失转成一次询盘动机。
6. **食品 / 饲料用途必须写清等级线。** 3 条产品的 `industries[]` 含食品 / 饲料行业但 `grades[]` 没有对应等级，`summary` 明确写出「该用途使用单独等级线」。让采购商误以为页面所列等级就是食品级，是合规风险，不是文案问题。
7. **品牌名不织进句子，法律主体全称只在固定几处出现。** 全站用 we / our company / 当公司 / 当社 / 당사。`brand.name` = `EDO` 用于页头 / 页脚品牌区、`og:site_name`、WebSite JSON-LD；`brand.legal_name` = `SHANGHAI E-DO INTERNATIONAL LLC` 只出现在版权行、consent、隐私控制者三处令牌与 Organization / ContactPage 的 JSON-LD `name`。**两个名字各司其职，不混用**——隐私页与版权行本来就该是法律主体全称，不是品牌简称。
8. **CAS 号当跨语言锚点。** 产品主词统一是「产品名 + CAS」，CAS 在五语里完全一致。聚丙烯酰胺两个变体共用 CAS，靠 `Anionic` / `Cationic` 区分；氯化钙两个变体 CAS 不同，天然可分。
9. **产品按应用行业分组，而不是按化学分类。** 买家是按「我做饲料 / 我做皮革」来找的，不是按「这是硫酸盐还是碳酸盐」。七行业结构与产品表都按这个逻辑组织。
10. **五语独立成稿，不用英文充数。** 阿拉伯语用标准专业术语、日韩用当地化工行业惯用译名。六个非翻译技术字段（CAS / HS / 化学式 / 分子量 / 依据标准 / 检验方法）保持英文原样，在 RTL 页面加 `dir="ltr"`。

## 必须由用户提供的真实信息清单

| # | 信息 | 落点 | 现状 |
|---|---|---|---|
| 1 | 品牌名（`name` / `short_name`）与法律主体全称（`legal_name`） | `site.json` → `brand` | ✅ 品牌名 `EDO`；法律主体 `SHANGHAI E-DO INTERNATIONAL LLC`（用户确认） |
| 2 | 销售邮箱 | `site.json` → `contact.email` / `form.notify_email` | ✅ `info@e-dochem.com` |
| 3 | 电话（含国际区号） | `site.json` → `contact.phone` | 占位 |
| 4 | WhatsApp 号码 | `site.json` → `contact.whatsapp` | ✅ `+86 153 0165 8758`（数字与用户提供的 `86-15301658758` 一致） |
| 5 | 单行地址（拉丁字符，五语共用） | `site.json` → `contact.address` | 占位 |
| 6 | 官网域名（须与 `canonical_base` 一致） | `site.json` → `contact.website` / `seo.canonical_base` | ✅ `https://www.e-dochem.com`（两处相同，V23 / V24 通过） |
| 7 | 第三方表单服务端点 | `site.json` → `form.endpoint` | 占位 |
| 8 | 社交主页 URL（LinkedIn / WhatsApp） | `site.json` → `social[].href` | 占位，为空则不渲染 |
| 9 | 营业时间 | `locales/*.json` → `contact.channels.hours_value` | `[TBD]` |
| 10 | 成立年份 | `site.json` → `facts.founded_year` | ✅ `2023` |
| 11 | 出口国家 / 地区数 | `site.json` → `facts.export_countries` | `[TBD]` |
| 12 | 年产能 | `site.json` → `facts.annual_capacity` | `[TBD]` |
| 13 | 员工数 | `site.json` → `facts.employees` | `[TBD]` |
| 14 | 典型交期 | `site.json` → `facts.lead_time` | ✅ `7`（款到后 7 天；单位与「款到后」在五语标签里） |
| 15 | 样品政策 | `site.json` → `facts.sample_policy` | `[TBD]` |
| 16 | 付款方式 | `site.json` → `facts.payment_terms` | `[TBD]` |
| 17 | Incoterms | `site.json` → `facts.incoterms` | ✅ `EXW, FOB, CFR, CIF` |
| 18 | 主要装运港 | `site.json` → `facts.main_ports` | ✅ `Shanghai, Qingdao, Ningbo, Tianjin`（英文港口名，单语字段） |
| 19 | 默认起订量 | `site.json` → `facts.moq_default` | ⚠️ 已填 `20GP`（主理人依据 30/30 条产品推断），**待用户确认** |
| 20 | **HS 编码（30 条，含位数口径）** | `products.json` → `hs_code` | 全部 `[TBD]`，**HS 列整列隐藏** |
| 21 | **MOQ（30 条）** | `products.json` → `moq` | ✅ 全部枚举 `20gp`；文案在 `dict.moq.20gp` 五语 |
| 22 | **30 条 CAS 逐条复核** | `products.json` → `cas` | 已按源文档录入，**未经用户复核** |
| 23 | **30 条 `industries[]` 行业归属确认** | `products.json` → `industries` | 已按源文档 Applications 判定，**待确认** |
| 24 | **30 条 `grades[]` 主等级确认** | `products.json` → `grade` / `grades` | 已按源文档标题行 / 标准标题录入，**待确认** |
| 25 | **规格限值是否可公开** | `products.json` → `specs[].value` | 已按源文档 Specification 列录入（**不含典型值**），**待确认** |
| 26 | 3 条产品的食品 / 饲料等级线表述 | `locales/*.json` → `product.<slug>.summary` | 已按源文档原话写「单独等级线」，**待用户确认措辞** |
| 27 | 正式 SDS / COA 文件（若将来上线） | `products.json` → `documents[]` | 当前全部空数组；`products.documents` 4 个全局键已备好 |
| 28 | 认证清单（若有：名称 / 编号 / 发证机构 / 有效期） | `site.json` → `certifications[]` | 空数组 |
| 29 | 隐私政策 5 节正文的法务确认 | `locales/*.json` → `privacy` | 已写中性稿，**待确认** |
| 30 | ICP 备案号（若适用） | `site.json` → `legal.icp` | 空串 |
| 31 | 统计服务（若要接） | `site.json` → `analytics` | 空（P0 留空） |
| 32 | 真实照片素材（工厂 / 实验室 / 仓库 / 团队 / 产品实拍） | 全站图片位 | **本次交付不使用任何真实照片** |
| 33 | **钼酸钠 COA（用户提到的「高价值新品」）** | 待定 | ❌ **未建任何条目**——源文档无此产品（唯一命中的 "molybdate" 是磷酸盐的检验方法名 `Quinoline phosphomolybdate gravimetry`）。限值必须逐行来自 COA、典型值不公开，**不得凭行业惯例编规格**，也不建空壳。另注意 `featured` 已满 6 个（V06 阻断上限），若要上首页推荐位需先换掉现有 6 个之一 |

## 需要用户拍板的决策

1. **HS 编码（最高优先级，且直接影响采购决策）**：30 条产品的 HS 编码源文档未提供，当前 HS 列整列隐藏。**MOQ 已回填（30 条 `20gp`），不再是待办。** 请用户确认：① HS 用 6 位、8 位还是 10 位口径；② 是否现在提供 30 条 HS。**HS 填错会导致采购方按错误编码清关，是实质性商业风险，不是文案问题。** 在用户回填前，页面上不会出现任何 HS 数字——这是刻意的，宁可缺一个字段也不给一个可能错的编码。
2. **规格限值与行业归属的公开口径**：30 条产品的规格限值已按源文档 Specification 列录入（典型值整列未录），行业归属已按源文档 Applications 原文判定。请用户确认：① 规格限值是否可对外公开；② 30 条 `industries[]` 映射是否准确；③ 3 条产品的「食品 / 饲料用途使用单独等级线」措辞是否恰当。**这三项都不是文案偏好问题——限值公开与否涉及商业信息，行业错判会让采购方在错误的行业页找不到货。**
3. **钼酸钠上不上首页推荐位**：`featured` 已满 6 个（V06 阻断上限），现有 6 个是 `calcium-formate` / `polyaluminium-chloride` / `synthetic-cryolite` / `manganese-sulphate-monohydrate` / `caustic-soda-flakes` / `sodium-bicarbonate`。若要把钼酸钠放上首页推荐位，**必须先换掉其中一个**——请用户指定换掉谁。**在拿到 COA 之前不建任何钼酸钠条目**（含空壳）。
