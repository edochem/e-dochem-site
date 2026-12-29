# 内容策划书 content-plan.md

> 2026-12-29 待审阅增量：[黄金提炼与冶金分类更新](metallurgy-update.md)。本增量涉及行业枚举、图标与场景映射、产品目录和五语口径；旧批次记录作为历史保留。

> **v32 评审合并版（v31 采购转化 + 黄金冶金替换食品 + About 五语重写）。** 本文档的现行产品、行业、页面文案与五语 TDK 由 `content/products.json`、`content/industries.json`、`content/locales/{en,es,ar,ja,ko}.json` 机械提取；这些 JSON 是唯一权威源。与前文历史批次记录冲突时以 JSON 与 §9 v32 变更记录为准。
> 站点类型：B2B 基础化工品外贸企业官网；默认语言 en，五语 en / es / ar（RTL）/ ja / ko。改线上文案必须改语言包，再同步本文档。
> 当前范围：**46 个 published 产品、8 个行业、67 条行业归属、HTML 316 页、sitemap 315 条、每语 64 个 SEO page-key、五语合计 320 条 TDK**。v28 的 42 产品 / 7 行业与食品行业删除记录仅属历史；§9 已分层说明。v31 采购转化新增键与现行母版见 §2.13，与前文 §2.1 / §2.2 / §2.5 / §2.7 / §2.10 冲突时以 §2.13 与五语 JSON 为准。

## 0. 交付物与当前数据契约

### 0.1 当前规模

| 文件 / 项 | 当前真实状态 |
|---|---|
| `content/products.json` | 46 个 published 产品；366 行规格；`order` 1–46 |
| `content/industries.json` | 8 个行业：`feed-additives`、`food-additives`、`leather-processing`、`industrial-manufacturing`、`agriculture`、`water-treatment`、`aluminum-industry`、`oilfield-drilling` |
| `content/locales/*.json` | 五语各 69 个顶层键、2367 个叶子节点；五语 key 结构一致 |
| `seo` | 64 个 page-key：63 个五语页面键 + 英文 404；含 `guides`、8 个行业键与 46 个产品键 |
| 页面与索引 | 五语 63 页 × 5 + 英文 404 = HTML 316 页；sitemap 315 条 |
| 字典 | `dict.spec_item` 169 项、`dict.appearance` 24 项、`dict.grade` 14 项、`dict.moq` 2 项 |
| 推荐产品 | 6 条：`calcium-formate`、`sodium-formate`、`polyacrylamide-anionic`、`polyacrylamide-cationic`、`polyaluminium-chloride`、`sodium-molybdate` |
| MOQ | 45 条 `20gp`；`sodium-molybdate` 为 `one_tonne` |
| HS / documents | 46 条 HS 全为 `[TBD]`，HS 列与详情项隐藏；46 条 `documents[]` 为空数组 |

### 0.2 行业产品计数（按 `industries[]` 展开，共 67 行）

| order | 行业 slug | icon | 产品数 | 当前产品 |
|---|---|---|---|---|
| 1 | `feed-additives` | `feed` | 12 | `calcium-formate`、`sodium-formate`、`manganese-sulphate-monohydrate`、`sodium-diformate`、`potassium-diformate`、`calcium-propionate`、`formic-acid`、`ferrous-sulphate-monohydrate`、`zinc-sulphate-monohydrate`、`dicalcium-phosphate`、`calcium-carbonate`、`potassium-sorbate` |
| 2 | `food-additives` | `food` | 7 | `potash-alum`、`calcium-propionate`、`potassium-sorbate`、`sodium-hexametaphosphate`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate` |
| 3 | `leather-processing` | `leather` | 8 | `potassium-formate`、`sodium-formate`、`potash-alum`、`ammonium-chloride`、`formic-acid`、`sodium-acetate-trihydrate`、`oxalic-acid-dihydrate`、`glacial-acetic-acid` |
| 4 | `industrial-manufacturing` | `industrial` | 9 | `potassium-tetraoxalate-dihydrate`、`calcium-chloride-dihydrate`、`calcium-chloride-anhydrous`、`sodium-chloride`、`magnesium-chloride-hexahydrate`、`sodium-hexametaphosphate`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate` |
| 5 | `agriculture` | `agriculture` | 11 | `manganese-sulphate-monohydrate`、`potassium-carbonate`、`citric-acid-chelated-iron`、`sodium-molybdate`、`zinc-sulphate-monohydrate`、`monopotassium-phosphate`、`magnesium-sulphate-heptahydrate`、`copper-sulphate-pentahydrate`、`potassium-humate`、`sodium-humate`、`borax-decahydrate` |
| 6 | `water-treatment` | `water` | 9 | `polyacrylamide-anionic`、`polyacrylamide-cationic`、`polyaluminium-chloride`、`aluminium-sulphate`、`ammonium-chloride`、`activated-carbon-coconut-shell`、`ferrous-sulphate-monohydrate`、`ferric-chloride-anhydrous`、`sodium-hexametaphosphate` |
| 7 | `aluminum-industry` | `aluminum` | 3 | `potassium-fluoroborate`、`synthetic-cryolite`、`potassium-fluoroaluminate` |
| 8 | `oilfield-drilling` | `oilfield` | 8 | `potassium-formate`、`sodium-formate`、`polyacrylamide-anionic`、`polyacrylamide-cationic`、`polyaluminium-chloride`、`calcium-chloride-dihydrate`、`calcium-chloride-anhydrous`、`potassium-chloride` |

### 0.3 语言包与渲染约定

- 15 个基础顶层键为 `meta` `nav` `dict` `home` `products` `industries` `about` `quality` `faq` `contact` `privacy` `notfound` `footer` `seo` `guides`；另有 8 个扁平 `industry.<slug>` 与 46 个扁平 `product.<slug>`，合计 69 个。
- `industry.<slug>` / `product.<slug>` 是字面量扁平键，不是嵌套对象。`seo` 同样以 page-key 直接索引。
- `appearance` / `grade` / `grades[]` / `moq` / `specs[].item` 存枚举 key，页面必须经 `dict` 翻译；不得把 `20gp` 或 `one_tonne` 原样展示。
- 规格表三列为 Test item / Specification / Test method；表头取 `dict.spec_col_*`。`products.spec_table` 不存在。
- `cas` / `hs_code` / `formula` / `molecular_weight` / `standard` / `specs[].method` 不翻译，RTL 页面使用 LTR 隔离。
- `[TBD]` 是机器标记；当前 `flags.show_tbd_placeholder = false`，正式页面与 JSON-LD 不得显示该标记。
- `{{count}}` / `{{product}}` / `{{industry}}` 是运行时占位符；`{{site.*}}` 与 `{{link:*}}` 是构建期令牌。
- 产品排序按 `order` 升序；首页推荐位从 published 产品中筛选 `featured: true`，不得为首页排序单独改 `order`。

### 0.4 数据来源与典型值覆盖边界

- v28 曾重置为 42 产品 / 7 行业；v29 恢复食品行业与 4 个产品（`sodium-hexametaphosphate`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate`），并给 3 个既有产品追加 `food-additives` 归属。当前 46 产品 / 8 行业只认磁盘 JSON。
- **Typical result 不公开。** 规格表只承载检验项目、规格限值与检验方法；限值不是批次实测值，也不构成典型值或批次保证。批次结果以实际出货 COA 为准。
- 食品用途必须对应五语 `product.<slug>.summary` 中声明的食品级等级线；不得把工业级限值暗示为食品级。
- SDS 不作为公开文件下载；`documents[]` 为空时只显示按报价/请求提供的说明，不渲染空文档卡或死链。
- 当前 46 条 HS 均待确认，任何正文、关键词或结构化数据都不得暗示页面已展示 HS 编码。

## 1. SEO 关键词地图

### 1.1 英文页面主词与长尾词（一词一页）

| 页 | 主词 | 长尾词（2–4） | 搜索意图 | 落点 |
|---|---|---|---|---|
| 首页 `/` | basic chemicals supplier China | basic chemical exporter China、bulk basic chemicals supplier、chemical export documents | 找服务 | H1 + hero + 四步流程与价值区块 |
| 产品中心 `/products/` | basic chemical product list | list of basic chemicals、chemical products by application、industrial chemicals catalogue | 找信息 | H1 + 行业分组产品表 |
| 应用行业 `/industries/` | chemical industries we supply | chemicals by industry、industrial chemical applications、eight application industries | 找信息 | H1 + 8 张行业卡 |
| 选购与出口指南 `/guides/` | basic chemicals buying guide | how to specify chemical grade、basic chemical export documents、chemical packaging and MOQ | 找信息 | 3 篇指南 + 商业 FAQ |
| 饲料 `/industries/feed-additives/` | feed additives supplier | calcium formate feed grade、sodium diformate supplier、dicalcium phosphate feed grade | 找服务 | H1 + applications + 12 条产品 |
| 食品 `/industries/food-additives/` | food additives supplier | citric acid monohydrate supplier、trisodium citrate dihydrate、sodium bicarbonate food grade | 找服务 | H1 + applications + 7 条产品 |
| 皮革 `/industries/leather-processing/` | leather chemicals supplier | sodium acetate trihydrate supplier、oxalic acid dihydrate leather、glacial acetic acid supplier | 找服务 | H1 + applications + 8 条产品 |
| 工业制造 `/industries/industrial-manufacturing/` | industrial chemicals supplier | sodium hexametaphosphate industrial、magnesium chloride hexahydrate supplier、sodium chloride industrial grade | 找服务 | H1 + applications + 9 条产品 |
| 农业 `/industries/agriculture/` | fertiliser raw materials supplier | monopotassium phosphate supplier、magnesium sulphate fertiliser、potassium humate supplier | 找服务 | H1 + applications + 11 条产品 |
| 水处理 `/industries/water-treatment/` | water treatment chemicals supplier | anionic polyacrylamide supplier、polyaluminium chloride supplier、ferric chloride anhydrous supplier | 找服务 | H1 + applications + 9 条产品 |
| 铝工业 `/industries/aluminum-industry/` | aluminium industry chemicals | synthetic cryolite supplier、potassium fluoroaluminate supplier、potassium fluoroborate supplier | 找服务 | H1 + applications + 3 条产品 |
| 油田钻井 `/industries/oilfield-drilling/` | oilfield drilling chemicals supplier | potassium formate drilling fluid、calcium chloride oilfield brine、potassium chloride drilling fluid | 找服务 | H1 + applications + 8 条产品 |
| 关于我们 `/about/` | basic chemical supplier company | chemical export company profile、basic chemical sales experience、specification first chemical supplier | 找品牌 | H1 + story + founder + capabilities |
| 质量与文件 `/quality/` | chemical quality documents | COA MSDS TDS supplier、certificate of analysis chemical export、export documents for chemicals | 找信息 | H1 + testing + documents + traceability |
| FAQ `/faq/` | chemical supplier FAQ | chemical sample policy、minimum order quantity chemicals、chemical export payment terms | 找信息 | H1 + 12 条问答 |
| 联系询盘 `/contact/` | request chemical quotation | chemical inquiry form、get quote for chemicals、contact chemical supplier | 找服务 | H1 + 表单 |
| 隐私政策 `/privacy/` | privacy policy inquiry form | how we handle inquiry data、contact form data retention | 找信息 | H1 + 5 节正文 |

**去重规则**：行业页只承接“行业 + supplier/chemicals”，46 个产品页只承接“产品名 + CAS”，指南页承接选型/文件/包装信息词；同一主词不分配到第二个页面。

### 1.2 产品页主词表（46 条）

| slug | 行业（JSON 顺序） | 主词（与英文 SEO title 一致） | 长尾词 |
|---|---|---|---|
| `calcium-formate` | `feed-additives` | Calcium Formate \| CAS 544-17-2 | Calcium Formate specification、Calcium Formate supplier、CAS 544-17-2 |
| `potassium-formate` | `leather-processing` / `oilfield-drilling` | Potassium Formate \| CAS 590-29-4 | Potassium Formate specification、Potassium Formate supplier、CAS 590-29-4 |
| `sodium-formate` | `feed-additives` / `leather-processing` / `oilfield-drilling` | Sodium Formate \| CAS 141-53-7 | Sodium Formate specification、Sodium Formate supplier、CAS 141-53-7 |
| `potassium-tetraoxalate-dihydrate` | `industrial-manufacturing` | Potassium Tetraoxalate \| CAS 6100-20-5 | Potassium Tetraoxalate Dihydrate specification、Potassium Tetraoxalate Dihydrate supplier、CAS 6100-20-5 |
| `polyacrylamide-anionic` | `water-treatment` / `oilfield-drilling` | Anionic Polyacrylamide \| CAS 9003-05-8 | Polyacrylamide (PAM), Anionic specification、Polyacrylamide (PAM), Anionic supplier、CAS 9003-05-8 |
| `polyacrylamide-cationic` | `water-treatment` / `oilfield-drilling` | Cationic Polyacrylamide \| CAS 9003-05-8 | Polyacrylamide (PAM), Cationic specification、Polyacrylamide (PAM), Cationic supplier、CAS 9003-05-8 |
| `polyaluminium-chloride` | `water-treatment` / `oilfield-drilling` | Polyaluminium Chloride \| CAS 1327-41-9 | Polyaluminium Chloride (PAC) specification、Polyaluminium Chloride (PAC) supplier、CAS 1327-41-9 |
| `potassium-fluoroborate` | `aluminum-industry` | Potassium Fluoroborate \| CAS 14075-53-7 | Potassium Fluoroborate specification、Potassium Fluoroborate supplier、CAS 14075-53-7 |
| `synthetic-cryolite` | `aluminum-industry` | Synthetic Cryolite \| CAS 15096-52-3 | Synthetic Cryolite specification、Synthetic Cryolite supplier、CAS 15096-52-3 |
| `potassium-fluoroaluminate` | `aluminum-industry` | Potassium Fluoroaluminate \| CAS 13775-52-5 | Potassium Fluoroaluminate specification、Potassium Fluoroaluminate supplier、CAS 13775-52-5 |
| `manganese-sulphate-monohydrate` | `feed-additives` / `agriculture` | Manganese Sulphate Monohydrate \| CAS 10034-96-5 | Manganese Sulphate Monohydrate specification、Manganese Sulphate Monohydrate supplier、CAS 10034-96-5 |
| `potassium-carbonate` | `agriculture` | Potassium Carbonate \| CAS 584-08-7 | Potassium Carbonate specification、Potassium Carbonate supplier、CAS 584-08-7 |
| `calcium-chloride-dihydrate` | `industrial-manufacturing` / `oilfield-drilling` | Calcium Chloride Dihydrate \| CAS 10035-04-8 | Calcium Chloride Dihydrate (Type IV, 74%) specification、Calcium Chloride Dihydrate (Type IV, 74%) supplier、CAS 10035-04-8 |
| `calcium-chloride-anhydrous` | `industrial-manufacturing` / `oilfield-drilling` | Calcium Chloride Anhydrous \| CAS 10043-52-4 | Calcium Chloride Anhydrous (Type I, 94%) specification、Calcium Chloride Anhydrous (Type I, 94%) supplier、CAS 10043-52-4 |
| `citric-acid-chelated-iron` | `agriculture` | Citric Acid Chelated Iron \| CAS 3522-50-7 | Citric Acid Chelated Iron specification、Citric Acid Chelated Iron supplier、CAS 3522-50-7 |
| `aluminium-sulphate` | `water-treatment` | Aluminium Sulphate \| CAS 10043-01-3 | Aluminium Sulphate specification、Aluminium Sulphate supplier、CAS 10043-01-3 |
| `potash-alum` | `leather-processing` / `food-additives` | Potash Alum \| CAS 7784-24-9 | Potash Alum specification、Potash Alum supplier、CAS 7784-24-9 / 10043-67-1 (anhydrous) |
| `ammonium-chloride` | `leather-processing` / `water-treatment` | Ammonium Chloride \| CAS 12125-02-9 | Ammonium Chloride specification、Ammonium Chloride supplier、CAS 12125-02-9 |
| `activated-carbon-coconut-shell` | `water-treatment` | Coconut Shell Activated Carbon \| CAS 7440-44-0 | Activated Carbon (Coconut Shell) specification、Activated Carbon (Coconut Shell) supplier、CAS 7440-44-0 / 64365-11-3 |
| `sodium-molybdate` | `agriculture` | Sodium Molybdate \| CAS 10102-40-6 | Sodium Molybdate specification、Sodium Molybdate supplier、CAS 10102-40-6 |
| `sodium-diformate` | `feed-additives` | Sodium Diformate \| CAS 90867-38-2 | Sodium Diformate specification、Sodium Diformate supplier、CAS 90867-38-2 |
| `potassium-diformate` | `feed-additives` | Potassium Diformate \| CAS 20642-05-1 | Potassium Diformate specification、Potassium Diformate supplier、CAS 20642-05-1 |
| `calcium-propionate` | `feed-additives` / `food-additives` | Calcium Propionate \| CAS 4075-81-4 | Calcium Propionate specification、Calcium Propionate supplier、CAS 4075-81-4 |
| `formic-acid` | `feed-additives` / `leather-processing` | Formic Acid 85% \| CAS 64-18-6 | Formic Acid (85%) specification、Formic Acid (85%) supplier、CAS 64-18-6 |
| `ferrous-sulphate-monohydrate` | `feed-additives` / `water-treatment` | Ferrous Sulphate Monohydrate \| CAS 17375-41-6 | Ferrous Sulphate Monohydrate specification、Ferrous Sulphate Monohydrate supplier、CAS 17375-41-6 |
| `zinc-sulphate-monohydrate` | `feed-additives` / `agriculture` | Zinc Sulphate Monohydrate \| CAS 7446-19-7 | Zinc Sulphate Monohydrate specification、Zinc Sulphate Monohydrate supplier、CAS 7446-19-7 |
| `dicalcium-phosphate` | `feed-additives` | Dicalcium Phosphate \| CAS 7789-77-7 | Dicalcium Phosphate specification、Dicalcium Phosphate supplier、CAS 7789-77-7 |
| `calcium-carbonate` | `feed-additives` | Calcium Carbonate \| CAS 471-34-1 | Calcium Carbonate specification、Calcium Carbonate supplier、CAS 471-34-1 |
| `potassium-sorbate` | `feed-additives` / `food-additives` | Potassium Sorbate \| CAS 24634-61-5 | Potassium Sorbate specification、Potassium Sorbate supplier、CAS 24634-61-5 |
| `sodium-acetate-trihydrate` | `leather-processing` | Sodium Acetate Trihydrate Supplier \| EDO | Sodium Acetate Trihydrate specification、Sodium Acetate Trihydrate supplier、CAS 6131-90-4 |
| `oxalic-acid-dihydrate` | `leather-processing` | Oxalic Acid Dihydrate Supplier \| EDO | Oxalic Acid Dihydrate specification、Oxalic Acid Dihydrate supplier、CAS 6153-56-6 |
| `glacial-acetic-acid` | `leather-processing` | Glacial Acetic Acid Supplier \| EDO | Glacial Acetic Acid specification、Glacial Acetic Acid supplier、CAS 64-19-7 |
| `ferric-chloride-anhydrous` | `water-treatment` | Ferric Chloride Anhydrous Supplier \| EDO | Ferric Chloride Anhydrous specification、Ferric Chloride Anhydrous supplier、CAS 7705-08-0 |
| `monopotassium-phosphate` | `agriculture` | Monopotassium Phosphate (MKP) Supplier \| EDO | Monopotassium Phosphate (MKP) specification、Monopotassium Phosphate (MKP) supplier、CAS 7778-77-0 |
| `magnesium-sulphate-heptahydrate` | `agriculture` | Magnesium Sulphate Heptahydrate Supplier \| EDO | Magnesium Sulphate Heptahydrate specification、Magnesium Sulphate Heptahydrate supplier、CAS 10034-99-8 |
| `copper-sulphate-pentahydrate` | `agriculture` | Copper Sulphate Pentahydrate Supplier \| EDO | Copper Sulphate Pentahydrate specification、Copper Sulphate Pentahydrate supplier、CAS 7758-99-8 |
| `potassium-humate` | `agriculture` | Potassium Humate Supplier \| EDO | Potassium Humate specification、Potassium Humate supplier、CAS 68514-28-3 |
| `sodium-humate` | `agriculture` | Sodium Humate Supplier \| EDO | Sodium Humate specification、Sodium Humate supplier、CAS 68131-04-4 |
| `borax-decahydrate` | `agriculture` | Borax Decahydrate Supplier \| EDO | Borax Decahydrate specification、Borax Decahydrate supplier、CAS 1303-96-4 |
| `sodium-chloride` | `industrial-manufacturing` | Sodium Chloride Supplier \| EDO | Sodium Chloride specification、Sodium Chloride supplier、CAS 7647-14-5 |
| `magnesium-chloride-hexahydrate` | `industrial-manufacturing` | Magnesium Chloride Hexahydrate Supplier \| EDO | Magnesium Chloride Hexahydrate specification、Magnesium Chloride Hexahydrate supplier、CAS 7791-18-6 |
| `potassium-chloride` | `oilfield-drilling` | Potassium Chloride Supplier \| EDO | Potassium Chloride specification、Potassium Chloride supplier、CAS 7447-40-7 |
| `sodium-hexametaphosphate` | `water-treatment` / `food-additives` / `industrial-manufacturing` | Sodium Hexametaphosphate \| CAS 10124-56-8 | Sodium Hexametaphosphate specification、Sodium Hexametaphosphate supplier、CAS 10124-56-8 |
| `citric-acid-monohydrate` | `food-additives` / `industrial-manufacturing` | Citric Acid Monohydrate \| CAS 5949-29-1 | Citric Acid Monohydrate specification、Citric Acid Monohydrate supplier、CAS 5949-29-1 / 77-92-9 (anhydrous) |
| `trisodium-citrate-dihydrate` | `food-additives` / `industrial-manufacturing` | Trisodium Citrate Dihydrate \| CAS 6132-04-3 | Trisodium Citrate Dihydrate specification、Trisodium Citrate Dihydrate supplier、CAS 6132-04-3 / 68-04-2 (anhydrous) |
| `sodium-bicarbonate` | `food-additives` / `industrial-manufacturing` | Sodium Bicarbonate \| CAS 144-55-8 | Sodium Bicarbonate specification、Sodium Bicarbonate supplier、CAS 144-55-8 |

### 1.3 其余四语页面核心检索表述

| 页 | es | ar | ja | ko |
|---|---|---|---|---|
| home | Proveedor y Exportador de Químicos Básicos en China \| EDO | مورّد ومصدّر مواد كيميائية أساسية في الصين \| EDO | 中国の基礎化学品サプライヤー・輸出 \| EDO | 중국 기초화학품 공급업체·수출 \| EDO |
| products | Lista de productos \| Químicos básicos por aplicación | قائمة المنتجات \| مواد كيميائية أساسية حسب التطبيق | 製品リスト \| 用途別の基礎化学品 | 제품 목록 \| 적용 분야별 기초화학품 |
| industries | Industrias a las que suministramos \| Ocho áreas | القطاعات التي نورّدها \| ثمانية مجالات تطبيق | 供給業界 \| 8つの用途分野 | 공급 산업 \| 8개 적용 분야 |
| guides | Guías de compra y exportación de químicos básicos \| EDO | أدلة شراء وتصدير المواد الكيميائية الأساسية \| EDO | 基礎化学品の調達・輸出ガイド \| EDO | 기초화학품 구매·수출 가이드 \| EDO |
| about | Sobre nosotros \| Proveedor exportador de químicos básicos | من نحن \| مورد ومصدّر مواد كيميائية أساسية | 会社概要 \| 基礎化学品の輸出サプライヤー EDO | 회사 소개 \| 기초화학품 수출 공급업체 EDO |
| quality | Calidad y documentos \| COA, MSDS, TDS a petición | الجودة والمستندات \| شهادة تحليل وورقة سلامة عند الطلب | 品質と書類 \| COA・MSDS・TDS をご請求により提出 | 품질 및 서류 \| COA·MSDS·TDS 요청 시 제출 |
| faq | Preguntas frecuentes \| Muestras, mínimo y exportación | الأسئلة الشائعة \| عينات، حد أدنى، تعبئة، تصدير | よくある質問 \| サンプル・最小発注量・包装・輸出 | 자주 묻는 질문 \| 샘플·최소주문수량·포장·수출 |
| contact | Contacto y consulta \| Solicitar una cotización | اتصل بنا واطلب عرض سعر | お問い合わせ・見積依頼 | 문의 및 견적 요청 |
| privacy | Política de privacidad \| Cómo tratamos los datos de consulta | سياسة الخصوصية \| كيف نتعامل مع بيانات الاستفسار | プライバシーポリシー｜問い合わせデータの取り扱い | 개인정보 처리방침 \| 문의 데이터 처리 방식 |
| feed-additives | Aditivos para alimentación animal | إضافات الأعلاف | 飼料添加物 | 사료 첨가제 |
| food-additives | Aditivos alimentarios | الإضافات الغذائية | 食品添加物 | 식품 첨가제 |
| leather-processing | Curtido de cuero | معالجة الجلود | 皮革処理 | 가죽 가공 |
| industrial-manufacturing | Manufactura industrial | التصنيع الصناعي | 工業製造 | 산업 제조 |
| agriculture | Agricultura | الزراعة | 農業 | 농업 |
| water-treatment | Tratamiento de agua | معالجة المياه | 水処理 | 수처리 |
| aluminum-industry | Industria del aluminio | صناعة الألمنيوم | アルミニウム工業 | 알루미늄 산업 |
| oilfield-drilling | Perforación Petrolera | حفر النفط | 油田掘削 | 유전 시추 |
| 46 个产品页 | nombre del producto + CAS | اسم المنتج + CAS | 製品名 + CAS番号 | 제품명 + CAS 번호 |

> 四语产品名的逐条权威译法见 §4A；此处不另造译名。

## 2. 逐页英文母版文案

> 以下英文全部取自 `content/locales/en.json`。信息层级按区块列出；表内文字可直接上线。

### 2.1 首页 `/`

- **title**：`Chemical Raw Materials Supplier in China | E-DOCHEM`
- **description**：`China-based chemical raw materials supplier. Send your grade and specification; we confirm the grade, export document support and commercial terms at quotation.`
- **H1**：Chemical Raw Materials Supplier & Exporter from China
- **hero.tagline**：Your Spec. Our Standard.
- **主词**：chemical raw materials supplier China

**五语首页 H1（与语言包逐字一致）**

| en | es | ar | ja | ko |
|---|---|---|---|---|
| Chemical Raw Materials Supplier & Exporter from China | Proveedor y Exportador de Materias Primas Químicas desde China | مورّد ومصدّر المواد الخام الكيميائية من الصين | 中国からの化学原料サプライヤー・輸出 | 중국 화학 원료 공급업체·수출 |

**区块 1：首屏**（主张 → 八行业覆盖 → 文件 → 行动入口）

- 副标题：Chemical raw materials in powder and crystalline form, supplied to your specification with export documentation support.
- 主按钮：**Find Products** → `/products/`
- 次按钮：**Request a Quote** → `/contact/`
- WhatsApp：**Chat on WhatsApp** → 打开 WhatsApp 对话

| trust value | label |
|---|---|
| {{site.facts.export_countries}} | Countries and regions we export to |
| {{site.facts.lead_time}} | Lead time after payment (days) |
| {{site.facts.moq_default}} | Typical minimum order quantity |
| {{site.facts.payment_terms}} | Payment terms |

**区块 2：应用行业（8 行业场景卡）**

- 标题：Applications by industry
- 导语：Eight application industries, from food and feed to oilfield drilling. Choose your industry and we confirm the grade against your specification.
- 链接：**See all eight industries** → `/industries/`
| 行业 | 卡片短句 |
|---|---|
| Feed Additives | Mineral nutrition for animal feed |
| Food Additives | Food-grade ingredients and processing aids |
| Leather Processing | Tanning and finishing process chemicals |
| Industrial Manufacturing | Raw materials for industrial processes |
| Agriculture | Nutrients for crop and soil management |
| Water Treatment | Coagulants and flocculants for clean water |
| Aluminium Industry | Process chemicals for aluminium production |
| Oilfield Drilling | Chemicals for drilling fluid systems |

**区块 3：代表性产品**

- 标题：Representative products
- 导语：46 products with CAS, packaging and specification limits. Tell us the grade you buy and we quote against it.
- 链接：**See the full product list** → `/products/`
| 顺序 | slug | order | 显示名 | 行业 |
|---|---|---|---|---|
| 1 | `calcium-formate` | 1 | Calcium Formate | feed-additives |
| 2 | `sodium-formate` | 3 | Sodium Formate | feed-additives / leather-processing / oilfield-drilling |
| 3 | `polyacrylamide-anionic` | 5 | Polyacrylamide (PAM), Anionic | water-treatment / oilfield-drilling |
| 4 | `polyacrylamide-cationic` | 6 | Polyacrylamide (PAM), Cationic | water-treatment / oilfield-drilling |
| 5 | `polyaluminium-chloride` | 7 | Polyaluminium Chloride (PAC) | water-treatment / oilfield-drilling |
| 6 | `sodium-molybdate` | 20 | Sodium Molybdate | agriculture |

**区块：数字信任条（`home.stats`）**


**items**

| value | label |
|---|---|
| 30+ | Countries served |
| 20+ | Years of team experience |
| 150+ | Customers served |
| {{site.facts.annual_capacity}} | Metric tons annual capacity |

**区块：采购价值（`home.value_props`）**

- **h2**：Why buyers work with us


**items**

| title | text | icon |
|---|---|---|
| Export Documentation Support | We support preparation of COA, MSDS / SDS, TDS and standard export documents for the agreed grade. We state what is available at quotation; customs clearance depends on the destination authority and is not guaranteed. | documents |
| Free samples for your lab | Send us your specification and we arrange free samples so your lab can verify the grade before the first order. | samples |
| Flexible MOQ, fast dispatch | One 20GP for most products, 1 MT for sodium molybdate. Most grades are in stock and ship about one week after payment. | supply |

**区块：文件（`home.quality`）**

- **h2**：The paperwork your QA and customs teams ask for

- **intro**：We treat documentation as part of the delivery, not as a follow-up request.

- **cta**：See how we handle documents


**points**

| title | text |
|---|---|
| COA — Certificate of Analysis | Batch-specific results for assay and the impurity parameters in the agreed specification. |
| MSDS / SDS — Safety Data Sheet | Issued on request with your quotation, in the language and format your destination requires. |
| TDS — Technical Data Sheet | Physical properties, specification limits, handling and storage guidance. |
| Invoice, packing list, bill of lading | Standard export documents prepared for each shipment. |

**区块：询盘到发货（`home.process`）**

- **h2**：How an inquiry becomes a shipment


**steps**

| title | text |
|---|---|
| Send your specification | Tell us the product, grade, assay, packaging and destination port. |
| Receive a quotation | We reply with price, MOQ, lead time and the document set available for that grade. |
| Confirm the grade | Samples can be arranged before the first order so your lab can verify the material. |
| Production and packing | Material is prepared against the agreed specification, packed and inspected before loading. |
| Documents and departure | The final document set is issued and sent with the shipment. |

**区块：市场与港口（`home.markets`）**

- **h2**：Where we ship

- **intro**：We export to buyers and distributors across these regions, with regular sailings from four Chinese ports.

- **regions_h3**：Export markets


**regions**

- Europe
- North America
- South America
- Oceania
- Asia
- Middle East
- Central Asia
- Africa

- **ports_h3**：Main loading ports


**ports**

- Shanghai
- Qingdao
- Ningbo
- Tianjin

- **cta**：Discuss your destination and incoterm

**区块：四步规格确认流程（`home.inspection`）**

- 标题：Four steps from your specification to shipment
- 导语：We confirm the details before we quote, so the grade, paperwork and timing match your order.

| 步骤 | title | text |
|---|---|---|
| 1 | Confirm your specification | Grade, assay, packaging and destination port — checked before quotation. |
| 2 | Test a free sample | We arrange free samples so your lab can verify the material against your specification. |
| 3 | Check the document set | COA, MSDS / SDS and TDS confirmed for the agreed grade, with export documents for clearance. |
| 4 | Dispatch on schedule | Most grades are in stock and ship about one week after payment. |

- 按钮：**Send your specification for a quote** → `/contact/`

**区块：常见问题摘录（`home.faq`）**

- **h2**：Common questions

- **cta**：See all questions

**区块：收尾 CTA（`home.cta`）**

- **h2**：Let's talk about your specification

- **text**：Send us the product, grade, quantity and destination port. We reply with price, MOQ, lead time and the document list for that grade.

- **button**：Send your specification

### 2.2 产品中心 `/products/`

- **title**：`Product List | Basic Chemicals by Application`
- **description**：`Browse our basic chemical product list by industry. Each product page shows CAS number, appearance, packaging and specification points.`
- **H1**：Basic chemical product list
- 导语：Products are grouped by application industry. Each product page lists CAS number, appearance, grade and packaging, together with the specification points we confirm before quoting. The HS code and any value shown as pending are confirmed per grade at quotation.

- 行业筛选：8 个行业 + 全部；URL 参数 `?industry=<slug>`。
- 计数模板：`{{count}} products`；空态：No products listed for this industry yet.
- 行内按钮：**View details** → `/products/<slug>/`

| 表头 key | 英文 |
|---|---|
| product | Product |
| cas | CAS No. |
| hs_code | HS Code |
| appearance | Appearance |
| grade | Grade |
| moq | MOQ |
| packaging | Packaging |
| action | Details |

**收尾 CTA**：Looking for a grade that is not listed? — Send us the product name and specification. We will tell you whether we can supply it and quote against your parameters. 按钮 **Send a specification inquiry** → `/contact/`。

### 2.3 应用行业 `/industries/`

- **title**：`Industries We Supply | Eight Application Areas`
- **description**：`Eight industries, one supply route: food additives, feed, leather, industry, agriculture, water treatment, aluminium and oilfield drilling.`
- **H1**：Industries we supply
- 导语：Eight application areas. Each page explains what the chemicals are used for, which products we supply for that use, and which specification points buyers normally confirm first.

| slug | name | intro | 产品数 | 按钮 |
|---|---|---|---|---|
| `feed-additives` | Feed Additives | Acidifiers, preservatives and mineral sources for compound feed, premixes and silage, supplied in the feed grade specified for each product. | 12 | View products for this industry |
| `food-additives` | Food Additives | Acidulants, buffering salts, preservatives and processing aids for beverages, dairy, bakery and confectionery. Food-grade availability is confirmed per product and grade at quotation. | 7 | View products for this industry |
| `leather-processing` | Leather Processing | Bating and deliming acids, tanning salts, dyeing auxiliaries, buffering agents and bleaching chemicals for beamhouse, tanning and finishing operations. | 8 | View products for this industry |
| `industrial-manufacturing` | Industrial Manufacturing | Chloride, oxalate, phosphate and acid salts for chemical feedstocks, surface treatment, de-icing, dust control, refrigeration and general industrial formulations. | 9 | View products for this industry |
| `agriculture` | Agriculture | Water-soluble phosphorus and potassium, chelated iron, trace-element salts, humates and boron for fertiliser formulations, fertigation, foliar feeding and soil programs. | 11 | View products for this industry |
| `water-treatment` | Water Treatment | Coagulants, flocculants, adsorbents and phosphate dispersants for industrial water, drinking water, wastewater and sludge treatment, supplied to the buyer's process specification. | 9 | View products for this industry |
| `aluminum-industry` | Aluminium Industry | Synthetic cryolite and potassium fluoride salts for aluminium electrolysis, casting, brazing and resin-bonded abrasive manufacture. | 3 | View products for this industry |
| `oilfield-drilling` | Oilfield Drilling | Formates, chloride salts, polyacrylamide and polyaluminium chloride supplied to buyer specification for drilling, completion and workover fluid programs. | 8 | View products for this industry |

**收尾 CTA**：Not sure which grade fits your process? — Describe the application and the parameters you need. We will point you to the right product and grade. 按钮 **Ask about an application** → `/contact/`。

### 2.4 行业页（8 页）

#### `/industries/feed-additives/` — Feed Additives

- **title**：`Feed Additives | Acidifiers, Preservatives, Minerals`
- **description**：`Calcium Formate, Sodium Diformate and Dicalcium Phosphate for feed acidification, preservation and mineral nutrition. Limits confirmed at quotation.`
- **H1**：Chemicals for animal feed and premixes
- **name**：Feed Additives
- **intro**：Acidifiers, preservatives and mineral sources for compound feed, premixes and silage, supplied in the feed grade specified for each product.
- **该行业产品（12 条）**：`calcium-formate`、`sodium-formate`、`manganese-sulphate-monohydrate`、`sodium-diformate`、`potassium-diformate`、`calcium-propionate`、`formic-acid`、`ferrous-sulphate-monohydrate`、`zinc-sulphate-monohydrate`、`dicalcium-phosphate`、`calcium-carbonate`、`potassium-sorbate`

**Typical applications**

| title | text |
|---|---|
| Feed acidification | Calcium Formate, sodium and potassium diformate salts and Formic Acid (85%) for feed acidification and pH control, with assay and moisture confirmed by grade. |
| Feed and silage preservation | Calcium Propionate, Potassium Sorbate and Formic Acid (85%) for mould control and feed or silage preservation. |
| Mineral nutrition and premixes | Dicalcium Phosphate, Calcium Carbonate and manganese, ferrous and zinc sulphates for calcium, phosphorus and trace-mineral supplementation. |

**Products for this industry**：The products below are supplied for Feed Additives. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**Why buyers work with us**

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**CTA**：Send us your feed specification — Tell us the assay, particle size and packaging your mill works with. We will quote against them. 按钮 **Request a Feed Additives quote** → `/contact/?industry=feed-additives`。

#### `/industries/food-additives/` — Food Additives

- **title**：`Food Additives | Citric Acid, Citrate, Preservatives`
- **description**：`Citric acid monohydrate, trisodium citrate, potassium sorbate, calcium propionate and sodium bicarbonate for food processing. Grade confirmed at quotation.`
- **H1**：Chemicals for food and beverage processing
- **name**：Food Additives
- **intro**：Acidulants, buffering salts, preservatives and processing aids for beverages, dairy, bakery and confectionery. Food-grade availability is confirmed per product and grade at quotation.
- **该行业产品（7 条）**：`potash-alum`、`calcium-propionate`、`potassium-sorbate`、`sodium-hexametaphosphate`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate`

**Typical applications**

| title | text |
|---|---|
| Beverage and juice processing | Citric acid monohydrate and trisodium citrate dihydrate for acidification and buffering, quoted against your assay and pH. |
| Dairy, bakery and processed foods | Trisodium citrate dihydrate as an emulsifying salt, and sodium bicarbonate for buffering and leavening; confirm the food-grade line you buy against. |
| Preservation, texture and processing aids | Potassium sorbate and calcium propionate for mould control, potash alum and sodium hexametaphosphate for processing and texture. Confirm the grade available for your application at inquiry. |

**Products for this industry**：The products below are supplied for Food Additives. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**Why buyers work with us**

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**CTA**：Tell us the food-grade parameters you need — Send the standard you buy against and the packaging. We will confirm whether we can supply that grade and quote it. 按钮 **Request a Food Additives quote** → `/contact/?industry=food-additives`。

#### `/industries/leather-processing/` — Leather Processing

- **title**：`Leather Chemicals | Bating, Tanning, Dyeing`
- **description**：`Potassium Formate, Potash Alum and Sodium Acetate Trihydrate for bating, tanning and buffering. Oxalic acid and specifications confirmed at quotation.`
- **H1**：Chemicals for leather beamhouse and tanning
- **name**：Leather Processing
- **intro**：Bating and deliming acids, tanning salts, dyeing auxiliaries, buffering agents and bleaching chemicals for beamhouse, tanning and finishing operations.
- **该行业产品（8 条）**：`potassium-formate`、`sodium-formate`、`potash-alum`、`ammonium-chloride`、`formic-acid`、`sodium-acetate-trihydrate`、`oxalic-acid-dihydrate`、`glacial-acetic-acid`

**Typical applications**

| title | text |
|---|---|
| Bating and deliming | Potassium Formate, Sodium Formate and Glacial Acetic Acid for bating, deliming and pH adjustment, quoted against assay and moisture. |
| Tanning and dyeing | Potash Alum, Ammonium Chloride and Formic Acid (85%) for leather tanning, dyeing and related process steps. |
| Bleaching, cleaning and buffering | Oxalic Acid Dihydrate for leather bleaching and cleaning, and Sodium Acetate Trihydrate for buffering, pH adjustment and dyeing support. |

**Products for this industry**：The products below are supplied for Leather Processing. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**Why buyers work with us**

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**CTA**：Send us your leather process requirements — Tell us the assay, form and packaging you work with. We will quote against them. 按钮 **Request a Leather Processing quote** → `/contact/?industry=leather-processing`。

#### `/industries/industrial-manufacturing/` — Industrial Manufacturing

- **title**：`Industrial Chemicals | Chlorides, Oxalates and Salts`
- **description**：`Calcium chloride, sodium chloride, magnesium chloride, sodium hexametaphosphate and potassium tetraoxalate for industrial formulations. Quoted by grade.`
- **H1**：Basic chemicals for industrial manufacture
- **name**：Industrial Manufacturing
- **intro**：Chloride, oxalate, phosphate and acid salts for chemical feedstocks, surface treatment, de-icing, dust control, refrigeration and general industrial formulations.
- **该行业产品（9 条）**：`potassium-tetraoxalate-dihydrate`、`calcium-chloride-dihydrate`、`calcium-chloride-anhydrous`、`sodium-chloride`、`magnesium-chloride-hexahydrate`、`sodium-hexametaphosphate`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate`

**Typical applications**

| title | text |
|---|---|
| Chemical feedstocks and formulations | Sodium Chloride for chlor-alkali and chemical feedstock, Magnesium Chloride Hexahydrate and Sodium Hexametaphosphate for industrial processing, and Citric Acid Monohydrate, Trisodium Citrate Dihydrate and Sodium Bicarbonate for industrial formulations. |
| Surface treatment and finishing | Potassium Tetraoxalate Dihydrate for rust and ink-stain removal, metal polishing, marble finishing and textile mordanting. |
| De-icing, dust control and refrigeration | Calcium Chloride Dihydrate (Type IV, 74%) and Calcium Chloride Anhydrous (Type I, 94%) for de-icing, dust suppression, desiccation, refrigeration and concrete acceleration. |

**Products for this industry**：The products below are supplied for Industrial Manufacturing. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**Why buyers work with us**

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**CTA**：Send us your process specification — Tell us the product, the assay and the packaging your plant uses. We will quote against them. 按钮 **Request an Industrial Manufacturing quote** → `/contact/?industry=industrial-manufacturing`。

#### `/industries/agriculture/` — Agriculture

- **title**：`Agriculture Chemicals | Crop Nutrition and Soil Inputs`
- **description**：`Monopotassium Phosphate (MKP), Magnesium Sulphate Heptahydrate and Borax Decahydrate for fertigation and crop nutrition. Grade confirmed at quotation.`
- **H1**：Fertiliser raw materials and soil nutrients
- **name**：Agriculture
- **intro**：Water-soluble phosphorus and potassium, chelated iron, trace-element salts, humates and boron for fertiliser formulations, fertigation, foliar feeding and soil programs.
- **该行业产品（11 条）**：`manganese-sulphate-monohydrate`、`potassium-carbonate`、`citric-acid-chelated-iron`、`sodium-molybdate`、`zinc-sulphate-monohydrate`、`monopotassium-phosphate`、`magnesium-sulphate-heptahydrate`、`copper-sulphate-pentahydrate`、`potassium-humate`、`sodium-humate`、`borax-decahydrate`

**Typical applications**

| title | text |
|---|---|
| Fertigation and water-soluble nutrition | Monopotassium Phosphate (MKP), Magnesium Sulphate Heptahydrate and Citric Acid Chelated Iron for water-soluble fertiliser, fertigation and foliar nutrition. |
| Trace-element and boron formulations | Manganese, zinc and copper sulphates, Sodium Molybdate and Borax Decahydrate for trace-element and boron fertiliser formulations. |
| Soil and fertiliser formulations | Potassium Humate and Sodium Humate for soil conditioning and fertiliser blends. Potassium Carbonate is also listed for agriculture; confirm the intended formulation and grade at inquiry. |

**Products for this industry**：The products below are supplied for Agriculture. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**Why buyers work with us**

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**CTA**：Tell us the nutrient analysis you need — Send the analysis, particle size and packaging. We will quote against them. 按钮 **Request an Agriculture quote** → `/contact/?industry=agriculture`。

#### `/industries/water-treatment/` — Water Treatment

- **title**：`Water Treatment Chemicals | Coagulants and Adsorbents`
- **description**：`PAC, PAM, aluminium sulphate, ferric chloride, coconut shell activated carbon and sodium hexametaphosphate for coagulation, flocculation and water purification.`
- **H1**：Chemicals for water and wastewater treatment
- **name**：Water Treatment
- **intro**：Coagulants, flocculants, adsorbents and phosphate dispersants for industrial water, drinking water, wastewater and sludge treatment, supplied to the buyer's process specification.
- **该行业产品（9 条）**：`polyacrylamide-anionic`、`polyacrylamide-cationic`、`polyaluminium-chloride`、`aluminium-sulphate`、`ammonium-chloride`、`activated-carbon-coconut-shell`、`ferrous-sulphate-monohydrate`、`ferric-chloride-anhydrous`、`sodium-hexametaphosphate`

**Typical applications**

| title | text |
|---|---|
| Coagulation and flocculation | Polyaluminium Chloride (PAC), Aluminium Sulphate and Ferric Chloride Anhydrous for coagulation, with anionic and cationic polyacrylamide for flocculation and sludge dewatering. |
| Adsorption and purification | Activated Carbon (Coconut Shell) for drinking-water and wastewater purification and for decolourisation of sugar, citric acid and pharmaceuticals. |
| Product selection and grade confirmation | The current range also includes Ammonium Chloride, Ferrous Sulphate Monohydrate and Sodium Hexametaphosphate. Confirm the intended process and grade at inquiry so we can quote against your specification. |

**Products for this industry**：The products below are supplied for Water Treatment. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**Why buyers work with us**

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**CTA**：Send us your dosing requirements — Tell us the plant type, the active content you dose and the destination. We will quote against it. 按钮 **Request a Water Treatment quote** → `/contact/?industry=water-treatment`。

#### `/industries/aluminum-industry/` — Aluminium Industry

- **title**：`Aluminium Industry Chemicals | Cryolite and Fluxes`
- **description**：`Synthetic Cryolite, Potassium Fluoroborate and Potassium Fluoroaluminate for aluminium electrolysis, casting, brazing and resin-bonded abrasives.`
- **H1**：Chemicals for aluminium smelting and processing
- **name**：Aluminium Industry
- **intro**：Synthetic cryolite and potassium fluoride salts for aluminium electrolysis, casting, brazing and resin-bonded abrasive manufacture.
- **该行业产品（3 条）**：`potassium-fluoroborate`、`synthetic-cryolite`、`potassium-fluoroaluminate`

**Typical applications**

| title | text |
|---|---|
| Aluminium electrolysis | Synthetic Cryolite as flux and electrolyte component, quoted against fluorine content and cryolite ratio. |
| Casting and brazing | Potassium Fluoroborate and Potassium Fluoroaluminate as fluxes for aluminium and magnesium casting, brazing and soldering. |
| Resin-bonded abrasives | All three current products are used as active fillers in resin-bonded abrasives; confirm the required assay and particle size at inquiry. |

**Products for this industry**：The products below are supplied for Aluminium Industry. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**Why buyers work with us**

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**CTA**：Send us your flux or bath requirement — Tell us the fluorine content, ratio or assay your process needs. We will quote against it. 按钮 **Request an Aluminium Industry quote** → `/contact/?industry=aluminum-industry`。

#### `/industries/oilfield-drilling/` — Oilfield Drilling

- **title**：`Oilfield Drilling Chemicals | Brines and Polymers`
- **description**：`Potassium Formate, calcium chloride, Potassium Chloride and PAM for drilling and completion fluids. PAC and sodium formate quoted to specification.`
- **H1**：Chemicals for oilfield drilling and fluid operations
- **name**：Oilfield Drilling
- **intro**：Formates, chloride salts, polyacrylamide and polyaluminium chloride supplied to buyer specification for drilling, completion and workover fluid programs.
- **该行业产品（8 条）**：`potassium-formate`、`sodium-formate`、`polyacrylamide-anionic`、`polyacrylamide-cationic`、`polyaluminium-chloride`、`calcium-chloride-dihydrate`、`calcium-chloride-anhydrous`、`potassium-chloride`

**Fluid applications and procurement checks**

| title | text |
|---|---|
| Formate and chloride brines | Potassium Formate, Calcium Chloride Dihydrate (Type IV, 74%), Calcium Chloride Anhydrous (Type I, 94%) and Potassium Chloride for drilling, completion and workover brine formulations. |
| Polyacrylamide in drilling fluids | Anionic and cationic polyacrylamide for oilfield drilling and enhanced-oil-recovery applications, with grade and parameters confirmed at quotation. |
| Product range and order confirmation | The current oilfield range also includes Sodium Formate and Polyaluminium Chloride (PAC). Confirm the intended fluid application, grade, packaging and documents at inquiry. |

**Products for this industry**：The products below are supplied for Oilfield Drilling. Open a product page for the CAS number, appearance, packaging and the specification points we confirm before quoting. The HS code is confirmed with your quotation.

**Why buyers work with us**

| title | text |
|---|---|
| Specification first | We quote against your specification, not against a fixed catalogue grade. Assay, impurity limits, particle size and packaging are confirmed before an order is placed. |
| Documents are part of the delivery | COA, MSDS and TDS are treated as part of the product. We tell you at quotation which documents are available for the grade you are buying. |
| Commercial terms stated up front | Price, MOQ, lead time and payment terms are set out in the quotation so you can compare offers on the same basis. |

**CTA**：Send us your oilfield drilling specification — Tell us the parameters, quantity and destination. We will confirm the grade and documents before quoting. 按钮 **Request an Oilfield Drilling quote** → `/contact/?industry=oilfield-drilling`。

### 2.5 产品页（46 页）

每页 H1 取 `product.<slug>.name`，摘要与用途如下；行业顺序与 `products.json` 完全一致。

| # | slug | 行业 | 产品名（H1） | summary | applications.items[] |
|---|---|---|---|---|---|
| 1 | `calcium-formate` | `feed-additives` | Calcium Formate | White crystalline powder used as a feed acidifier and as an early-strength accelerator in cement and mortar. | Feed acidifier and preservative ／ Early-strength accelerator for cement and mortar ／ Tile adhesive formulation ／ Concrete admixture |
| 2 | `potassium-formate` | `leather-processing` / `oilfield-drilling` | Potassium Formate | White crystalline powder or flakes for drilling fluids, de-icing, cement acceleration, leather bating and fertiliser. | Oilfield drilling and completion fluids ／ Environmentally friendly de-icing agent ／ Cement slurry accelerator ／ Leather bating ／ Foliar fertiliser |
| 3 | `sodium-formate` | `feed-additives` / `leather-processing` / `oilfield-drilling` | Sodium Formate | White powder, crystals or granules for formic and oxalic acid production, leather bating and dyeing. | Raw material for formic acid, oxalic acid and sodium hydrosulphite ／ Leather bating acid ／ Reducing agent in dyeing and printing ／ Heavy-metal precipitation |
| 4 | `potassium-tetraoxalate-dihydrate` | `industrial-manufacturing` | Potassium Tetraoxalate Dihydrate | White crystals used for rust and ink-stain removal, metal polishing, marble finishing and as a pH reference. | Rust and ink-stain removal ／ Metal polishing ／ Marble finishing ／ pH reference substance ／ Mordant in textile finishing |
| 5 | `polyacrylamide-anionic` | `water-treatment` / `oilfield-drilling` | Polyacrylamide (PAM), Anionic | Anionic white granules or powder, 12 million molecular weight, for wastewater flocculation and sludge dewatering. | Municipal and industrial wastewater flocculation ／ Sludge dewatering ／ Paper retention and strength aid ／ Oilfield drilling and enhanced oil recovery ／ Mineral processing |
| 6 | `polyacrylamide-cationic` | `water-treatment` / `oilfield-drilling` | Polyacrylamide (PAM), Cationic | Cationic white granules or powder, 40% ionicity, for wastewater flocculation, sludge dewatering and paper retention. | Municipal and industrial wastewater flocculation ／ Sludge dewatering ／ Paper retention and strength aid ／ Oilfield drilling and enhanced oil recovery ／ Mineral processing |
| 7 | `polyaluminium-chloride` | `water-treatment` / `oilfield-drilling` | Polyaluminium Chloride (PAC) | Yellow to brownish-yellow powder used as a coagulant in water and wastewater treatment and paper sizing. | Industrial water and wastewater treatment ／ Sludge conditioning ／ Paper sizing and retention ／ Textile effluent decolourisation |
| 8 | `potassium-fluoroborate` | `aluminum-industry` | Potassium Fluoroborate | White powder or crystals used as a flux in aluminium casting, brazing and as an abrasive filler. | Flux in aluminium and magnesium casting ／ Brazing and soldering flux ／ Active filler for resin-bonded abrasives ／ Raw material for boron trifluoride |
| 9 | `synthetic-cryolite` | `aluminum-industry` | Synthetic Cryolite | White powder used as a flux in aluminium electrolysis, an abrasive filler and an opacifier for enamels and glass. | Flux in aluminium electrolysis ／ Active filler for resin-bonded abrasives ／ Opacifier for enamels and glass ／ Mould powder for casting ／ Welding flux |
| 10 | `potassium-fluoroaluminate` | `aluminum-industry` | Potassium Fluoroaluminate | White or light grey powder used as a brazing flux for aluminium alloys and as a filler in grinding wheels. | Brazing flux for aluminium and aluminium alloys ／ Active filler for resin-bonded grinding wheels ／ Friction materials ／ Glass and ceramics |
| 11 | `manganese-sulphate-monohydrate` | `feed-additives` / `agriculture` | Manganese Sulphate Monohydrate | Slightly pink crystalline powder used as a manganese source in animal feed and as a micronutrient fertiliser. | Feed additive — manganese source ／ Micronutrient fertiliser ／ Raw material for electrolytic manganese and other manganese salts ／ Catalyst and drier |
| 12 | `potassium-carbonate` | `agriculture` | Potassium Carbonate | White granules or powder used in optical and electronic glass, potassium salts, pharmaceuticals and fertilisers. | Optical glass and electronic glass ／ Raw material for potassium salts, pharmaceuticals and pesticides ／ Carbon dioxide absorption ／ Rubber additives ／ Food additive (separate grade) |
| 13 | `calcium-chloride-dihydrate` | `industrial-manufacturing` / `oilfield-drilling` | Calcium Chloride Dihydrate (Type IV, 74%) | White to off-white flakes, 74% CaCl₂, used for de-icing, dust suppression, desiccation and refrigeration brine. | Road and runway de-icing ／ Dust suppression ／ Desiccant and dehydrating agent ／ Refrigeration, ice-making and oilfield brines ／ Concrete accelerator and antifreeze |
| 14 | `calcium-chloride-anhydrous` | `industrial-manufacturing` / `oilfield-drilling` | Calcium Chloride Anhydrous (Type I, 94%) | White granules, powder or lumps, 94% CaCl₂, used for de-icing, dust suppression and as a desiccant. | Road and runway de-icing ／ Dust suppression ／ Desiccant and dehydrating agent ／ Refrigeration, ice-making and oilfield brines ／ Concrete accelerator and antifreeze |
| 15 | `citric-acid-chelated-iron` | `agriculture` | Citric Acid Chelated Iron | Green to reddish-brown powder used as an iron source in water-soluble and foliar fertilisers. | Water-soluble fertiliser and foliar feed iron source ／ Correction of iron chlorosis in citrus, grape and vegetables ／ Hydroponic nutrient solution ／ Soil application |
| 16 | `aluminium-sulphate` | `water-treatment` | Aluminium Sulphate | White to light yellow flakes, granules or powder used for water coagulation, paper sizing and textile dyeing. | Drinking-water and wastewater coagulation ／ Paper rosin sizing and retention ／ Fire-fighting foam concentrates ／ Titanium dioxide and catalyst manufacture ／ Textile dyeing and printing |
| 17 | `potash-alum` | `leather-processing` / `food-additives` | Potash Alum | Colourless or white crystals for water clarification, paper sizing, textile mordant, leather tanning and food use. | Water clarification and decolourisation ／ Paper rosin sizing ／ Mordant in textile dyeing and printing ／ Leather tanning ／ Food additive (food-grade line) |
| 18 | `ammonium-chloride` | `leather-processing` / `water-treatment` | Ammonium Chloride | White crystals used in dry-cell batteries, metal treatment, soldering flux, fertiliser, dyeing and leather processing. | Zinc-carbon battery electrolyte ／ Galvanising and metal surface treatment ／ Flux for soldering and tinning ／ Ammonium chloride fertiliser (agricultural grade) ／ Dyeing and leather processing |
| 19 | `activated-carbon-coconut-shell` | `water-treatment` | Activated Carbon (Coconut Shell) | Black granules or powder used for water purification, decolourisation, air purification and gold recovery. | Drinking-water and wastewater purification ／ Decolourisation of sugar, citric acid and pharmaceuticals ／ Air and gas purification ／ Gold recovery from cyanide leach liquor ／ Solvent recovery and catalyst support |
| 20 | `sodium-molybdate` | `agriculture` | Sodium Molybdate | White crystalline sodium molybdate dihydrate with assay ≥ 99 % and molybdenum ≥ 39.3 %, for agricultural and industrial use. | Molybdenum micronutrient fertiliser ／ Trace-element supplement in compound fertilisers ／ Industrial catalysts ／ Pigments and ceramic colourants ／ Metal surface treatment |
| 21 | `sodium-diformate` | `feed-additives` | Sodium Diformate | Feed-grade acidifier and preservative for poultry and weaned piglets, supplied to NYSL-1016-2026 specification. | Feed acidifier and preservative ／ Gut pH regulation for broilers and layers ／ Acidifier for weaned piglet diets ／ Mould and bacterial control in feed |
| 22 | `potassium-diformate` | `feed-additives` | Potassium Diformate | Non-antibiotic growth-promoting acidifier for swine and poultry feed, at least 98% on a dry basis. | Non-antibiotic growth promoter alternative ／ Feed acidifier for piglets and poultry ／ Reduction of E. coli and Salmonella in the gut ／ Feed preservation and mould control |
| 23 | `calcium-propionate` | `feed-additives` / `food-additives` | Calcium Propionate | Feed and food preservative that inhibits mould in feed, silage and grain, conforming to GB 1886.356-2022. | Feed preservative and mould inhibitor ／ Silage and grain storage protection ／ Bakery and processed-food preservative (E282) ／ Calcium source in animal nutrition |
| 24 | `formic-acid` | `feed-additives` / `leather-processing` | Formic Acid (85%) | Feed-grade formic acid 85% to NY/T 930-2006, used as an acidifier and preservative in feed and silage. | Feed acidifier and preservative ／ Silage preservation and pH reduction ／ Leather tanning and dyeing processes ／ Raw material for formate salts and organic synthesis |
| 25 | `ferrous-sulphate-monohydrate` | `feed-additives` / `water-treatment` | Ferrous Sulphate Monohydrate | Feed-grade iron supplement with at least 91.3% FeSO4·H2O and 30.0% Fe, to GB 34465-2017. | Iron supplement in animal feed ／ Prevention of iron-deficiency anaemia in livestock ／ Trace-mineral premix formulation ／ Iron fertiliser for soil and foliar application |
| 26 | `zinc-sulphate-monohydrate` | `feed-additives` / `agriculture` | Zinc Sulphate Monohydrate | Feed-grade zinc supplement with at least 94.7% ZnSO4·H2O and 34.5% Zn, to GB/T 25865-2010. | Zinc supplement in animal feed ／ Trace-mineral premix formulation ／ Zinc fertiliser for crops and foliar feeding ／ Raw material for chelated zinc products |
| 27 | `dicalcium-phosphate` | `feed-additives` | Dicalcium Phosphate | Feed-grade calcium and phosphorus supplement, Type I to GB 22549-2017, with controlled fluorine and heavy metals. | Calcium and phosphorus supplement in feed ／ Mineral source for poultry and swine diets ／ Bone and eggshell formation support ／ Premix and compound-feed formulation |
| 28 | `calcium-carbonate` | `feed-additives` | Calcium Carbonate | Feed-grade calcium source with at least 98.0% CaCO3 on a dry basis, with contaminant limits controlled to feed hygiene requirements. | Calcium supplement in animal feed ／ Limestone flour for layer and poultry diets ／ Mineral filler in feed premixes ／ pH and calcium adjustment in feed formulation |
| 29 | `potassium-sorbate` | `feed-additives` / `food-additives` | Potassium Sorbate | Preservative for feed and food, 98.0–101.0% on a dry basis to GB 1886.39-2015, inhibiting mould and yeast. | Feed preservative against mould and yeast ／ Food preservative for bakery and beverages (E202) ／ Shelf-life extension in moist feed and pet food ／ Preservative in dairy and processed foods |
| 30 | `sodium-acetate-trihydrate` | `leather-processing` | Sodium Acetate Trihydrate | Leather buffering, pH control and dyeing support, with specification and packing confirmed at quotation. | Leather buffering and pH adjustment ／ Dyeing and finishing auxiliary |
| 31 | `oxalic-acid-dihydrate` | `leather-processing` | Oxalic Acid Dihydrate | Premium-grade oxalic acid dihydrate for leather bleaching and surface treatment, at least 99.6% assay. | Leather bleaching and cleaning ／ Surface treatment and rust removal |
| 32 | `glacial-acetic-acid` | `leather-processing` | Glacial Acetic Acid | Type I glacial acetic acid for leather deliming and pH adjustment, at least 99.8% assay. | Leather deliming and pH adjustment ／ Dyeing and chemical processing auxiliary |
| 33 | `ferric-chloride-anhydrous` | `water-treatment` | Ferric Chloride Anhydrous | Type II anhydrous ferric chloride for industrial water and wastewater treatment, supplied to GB/T 1621-2023. | Coagulation for industrial water treatment ／ Wastewater treatment and sludge conditioning |
| 34 | `monopotassium-phosphate` | `agriculture` | Monopotassium Phosphate (MKP) | Fertilizer-grade MKP for water-soluble nutrients, with at least 51.0% water-soluble P₂O₅ and 33.8% K₂O. | Water-soluble fertilizer and fertigation ／ Phosphorus and potassium crop nutrition |
| 35 | `magnesium-sulphate-heptahydrate` | `agriculture` | Magnesium Sulphate Heptahydrate | Agricultural magnesium sulphate heptahydrate with water-soluble Mg and S declared to GB/T 26568-2011. | Magnesium and sulphur crop nutrition ／ Water-soluble fertilizer and fertigation |
| 36 | `copper-sulphate-pentahydrate` | `agriculture` | Copper Sulphate Pentahydrate | Copper sulphate pentahydrate for agricultural nutrient formulations, with assay and copper content confirmed per lot. | Copper micronutrient for crop nutrition ／ Copper source for fertilizer formulations |
| 37 | `potassium-humate` | `agriculture` | Potassium Humate | Mineral-source potassium humate, a complex organic mixture, with soluble humic acid and K₂O declared per lot. | Soil conditioning and fertilizer formulations ／ Potassium and humic-acid source for crop programs |
| 38 | `sodium-humate` | `agriculture` | Sodium Humate | Mineral-source sodium humate, a complex organic mixture, with soluble humic acid and insolubles declared per lot. | Soil conditioning and fertilizer formulations ／ Sodium humate source for agricultural blends |
| 39 | `borax-decahydrate` | `agriculture` | Borax Decahydrate | Sodium tetraborate decahydrate for boron nutrient formulations, distinct from disodium octaborate tetrahydrate. | Boron source for fertilizer formulations ／ Boron micronutrient for crop nutrition |
| 40 | `sodium-chloride` | `industrial-manufacturing` | Sodium Chloride | Refined dry industrial salt for chlor-alkali and general industrial processing, supplied separately from food-grade salt. | Chlor-alkali and chemical feedstock ／ General industrial processing and formulations |
| 41 | `magnesium-chloride-hexahydrate` | `industrial-manufacturing` | Magnesium Chloride Hexahydrate | White-flake magnesium chloride hexahydrate for industrial processing, with MgCl₂ content stated on an anhydrous-salt basis. | Magnesium source for industrial processing ／ Industrial formulations and auxiliary materials |
| 42 | `potassium-chloride` | `oilfield-drilling` | Potassium Chloride | Type I industrial potassium chloride for oilfield drilling, completion and workover brines, with K₂O declared per lot. | Oilfield drilling and completion brines ／ Workover fluids and potassium-salt formulations |
| 43 | `sodium-hexametaphosphate` | `water-treatment` / `food-additives` / `industrial-manufacturing` | Sodium Hexametaphosphate | White powder or granules for scale inhibition and dispersing. Food use is supplied from a separate food-grade line. | Scale and corrosion inhibition in cooling water and boilers ／ Dispersant in ceramics, drilling mud and paper coating ／ Sequestrant in textile processing ／ Food additive (separate food-grade line) |
| 44 | `citric-acid-monohydrate` | `food-additives` / `industrial-manufacturing` | Citric Acid Monohydrate | Colourless or white crystals for beverages, detergents and metal descaling. Food use needs a separate food-grade line. | Acidulant in beverages, confectionery and preserves ／ Chelating and buffering agent in detergents and cleaners ／ Descaling and passivation of metal surfaces ／ Pharmaceutical and cosmetic formulation ／ Concrete retarder |
| 45 | `trisodium-citrate-dihydrate` | `food-additives` / `industrial-manufacturing` | Trisodium Citrate Dihydrate | White crystalline powder or granules used as a buffering agent in beverages, dairy and processed cheese. | Buffering agent in beverages and dairy ／ Emulsifying salt in processed cheese ／ Chelating and builder agent in detergents ／ Rust and scale removal ／ Photography, electroplating and pharmaceutical formulation |
| 46 | `sodium-bicarbonate` | `food-additives` / `industrial-manufacturing` | Sodium Bicarbonate | White crystalline powder for food, feed and industrial use. Food and feed uses come from separate grade lines. | Food leavening and buffering (food-grade line) ／ Animal feed supplement (feed-grade line) ／ Flue-gas desulphurisation ／ Detergent and personal-care products ／ Pharmaceutical antacid |

**产品页共用区块与渲染规则**

- 属性速览：Appearance / Grade / CAS No. / Chemical formula / Molecular weight / Standard / MOQ / Packaging / Shelf life；HS 因 46 条全待确认而隐藏。
- 规格表：`dict.spec_item[specs[].item]` + `specs[].value`（或本地化 `spec_value`）+ `specs[].method`；空规格数组则整块不渲染。
- 应用：使用上表 `applications.items[]`，不额外扩写未归属行业用途。
- 食品用途等级线：归属 `food-additives` 的产品按报价确认对应食品级等级线；`summary` 已声明独立等级线的产品按该口径表述，工业级限值不得冒充食品级。
- 文件：46 条 `documents[]` 均为空，只显示 `documents.available_on_request`，不输出空下载卡。
- 相关产品：与当前产品任一行业交集的其他 published 产品，按共同行业数降序、`order` 升序取前 4，排除自身。
- CTA：取各产品 `product.<slug>.cta`，跳转 `/contact/?product=<slug>` 并预选产品。

### 2.6 关于我们 `/about/`

- **title**：`About Us | Experienced Basic Chemical Supplier & Exporter`
- **description**：`Trading supplier of basic chemicals with close to 20 years of team sales and export experience. Spec-first quoting, COA/MSDS/TDS, four loading ports.`
- **H1**：Experience behind every shipment

- **intro**：Our team brings close to 20 years of hands-on experience in basic chemical sales and export. We use that experience to answer the questions buyers actually ask first: will the grade match my specification, will the documents clear customs, and will the shipment arrive as agreed.


**story**

- **h2**：Nearly 20 years in the market, applied to your order


**paragraphs**

- EDO is a trading supplier of powder and crystalline basic chemicals, not a manufacturer. What we bring to a buyer is not a factory floor but nearly 20 years of hands-on experience in selling and exporting these products — knowing which grade fits which process, which specification points decide acceptance, and which documents an importing country will ask for.
- That experience matters most where it reduces your risk. Before we quote, we confirm the assay, impurity limits, particle size and packaging you actually need, so the offer is built on your specification rather than a catalogue grade. We tell you which of COA, MSDS and TDS are available for that grade, and we set out price, MOQ, lead time and payment terms in writing so you can compare offers on the same basis.
- We supply for eight application areas — food additives, animal feed, leather, industrial manufacture, agriculture, water treatment, aluminium and oilfield drilling — and ship mainly from Shanghai, Qingdao, Ningbo and Tianjin. If a figure or document is not yet confirmed, we say so and confirm it at quotation. We would rather answer a hard question early than surprise you after an order is placed.



**facts**

- **h2**：Supply at a glance


**items**

| value | label |
|---|---|
| {{site.facts.export_countries}} | Countries and regions served |
| {{site.facts.annual_capacity}} | Annual capacity (tonnes) |
| {{site.facts.employees}} | Employees |
| {{site.facts.main_ports}} | Main loading ports |
| {{site.facts.incoterms}} | Incoterms supported |



**capabilities**

- **h2**：What buyers ask us before ordering


**items**

| title | text |
|---|---|
| Will the grade match my process? | Nearly 20 years of product experience lets us narrow down the right grade and confirm assay, impurities and particle size against your specification before we quote — not after a rejected sample. |
| Will the documents pass customs? | We tell you up front which COA, MSDS and TDS are available for the grade, and prepare the export document set to the destination's requirements. |
| Can you deliver on the agreed date? | Most items are ex-stock, with shipment around one week after payment. We ship from Shanghai, Qingdao, Ningbo and Tianjin under EXW, FOB, CFR or CIF, and state the lead time in the quotation. |
| Who do I deal with if something needs sorting? | You work directly with the people who know the products and the export paperwork — no call-centre hand-offs. We are a trading supplier, and we say plainly what we can and cannot document. |



**markets**

- **h2**：Markets we serve


**items**


**items 1 · 1**

- **region**：East Asia


**countries**

- Japan
- South Korea

- **text**：Buyers who compare specification detail and document formats closely.


**items 2 · 2**

- **region**：South Asia


**countries**

- Bangladesh
- Pakistan

- **text**：Feed, agriculture and industrial buyers working on container-load volumes.


**items 3 · 3**

- **region**：Southeast Asia


**countries**

- Philippines
- Vietnam
- Indonesia
- Thailand
- Singapore

- **text**：Importers and distributors supplying feed, water treatment and industrial users.


**items 4 · 4**

- **region**：Oceania


**countries**

- Australia
- New Zealand

- **text**：Agriculture, water treatment and industrial buyers on mixed-container orders.


**items 5 · 5**

- **region**：Europe & Turkey


**countries**

- United Kingdom
- Germany
- Turkey

- **text**：Buyers with documentation, labelling and registration requirements to satisfy.


**items 6 · 6**

- **region**：Middle East


**countries**

- Saudi Arabia

- **text**：Importers and distributors supplying water treatment, agriculture and industrial users across the region.


**items 7 · 7**

- **region**：Africa


**countries**

- Tanzania

- **text**：Buyers sourcing for agriculture, water treatment and industrial applications.


**items 8 · 8**

- **region**：Americas


**countries**

- Brazil
- Mexico

- **text**：Feed, agriculture, leather and industrial buyers working on container-load volumes.




**cta**

- **h2**：Start with your specification

- **text**：Send us the product, grade, quantity and destination. You will get a quotation built on your specification, with the document set available for that grade.

- **button**：Request a quotation



**founder**

- **eyebrow**：FOUNDER'S PROFILE

- **h2**：Mr Wang — Twenty Years at the Trading Table

- **quote**：A chemical order is not won by the lowest price on a sheet. It is won when the grade arrives, the documents clear, and the buyer never has to chase an answer.


**paragraphs**

- For close to 20 years, Mr Wang has lived on the buying and selling side of basic chemicals — exporting powder and crystalline grades to Australia, Thailand, Indonesia, Germany, the Middle East, Mexico and Singapore. He has seen what separates a smooth shipment from a stalled one: not a glossy catalogue, but getting the specification, the paperwork and the port details right before the order is confirmed.
- Those markets do not play by one rule. A feed buyer in Southeast Asia checks assay and impurity limits; a European importer verifies documentation and labelling before the container is even booked; a Middle Eastern distributor needs a document set that clears customs on the first submission. Working across all of them taught him to read a buyer's real requirement — not just the product name on an inquiry.
- He founded EDO to put that judgement directly in front of buyers. There are no layers of account managers between you and the person who knows your grade: Mr Wang confirms the specification, states plainly which COA, MSDS and TDS can be supplied, and stays accountable from the first quotation to the final bill of lading. EDO is a trading supplier, not a manufacturer — and that focus lets him give one clear answer: the right grade, the right documents, on the agreed date.


**principles**

- Specification before price.
- Documents before dispatch.
- One accountable contact from inquiry to delivery.

- **signature**：Mr Wang · Founder, EDO · Close to 20 years in basic chemical import & export


### 2.7 质量与文件 `/quality/`

- **title**：`Quality & Documents | COA, MSDS, TDS on Request`
- **description**：`See which documents we can provide with each shipment: certificate of analysis, safety data sheet, technical data sheet, packing list and origin certificate.`
- **H1**：Documents and specification control

- **intro**：Buyers of basic chemicals judge a supplier by the specification and the paperwork. This page sets out which documents we can provide and how specification values are confirmed.


**certifications**

- **h2**：Certification and registration

- **intro**：Certification and registration requirements differ by product and by market, so we do not list certifications on this site as a general claim. Tell us what your market requires — for example a food additive registration, a feed additive registration or a REACH-related requirement — and we will confirm what is available for the product you are buying.



**testing**

- **h2**：How specification values are confirmed


**items**

| title | text |
|---|---|
| Assay and active content | The main component content, expressed on the basis the buyer uses. |
| Moisture and loss on drying | Important for products that cake or react with water. |
| Impurity limits | Chloride, sulfate, iron, heavy metals and other limits set by the application or the destination. |
| Particle size and bulk density | Affecting flow, dosing, dissolution and blending behaviour. |



**documents**

- **h2**：Documents we can provide


**items**

| title | text |
|---|---|
| COA — Certificate of Analysis | Batch-specific results for assay and the impurity parameters in the agreed specification. |
| MSDS / SDS — Safety Data Sheet | Issued on request with your quotation, in the language and format the destination requires. |
| TDS — Technical Data Sheet | Physical properties, specification limits, handling and storage guidance. |



**traceability**

- **h2**：From inquiry to document set

- **text**：The specification is agreed before production or allocation, so the documents issued at shipment match what was ordered.



**cta**

- **h2**：Ask which documents come with your grade

- **text**：Tell us the product and destination, and we will confirm the document set available for that grade.

- **button**：Ask about documents


### 2.8 选购与出口指南 `/guides/`

- **title**：`Basic Chemicals Buying & Export Guides | EDO`
- **description**：`Practical guides to specifying grades, export documents and packaging for basic chemical imports from China. MOQ from 1 MT, COA / MSDS / TDS provided.`
- **H1**：Basic chemicals buying and export guides

- **intro**：Short, practical guides to help buyers specify the right grade, prepare import documents and plan packaging. Where a value depends on the product or order, we confirm it in the quotation.

- **toc_label**：On this page

- **faq_h2**：Common commercial questions


**articles**


**articles 1 · 1. How to specify the grade you need**

- **slug**：specify-grade

- **title**：1. How to specify the grade you need

- **intro**：A clear specification lets us quote the right material the first time. Send these points with your inquiry:


**points**

| title | text |
|---|---|
| Product and CAS number | Name the product and, if you have one, the CAS number so there is no ambiguity about the chemical. |
| Assay and impurity limits | State the main content percentage and any limits that matter to your process, such as chloride, sulfate, iron or heavy metals. |
| Physical form and particle size | Confirm powder, crystals or flakes, and the sieve or particle-size range your dosing or blending equipment needs. |
| Packaging and destination | Give the bag or drum type, whether palletised, and the destination port so we can confirm packing and shipping. |


**articles 2 · 2. Export documents for basic chemicals**

- **slug**：export-documents

- **title**：2. Export documents for basic chemicals

- **intro**：Buyers and customs teams usually ask for the same core document set. We prepare it for the agreed grade:


**points**

| title | text |
|---|---|
| COA — Certificate of Analysis | Batch-specific test results for assay and the agreed impurity parameters, issued for the material actually shipped. |
| MSDS / SDS — Safety Data Sheet | Issued in the language and format your destination requires, for example an EU-format SDS. |
| TDS — Technical Data Sheet | Physical properties, specification limits and handling and storage guidance. |
| Shipment documents | Commercial invoice, packing list, bill of lading and certificate of origin; any extra destination documents are confirmed at inquiry. |


**articles 3 · 3. Packaging and minimum order quantity**

- **slug**：packaging-moq

- **title**：3. Packaging and minimum order quantity

- **intro**：Packaging is chosen for the chemistry of the product and the way it is handled at destination.


**points**

| title | text |
|---|---|
| Standard packaging | 25 kg and 50 kg bags, lined bags for moisture-sensitive products, and 25 kg drums. Palletised and full-container loading can be arranged. |
| Minimum order quantity | Our standard MOQ is one 20GP container. Sodium molybdate is available from 1 MT; check each product page for its stated MOQ. |
| Lead time | Most products are in stock and ship about one week after payment. Custom grades or packaging are confirmed in the quotation. |
| Samples before ordering | Free samples are available for testing so your laboratory can verify the grade before the first order. |



**faq**

| q | a |
|---|---|
| What is the MOQ for sodium molybdate compared with other products? | Sodium molybdate can be ordered from 1 MT. Our standard MOQ for other products is one 20GP container. The final MOQ is confirmed in the quotation for your grade. |
| Can I get a COA and SDS before placing a first order? | Yes. COA, MSDS / SDS and TDS are prepared for the agreed grade and provided with your quotation or on request. Tell us the language and format your destination requires. |
| How long does delivery take to Europe or the Middle East? | Most products are in stock and leave our loading port about one week after payment. Sea transit time then depends on the destination port; we confirm the shipping route and lead time in the quotation. |


**cta**

- **h2**：Ready to send your specification?

- **text**：Send the product, grade, quantity and destination port. We will reply with a quotation and the document list for that grade.

- **button**：Request a quotation


### 2.9 FAQ `/faq/`

- **title**：`FAQ | Samples, MOQ, Packaging, Export Terms`
- **description**：`Answers on samples, COA and MSDS, minimum order quantity, packaging, payment, lead time and export markets for our basic chemical products.`
- **H1**：Frequently asked questions

- **intro**：The questions buyers ask most often about samples, documents, commercial terms and export. Where a figure depends on the product or the order, we confirm it in the quotation.


**items**

| q | a |
|---|---|
| Can you supply samples? | Yes. Samples can be arranged for grade verification before a first order. Sample quantity, cost and dispatch time are confirmed at inquiry. Tell us the grade you want and the address the sample should go to. Our standard sample policy: free samples are available for testing. |
| Do you provide a certificate of analysis (COA)? | Yes. A certificate of analysis is issued per batch against the specification we quote. If you need a specific format, or a third-party laboratory report instead of our own, tell us at inquiry. Third-party testing is arranged at the buyer's request and cost. |
| Do you provide an MSDS or SDS? | Yes, on request. A safety data sheet is issued with your quotation for the grade you are buying. Tell us the language and the format your destination requires, for example an EU-format SDS, so we can send the right version. |
| What is your minimum order quantity? | Our standard MOQ is one 20GP container. Selected products are available in smaller quantities — the product page states the MOQ for each item. We confirm the final MOQ in the quotation, together with price and lead time. |
| What packaging do you offer? | Standard options include 25 kg and 50 kg bags, lined bags for moisture-sensitive products, and 25 kg drums. Palletised and full-container arrangements are available. Packaging is agreed before order confirmation. |
| What payment terms do you accept? | Commonly used export terms such as T/T and L/C can be discussed. The final terms depend on the order value, the destination and our mutual agreement. |
| What are your lead times? | Lead time depends on the product, the quantity and the packaging, and on whether the material is in stock or produced to order. Most products are in stock and ship within about a week after payment is received. We state the lead time in the quotation and update you if it changes. |
| Which countries do you export to? | We work with buyers in East Asia, the Middle East, South America, Europe and Oceania. Tell us your destination port and we will confirm the shipping route, the documents and any destination requirements. |
| Can you supply a custom grade or specification? | Yes. Send us the specification you need, including assay, impurity limits, particle size and packaging. We will tell you whether we can meet it and quote against it. Custom grades may affect MOQ and lead time. |
| Which export documents can you provide? | Standard export documents include a commercial invoice, packing list, bill of lading, certificate of origin and the product documents (COA, MSDS, TDS) issued for the grade you buy. Additional documents required by the destination are confirmed at inquiry. |
| Are your products certified (ISO, HACCP, Halal, Kosher, REACH)? | Certification depends on the product and the grade. We do not make general certification claims on this site. Tell us which certification or registration your market requires and we will confirm what is available for that product. |
| Do you sell directly or through distributors? | Both. We supply end users and distributors. If you are a distributor, tell us the market you cover and the volume you expect, and we will discuss terms. If you are an end user, we can quote directly. |


**cta**

- **h2**：Still have a question?

- **text**：Send it through the inquiry form. If it concerns a specific product, include the grade and destination so we can answer precisely.

- **button**：Ask a question


### 2.10 联系询盘 `/contact/`

- **title**：`Contact & Inquiry | Request a Quotation`
- **description**：`Send us the product, grade and quantity you need. We reply with a quotation covering price, MOQ, lead time and the documents available for that grade.`
- **H1**：Send us your specification

- **intro**：Tell us the product, grade, quantity and destination. We reply with a quotation covering price, MOQ, lead time and the document set available for that grade.


**form**

- **name**：Your name

- **company**：Company

- **country**：Country

- **email**：Email

- **phone_or_whatsapp**：Phone or WhatsApp

- **product**：Product

- **quantity**：Quantity

- **grade_or_spec**：Grade or specification

- **message**：Message

- **consent**：I agree that {{site.brand.legal_name}} may contact me regarding this inquiry. See our {{link:privacy}}.

- **honeypot_label**：Leave this field empty

- **product_placeholder**：Select a product

- **quantity_placeholder**：e.g. 25 MT

- **grade_or_spec_placeholder**：e.g. feed grade, assay on request

- **message_placeholder**：Destination port, packaging preference, documents required, and anything else we should know.

- **quantity_hint**：An approximate quantity is enough for a first quotation.

- **grade_or_spec_hint**：If you have a specification or a COA from a previous supplier, describe the key parameters.

- **submit**：Send inquiry

- **submitting**：Sending…

- **required_mark**：*

- **optional_mark**：(optional)

- **product_none**：No product selected

- **success**：Thank you. Your inquiry has been sent. We will reply by email.

- **error_generic**：The form service could not process your inquiry. Please try again, or contact us by email.

- **error_network**：Your inquiry could not be sent because the connection failed. Please check your connection and try again.

- **error_validation**：Please check the highlighted fields and try again.

- **error_rejected**：Your inquiry was not accepted. Please review the form and try again, or contact us by email.

- **error_rate_limit**：You have already sent an inquiry recently. Please wait a minute before sending another.

- **error_honeypot**：Thank you. Your inquiry has been sent.

- **error_too_fast**：Please take a moment to complete the form, then send it again.

- **error_name**：Please enter your name (2–80 characters).

- **error_company**：Please enter your company name (2–120 characters).

- **error_country**：Please enter your country (2–60 characters).

- **error_email**：Please enter a valid email address.

- **error_phone**：Please enter a valid phone number, or leave the field empty.

- **error_message**：Please enter a message of at least 10 characters.

- **error_consent**：Please confirm that we may contact you regarding this inquiry.

- **send_another**：Send another inquiry



**channels**

- **h2**：Other ways to reach us

- **email_label**：Email

- **phone_label**：Phone

- **whatsapp_label**：WhatsApp

- **address_label**：Address

- **hours_label**：Business hours

- **hours_value**：[TBD]

- **response_note**：Inquiries are answered by email. We confirm the response time for your inquiry.

- **wechat_label**：WeChat



**next_steps**

- **h2**：What happens after you send


**items**

| title | text |
|---|---|
| We read your specification | We check which grade fits the parameters you sent. |
| We send a quotation | Price, MOQ, lead time and the document set available for that grade. |
| We arrange samples and shipping | Samples before the first order if you need them; documents and shipping confirmed at order confirmation. |



**context**

- **product_template**：Inquiring about: {{product}}

- **industry_template**：Industry: {{industry}}


### 2.11 隐私政策 `/privacy/`

- **title**：`Privacy Policy | How We Handle Inquiry Data`
- **description**：`What personal data we collect through the inquiry form, why we collect it, how long we keep it, which processors are involved and what rights you have.`
- **H1**：Privacy Policy

- **intro**：This policy explains what personal data we collect through the inquiry form, why we collect it, how long we keep it and what rights you have.


**sections**


**sections 1 · 1**

- **h2**：Data we collect


**paragraphs**

- When you submit the inquiry form, we collect the name, company, country and email address you enter, and, if you provide them, your phone or WhatsApp number, the product, quantity, grade or specification, and the message you write.
- We do not collect data through advertising trackers or analytics scripts on this site.


**sections 2 · 2**

- **h2**：Why we collect it


**paragraphs**

- We use this data only to answer your inquiry, prepare a quotation and, if an order follows, to arrange production, documents and shipment.
- We do not sell your data and we do not use it for unsolicited marketing.


**sections 3 · 3**

- **h2**：How long we keep it


**paragraphs**

- Inquiry data that does not lead to an order is kept only for as long as it is needed to answer follow-up questions, and is then deleted.
- Data relating to an order is kept for the period required by accounting and export record-keeping obligations.


**sections 4 · 4**

- **h2**：Third-party processors


**paragraphs**

- The inquiry form is processed by a third-party form service that forwards your submission to us by email. That service processes the data only to deliver your inquiry.
- We do not use advertising networks or analytics services on this site.


**sections 5 · 5**

- **h2**：Your rights


**paragraphs**

- You may ask us to give you access to the personal data we hold about you, to correct it or to delete it, and you may object to our processing of it. Contact us using the email address on our contact page and we will respond.
- If you are in the European Economic Area, you also have the right to lodge a complaint with your local data protection authority.


- **controller_label**：Data controller

- **controller_note**：{{site.brand.legal_name}} is the data controller for the information submitted through this site. Contact details are listed on our contact page.

### 2.12 404 页（英文）

- **title**：`Page Not Found`
- **description**：`The page you requested does not exist or has moved. Use the links on this page to return to the site.`
- **H1**：Page not found

- **text**：The page you requested does not exist or has moved. Use the links below to get back to the site.

- **back_home**：Back to home

- **lang_links_label**：Choose a language

---

### 2.13 第 31 批采购转化现行母版（v31，与前文冲突时以本节及五语 JSON 为准）

> 本节为采购转化改版的唯一现行英文母版；五语逐字文案以 `content/locales/{en,es,ar,ja,ko}.json` 为准。信息层级：快速找产品 → 验证规格与供应商身份 → 提交有效 RFQ。严守真实边界：不虚构 CAS、纯度、认证、监管许可、工厂与真实产品照片；不暗示拥有工厂或自有实验室；出口文件仅支持准备，不保证目的国清关结果。

**首页顺序**：Hero → 产品搜索带 → 精选产品 → 行业应用 → 质量文件（`home.quality`）→ 供应优势（`home.value_props`）→ 询价区（`home.cta`）。`home.stats` 与 `home.inspection` 仅保留键以避免破坏其它引用，首页不再渲染。

| 区块 / 键 | 英文现行文案 |
|---|---|
| `home.h1` | Chemical Raw Materials Supplier & Exporter from China |
| `home.hero.tagline` | Your Spec. Our Standard. |
| `home.hero.sub` | Chemical raw materials in powder and crystalline form, supplied to your specification with export documentation support. |
| `home.hero.cta_primary` | Find Products → `/products/` |
| `home.hero.cta_secondary` | Request a Quote → `/contact/` |
| `home.hero.cta_whatsapp` | Chat on WhatsApp（辅助入口） |
| `home.search.h2` | Find the grade you need |
| `home.search.intro` | Search by product name, synonym or CAS number, then filter by application industry and grade. |
| `home.search.q_label` / `q_placeholder` | Product name, synonym or CAS / Enter a product name, synonym or CAS number |
| `home.search.industry_label` / `grade_label` / `submit` | Application industry / Grade / Search products |
| `home.search.result_count` / `empty` | `{{count}} products found` / No products match your search. Try a different name, synonym or CAS number. |
| `home.products.intro` | Browse core grades with CAS, packaging and specification points. Tell us the grade you buy and we quote against it. |
| `home.value_props.items[0].title` | Export Documentation Support（原 Documents that clear customs 已废止） |
| `home.value_props.items[0].text` | We support preparation of COA, MSDS / SDS, TDS and standard export documents for the agreed grade. We state what is available at quotation; customs clearance depends on the destination authority and is not guaranteed. |
| `home.value_props.items[1]` | Samples for Lab Verification / Tell us your specification and we confirm sample availability, quantity and dispatch so your lab can verify the grade before an order. |
| `home.value_props.items[2]` | Flexible MOQ & Dispatch / Minimum order quantity, stock availability and dispatch timing are confirmed for each product in the quotation. |
| `home.quality.h2` | Export documents your QA team and destination customs ask for |
| `home.quality.intro` | As a trading supplier, we support preparation of export documents and confirm what is available for the agreed grade at quotation. |
| `home.quality.points[1].text` | Confirmed on request for the agreed grade, in the language and format the destination requires where available. |
| `home.quality.points[3].text` | Standard export documents confirmed for the agreed order in the quotation. |
| `about.intro` | EDO is a trading supplier of basic chemicals. We support preparation of export documents for the agreed grade and state what is available at quotation; customs clearance depends on the destination authority and is not guaranteed. |
| `about.capabilities.items[1]` | Which export documents are available? / We tell you up front which COA, MSDS and TDS are available for the grade and support preparation of the export document set for the destination. Customs clearance is decided by the destination authority and is not guaranteed. |

**产品中心新增 11 键**：`products.search_label` = Search products；`search_placeholder` = Product name, synonym or CAS number；`search_hint` = Search by product name, synonym or CAS number.；`filter_industry` = Application industry；`filter_grade` = Grade；`filter_all` = All（下拉选项）；`filter_reset` = Clear filters（筛选栏重置按钮，与下拉 `All` 区分）；`results_count` = `{{count}} products`；`no_results` = No products match your filters. Try another keyword or clear the filters.；`core_specs` = Core specifications；`rfq` = Request a Quote。

**46 个产品页统一新增 8 键（标量字符串，非对象）**：

| 键 | 英文现行文案（`{NAME}` 替换为产品名） |
|---|---|
| `hero_quote` | Request a Quote |
| `hero_coasds` | Request COA / SDS / TDS |
| `hero_sample` | Request a Sample |
| `grade_note` | The specifications shown correspond to the grade confirmed at quotation. Data for other grades is confirmed on request. |
| `confirm_on_request` | Confirm on request |
| `packaging_storage` | Packaging and storage conditions are confirmed for the agreed grade and quantity in the quotation. |
| `delivery_terms` | Loading port, Incoterms, payment terms and lead time are confirmed in the quotation; no fixed sailing date is promised here. |
| `image_alt` | Illustrative category image for {NAME} — not a real product or packaging photograph. Actual photos are available on request. |

**质量页**：`quality.certifications.intro` = Certification and registration requirements differ by product and destination market. As a trading supplier, we do not claim certifications as a general statement. Tell us what your market requires and we will confirm what documentation is available for the grade you buy.；`quality.documents.h2` = Export documents we can support；三条 `items[].text` 明确「按批次检测 / 按等级提供 / 物性与规格限值」，不承诺持证或自有实验室。新增 `quality.process = {h2, items[×4]}`：`Batch testing confirmation` / `Supplier coordination` / `Packaging inspection` / `Document verification`，对应 `'How we control the order'` 及四条动作说明。

**RFQ 表单**：保留原 38 键不动，新增 19 个键（`grade`、`quantity` 原名已存在故无需新增）、`destination_port`、`incoterms`、`packaging_preference`、`request_documents`、`request_sample`、`attachment`、`grade_placeholder`、`destination_port_placeholder`、`packaging_preference_placeholder`、`attachment_hint`、`attachment_privacy`、`option_coa`、`option_sds`、`option_tds`、`error_destination_port`、`error_attachment`、`error_attachment_type`、`error_attachment_size`。附件只在浏览器本地校验（PDF / JPG / PNG，≤5 MB），不上传、不进邮件正文。`content/site.json → form.fields[]` 同步新增 7 个全部可选的字段定义（含 `incoterms` 字面选项 `EXW/FOB/CFR/CIF`、`request_documents` 的 COA/SDS/TDS 选项、`attachment` 的 accept/max_size_mb），必填项仍仅 `name / company / country / email / message / consent`。

#### 产品归类核查报告（只报告，不改 `products.json`）

多等级产品（`grades.length > 1`）共 10 条，全部 `documents[]` 为空，页面统一以 `Confirm on request` 标注未提供的等级专属数据；**不得用一套规格冒充全部等级**：

| 产品 | 等级 | 当前标准字段 | 需匹配真实 COA / TDS 的等级 |
|---|---|---|---|
| `calcium-formate` | feed_grade, industrial_grade | GB 7300.806—2025 | 两个等级均需独立 COA/TDS；当前标准仅指向饲料级 |
| `potassium-tetraoxalate-dihydrate` | reagent_grade, industrial_grade | Reagent / industrial enterprise standard | 试剂级与工业级各需独立 COA/TDS |
| `potash-alum` | industrial_grade, food_grade | HG/T 2565—2007（工业） | 食品级需对应食品级标准与 COA/TDS，当前仅有工业标准 |
| `ammonium-chloride` | industrial_grade, premium_grade | GB/T 2946—2018 | 两个等级均需独立 COA/TDS |
| `calcium-propionate` | feed_grade, food_grade | GB 1886.356-2022（食品） | 饲料级需独立 COA/TDS，当前仅有食品标准 |
| `formic-acid` | feed_grade, industrial_grade | NY/T 930-2006（饲料） | 工业级需独立 COA/TDS，当前仅有饲料标准 |
| `potassium-sorbate` | feed_grade, food_grade | GB 1886.39-2015（食品） | 饲料级需独立 COA/TDS，当前仅有食品标准 |
| `sodium-hexametaphosphate` | industrial_grade, first_grade | HG/T 2519—2017（工业） | 涉及食品归属时须提供食品级 COA/TDS；当前仅工业标准 |
| `trisodium-citrate-dihydrate` | food_grade, industrial_grade | GB 1886.25—2016（食品） | 工业级需独立 COA/TDS，当前仅有食品标准 |
| `sodium-bicarbonate` | industrial_grade, premium_grade | GB/T 1606—2025 | 涉及食品归属时须提供食品级 COA/TDS；当前仅工业标准 |

Food Additives 下 7 个产品归类合理性及建议：

| 产品 | 当前 industries | 当前等级 | 判断与建议 |
|---|---|---|---|
| `potash-alum` | leather-processing, food-additives | industrial_grade, food_grade | 食品级仅作待确认，需真实食品级 COA/TDS 方可落在食品线；工业级不应在食品行业页暗示食品用途 |
| `calcium-propionate` | feed-additives, food-additives | feed_grade, food_grade | 归类合理，但饲料级与食品级须分开标注对应 COA/TDS |
| `potassium-sorbate` | feed-additives, food-additives | feed_grade, food_grade | 归类合理，同上 |
| `sodium-hexametaphosphate` | water-treatment, food-additives, industrial-manufacturing | industrial_grade, first_grade | **归类风险最高**：等级枚举无 `food_grade`、标准为 HG/T 2519—2017 工业标准；在用户提供食品级等级与 COA/TDS 前，建议暂不归入 `food-additives` |
| `citric-acid-monohydrate` | food-additives, industrial-manufacturing | premium_grade | 等级枚举未区分食品/工业；需 COA/TDS 明确等级归属后再分别落点 |
| `trisodium-citrate-dihydrate` | food-additives, industrial-manufacturing | food_grade, industrial_grade | 归类合理，但两等级须分别匹配 COA/TDS |
| `sodium-bicarbonate` | food-additives, industrial-manufacturing | industrial_grade, premium_grade | **归类风险**：等级枚举无 `food_grade`；在用户提供食品级 COA/TDS 前，建议暂不归入 `food-additives` |

#### 待确认量化声明清单（本批修改段落未新增任何未经核实数字）

| 声明 | 当前落点 | 状态 |
|---|---|---|
| 年产能 20,000 MT | `site.json → facts.annual_capacity`；`home.stats[3]`；`about.facts[1]` | 贸易供应商口径下「产能」表述待用户确认，建议改为「年供货量」或删除 |
| 30+ 国家 / 150+ 客户 / 20+ 年经验 | `home.stats[0..2]`（保留键，首页不渲染） | 待用户提供可核验依据 |
| 近 / 约 20 年团队与创始人经验 | `about.story.h2`、paragraphs[0]、`about.capabilities.items[0]`、`about.founder.*`、`seo.about.description` | 待用户确认起算年份与口径 |
| 员工 5–15 人 | `site.json → facts.employees`；`about.facts[2]` | 待用户确认 |
| 款到后 7 天 / 约一周发货、大部分现货 | `site.json → facts.lead_time`；`home.hero.trust_strip[1]`、`home.inspection.steps[3]`、`about.capabilities.items[2]`、`faq.items[6]`、`guides.*` | 待用户确认；现货比例不得泛化为承诺 |
| 免费样品 | `site.json → facts.sample_policy`；`home.inspection.steps[1]`、`guides.articles[2].points[3]`、`faq.items[0]` | 待用户确认是否全品免费；现行 v31 新文案统一改为「确认样品可用性与数量」 |
| MOQ 20GP / 钼酸钠 1 MT | `products.json → moq`；`site.json → facts.moq_default`；`guides.*`、`faq.items[3]` | 待用户确认；v31 产品页新文案统一改为「报价时确认」 |
| 出口地区列表 | `site.json → facts.export_countries` | 待用户确认实际出口地区 |

## 3. 五语 TDK 表

### 3.1 长度约束与完整性

| 语言 | title 上限 | description 上限 | 口径 |
|---|---|---|---|
| en / es / ar | 60 字符 | 160 字符 | 字符数 |
| ja | 35 | 120 | 字符数 |
| ko | 40 | 140 | 字符数 |

**机械校验**：五语各 64 个 page-key，共 320 条 TDK；键集合完全一致，含 `guides`、8 个行业键、46 个产品键与英文 404；按上述上限检查超限 0 条。

#### English（`en`，og_locale `en_US`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | / | Chemical Raw Materials Supplier in China \| E-DOCHEM | China-based chemical raw materials supplier. Send your grade and specification; we confirm the grade, export document support and commercial terms at quotation. |
| `products` | /products/ | Product List \| Basic Chemicals by Application | Browse our basic chemical product list by industry. Each product page shows CAS number, appearance, packaging and specification points. |
| `industries` | /industries/ | Industries We Supply \| Eight Application Areas | Eight industries, one supply route: food additives, feed, leather, industry, agriculture, water treatment, aluminium and oilfield drilling. |
| `about` | /about/ | About Us \| Experienced Basic Chemical Supplier & Exporter | Trading supplier of basic chemicals with close to 20 years of team sales and export experience. Spec-first quoting, COA/MSDS/TDS, four loading ports. |
| `quality` | /quality/ | Quality & Documents \| COA, MSDS, TDS on Request | As a trading supplier, we confirm available export documents at quotation: COA, MSDS / SDS, TDS, packing list and origin certificate. |
| `faq` | /faq/ | FAQ \| Samples, MOQ, Packaging, Export Terms | Answers on samples, COA and MSDS, minimum order quantity, packaging, payment, lead time and export markets for our basic chemical products. |
| `contact` | /contact/ | Contact & Inquiry \| Request a Quotation | Send us the product, grade and quantity you need. We reply with a quotation covering price, MOQ, lead time and the documents available for that grade. |
| `privacy` | /privacy/ | Privacy Policy \| How We Handle Inquiry Data | What personal data we collect through the inquiry form, why we collect it, how long we keep it, which processors are involved and what rights you have. |
| `guides` | /guides/ | Basic Chemicals Buying & Export Guides \| EDO | Practical guides to specifying grades, export documents and packaging for basic chemical imports from China. MOQ from 1 MT, COA / MSDS / TDS provided. |
| `industry.feed-additives` | /industries/feed-additives/ | Feed Additives \| Acidifiers, Preservatives, Minerals | Calcium Formate, Sodium Diformate and Dicalcium Phosphate for feed acidification, preservation and mineral nutrition. Limits confirmed at quotation. |
| `industry.food-additives` | /industries/food-additives/ | Food Additives \| Citric Acid, Citrate, Preservatives | Citric acid monohydrate, trisodium citrate, potassium sorbate, calcium propionate and sodium bicarbonate for food processing. Grade confirmed at quotation. |
| `industry.leather-processing` | /industries/leather-processing/ | Leather Chemicals \| Bating, Tanning, Dyeing | Potassium Formate, Potash Alum and Sodium Acetate Trihydrate for bating, tanning and buffering. Oxalic acid and specifications confirmed at quotation. |
| `industry.industrial-manufacturing` | /industries/industrial-manufacturing/ | Industrial Chemicals \| Chlorides, Oxalates and Salts | Calcium chloride, sodium chloride, magnesium chloride, sodium hexametaphosphate and potassium tetraoxalate for industrial formulations. Quoted by grade. |
| `industry.agriculture` | /industries/agriculture/ | Agriculture Chemicals \| Crop Nutrition and Soil Inputs | Monopotassium Phosphate (MKP), Magnesium Sulphate Heptahydrate and Borax Decahydrate for fertigation and crop nutrition. Grade confirmed at quotation. |
| `industry.water-treatment` | /industries/water-treatment/ | Water Treatment Chemicals \| Coagulants and Adsorbents | PAC, PAM, aluminium sulphate, ferric chloride, coconut shell activated carbon and sodium hexametaphosphate for coagulation, flocculation and water purification. |
| `industry.aluminum-industry` | /industries/aluminum-industry/ | Aluminium Industry Chemicals \| Cryolite and Fluxes | Synthetic Cryolite, Potassium Fluoroborate and Potassium Fluoroaluminate for aluminium electrolysis, casting, brazing and resin-bonded abrasives. |
| `industry.oilfield-drilling` | /industries/oilfield-drilling/ | Oilfield Drilling Chemicals \| Brines and Polymers | Potassium Formate, calcium chloride, Potassium Chloride and PAM for drilling and completion fluids. PAC and sodium formate quoted to specification. |
| `product.calcium-formate` | /products/calcium-formate/ | Calcium Formate \| CAS 544-17-2 | Calcium formate for feed acidifying and as a cement set accelerator. Quoted against your assay, moisture and particle size. |
| `product.potassium-formate` | /products/potassium-formate/ | Potassium Formate \| CAS 590-29-4 | Potassium formate for drilling fluids, de-icing, cement acceleration and leather bating. Quoted against your assay and moisture. |
| `product.sodium-formate` | /products/sodium-formate/ | Sodium Formate \| CAS 141-53-7 | Sodium formate for formic acid production, leather bating and dyeing. Quoted against your assay and impurity limits. |
| `product.potassium-tetraoxalate-dihydrate` | /products/potassium-tetraoxalate-dihydrate/ | Potassium Tetraoxalate \| CAS 6100-20-5 | Potassium tetraoxalate dihydrate for rust removal, metal polishing and pH reference use. Quoted against your assay. |
| `product.polyacrylamide-anionic` | /products/polyacrylamide-anionic/ | Anionic Polyacrylamide \| CAS 9003-05-8 | Anionic polyacrylamide, 12 million molecular weight, for wastewater flocculation and sludge dewatering. Quoted against viscosity. |
| `product.polyacrylamide-cationic` | /products/polyacrylamide-cationic/ | Cationic Polyacrylamide \| CAS 9003-05-8 | Cationic polyacrylamide, 40% ionicity, for wastewater flocculation and sludge dewatering. Quoted against ionicity and viscosity. |
| `product.polyaluminium-chloride` | /products/polyaluminium-chloride/ | Polyaluminium Chloride \| CAS 1327-41-9 | Polyaluminium chloride for water and wastewater coagulation and paper sizing. Quoted against your Al2O3 content and basicity. |
| `product.potassium-fluoroborate` | /products/potassium-fluoroborate/ | Potassium Fluoroborate \| CAS 14075-53-7 | Potassium fluoroborate for aluminium casting and brazing flux. Quoted against your assay, moisture and particle size. |
| `product.synthetic-cryolite` | /products/synthetic-cryolite/ | Synthetic Cryolite \| CAS 15096-52-3 | Synthetic cryolite for aluminium electrolysis, abrasives and enamel opacifiers. Quoted against fluorine content and cryolite ratio. |
| `product.potassium-fluoroaluminate` | /products/potassium-fluoroaluminate/ | Potassium Fluoroaluminate \| CAS 13775-52-5 | Potassium fluoroaluminate for aluminium brazing flux and grinding wheel fillers. Quoted against your assay and particle size. |
| `product.manganese-sulphate-monohydrate` | /products/manganese-sulphate-monohydrate/ | Manganese Sulphate Monohydrate \| CAS 10034-96-5 | Manganese sulphate monohydrate for feed premixes and micronutrient fertilisers. Quoted against manganese content and heavy metals. |
| `product.potassium-carbonate` | /products/potassium-carbonate/ | Potassium Carbonate \| CAS 584-08-7 | Potassium carbonate for optical glass, potassium salts and fertilisers. Quoted against your assay, chloride and sulphate limits. |
| `product.calcium-chloride-dihydrate` | /products/calcium-chloride-dihydrate/ | Calcium Chloride Dihydrate \| CAS 10035-04-8 | Calcium chloride dihydrate, 74% CaCl2, for de-icing, dust control and desiccant use. Quoted against your assay and impurity limits. |
| `product.calcium-chloride-anhydrous` | /products/calcium-chloride-anhydrous/ | Calcium Chloride Anhydrous \| CAS 10043-52-4 | Anhydrous calcium chloride, 94% CaCl2, for de-icing, dust control and desiccant use. Quoted against your assay and impurity limits. |
| `product.citric-acid-chelated-iron` | /products/citric-acid-chelated-iron/ | Citric Acid Chelated Iron \| CAS 3522-50-7 | Citric acid chelated iron for water-soluble and foliar fertilisers. Quoted against iron content, solubility and particle size. |
| `product.aluminium-sulphate` | /products/aluminium-sulphate/ | Aluminium Sulphate \| CAS 10043-01-3 | Aluminium sulphate for water coagulation, paper sizing and textile dyeing. Quoted against Al2O3 content and basicity. |
| `product.potash-alum` | /products/potash-alum/ | Potash Alum \| CAS 7784-24-9 | Potash alum for water clarification, paper sizing, textile mordant and leather tanning. Food use from a separate grade line. |
| `product.ammonium-chloride` | /products/ammonium-chloride/ | Ammonium Chloride \| CAS 12125-02-9 | Ammonium chloride for dry cells, galvanising, soldering flux, fertiliser and leather processing. Quoted against your assay. |
| `product.activated-carbon-coconut-shell` | /products/activated-carbon-coconut-shell/ | Coconut Shell Activated Carbon \| CAS 7440-44-0 | Coconut shell activated carbon for water purification, decolourisation and gold recovery. Quoted against iodine adsorption value. |
| `product.sodium-molybdate` | /products/sodium-molybdate/ | Sodium Molybdate \| CAS 10102-40-6 | Sodium molybdate dihydrate (Na₂MoO₄·2H₂O), assay ≥ 99 %, molybdenum ≥ 39.3 %. White crystalline powder for agriculture and industry. |
| `product.sodium-diformate` | /products/sodium-diformate/ | Sodium Diformate \| CAS 90867-38-2 | Sodium diformate feed acidifier and preservative for poultry and piglets. Assay, formic acid and heavy metals quoted to NYSL-1016-2026. |
| `product.potassium-diformate` | /products/potassium-diformate/ | Potassium Diformate \| CAS 20642-05-1 | Potassium diformate feed acidifier and antibiotic alternative for swine and poultry. 98% dry basis; assay and heavy metals confirmed at quotation. |
| `product.calcium-propionate` | /products/calcium-propionate/ | Calcium Propionate \| CAS 4075-81-4 | Calcium propionate preservative for feed and food, 98% dry basis to GB 1886.356-2022. Mould inhibition for feed, silage and bakery. |
| `product.formic-acid` | /products/formic-acid/ | Formic Acid 85% \| CAS 64-18-6 | Formic acid 85% feed grade to NY/T 930-2006 for feed acidifying and silage. Also for leather and industrial use; assay and impurities at quotation. |
| `product.ferrous-sulphate-monohydrate` | /products/ferrous-sulphate-monohydrate/ | Ferrous Sulphate Monohydrate \| CAS 17375-41-6 | Ferrous sulphate monohydrate feed grade to GB 34465-2017, 91.3% assay and 30% Fe. Iron supplement for feed and mineral premix. |
| `product.zinc-sulphate-monohydrate` | /products/zinc-sulphate-monohydrate/ | Zinc Sulphate Monohydrate \| CAS 7446-19-7 | Zinc sulphate monohydrate feed grade to GB/T 25865-2010, 94.7% assay and 34.5% Zn. Zinc supplement for feed and mineral premix. |
| `product.dicalcium-phosphate` | /products/dicalcium-phosphate/ | Dicalcium Phosphate \| CAS 7789-77-7 | Dicalcium phosphate feed grade Type I to GB 22549-2017. Calcium and phosphorus supplement with controlled fluorine, arsenic, lead and cadmium. |
| `product.calcium-carbonate` | /products/calcium-carbonate/ | Calcium Carbonate \| CAS 471-34-1 | Calcium carbonate feed grade, 98% CaCO3 dry basis. Calcium source for feed and premix with arsenic and lead controlled to feed hygiene limits. |
| `product.potassium-sorbate` | /products/potassium-sorbate/ | Potassium Sorbate \| CAS 24634-61-5 | Potassium sorbate preservative for feed and food, 98.0–101.0% dry basis to GB 1886.39-2015. Inhibits mould and yeast in feed and bakery. |
| `product.sodium-acetate-trihydrate` | /products/sodium-acetate-trihydrate/ | Sodium Acetate Trihydrate Supplier \| EDO | Leather buffering, pH control and dyeing support, with specification and packing confirmed at quotation. |
| `product.oxalic-acid-dihydrate` | /products/oxalic-acid-dihydrate/ | Oxalic Acid Dihydrate Supplier \| EDO | Premium-grade oxalic acid dihydrate for leather bleaching and surface treatment, at least 99.6% assay. |
| `product.glacial-acetic-acid` | /products/glacial-acetic-acid/ | Glacial Acetic Acid Supplier \| EDO | Type I glacial acetic acid for leather deliming and pH adjustment, at least 99.8% assay. |
| `product.ferric-chloride-anhydrous` | /products/ferric-chloride-anhydrous/ | Ferric Chloride Anhydrous Supplier \| EDO | Type II anhydrous ferric chloride for industrial water and wastewater treatment, supplied to GB/T 1621-2023. |
| `product.monopotassium-phosphate` | /products/monopotassium-phosphate/ | Monopotassium Phosphate (MKP) Supplier \| EDO | Fertilizer-grade MKP for water-soluble nutrients, with at least 51.0% water-soluble P₂O₅ and 33.8% K₂O. |
| `product.magnesium-sulphate-heptahydrate` | /products/magnesium-sulphate-heptahydrate/ | Magnesium Sulphate Heptahydrate Supplier \| EDO | Agricultural magnesium sulphate heptahydrate with water-soluble Mg and S declared to GB/T 26568-2011. |
| `product.copper-sulphate-pentahydrate` | /products/copper-sulphate-pentahydrate/ | Copper Sulphate Pentahydrate Supplier \| EDO | Copper sulphate pentahydrate for agricultural nutrient formulations, with assay and copper content confirmed per lot. |
| `product.potassium-humate` | /products/potassium-humate/ | Potassium Humate Supplier \| EDO | Mineral-source potassium humate, a complex organic mixture, with soluble humic acid and K₂O declared per lot. |
| `product.sodium-humate` | /products/sodium-humate/ | Sodium Humate Supplier \| EDO | Mineral-source sodium humate, a complex organic mixture, with soluble humic acid and insolubles declared per lot. |
| `product.borax-decahydrate` | /products/borax-decahydrate/ | Borax Decahydrate Supplier \| EDO | Sodium tetraborate decahydrate for boron nutrient formulations, distinct from disodium octaborate tetrahydrate. |
| `product.sodium-chloride` | /products/sodium-chloride/ | Sodium Chloride Supplier \| EDO | Refined dry industrial salt for chlor-alkali and general industrial processing, supplied separately from food-grade salt. |
| `product.magnesium-chloride-hexahydrate` | /products/magnesium-chloride-hexahydrate/ | Magnesium Chloride Hexahydrate Supplier \| EDO | White-flake magnesium chloride hexahydrate for industrial processing, with MgCl₂ content stated on an anhydrous-salt basis. |
| `product.potassium-chloride` | /products/potassium-chloride/ | Potassium Chloride Supplier \| EDO | Type I industrial potassium chloride for oilfield drilling, completion and workover brines, with K₂O declared per lot. |
| `product.sodium-hexametaphosphate` | /products/sodium-hexametaphosphate/ | Sodium Hexametaphosphate \| CAS 10124-56-8 | Sodium hexametaphosphate for scale inhibition, dispersing and textile sequestering. Food use supplied from a separate grade line. |
| `product.citric-acid-monohydrate` | /products/citric-acid-monohydrate/ | Citric Acid Monohydrate \| CAS 5949-29-1 | Citric acid monohydrate for beverages, detergents and metal descaling. Food use requires a separate food-grade line. |
| `product.trisodium-citrate-dihydrate` | /products/trisodium-citrate-dihydrate/ | Trisodium Citrate Dihydrate \| CAS 6132-04-3 | Trisodium citrate dihydrate for beverage buffering, processed cheese and detergents. Quoted against your assay and pH. |
| `product.sodium-bicarbonate` | /products/sodium-bicarbonate/ | Sodium Bicarbonate \| CAS 144-55-8 | Sodium bicarbonate for food, feed, flue-gas and detergent use. Food and feed supplied from separate grade lines. |
| `404` | /404.html | Page Not Found | The page you requested does not exist or has moved. Use the links on this page to return to the site. |

#### Español（`es`，og_locale `es_ES`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | / | Proveedor de Materias Primas Químicas en China \| E-DOCHEM | Proveedor comercial de materias primas químicas en China. Envíe su grado y especificación; confirmamos el grado, el apoyo documental y condiciones al cotizar. |
| `products` | /products/ | Lista de productos \| Químicos básicos por aplicación | Consulte nuestra lista de productos químicos básicos por industria. Cada ficha muestra número CAS, aspecto, embalaje y parámetros de especificación. |
| `industries` | /industries/ | Industrias a las que suministramos \| Ocho áreas | Ocho industrias y una sola vía de suministro: alimentos, alimentación animal, cuero, industria, agricultura, agua, aluminio y perforación petrolera. |
| `about` | /about/ | Sobre nosotros \| Proveedor exportador de químicos básicos | Proveedor de químicos básicos con casi 20 años de experiencia del equipo en ventas y exportación. Cotización por especificación, COA/MSDS/TDS y cuatro puertos. |
| `quality` | /quality/ | Calidad y documentos \| COA, MSDS, TDS a petición | Como proveedor comercial, confirmamos en la cotización los documentos disponibles: COA, MSDS / SDS, TDS, lista de embalaje y certificado de origen. |
| `faq` | /faq/ | Preguntas frecuentes \| Muestras, mínimo y exportación | Respuestas sobre muestras, COA y MSDS, cantidad mínima de pedido, embalaje, pago, plazo y mercados de exportación de nuestros químicos básicos. |
| `contact` | /contact/ | Contacto y consulta \| Solicitar una cotización | Envíenos el producto, el grado y la cantidad que necesita. Respondemos con cotización de precio, cantidad mínima, plazo y documentos para ese grado. |
| `privacy` | /privacy/ | Política de privacidad \| Cómo tratamos los datos de consulta | Qué datos personales recogemos en el formulario de consulta, por qué los recogemos, cuánto tiempo los conservamos y qué derechos tiene. |
| `guides` | /guides/ | Guías de compra y exportación de químicos básicos \| EDO | Guías para especificar grados, preparar documentos de exportación y elegir envases de químicos básicos desde China. MOQ desde 1 TM, con COA / MSDS / TDS. |
| `industry.feed-additives` | /industries/feed-additives/ | Aditivos para pienso \| Acidulantes y minerales | Formiato de calcio, Diformiato de sodio y Fosfato dicálcico para acidificación, conservación y nutrición mineral. Límites por grado confirmados al cotizar. |
| `industry.food-additives` | /industries/food-additives/ | Aditivos alimentarios \| Ácido cítrico y conservantes | Ácido cítrico monohidrato, citrato trisódico, sorbato de potasio, propionato de calcio y bicarbonato de sodio para alimentación. Grado confirmado al cotizar. |
| `industry.leather-processing` | /industries/leather-processing/ | Químicos para cuero \| Encalado, curtido y tintura | Formiato de potasio, Alumbre potásico y Acetato de sodio trihidratado para encalado, curtido y tamponado. Ácido oxálico y especificaciones al cotizar. |
| `industry.industrial-manufacturing` | /industries/industrial-manufacturing/ | Químicos industriales \| Cloruros, oxalato y sales | Cloruro de calcio, cloruro de sodio, cloruro de magnesio, hexametafosfato de sodio y tetraoxalato de potasio para formulaciones industriales. |
| `industry.agriculture` | /industries/agriculture/ | Químicos agrícolas \| Nutrición vegetal y suelo | Fosfato monopotásico (MKP), Sulfato de magnesio heptahidratado y Bórax decahidratado para fertirrigación y nutrición vegetal. Grado al cotizar. |
| `industry.water-treatment` | /industries/water-treatment/ | Tratamiento de agua \| Coagulantes y adsorbentes | PAC, PAM, sulfato de aluminio, cloruro férrico, carbón activado de coco y hexametafosfato de sodio para coagulación, floculación y purificación de agua. |
| `industry.aluminum-industry` | /industries/aluminum-industry/ | Químicos para aluminio \| Criolita y fundentes | Criolita sintética, Fluoroborato de potasio y Fluoroaluminato de potasio para electrólisis, fundición, soldadura fuerte y abrasivos con resina. |
| `industry.oilfield-drilling` | /industries/oilfield-drilling/ | Químicos para perforación \| Salmueras y polímeros | Formiato de potasio, cloruro de calcio, Cloruro de potasio y PAM para perforación y terminación. PAC y formiato de sodio según especificación. |
| `product.calcium-formate` | /products/calcium-formate/ | Formiato de calcio \| CAS 544-17-2 | Formiato de calcio para acidificar pienso y como acelerador de fraguado del cemento. Cotizado según ensayo, humedad y granulometría. |
| `product.potassium-formate` | /products/potassium-formate/ | Formiato de potasio \| CAS 590-29-4 | Formiato de potasio para fluidos de perforación, deshielo, aceleración de cemento y curtido. Cotizado según ensayo y humedad. |
| `product.sodium-formate` | /products/sodium-formate/ | Formiato de sodio \| CAS 141-53-7 | Formiato de sodio para producir ácido fórmico, para curtido de cuero y tintura. Cotizado según ensayo y límites de impurezas. |
| `product.potassium-tetraoxalate-dihydrate` | /products/potassium-tetraoxalate-dihydrate/ | Tetraoxalato de potasio \| CAS 6100-20-5 | Tetraoxalato de potasio dihidrato para desoxidado, pulido de metales y referencia de pH. Cotizado según su ensayo. |
| `product.polyacrylamide-anionic` | /products/polyacrylamide-anionic/ | Poliacrilamida aniónica \| CAS 9003-05-8 | Poliacrilamida aniónica de 12 millones de peso molecular para floculación de aguas residuales y deshidratación de lodos. |
| `product.polyacrylamide-cationic` | /products/polyacrylamide-cationic/ | Poliacrilamida catiónica \| CAS 9003-05-8 | Poliacrilamida catiónica con 40 % de ionicidad para floculación de aguas residuales y deshidratación de lodos. |
| `product.polyaluminium-chloride` | /products/polyaluminium-chloride/ | Cloruro de polialuminio \| CAS 1327-41-9 | Cloruro de polialuminio para coagulación de agua y aguas residuales y encolado de papel. Cotizado según Al2O3 y basicidad. |
| `product.potassium-fluoroborate` | /products/potassium-fluoroborate/ | Fluoroborato de potasio \| CAS 14075-53-7 | Fluoroborato de potasio como fundente de fundición de aluminio y soldadura fuerte. Cotizado según ensayo, humedad y granulometría. |
| `product.synthetic-cryolite` | /products/synthetic-cryolite/ | Criolita sintética \| CAS 15096-52-3 | Criolita sintética para electrólisis de aluminio, abrasivos y opacificantes de esmalte. Cotizada según flúor y relación de criolita. |
| `product.potassium-fluoroaluminate` | /products/potassium-fluoroaluminate/ | Fluoroaluminato de potasio \| CAS 13775-52-5 | Fluoroaluminato de potasio como fundente de soldadura fuerte de aluminio y carga de muelas. Cotizado según ensayo y granulometría. |
| `product.manganese-sulphate-monohydrate` | /products/manganese-sulphate-monohydrate/ | Sulfato de manganeso \| CAS 10034-96-5 | Sulfato de manganeso monohidrato para premezclas de pienso y fertilizantes micronutrientes. Cotizado según manganeso y metales pesados. |
| `product.potassium-carbonate` | /products/potassium-carbonate/ | Carbonato de potasio \| CAS 584-08-7 | Carbonato de potasio para vidrio óptico, sales de potasio y fertilizantes. Cotizado según ensayo, cloruro y sulfato. |
| `product.calcium-chloride-dihydrate` | /products/calcium-chloride-dihydrate/ | Cloruro de calcio dihidrato \| CAS 10035-04-8 | Cloruro de calcio dihidrato al 74 % de CaCl2 para deshielo, control de polvo y desecante. Cotizado según ensayo e impurezas. |
| `product.calcium-chloride-anhydrous` | /products/calcium-chloride-anhydrous/ | Cloruro de calcio anhidro \| CAS 10043-52-4 | Cloruro de calcio anhidro al 94 % de CaCl2 para deshielo, control de polvo y desecante. Cotizado según ensayo e impurezas. |
| `product.citric-acid-chelated-iron` | /products/citric-acid-chelated-iron/ | Hierro quelado cítrico \| CAS 3522-50-7 | Hierro quelado con ácido cítrico para fertilizantes solubles y foliares. Cotizado según contenido de hierro y solubilidad. |
| `product.aluminium-sulphate` | /products/aluminium-sulphate/ | Sulfato de aluminio \| CAS 10043-01-3 | Sulfato de aluminio para coagulación de agua, encolado de papel y tintura textil. Cotizado según Al2O3 y basicidad. |
| `product.potash-alum` | /products/potash-alum/ | Alumbre potásico \| CAS 7784-24-9 | Alumbre potásico para clarificación de agua, encolado de papel, mordiente textil y curtido. Uso alimentario en línea aparte. |
| `product.ammonium-chloride` | /products/ammonium-chloride/ | Cloruro de amonio \| CAS 12125-02-9 | Cloruro de amonio para pilas secas, galvanizado, fundente de soldadura, fertilizante y cuero. Cotizado según su ensayo. |
| `product.activated-carbon-coconut-shell` | /products/activated-carbon-coconut-shell/ | Carbón activado de coco \| CAS 7440-44-0 | Carbón activado de cáscara de coco para purificación de agua, decoloración y recuperación de oro. Cotizado según índice de yodo. |
| `product.sodium-molybdate` | /products/sodium-molybdate/ | Molibdato de sodio \| CAS 10102-40-6 | Molibdato de sodio dihidrato (Na₂MoO₄·2H₂O), riqueza ≥ 99 %, molibdeno ≥ 39.3 %. Polvo cristalino blanco para agricultura e industria. |
| `product.sodium-diformate` | /products/sodium-diformate/ | Diformiato de sodio \| CAS 90867-38-2 | Diformiato de sodio como acidulante y conservante para pienso de aves y lechones. Pureza, ácido fórmico y metales pesados según NYSL-1016-2026. |
| `product.potassium-diformate` | /products/potassium-diformate/ | Diformiato de potasio \| CAS 20642-05-1 | Diformiato de potasio como acidulante y alternativa a antibióticos en pienso de cerdos y aves. 98% en base seca; pureza y metales pesados a confirmar. |
| `product.calcium-propionate` | /products/calcium-propionate/ | Propionato de calcio \| CAS 4075-81-4 | Propionato de calcio como conservante para pienso y alimentos, 98% en base seca según GB 1886.356-2022. Antimoho para pienso y panadería. |
| `product.formic-acid` | /products/formic-acid/ | Ácido fórmico 85% \| CAS 64-18-6 | Ácido fórmico al 85% para pienso según NY/T 930-2006, para acidificar pienso y ensilaje. También para cuero e industria; pureza e impurezas a cotizar. |
| `product.ferrous-sulphate-monohydrate` | /products/ferrous-sulphate-monohydrate/ | Sulfato ferroso monohidrato \| CAS 17375-41-6 | Sulfato ferroso monohidrato para pienso según GB 34465-2017, 91,3% de pureza y 30% de Fe. Suplemento de hierro para pienso y premezclas. |
| `product.zinc-sulphate-monohydrate` | /products/zinc-sulphate-monohydrate/ | Sulfato de zinc monohidrato \| CAS 7446-19-7 | Sulfato de zinc monohidrato para pienso según GB/T 25865-2010, 94,7% de pureza y 34,5% de Zn. Suplemento de zinc para pienso y premezclas. |
| `product.dicalcium-phosphate` | /products/dicalcium-phosphate/ | Fosfato dicálcico \| CAS 7789-77-7 | Fosfato dicálcico para pienso, tipo I según GB 22549-2017. Suplemento de calcio y fósforo con flúor, arsénico, plomo y cadmio controlados. |
| `product.calcium-carbonate` | /products/calcium-carbonate/ | Carbonato de calcio \| CAS 471-34-1 | Carbonato de calcio para pienso, 98% CaCO3 en base seca. Fuente de calcio para pienso y premezclas con arsénico y plomo dentro de los límites de higiene. |
| `product.potassium-sorbate` | /products/potassium-sorbate/ | Sorbato de potasio \| CAS 24634-61-5 | Sorbato de potasio como conservante para pienso y alimentos, 98,0–101,0% en base seca según GB 1886.39-2015. Inhibe mohos y levaduras. |
| `product.sodium-acetate-trihydrate` | /products/sodium-acetate-trihydrate/ | Acetato de sodio trihidratado \| EDO | Regulación del pH y apoyo al teñido del cuero, con especificación y embalaje confirmados en la cotización. |
| `product.oxalic-acid-dihydrate` | /products/oxalic-acid-dihydrate/ | Ácido oxálico dihidratado \| EDO | Ácido oxálico dihidratado de grado prémium para blanqueo y tratamiento del cuero, con pureza mínima del 99,6 %. |
| `product.glacial-acetic-acid` | /products/glacial-acetic-acid/ | Ácido acético glacial \| EDO | Ácido acético glacial tipo I para descalado y ajuste del pH del cuero, con pureza mínima del 99,8 %. |
| `product.ferric-chloride-anhydrous` | /products/ferric-chloride-anhydrous/ | Cloruro férrico anhidro \| EDO | Cloruro férrico anhidro tipo II para agua industrial y aguas residuales, conforme a GB/T 1621-2023. |
| `product.monopotassium-phosphate` | /products/monopotassium-phosphate/ | Fosfato monopotásico (MKP) \| EDO | MKP de grado fertilizante para nutrientes solubles, con al menos 51,0 % de P₂O₅ soluble y 33,8 % de K₂O. |
| `product.magnesium-sulphate-heptahydrate` | /products/magnesium-sulphate-heptahydrate/ | Sulfato de magnesio heptahidratado \| EDO | Sulfato de magnesio heptahidratado agrícola, con Mg y S solubles declarados según GB/T 26568-2011. |
| `product.copper-sulphate-pentahydrate` | /products/copper-sulphate-pentahydrate/ | Sulfato de cobre pentahidratado \| EDO | Sulfato de cobre pentahidratado para formulaciones de nutrientes agrícolas, con pureza y cobre confirmados por lote. |
| `product.potassium-humate` | /products/potassium-humate/ | Humato de potasio \| EDO | Humato de potasio de origen mineral, una mezcla orgánica compleja, con ácido húmico soluble y K₂O declarados por lote. |
| `product.sodium-humate` | /products/sodium-humate/ | Humato de sodio \| EDO | Humato de sodio de origen mineral, una mezcla orgánica compleja, con ácido húmico soluble e insolubles declarados por lote. |
| `product.borax-decahydrate` | /products/borax-decahydrate/ | Bórax decahidratado \| EDO | Tetraborato de sodio decahidratado para formulaciones de boro, diferenciado del octaborato de disodio tetrahidratado. |
| `product.sodium-chloride` | /products/sodium-chloride/ | Cloruro de sodio \| EDO | Sal industrial seca refinada para cloro-álcali y procesos industriales, suministrada por separado de la sal alimentaria. |
| `product.magnesium-chloride-hexahydrate` | /products/magnesium-chloride-hexahydrate/ | Cloruro de magnesio hexahidratado \| EDO | Cloruro de magnesio hexahidratado en escamas blancas para procesos industriales, con MgCl₂ expresado como sal anhidra. |
| `product.potassium-chloride` | /products/potassium-chloride/ | Cloruro de potasio \| EDO | Cloruro de potasio industrial tipo I para salmueras de perforación, terminación y reparación, con K₂O declarado por lote. |
| `product.sodium-hexametaphosphate` | /products/sodium-hexametaphosphate/ | Hexametafosfato de sodio \| CAS 10124-56-8 | Hexametafosfato de sodio para inhibición de incrustaciones, dispersión y textil. Uso alimentario en línea de grado aparte. |
| `product.citric-acid-monohydrate` | /products/citric-acid-monohydrate/ | Ácido cítrico monohidrato \| CAS 5949-29-1 | Ácido cítrico monohidrato para bebidas, detergentes y desincrustación de metales. El uso alimentario exige línea de grado aparte. |
| `product.trisodium-citrate-dihydrate` | /products/trisodium-citrate-dihydrate/ | Citrato trisódico \| CAS 6132-04-3 | Citrato trisódico dihidrato para tampón de bebidas, queso fundido y detergentes. Cotizado según ensayo y pH. |
| `product.sodium-bicarbonate` | /products/sodium-bicarbonate/ | Bicarbonato de sodio \| CAS 144-55-8 | Bicarbonato de sodio para uso alimentario, de pienso, gases y detergentes. Uso alimentario y de pienso en líneas de grado aparte. |
| `404` | /404.html | Página no encontrada | La página solicitada no existe o se ha movido. Use los enlaces de esta página para volver al sitio. |

#### العربية（`ar`，og_locale `ar_AE`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | / | مورّد المواد الخام الكيميائية في الصين \| E-DOCHEM | مورّد تجاري للمواد الخام الكيميائية في الصين. أرسل درجتك ومواصفتك، ونؤكد الدرجة ودعم المستندات والشروط عند عرض السعر. |
| `products` | /products/ | قائمة المنتجات \| مواد كيميائية أساسية حسب التطبيق | تصفّح قائمة منتجاتنا من المواد الكيميائية الأساسية حسب القطاع. تعرض كل صفحة رقم CAS والمظهر والتعبئة ومعايير المواصفة. |
| `industries` | /industries/ | القطاعات التي نورّدها \| ثمانية مجالات تطبيق | ثمانية قطاعات ومسار توريد واحد: الأغذية والأعلاف والجلود والصناعة والزراعة ومعالجة المياه والألمنيوم وحفر النفط. تعرّف على المنتجات المناسبة لعمليتك. |
| `about` | /about/ | من نحن \| مورد ومصدّر مواد كيميائية أساسية | مورد تجاري للمواد الكيميائية الأساسية بخبرة فريق تقارب 20 عامًا في البيع والتصدير. تسعير حسب المواصفة، مع شهادة التحليل وورقة السلامة وورقة البيانات. |
| `quality` | /quality/ | الجودة والمستندات \| شهادة تحليل وورقة سلامة عند الطلب | بصفتنا مورّداً تجارياً، نؤكد في عرض السعر المستندات المتاحة: شهادة التحليل وورقة السلامة والورقة الفنية وقائمة التعبئة وشهادة المنشأ. |
| `faq` | /faq/ | الأسئلة الشائعة \| عينات، حد أدنى، تعبئة، تصدير | إجابات حول العينات وشهادة التحليل وورقة بيانات السلامة والحد الأدنى للطلب والتعبئة والدفع ومدة التسليم وأسواق التصدير لمنتجاتنا الكيميائية الأساسية. |
| `contact` | /contact/ | اتصل بنا واطلب عرض سعر | أرسل المنتج والدرجة والكمية التي تحتاجها. نردّ بعرض سعر يغطي السعر والحد الأدنى للطلب ومدة التسليم والمستندات المتاحة لتلك الدرجة. |
| `privacy` | /privacy/ | سياسة الخصوصية \| كيف نتعامل مع بيانات الاستفسار | ما البيانات الشخصية التي نجمعها عبر نموذج الاستفسار، ولماذا نجمعها، ومدة الاحتفاظ بها، وأي جهات تعالجها، وما حقوقك. |
| `guides` | /guides/ | أدلة شراء وتصدير المواد الكيميائية الأساسية \| EDO | أدلة عملية لتحديد الدرجة وتجهيز مستندات التصدير واختيار التعبئة للمواد الكيميائية الأساسية من الصين. حد أدنى من طن واحد مع شهادة التحليل وورقة السلامة. |
| `industry.feed-additives` | /industries/feed-additives/ | إضافات الأعلاف \| محمّضات ومعادن | فورمات الكالسيوم وثنائي فورمات الصوديوم وفوسفات ثنائي الكالسيوم لتحميض الأعلاف وحفظها والتغذية المعدنية. تُؤكَّد حدود كل درجة عند التسعير. |
| `industry.food-additives` | /industries/food-additives/ | إضافات غذائية \| حمض الستريك والمواد الحافظة | حمض الستريك أحادي الهيدرات وسترات الصوديوم وسوربات البوتاسيوم وبربيونات الكالسيوم وبيكربونات الصوديوم لتصنيع الأغذية. تُؤكَّد الدرجة عند عرض السعر. |
| `industry.leather-processing` | /industries/leather-processing/ | مواد كيميائية للجلود \| دباغة وصباغة | فورمات البوتاسيوم وشب البوتاسيوم وأسيتات الصوديوم الثلاثي وحمض الأكساليك ثنائي الماء للمعالجة والدباغة والتنظيم والتبييض. المواصفات عند التسعير. |
| `industry.industrial-manufacturing` | /industries/industrial-manufacturing/ | مواد كيميائية صناعية \| كلوريدات وأوكسالات وأملاح | كلوريد الكالسيوم وكلوريد الصوديوم وكلوريد المغنيسيوم وهيكساميتافوسفات الصوديوم ورباعي أوكسالات البوتاسيوم للتركيبات الصناعية. تسعير حسب الدرجة. |
| `industry.agriculture` | /industries/agriculture/ | مواد كيميائية زراعية \| تغذية النبات والتربة | فوسفات البوتاسيوم الأحادي (MKP) وكبريتات المغنيسيوم سباعية الماء وحديد مخلب بحمض الستريك وبوراكس عشاري الماء للتسميد بالري وتغذية النبات. الدرجة عند التسعير. |
| `industry.water-treatment` | /industries/water-treatment/ | معالجة المياه \| مخثِّرات ومواد ممتزة | PAC وPAM وكبريتات الألمنيوم وكلوريد الحديديك وكربون قشرة جوز الهند وهيكساميتافوسفات الصوديوم للتخثير والندف وتنقية المياه. |
| `industry.aluminum-industry` | /industries/aluminum-industry/ | مواد كيميائية للألمنيوم \| كريوليت وصهارات | كريوليت اصطناعي وفلوروبورات البوتاسيوم وفلورو ألومينات البوتاسيوم للتحليل الكهربائي والسبك واللحام القوي والمواد الكاشطة المرتبطة بالراتنج. |
| `industry.oilfield-drilling` | /industries/oilfield-drilling/ | مواد كيميائية لحفر النفط \| محاليل وبوليمرات | فورمات البوتاسيوم وكلوريد الكالسيوم وكلوريد البوتاسيوم وPAM لسوائل الحفر والإكمال والصيانة. PAC وفورمات الصوديوم بمواصفات المشتري. |
| `product.calcium-formate` | /products/calcium-formate/ | فورمات الكالسيوم \| CAS 544-17-2 | فورمات الكالسيوم لتحميض الأعلاف وكمسرّع لبلوغ قوة الأسمنت. التسعير وفق نسبة المادة الفعالة والرطوبة وحجم الحبيبات. |
| `product.potassium-formate` | /products/potassium-formate/ | فورمات البوتاسيوم \| CAS 590-29-4 | فورمات البوتاسيوم لسوائل الحفر وإزالة الجليد وتسريع الأسمنت ودباغة الجلود. التسعير وفق نسبة المادة الفعالة والرطوبة. |
| `product.sodium-formate` | /products/sodium-formate/ | فورمات الصوديوم \| CAS 141-53-7 | فورمات الصوديوم لإنتاج حمض الفورميك ودباغة الجلود والصباغة. التسعير وفق نسبة المادة الفعالة وحدود الشوائب. |
| `product.potassium-tetraoxalate-dihydrate` | /products/potassium-tetraoxalate-dihydrate/ | تيترا أوكسالات البوتاسيوم \| CAS 6100-20-5 | تيترا أوكسالات البوتاسيوم ثنائي الهيدرات لإزالة الصدأ وتلميع المعادن وكمادة مرجعية للأس الهيدروجيني. التسعير وفق نسبة المادة الفعالة. |
| `product.polyacrylamide-anionic` | /products/polyacrylamide-anionic/ | بولي أكريلاميد أنيوني \| CAS 9003-05-8 | بولي أكريلاميد أنيوني بوزن جزيئي 12 مليون لندف مياه الصرف وتجفيف الحمأة. التسعير وفق اللزوجة. |
| `product.polyacrylamide-cationic` | /products/polyacrylamide-cationic/ | بولي أكريلاميد كاتيوني \| CAS 9003-05-8 | بولي أكريلاميد كاتيوني بأيونية 40% لندف مياه الصرف وتجفيف الحمأة. التسعير وفق الأيونية واللزوجة. |
| `product.polyaluminium-chloride` | /products/polyaluminium-chloride/ | كلوريد بولي الألمنيوم \| CAS 1327-41-9 | كلوريد بولي الألمنيوم لتخثير المياه ومياه الصرف وتحجيم الورق. التسعير وفق محتوى Al2O3 والقاعدية. |
| `product.potassium-fluoroborate` | /products/potassium-fluoroborate/ | فلوروبورات البوتاسيوم \| CAS 14075-53-7 | فلوروبورات البوتاسيوم كصهارة لسبك الألمنيوم وللحام القوي. التسعير وفق نسبة المادة الفعالة والرطوبة وحجم الحبيبات. |
| `product.synthetic-cryolite` | /products/synthetic-cryolite/ | كريوليت اصطناعي \| CAS 15096-52-3 | كريوليت اصطناعي للتحليل الكهربائي للألمنيوم والمواد الكاشطة ومعتمات المينا. التسعير وفق محتوى الفلور ونسبة الكريوليت. |
| `product.potassium-fluoroaluminate` | /products/potassium-fluoroaluminate/ | فلورو ألومينات البوتاسيوم \| CAS 13775-52-5 | فلورو ألومينات البوتاسيوم كصهارة لحام قوي للألمنيوم وحشوة لأحجار الجلخ. التسعير وفق نسبة المادة الفعالة وحجم الحبيبات. |
| `product.manganese-sulphate-monohydrate` | /products/manganese-sulphate-monohydrate/ | كبريتات المنغنيز \| CAS 10034-96-5 | كبريتات المنغنيز أحادية الهيدرات لخلطات الأعلاف وأسمدة العناصر الصغرى. التسعير وفق محتوى المنغنيز والمعادن الثقيلة. |
| `product.potassium-carbonate` | /products/potassium-carbonate/ | كربونات البوتاسيوم \| CAS 584-08-7 | كربونات البوتاسيوم للزجاج البصري وأملاح البوتاسيوم والأسمدة. التسعير وفق نسبة المادة الفعالة والكلوريد والكبريتات. |
| `product.calcium-chloride-dihydrate` | /products/calcium-chloride-dihydrate/ | كلوريد الكالسيوم ثنائي الهيدرات \| CAS 10035-04-8 | كلوريد الكالسيوم ثنائي الهيدرات بنسبة 74% CaCl2 لإزالة الجليد وكبت الغبار والتجفيف. التسعير وفق نسبة المادة الفعالة والشوائب. |
| `product.calcium-chloride-anhydrous` | /products/calcium-chloride-anhydrous/ | كلوريد الكالسيوم اللامائي \| CAS 10043-52-4 | كلوريد الكالسيوم اللامائي بنسبة 94% CaCl2 لإزالة الجليد وكبت الغبار والتجفيف. التسعير وفق نسبة المادة الفعالة والشوائب. |
| `product.citric-acid-chelated-iron` | /products/citric-acid-chelated-iron/ | حديد مخلب بالستريك \| CAS 3522-50-7 | حديد مخلب بحمض الستريك للأسمدة الذائبة في الماء والأسمدة الورقية. التسعير وفق محتوى الحديد والذوبانية وحجم الحبيبات. |
| `product.aluminium-sulphate` | /products/aluminium-sulphate/ | كبريتات الألمنيوم \| CAS 10043-01-3 | كبريتات الألمنيوم لتخثير المياه وتحجيم الورق والصباغة النسيجية. التسعير وفق محتوى Al2O3 والقاعدية. |
| `product.potash-alum` | /products/potash-alum/ | شب البوتاسيوم \| CAS 7784-24-9 | شب البوتاسيوم لتصفية المياه وتحجيم الورق والتثبيت النسيجي ودباغة الجلود. الاستخدام الغذائي من خط درجة منفصل. |
| `product.ammonium-chloride` | /products/ammonium-chloride/ | كلوريد الأمونيوم \| CAS 12125-02-9 | كلوريد الأمونيوم للبطاريات الجافة والجلفنة وصهارة اللحام والأسمدة والجلود. التسعير وفق نسبة المادة الفعالة. |
| `product.activated-carbon-coconut-shell` | /products/activated-carbon-coconut-shell/ | كربون منشط من جوز الهند \| CAS 7440-44-0 | كربون منشط من قشرة جوز الهند لتنقية المياه وإزالة اللون واسترجاع الذهب. التسعير وفق قيمة امتزاز اليود. |
| `product.sodium-molybdate` | /products/sodium-molybdate/ | موليبدات الصوديوم \| CAS 10102-40-6 | موليبدات الصوديوم ثنائية الهيدرات (Na₂MoO₄·2H₂O)، محتوى ≥ 99 % وموليبدنوم ≥ 39.3 %. مسحوق بلوري أبيض للزراعة والصناعة. |
| `product.sodium-diformate` | /products/sodium-diformate/ | ثنائي فورمات الصوديوم \| CAS 90867-38-2 | ثنائي فورمات الصوديوم محمّض وحافظ لأعلاف الدواجن والخنازير. المحتوى وحمض الفورميك والمعادن الثقيلة وفق NYSL-1016-2026. |
| `product.potassium-diformate` | /products/potassium-diformate/ | ثنائي فورمات البوتاسيوم \| CAS 20642-05-1 | ثنائي فورمات البوتاسيوم محمّض وبديل للمضادات الحيوية لأعلاف الخنازير والدواجن. 98% على أساس جاف؛ المحتوى والمعادن الثقيلة عند العرض. |
| `product.calcium-propionate` | /products/calcium-propionate/ | بروبيونات الكالسيوم \| CAS 4075-81-4 | بروبيونات الكالسيوم حافظة للأعلاف والأغذية، 98% على أساس جاف وفق GB 1886.356-2022. تثبيط العفن في العلف والمخبوزات. |
| `product.formic-acid` | /products/formic-acid/ | حمض الفورميك 85% \| CAS 64-18-6 | حمض الفورميك 85% درجة علف وفق NY/T 930-2006 لتحميض العلف والسيلاج. كذلك للجلود والصناعة؛ المحتوى والشوائب عند العرض. |
| `product.ferrous-sulphate-monohydrate` | /products/ferrous-sulphate-monohydrate/ | كبريتات الحديدوز \| CAS 17375-41-6 | كبريتات الحديدوز أحادية الهيدرات درجة علف وفق GB 34465-2017، نقاء 91.3% وحديد 30%. مكمل حديد للأعلاف والخلطات المعدنية. |
| `product.zinc-sulphate-monohydrate` | /products/zinc-sulphate-monohydrate/ | كبريتات الزنك \| CAS 7446-19-7 | كبريتات الزنك أحادية الهيدرات درجة علف وفق GB/T 25865-2010، نقاء 94.7% وزنك 34.5%. مكمل زنك للأعلاف والخلطات المعدنية. |
| `product.dicalcium-phosphate` | /products/dicalcium-phosphate/ | فوسفات ثنائي الكالسيوم \| CAS 7789-77-7 | فوسفات ثنائي الكالسيوم درجة علف، النوع I وفق GB 22549-2017. مكمل كالسيوم وفوسفور مع ضبط الفلور والزرنيخ والرصاص والكادميوم. |
| `product.calcium-carbonate` | /products/calcium-carbonate/ | كربونات الكالسيوم \| CAS 471-34-1 | كربونات الكالسيوم درجة علف، 98% CaCO3 على أساس جاف. مصدر كالسيوم للأعلاف والخلطات مع ضبط الزرنيخ والرصاص ضمن حدود سلامة الأعلاف. |
| `product.potassium-sorbate` | /products/potassium-sorbate/ | سوربات البوتاسيوم \| CAS 24634-61-5 | سوربات البوتاسيوم حافظة للأعلاف والأغذية، 98.0–101.0% على أساس جاف وفق GB 1886.39-2015. تثبط العفن والخميرة في العلف والمخبوزات. |
| `product.sodium-acetate-trihydrate` | /products/sodium-acetate-trihydrate/ | أسيتات الصوديوم الثلاثي \| EDO | لضبط الأس الهيدروجيني ودعم صباغة الجلود، مع تأكيد المواصفات والتعبئة عند التسعير. |
| `product.oxalic-acid-dihydrate` | /products/oxalic-acid-dihydrate/ | حمض الأكساليك ثنائي الماء \| EDO | حمض الأكساليك ثنائي الماء درجة ممتازة لتبييض الجلود ومعالجة الأسطح، بمحتوى لا يقل عن 99.6٪. |
| `product.glacial-acetic-acid` | /products/glacial-acetic-acid/ | حمض الأسيتيك الجليدي \| EDO | حمض الأسيتيك الجليدي النوع الأول لإزالة الجير وضبط الأس الهيدروجيني للجلود، بمحتوى لا يقل عن 99.8٪. |
| `product.ferric-chloride-anhydrous` | /products/ferric-chloride-anhydrous/ | كلوريد الحديديك اللامائي \| EDO | كلوريد الحديديك اللامائي النوع الثاني لمعالجة المياه الصناعية ومياه الصرف، وفق GB/T 1621-2023. |
| `product.monopotassium-phosphate` | /products/monopotassium-phosphate/ | فوسفات البوتاسيوم الأحادي (MKP) \| EDO | فوسفات البوتاسيوم الأحادي درجة سماد للمغذيات الذوابة، بمحتوى P₂O₅ ذواب لا يقل عن 51.0٪ وK₂O لا يقل عن 33.8٪. |
| `product.magnesium-sulphate-heptahydrate` | /products/magnesium-sulphate-heptahydrate/ | كبريتات المغنيسيوم سباعية الماء \| EDO | كبريتات المغنيسيوم سباعية الماء للزراعة، بمحتوى معلن من Mg وS الذوابين وفق GB/T 26568-2011. |
| `product.copper-sulphate-pentahydrate` | /products/copper-sulphate-pentahydrate/ | كبريتات النحاس خماسية الماء \| EDO | كبريتات النحاس خماسية الماء لتركيبات المغذيات الزراعية، مع تأكيد المحتوى والنحاس لكل دفعة. |
| `product.potassium-humate` | /products/potassium-humate/ | هومات البوتاسيوم \| EDO | هومات البوتاسيوم من مصدر معدني، خليط عضوي مركب، مع إعلان حمض الهيوميك الذواب وK₂O لكل دفعة. |
| `product.sodium-humate` | /products/sodium-humate/ | هومات الصوديوم \| EDO | هومات الصوديوم من مصدر معدني، خليط عضوي مركب، مع إعلان حمض الهيوميك الذواب والمواد غير الذوابة لكل دفعة. |
| `product.borax-decahydrate` | /products/borax-decahydrate/ | بوراكس عشاري الماء \| EDO | رباعي بورات الصوديوم عشاري الماء لتركيبات مغذيات البورون، ويختلف عن ثماني بورات الصوديوم رباعي الماء. |
| `product.sodium-chloride` | /products/sodium-chloride/ | كلوريد الصوديوم \| EDO | ملح صناعي جاف مكرر لصناعة الكلور والقلويات والمعالجة الصناعية، ويوفر منفصلًا عن ملح الطعام. |
| `product.magnesium-chloride-hexahydrate` | /products/magnesium-chloride-hexahydrate/ | كلوريد المغنيسيوم سداسي الماء \| EDO | كلوريد المغنيسيوم سداسي الماء على شكل رقائق بيضاء للمعالجة الصناعية، مع حساب MgCl₂ على أساس الملح اللامائي. |
| `product.potassium-chloride` | /products/potassium-chloride/ | كلوريد البوتاسيوم \| EDO | كلوريد البوتاسيوم الصناعي النوع الأول لسوائل الحفر والإكمال والصيانة، مع إعلان K₂O لكل دفعة. |
| `product.sodium-hexametaphosphate` | /products/sodium-hexametaphosphate/ | هيكساميتافوسفات الصوديوم \| CAS 10124-56-8 | هيكساميتافوسفات الصوديوم لمنع التكلس والتشتيت وفي المنسوجات. الاستخدام الغذائي يُورَّد من خط درجة منفصل. |
| `product.citric-acid-monohydrate` | /products/citric-acid-monohydrate/ | حمض الستريك أحادي الهيدرات \| CAS 5949-29-1 | حمض الستريك أحادي الهيدرات للمشروبات والمنظفات وإزالة تكلس المعادن. الاستخدام الغذائي يتطلب خط درجة غذائية منفصلًا. |
| `product.trisodium-citrate-dihydrate` | /products/trisodium-citrate-dihydrate/ | سترات ثلاثي الصوديوم \| CAS 6132-04-3 | سترات ثلاثي الصوديوم ثنائية الهيدرات كمنظّم للمشروبات والأجبان المطبوخة والمنظفات. التسعير وفق نسبة المادة الفعالة. |
| `product.sodium-bicarbonate` | /products/sodium-bicarbonate/ | بيكربونات الصوديوم \| CAS 144-55-8 | بيكربونات الصوديوم للاستخدام الغذائي والعلفي والصناعي. الاستخدامان الغذائي والعلفي يُورَّدان من خطي درجة منفصلين. |
| `404` | /404.html | الصفحة غير موجودة | الصفحة التي طلبتها غير موجودة أو تم نقلها. استخدم الروابط في هذه الصفحة للعودة إلى الموقع. |

#### 日本語（`ja`，og_locale `ja_JP`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | / | 中国の化学原料サプライヤー・輸出 \| E-DOCHEM | 中国の化学原料商社。ご指定のグレードと規格をお知らせください。グレード確認、輸出書類の準備支援、取引条件を見積時に確認します。 |
| `products` | /products/ | 製品リスト \| 用途別の基礎化学品 | 業界別に基礎化学品の製品リストをご覧いただけます。各製品ページに CAS番号、外観、包装、仕様項目を掲載。 |
| `industries` | /industries/ | 供給業界 \| 8つの用途分野 | 食品、飼料、皮革、工業、農業、水処理、アルミニウム、油田掘削の8分野を一つの供給ルートで対応。工程に合う製品を確認できます。 |
| `about` | /about/ | 会社概要 \| 基礎化学品の輸出サプライヤー EDO | 約20年の販売・輸出経験を持つチームの基礎化学品商社。仕様に応じた見積、COA・MSDS・TDS 対応、4つの積出港からの供給。 |
| `quality` | /quality/ | 品質と書類 \| COA・MSDS・TDS をご請求により提出 | 商社として見積時に確認できる書類：分析証明書、安全データシート、技術データシート、パッキングリスト、原産地証明書。 |
| `faq` | /faq/ | よくある質問 \| サンプル・最小発注量・包装・輸出 | サンプル、COA・MSDS、最小発注量、包装、支払、納期、輸出市場に関する質問への回答。 |
| `contact` | /contact/ | お問い合わせ・見積依頼 | 必要な製品、グレード、数量をお送りください。価格、最小発注量、納期、そのグレードで提出できる書類を含む見積をご回答します。 |
| `privacy` | /privacy/ | プライバシーポリシー｜問い合わせデータの取り扱い | 問い合わせフォームで収集する個人データ、その目的、保管期間、関与する処理事業者、およびお客様の権利について説明します。 |
| `guides` | /guides/ | 基礎化学品の調達・輸出ガイド \| EDO | グレード指定、輸出書類、包装選定の実務ガイド。中国からの基礎化学品輸出、最少ロット 1MT から、COA・MSDS・TDS 対応。 |
| `industry.feed-additives` | /industries/feed-additives/ | 飼料添加物 \| 酸味料・保存剤・ミネラル | ギ酸カルシウム、二ギ酸ナトリウム、リン酸水素カルシウムを飼料の酸性化・保存・ミネラル栄養に。規格限度は見積時に確認します。 |
| `industry.food-additives` | /industries/food-additives/ | 食品添加物 \| クエン酸・保存料 | クエン酸一水和物、クエン酸三ナトリウム、ソルビン酸カリウム、プロピオン酸カルシウム、炭酸水素ナトリウムを食品加工向けに。グレードは見積時に確認。 |
| `industry.leather-processing` | /industries/leather-processing/ | 皮革用化学品 \| ベイティング・鞣し・染色 | ギ酸カリウム、カリミョウバン、酢酸ナトリウム三水和物、シュウ酸二水和物を皮革処理に。仕様は見積時に確認します。 |
| `industry.industrial-manufacturing` | /industries/industrial-manufacturing/ | 工業用化学品 \| 塩化物・シュウ酸塩 | 塩化カルシウム、塩化ナトリウム、塩化マグネシウム、ヘキサメタリン酸ナトリウム、テトラオキザレートカリウムを工業製剤へ。グレード別見積。 |
| `industry.agriculture` | /industries/agriculture/ | 農業用化学品 \| 作物栄養・土壌資材 | リン酸二水素カリウム（MKP）、硫酸マグネシウム七水和物、クエン酸キレート鉄、ホウ砂十水和物を灌水施肥と作物栄養に。グレードは見積時確認。 |
| `industry.water-treatment` | /industries/water-treatment/ | 水処理用化学品 \| 凝集剤・吸着剤 | PAC、PAM、硫酸アルミニウム、塩化第二鉄、ヤシ殻活性炭、ヘキサメタリン酸ナトリウムを凝集・フロック形成・水の浄化に供給します。 |
| `industry.aluminum-industry` | /industries/aluminum-industry/ | アルミニウム工業用化学品 \| フラックス | 合成クライオライト、テトラフルオロホウ酸カリウム、ヘキサフルオロアルミン酸カリウムをアルミニウム電解・鋳造・ろう付け・樹脂結合研削材に供給します。 |
| `industry.oilfield-drilling` | /industries/oilfield-drilling/ | 油田掘削用化学品 \| ブライン・ポリマー | ギ酸カリウム、塩化カルシウム、塩化カリウム、PAMを掘削・完成坑・修井流体に。PACとギ酸ナトリウムは仕様に応じて供給します。 |
| `product.calcium-formate` | /products/calcium-formate/ | ギ酸カルシウム \| CAS 544-17-2 | 飼料用酸味料・保存剤、セメントの初期強度促進剤として使用。純度、水分、粒度に合わせて見積します。 |
| `product.potassium-formate` | /products/potassium-formate/ | ギ酸カリウム \| CAS 590-29-4 | 掘削流体、融雪剤、セメント促進剤、皮革の石灰漬けに使用。純度と水分に合わせて見積します。 |
| `product.sodium-formate` | /products/sodium-formate/ | ギ酸ナトリウム \| CAS 141-53-7 | ギ酸製造の原料、皮革の石灰漬け、染色・捺染の還元剤に使用。純度と不純物限度に合わせて見積します。 |
| `product.potassium-tetraoxalate-dihydrate` | /products/potassium-tetraoxalate-dihydrate/ | テトラオキザレートカリウム \| CAS 6100-20-5 | さび除去、金属研磨、pH標準物質として使用されるテトラオキザレートカリウム二水和物。純度に合わせて見積。 |
| `product.polyacrylamide-anionic` | /products/polyacrylamide-anionic/ | ポリアクリルアミド アニオン型 \| CAS 9003-05-8 | 分子量1200万のアニオン型。下水・産業排水の凝集と汚泥脱水に使用。粘度に合わせて見積します。 |
| `product.polyacrylamide-cationic` | /products/polyacrylamide-cationic/ | ポリアクリルアミド カチオン型 \| CAS 9003-05-8 | イオン化度40%のカチオン型。下水・産業排水の凝集と汚泥脱水に使用。イオン化度と粘度に合わせて見積。 |
| `product.polyaluminium-chloride` | /products/polyaluminium-chloride/ | ポリ塩化アルミニウム \| CAS 1327-41-9 | 水・排水処理の凝集剤、紙のサイズ剤として使用。Al2O3含有量と塩基度に合わせて見積します。 |
| `product.potassium-fluoroborate` | /products/potassium-fluoroborate/ | テトラフルオロホウ酸カリウム \| CAS 14075-53-7 | アルミニウム鋳造とろう付けのフラックスとして使用。純度、水分、粒度に合わせて見積します。 |
| `product.synthetic-cryolite` | /products/synthetic-cryolite/ | 合成クライオライト \| CAS 15096-52-3 | アルミニウム電解、研削材、ほうろうの乳白剤として使用。フッ素含有量とクライオライト比に合わせて見積。 |
| `product.potassium-fluoroaluminate` | /products/potassium-fluoroaluminate/ | ヘキサフルオロアルミン酸カリウム \| CAS 13775-52-5 | アルミニウム合金のろう付けフラックス、砥石のフィラーとして使用。純度と粒度に合わせて見積します。 |
| `product.manganese-sulphate-monohydrate` | /products/manganese-sulphate-monohydrate/ | 硫酸マンガン一水和物 \| CAS 10034-96-5 | 飼料用プレミックスと微量要素肥料に使用。マンガン含有量と重金属に合わせて見積します。 |
| `product.potassium-carbonate` | /products/potassium-carbonate/ | 炭酸カリウム \| CAS 584-08-7 | 光学ガラス、カリウム塩、肥料に使用。純度、塩化物、硫酸塩の限度に合わせて見積します。 |
| `product.calcium-chloride-dihydrate` | /products/calcium-chloride-dihydrate/ | 塩化カルシウム二水和物 \| CAS 10035-04-8 | CaCl2 74%。融雪、砂塵抑制、乾燥剤として使用。純度と不純物限度に合わせて見積します。 |
| `product.calcium-chloride-anhydrous` | /products/calcium-chloride-anhydrous/ | 無水塩化カルシウム \| CAS 10043-52-4 | CaCl2 94%。融雪、砂塵抑制、乾燥剤として使用。純度と不純物限度に合わせて見積します。 |
| `product.citric-acid-chelated-iron` | /products/citric-acid-chelated-iron/ | クエン酸キレート鉄 \| CAS 3522-50-7 | 水溶性肥料・葉面散布肥料の鉄源として使用。鉄含有量、溶解性、粒度に合わせて見積します。 |
| `product.aluminium-sulphate` | /products/aluminium-sulphate/ | 硫酸アルミニウム \| CAS 10043-01-3 | 水の凝集、紙のサイジング、繊維染色に使用。Al2O3含有量と塩基度に合わせて見積します。 |
| `product.potash-alum` | /products/potash-alum/ | カリミョウバン \| CAS 7784-24-9 | 水の清澄化、紙のサイジング、繊維の媒染、皮革のなめしに使用。食品用途は別ラインで供給します。 |
| `product.ammonium-chloride` | /products/ammonium-chloride/ | 塩化アンモニウム \| CAS 12125-02-9 | 乾電池、亜鉛めっき、はんだフラックス、肥料、皮革加工に使用。純度に合わせて見積します。 |
| `product.activated-carbon-coconut-shell` | /products/activated-carbon-coconut-shell/ | 活性炭 ヤシ殻 \| CAS 7440-44-0 | 水の浄化、脱色、金の回収に使用されるヤシ殻活性炭。ヨウ素吸着性能に合わせて見積します。 |
| `product.sodium-molybdate` | /products/sodium-molybdate/ | モリブデン酸ナトリウム \| CAS 10102-40-6 | モリブデン酸ナトリウム二水和物（Na₂MoO₄·2H₂O）。含量 ≥ 99 %、モリブデン ≥ 39.3 %。農業・工業用の白色結晶性粉末。 |
| `product.sodium-diformate` | /products/sodium-diformate/ | 二ギ酸ナトリウム \| CAS 90867-38-2 | 鶏・子豚向け飼料用酸味料の二ギ酸ナトリウム。含量・ギ酸・重金属は NYSL-1016-2026 に基づき見積時に確認します。 |
| `product.potassium-diformate` | /products/potassium-diformate/ | 二ギ酸カリウム \| CAS 20642-05-1 | 豚・鶏の飼料用酸味料、二ギ酸カリウム。乾燥基準98%以上。含量・重金属は見積時に確認します。 |
| `product.calcium-propionate` | /products/calcium-propionate/ | プロピオン酸カルシウム \| CAS 4075-81-4 | 飼料・食品用保存料のプロピオン酸カルシウム。GB 1886.356-2022 適合、乾燥基準98%以上。飼料・ベーカリーの防カビに。 |
| `product.formic-acid` | /products/formic-acid/ | ギ酸 85% \| CAS 64-18-6 | 飼料用ギ酸85%。NY/T 930-2006 適合、飼料・サイレージの酸味料に。皮革・工業用にも供給。含量・不純物は見積時に確認。 |
| `product.ferrous-sulphate-monohydrate` | /products/ferrous-sulphate-monohydrate/ | 硫酸亜鉄一水和物 \| CAS 17375-41-6 | 飼料用硫酸亜鉄一水和物。GB 34465-2017 適合、純度91.3%・鉄分30%以上。飼料・ミネラルプレミックス用の鉄分補給に。 |
| `product.zinc-sulphate-monohydrate` | /products/zinc-sulphate-monohydrate/ | 硫酸亜鉛一水和物 \| CAS 7446-19-7 | 飼料用硫酸亜鉛一水和物。GB/T 25865-2010 適合、純度94.7%・亜鉛34.5%以上。飼料・ミネラルプレミックス用の亜鉛補給に。 |
| `product.dicalcium-phosphate` | /products/dicalcium-phosphate/ | リン酸水素カルシウム \| CAS 7789-77-7 | 飼料用リン酸水素カルシウム。GB 22549-2017 のI型に適合。フッ素・ヒ素・鉛・カドミウムを管理したカルシウム・リン補給剤。 |
| `product.calcium-carbonate` | /products/calcium-carbonate/ | 炭酸カルシウム \| CAS 471-34-1 | 飼料用炭酸カルシウム。乾燥基準 CaCO3 98%以上。ヒ素・鉛を飼料衛生の限度内に管理した、飼料・プレミックス用カルシウム源。 |
| `product.potassium-sorbate` | /products/potassium-sorbate/ | ソルビン酸カリウム \| CAS 24634-61-5 | 飼料・食品用保存料のソルビン酸カリウム。GB 1886.39-2015 適合、乾燥基準98.0〜101.0%。飼料・ベーカリーのカビ・酵母を抑制。 |
| `product.sodium-acetate-trihydrate` | /products/sodium-acetate-trihydrate/ | 酢酸ナトリウム三水和物 \| EDO | 皮革処理の緩衝・pH調整・染色支援向け。仕様と梱包は見積時に確認します。 |
| `product.oxalic-acid-dihydrate` | /products/oxalic-acid-dihydrate/ | シュウ酸二水和物 \| EDO | 皮革の漂白・表面処理向けプレミアム級シュウ酸二水和物。含量99.6%以上。 |
| `product.glacial-acetic-acid` | /products/glacial-acetic-acid/ | 氷酢酸 \| EDO | 皮革の脱灰・pH調整向け工業用氷酢酸Ⅰ型。酢酸含量99.8%以上。 |
| `product.ferric-chloride-anhydrous` | /products/ferric-chloride-anhydrous/ | 無水塩化鉄(III) \| EDO | 工業用水・排水処理向け無水塩化鉄(III)Ⅱ類。GB/T 1621-2023に対応。 |
| `product.monopotassium-phosphate` | /products/monopotassium-phosphate/ | リン酸二水素カリウム（MKP） \| EDO | 水溶性養分向け肥料級MKP。水溶性P₂O₅ 51.0%以上、K₂O 33.8%以上。 |
| `product.magnesium-sulphate-heptahydrate` | /products/magnesium-sulphate-heptahydrate/ | 硫酸マグネシウム七水和物 \| EDO | GB/T 26568-2011に基づき水溶性Mg・Sを明示した農業用硫酸マグネシウム七水和物。 |
| `product.copper-sulphate-pentahydrate` | /products/copper-sulphate-pentahydrate/ | 硫酸銅五水和物 \| EDO | 農業用養分製剤向け硫酸銅五水和物。含量と銅分はロットごとに確認します。 |
| `product.potassium-humate` | /products/potassium-humate/ | フミン酸カリウム \| EDO | 鉱物源フミン酸カリウムの複合有機混合物。可溶性フミン酸とK₂Oはロットごとに明示します。 |
| `product.sodium-humate` | /products/sodium-humate/ | フミン酸ナトリウム \| EDO | 鉱物源フミン酸ナトリウムの複合有機混合物。可溶性フミン酸と不溶物はロットごとに明示します。 |
| `product.borax-decahydrate` | /products/borax-decahydrate/ | ホウ砂十水和物 \| EDO | ホウ素養分製剤向け十水ホウ酸ナトリウム。四水八ホウ酸二ナトリウムとは別製品です。 |
| `product.sodium-chloride` | /products/sodium-chloride/ | 塩化ナトリウム \| EDO | 塩アルカリ・一般工業処理向け精製乾燥工業塩。食用塩とは区分して供給します。 |
| `product.magnesium-chloride-hexahydrate` | /products/magnesium-chloride-hexahydrate/ | 塩化マグネシウム六水和物 \| EDO | 工業処理向け白色フレーク状塩化マグネシウム六水和物。MgCl₂含量は無水塩基準で表示します。 |
| `product.potassium-chloride` | /products/potassium-chloride/ | 塩化カリウム \| EDO | 油田掘削・完成坑・修井ブライン向け工業用塩化カリウムⅠ類。K₂Oはロットごとに明示します。 |
| `product.sodium-hexametaphosphate` | /products/sodium-hexametaphosphate/ | ヘキサメタリン酸ナトリウム \| CAS 10124-56-8 | スケール抑制、分散、繊維の金属イオン封鎖に使用。食品用途は別ラインの食品用グレードで供給します。 |
| `product.citric-acid-monohydrate` | /products/citric-acid-monohydrate/ | クエン酸一水和物 \| CAS 5949-29-1 | 飲料、洗剤、金属の脱スケールに使用。食品用途は別ラインの食品用グレードが必要です。 |
| `product.trisodium-citrate-dihydrate` | /products/trisodium-citrate-dihydrate/ | クエン酸三ナトリウム \| CAS 6132-04-3 | 飲料の緩衝剤、プロセスチーズの乳化塩、洗剤に使用。純度とpHに合わせて見積します。 |
| `product.sodium-bicarbonate` | /products/sodium-bicarbonate/ | 炭酸水素ナトリウム \| CAS 144-55-8 | 食品、飼料、排煙脱硫、洗剤に使用。食品用途と飼料用途はそれぞれ別グレードのラインで供給します。 |
| `404` | /404.html | ページが見つかりません | お探しのページは存在しないか、移動した可能性があります。このページのリンクからサイトへお戻りください。 |

#### 한국어（`ko`，og_locale `ko_KR`）

| page-key | URL | title | description |
|---|---|---|---|
| `home` | / | 중국 화학 원료 공급업체·수출 \| E-DOCHEM | 중국 화학 원료 무역 공급업체. 등급과 사양을 보내 주시면 등급 확인, 수출 서류 준비 지원, 거래 조건을 견적 시 확정합니다. |
| `products` | /products/ | 제품 목록 \| 적용 분야별 기초화학품 | 산업별로 기초화학품 제품 목록을 확인하세요. 각 제품 페이지에 CAS 번호, 외관, 포장, 사양 항목이 있습니다. |
| `industries` | /industries/ | 공급 산업 \| 8개 적용 분야 | 식품, 사료, 가죽, 산업, 농업, 수처리, 알루미늄, 유전 시추의 8개 산업에 하나의 공급 경로로 대응합니다. 공정에 맞는 제품을 확인하세요. |
| `about` | /about/ | 회사 소개 \| 기초화학품 수출 공급업체 EDO | 약 20년의 판매·수출 경험을 가진 팀의 기초화학품 무역 공급업체. 사양 기준 견적, COA·MSDS·TDS 제공, 4개 선적항 대응. |
| `quality` | /quality/ | 품질 및 서류 \| COA·MSDS·TDS 요청 시 제출 | 무역 공급업체로서 견적 시 확인 가능한 서류: 분석성적서, 물질안전보건자료, 기술자료, 패킹리스트, 원산지증명서. |
| `faq` | /faq/ | 자주 묻는 질문 \| 샘플·최소주문수량·포장·수출 | 기초화학품의 샘플, COA·MSDS, 최소주문수량, 포장, 결제, 납기, 수출 시장에 대한 답변. |
| `contact` | /contact/ | 문의 및 견적 요청 | 필요한 제품, 등급, 수량을 보내 주십시오. 가격, 최소주문수량, 납기, 해당 등급에서 제출 가능한 서류를 담은 견적을 회신합니다. |
| `privacy` | /privacy/ | 개인정보 처리방침 \| 문의 데이터 처리 방식 | 문의 양식에서 수집하는 개인정보, 수집 목적, 보관 기간, 관여하는 처리 사업자 및 귀하의 권리에 대해 설명합니다. |
| `guides` | /guides/ | 기초화학품 구매·수출 가이드 \| EDO | 등급 지정, 수출 서류, 포장 선정에 대한 실무 가이드. 중국산 기초화학품 수출, 최소 1MT부터, COA·MSDS·TDS 제공. |
| `industry.feed-additives` | /industries/feed-additives/ | 사료 첨가제 \| 산미제·보존제·미네랄 | 포름산칼슘, 디포름산나트륨, 인산수소칼슘을 사료 산도 조절·보존·미네랄 영양에 공급합니다. 등급별 한계는 견적 시 확인합니다. |
| `industry.food-additives` | /industries/food-additives/ | 식품 첨가물 \| 구연산·보존료 | 구연산 일수화물, 구연산삼나트륨, 소르빈산칼륨, 프로피온산칼슘, 탄산수소나트륨을 식품 가공용으로 공급합니다. 등급은 견적 시 확인. |
| `industry.leather-processing` | /industries/leather-processing/ | 가죽용 화학품 \| 베이팅·묻두질·염색 | 포름산칼륨, 칼륨 명반, 아세트산나트륨 삼수화물, 옥살산 이수화물을 가죽 가공에 공급합니다. 사양은 견적 시 확인합니다. |
| `industry.industrial-manufacturing` | /industries/industrial-manufacturing/ | 공업용 화학품 \| 염화물·옥살산염 | 염화칼슘, 염화나트륨, 염화마그네슘, 헥사메타인산나트륨, 테트라옥살산칼륨을 공업 제제에 등급별로 견적합니다. |
| `industry.agriculture` | /industries/agriculture/ | 농업용 화학품 \| 작물 영양·토양 자재 | 인산일칼륨(MKP), 황산마그네슘 칠수화물, 시트르산 킬레이트 철, 붕사 십수화물을 관비와 작물 영양에 공급합니다. 등급은 견적 시 확인합니다. |
| `industry.water-treatment` | /industries/water-treatment/ | 수처리용 화학품 \| 응집제·흡착제 | PAC, PAM, 황산알루미늄, 염화제이철, 야자각 활성탄, 헥사메타인산나트륨을 응집·플록 형성·수처리에 공급합니다. |
| `industry.aluminum-industry` | /industries/aluminum-industry/ | 알루미늄 공업용 화학품 \| 플럭스 | 합성 빙정석, 테트라플루오로붕산칼륨, 헥사플루오로알루민산칼륨을 알루미늄 전해·주조·브레이징·수지 연마재에 공급합니다. |
| `industry.oilfield-drilling` | /industries/oilfield-drilling/ | 유전 시추용 화학품 \| 브라인·폴리머 | 포름산칼륨, 염화칼슘, 염화칼륨, PAM을 시추·완결·작업 유체에 공급합니다. PAC와 포름산나트륨은 사양별 공급합니다. |
| `product.calcium-formate` | /products/calcium-formate/ | 포름산칼슘 \| CAS 544-17-2 | 사료용 산미제·보존제, 시멘트 초기 강도 촉진제로 사용. 함량, 수분, 입도에 맞춰 견적합니다. |
| `product.potassium-formate` | /products/potassium-formate/ | 포름산칼륨 \| CAS 590-29-4 | 굴착 유체, 융설제, 시멘트 촉진제, 가죽 베이팅에 사용. 함량과 수분에 맞춰 견적합니다. |
| `product.sodium-formate` | /products/sodium-formate/ | 포름산나트륨 \| CAS 141-53-7 | 포름산 제조 원료, 가죽 베이팅, 염색·날염 환원제로 사용. 함량과 불순물 한계에 맞춰 견적합니다. |
| `product.potassium-tetraoxalate-dihydrate` | /products/potassium-tetraoxalate-dihydrate/ | 테트라옥살산칼륨 \| CAS 6100-20-5 | 녹 제거, 금속 연마, pH 표준 물질로 사용되는 테트라옥살산칼륨 이수화물. 함량에 맞춰 견적합니다. |
| `product.polyacrylamide-anionic` | /products/polyacrylamide-anionic/ | 폴리아크릴아미드 음이온형 \| CAS 9003-05-8 | 분자량 1200만 음이온형. 하수·산업 폐수 응집과 슬러지 탈수에 사용. 점도에 맞춰 견적합니다. |
| `product.polyacrylamide-cationic` | /products/polyacrylamide-cationic/ | 폴리아크릴아미드 양이온형 \| CAS 9003-05-8 | 이온화도 40% 양이온형. 하수·산업 폐수 응집과 슬러지 탈수에 사용. 이온화도와 점도에 맞춰 견적합니다. |
| `product.polyaluminium-chloride` | /products/polyaluminium-chloride/ | 폴리염화알루미늄 \| CAS 1327-41-9 | 수처리·폐수 처리 응집제, 제지 사이징에 사용. Al2O3 함량과 염기도에 맞춰 견적합니다. |
| `product.potassium-fluoroborate` | /products/potassium-fluoroborate/ | 테트라플루오로붕산칼륨 \| CAS 14075-53-7 | 알루미늄 주조와 브레이징 플럭스로 사용. 함량, 수분, 입도에 맞춰 견적합니다. |
| `product.synthetic-cryolite` | /products/synthetic-cryolite/ | 합성 빙정석 \| CAS 15096-52-3 | 알루미늄 전해, 연마재, 법랑 유백제에 사용. 불소 함량과 빙정석 비율에 맞춰 견적합니다. |
| `product.potassium-fluoroaluminate` | /products/potassium-fluoroaluminate/ | 헥사플루오로알루민산칼륨 \| CAS 13775-52-5 | 알루미늄 합금 브레이징 플럭스, 연마 숫돌 충진제로 사용. 함량과 입도에 맞춰 견적합니다. |
| `product.manganese-sulphate-monohydrate` | /products/manganese-sulphate-monohydrate/ | 황산망간 일수화물 \| CAS 10034-96-5 | 사료용 프레믹스와 미량요소 비료에 사용. 망간 함량과 중금속에 맞춰 견적합니다. |
| `product.potassium-carbonate` | /products/potassium-carbonate/ | 탄산칼륨 \| CAS 584-08-7 | 광학 유리, 칼륨염, 비료에 사용. 함량, 염화물, 황산염 한계에 맞춰 견적합니다. |
| `product.calcium-chloride-dihydrate` | /products/calcium-chloride-dihydrate/ | 염화칼슘 이수화물 \| CAS 10035-04-8 | CaCl2 74%. 융설, 분진 억제, 건조제로 사용. 함량과 불순물 한계에 맞춰 견적합니다. |
| `product.calcium-chloride-anhydrous` | /products/calcium-chloride-anhydrous/ | 무수 염화칼슘 \| CAS 10043-52-4 | CaCl2 94%. 융설, 분진 억제, 건조제로 사용. 함량과 불순물 한계에 맞춰 견적합니다. |
| `product.citric-acid-chelated-iron` | /products/citric-acid-chelated-iron/ | 시트르산 킬레이트 철 \| CAS 3522-50-7 | 수용성 비료·엽면 시비용 철원으로 사용. 철 함량, 용해성, 입도에 맞춰 견적합니다. |
| `product.aluminium-sulphate` | /products/aluminium-sulphate/ | 황산알루미늄 \| CAS 10043-01-3 | 수처리 응집, 제지 사이징, 섬유 염색에 사용. Al2O3 함량과 염기도에 맞춰 견적합니다. |
| `product.potash-alum` | /products/potash-alum/ | 칼륨 명반 \| CAS 7784-24-9 | 수질 정화, 제지 사이징, 섬유 매염, 가죽 무두질에 사용. 식품용은 별도 라인으로 공급합니다. |
| `product.ammonium-chloride` | /products/ammonium-chloride/ | 염화암모늄 \| CAS 12125-02-9 | 건전지, 아연 도금, 납땜 플럭스, 비료, 가죽 가공에 사용. 함량에 맞춰 견적합니다. |
| `product.activated-carbon-coconut-shell` | /products/activated-carbon-coconut-shell/ | 활성탄 야자각 \| CAS 7440-44-0 | 수질 정화, 탈색, 금 회수에 사용되는 야자각 활성탄. 요오드 흡착가에 맞춰 견적합니다. |
| `product.sodium-molybdate` | /products/sodium-molybdate/ | 몰리브덴산나트륨 \| CAS 10102-40-6 | 몰리브덴산나트륨 이수화물(Na₂MoO₄·2H₂O). 함량 ≥ 99 %, 몰리브덴 ≥ 39.3 %. 농업 및 공업용 백색 결정성 분말. |
| `product.sodium-diformate` | /products/sodium-diformate/ | 디포름산나트륨 \| CAS 90867-38-2 | 가금류·자돈용 사료 산미제 디포름산나트륨. 함량·포름산·중금속은 NYSL-1016-2026에 따라 견적 시 확인합니다. |
| `product.potassium-diformate` | /products/potassium-diformate/ | 디포름산칼륨 \| CAS 20642-05-1 | 돼지·가금류 사료용 산미제 디포름산칼륨. 건조 기준 98% 이상. 함량·중금속은 견적 시 확인합니다. |
| `product.calcium-propionate` | /products/calcium-propionate/ | 프로피온산칼슘 \| CAS 4075-81-4 | 사료·식품 보존제 프로피온산칼슘. GB 1886.356-2022 적합, 건조 기준 98% 이상. 사료·베이커리의 곰팡이 억제. |
| `product.formic-acid` | /products/formic-acid/ | 포름산 85% \| CAS 64-18-6 | 사료용 포름산 85%. NY/T 930-2006 적합, 사료·사일리지 산미제용. 가죽·공업용에도 공급. 함량·불순물은 견적 시 확인. |
| `product.ferrous-sulphate-monohydrate` | /products/ferrous-sulphate-monohydrate/ | 황산제일철 일수화물 \| CAS 17375-41-6 | 사료용 황산제일철 일수화물. GB 34465-2017 적합, 순도 91.3%·철분 30% 이상. 사료·미네랄 프리믹스용 철분 보충. |
| `product.zinc-sulphate-monohydrate` | /products/zinc-sulphate-monohydrate/ | 황산아연 일수화물 \| CAS 7446-19-7 | 사료용 황산아연 일수화물. GB/T 25865-2010 적합, 순도 94.7%·아연 34.5% 이상. 사료·미네랄 프리믹스용 아연 보충. |
| `product.dicalcium-phosphate` | /products/dicalcium-phosphate/ | 인산수소칼슘 \| CAS 7789-77-7 | 사료용 인산수소칼슘. GB 22549-2017 I형 적합. 불소·비소·납·카드뮴을 관리한 칼슘·인 보충제. |
| `product.calcium-carbonate` | /products/calcium-carbonate/ | 탄산칼슘 \| CAS 471-34-1 | 사료용 탄산칼슘. 건조 기준 CaCO3 98% 이상. 비소·납을 사료 위생 한도 내로 관리한 사료·프리믹스용 칼슘 공급원. |
| `product.potassium-sorbate` | /products/potassium-sorbate/ | 소륭산칼륨 \| CAS 24634-61-5 | 사료·식품 보존제 소륭산칼륨. GB 1886.39-2015 적합, 건조 기준 98.0–101.0%. 사료·베이커리의 곰팡이·효모 억제. |
| `product.sodium-acetate-trihydrate` | /products/sodium-acetate-trihydrate/ | 아세트산나트륨 삼수화물 \| EDO | 가죽 처리의 완충, pH 조절 및 염색 지원용이며 사양과 포장은 견적 시 확정합니다. |
| `product.oxalic-acid-dihydrate` | /products/oxalic-acid-dihydrate/ | 옥살산 이수화물 \| EDO | 가죽 표백 및 표면 처리용 프리미엄급 옥살산 이수화물로 순도는 99.6% 이상입니다. |
| `product.glacial-acetic-acid` | /products/glacial-acetic-acid/ | 빙초산 \| EDO | 가죽 탈회 및 pH 조절용 I형 빙초산으로 초산 함량은 99.8% 이상입니다. |
| `product.ferric-chloride-anhydrous` | /products/ferric-chloride-anhydrous/ | 무수 염화철(III) \| EDO | 산업용수 및 폐수 처리용 II형 무수 염화철(III)로 GB/T 1621-2023에 대응합니다. |
| `product.monopotassium-phosphate` | /products/monopotassium-phosphate/ | 인산일칼륨(MKP) \| EDO | 수용성 양분용 비료급 MKP로 수용성 P₂O₅ 51.0% 이상, K₂O 33.8% 이상입니다. |
| `product.magnesium-sulphate-heptahydrate` | /products/magnesium-sulphate-heptahydrate/ | 황산마그네슘 칠수화물 \| EDO | GB/T 26568-2011에 따라 수용성 Mg와 S를 명시한 농업용 황산마그네슘 칠수화물입니다. |
| `product.copper-sulphate-pentahydrate` | /products/copper-sulphate-pentahydrate/ | 황산구리 오수화물 \| EDO | 농업용 영양제 배합용 황산구리 오수화물로 순도와 구리 함량은 로트별로 확인합니다. |
| `product.potassium-humate` | /products/potassium-humate/ | 휴믹산칼륨 \| EDO | 광물 유래 휴믹산칼륨 복합 유기 혼합물로 수용성 휴믹산과 K₂O는 로트별로 명시합니다. |
| `product.sodium-humate` | /products/sodium-humate/ | 휴믹산나트륨 \| EDO | 광물 유래 휴믹산나트륨 복합 유기 혼합물로 수용성 휴믹산과 불용분은 로트별로 명시합니다. |
| `product.borax-decahydrate` | /products/borax-decahydrate/ | 붕사 십수화물 \| EDO | 붕소 영양제 배합용 십수화 사붕산나트륨으로 사수화 팔붕산이나트륨과 구분되는 제품입니다. |
| `product.sodium-chloride` | /products/sodium-chloride/ | 염화나트륨 \| EDO | 염소-알칼리 및 일반 산업 공정용 정제 건조 공업염으로 식용염과 구분하여 공급합니다. |
| `product.magnesium-chloride-hexahydrate` | /products/magnesium-chloride-hexahydrate/ | 염화마그네슘 육수화물 \| EDO | 산업 공정용 백색 플레이크형 염화마그네슘 육수화물로 MgCl₂ 함량은 무수염 기준으로 표시합니다. |
| `product.potassium-chloride` | /products/potassium-chloride/ | 염화칼륨 \| EDO | 유전 시추, 완결 및 작업용 브라인용 I형 산업용 염화칼륨으로 K₂O는 로트별로 명시합니다. |
| `product.sodium-hexametaphosphate` | /products/sodium-hexametaphosphate/ | 헥사메타인산나트륨 \| CAS 10124-56-8 | 스케일 억제, 분산, 섬유 금속 이온 봉쇄에 사용. 식품용은 별도 등급 라인으로 공급합니다. |
| `product.citric-acid-monohydrate` | /products/citric-acid-monohydrate/ | 시트르산 일수화물 \| CAS 5949-29-1 | 음료, 세제, 금속 탈스케일에 사용. 식품용은 별도의 식품용 등급 라인이 필요합니다. |
| `product.trisodium-citrate-dihydrate` | /products/trisodium-citrate-dihydrate/ | 시트르산삼나트륨 \| CAS 6132-04-3 | 음료 완충제, 가공 치즈 유화염, 세제에 사용. 함량과 pH에 맞춰 견적합니다. |
| `product.sodium-bicarbonate` | /products/sodium-bicarbonate/ | 탄산수소나트륨 \| CAS 144-55-8 | 식품, 사료, 배연 탈황, 세제에 사용. 식품용과 사료용은 각각 별도 등급 라인으로 공급합니다. |
| `404` | /404.html | 페이지를 찾을 수 없습니다 | 요청하신 페이지가 존재하지 않거나 이동되었습니다. 이 페이지의 링크를 이용해 사이트로 돌아가십시오. |

## 4. 化学与行业术语对照表

本表直接读取五语语言包，是翻译与复核依据；新增内容不得另起译名。

#### A. 产品名（46 条）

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
| `potassium-carbonate` | 584-08-7 | [TBD] | Potassium Carbonate | Carbonato de potasio | كربونات البوتاسيوم | 炭酸カリウム | 탄산칼륨 |
| `calcium-chloride-dihydrate` | 10035-04-8 | [TBD] | Calcium Chloride Dihydrate (Type IV, 74%) | Cloruro de calcio dihidrato (Tipo IV, 74 %) | كلوريد الكالسيوم ثنائي الهيدرات (النوع IV، 74%) | 塩化カルシウム二水和物（IV型、74%） | 염화칼슘 이수화물(IV형, 74%) |
| `calcium-chloride-anhydrous` | 10043-52-4 | [TBD] | Calcium Chloride Anhydrous (Type I, 94%) | Cloruro de calcio anhidro (Tipo I, 94 %) | كلوريد الكالسيوم اللامائي (النوع I، 94%) | 無水塩化カルシウム（I型、94%） | 무수 염화칼슘(I형, 94%) |
| `citric-acid-chelated-iron` | 3522-50-7 | [TBD] | Citric Acid Chelated Iron | Hierro quelado con ácido cítrico | حديد مخلب بحمض الستريك | クエン酸キレート鉄 | 시트르산 킬레이트 철 |
| `aluminium-sulphate` | 10043-01-3 | [TBD] | Aluminium Sulphate | Sulfato de aluminio | كبريتات الألمنيوم | 硫酸アルミニウム | 황산알루미늄 |
| `potash-alum` | 7784-24-9 / 10043-67-1 (anhydrous) | [TBD] | Potash Alum | Alumbre potásico | شب البوتاسيوم | カリミョウバン | 칼륨 명반 |
| `ammonium-chloride` | 12125-02-9 | [TBD] | Ammonium Chloride | Cloruro de amonio | كلوريد الأمونيوم | 塩化アンモニウム | 염화암모늄 |
| `activated-carbon-coconut-shell` | 7440-44-0 / 64365-11-3 | [TBD] | Activated Carbon (Coconut Shell) | Carbón activado (cáscara de coco) | كربون منشط (قشرة جوز الهند) | 活性炭（ヤシ殻） | 활성탄 (야자각) |
| `sodium-molybdate` | 10102-40-6 | [TBD] | Sodium Molybdate | Molibdato de sodio | موليبدات الصوديوم | モリブデン酸ナトリウム | 몰리브덴산나트륨 |
| `sodium-diformate` | 90867-38-2 | [TBD] | Sodium Diformate | Diformiato de sodio | ثنائي فورمات الصوديوم | 二ギ酸ナトリウム | 디포름산나트륨 |
| `potassium-diformate` | 20642-05-1 | [TBD] | Potassium Diformate | Diformiato de potasio | ثنائي فورمات البوتاسيوم | 二ギ酸カリウム | 디포름산칼륨 |
| `calcium-propionate` | 4075-81-4 | [TBD] | Calcium Propionate | Propionato de calcio | بروبيونات الكالسيوم | プロピオン酸カルシウム | 프로피온산칼슘 |
| `formic-acid` | 64-18-6 | [TBD] | Formic Acid (85%) | Ácido fórmico (85%) | حمض الفورميك (85%) | ギ酸（85%） | 포름산(85%) |
| `ferrous-sulphate-monohydrate` | 17375-41-6 | [TBD] | Ferrous Sulphate Monohydrate | Sulfato ferroso monohidrato | كبريتات الحديدوز أحادية الهيدرات | 硫酸亜鉄一水和物 | 황산제일철 일수화물 |
| `zinc-sulphate-monohydrate` | 7446-19-7 | [TBD] | Zinc Sulphate Monohydrate | Sulfato de zinc monohidrato | كبريتات الزنك أحادية الهيدرات | 硫酸亜鉛一水和物 | 황산아연 일수화물 |
| `dicalcium-phosphate` | 7789-77-7 | [TBD] | Dicalcium Phosphate | Fosfato dicálcico | فوسفات ثنائي الكالسيوم | リン酸水素カルシウム | 인산수소칼슘 |
| `calcium-carbonate` | 471-34-1 | [TBD] | Calcium Carbonate | Carbonato de calcio | كربونات الكالسيوم | 炭酸カルシウム | 탄산칼슘 |
| `potassium-sorbate` | 24634-61-5 | [TBD] | Potassium Sorbate | Sorbato de potasio | سوربات البوتاسيوم | ソルビン酸カリウム | 소륭산칼륨 |
| `sodium-acetate-trihydrate` | 6131-90-4 | [TBD] | Sodium Acetate Trihydrate | Acetato de sodio trihidratado | أسيتات الصوديوم الثلاثي | 酢酸ナトリウム三水和物 | 아세트산나트륨 삼수화물 |
| `oxalic-acid-dihydrate` | 6153-56-6 | [TBD] | Oxalic Acid Dihydrate | Ácido oxálico dihidratado | حمض الأكساليك ثنائي الماء | シュウ酸二水和物 | 옥살산 이수화물 |
| `glacial-acetic-acid` | 64-19-7 | [TBD] | Glacial Acetic Acid | Ácido acético glacial | حمض الأسيتيك الجليدي | 氷酢酸 | 빙초산 |
| `ferric-chloride-anhydrous` | 7705-08-0 | [TBD] | Ferric Chloride Anhydrous | Cloruro férrico anhidro | كلوريد الحديديك اللامائي | 無水塩化鉄(III) | 무수 염화철(III) |
| `monopotassium-phosphate` | 7778-77-0 | [TBD] | Monopotassium Phosphate (MKP) | Fosfato monopotásico (MKP) | فوسفات البوتاسيوم الأحادي (MKP) | リン酸二水素カリウム（MKP） | 인산일칼륨(MKP) |
| `magnesium-sulphate-heptahydrate` | 10034-99-8 | [TBD] | Magnesium Sulphate Heptahydrate | Sulfato de magnesio heptahidratado | كبريتات المغنيسيوم سباعية الماء | 硫酸マグネシウム七水和物 | 황산마그네슘 칠수화물 |
| `copper-sulphate-pentahydrate` | 7758-99-8 | [TBD] | Copper Sulphate Pentahydrate | Sulfato de cobre pentahidratado | كبريتات النحاس خماسية الماء | 硫酸銅五水和物 | 황산구리 오수화물 |
| `potassium-humate` | 68514-28-3 | [TBD] | Potassium Humate | Humato de potasio | هومات البوتاسيوم | フミン酸カリウム | 휴믹산칼륨 |
| `sodium-humate` | 68131-04-4 | [TBD] | Sodium Humate | Humato de sodio | هومات الصوديوم | フミン酸ナトリウム | 휴믹산나트륨 |
| `borax-decahydrate` | 1303-96-4 | [TBD] | Borax Decahydrate | Bórax decahidratado | بوراكس عشاري الماء | ホウ砂十水和物 | 붕사 십수화물 |
| `sodium-chloride` | 7647-14-5 | [TBD] | Sodium Chloride | Cloruro de sodio | كلوريد الصوديوم | 塩化ナトリウム | 염화나트륨 |
| `magnesium-chloride-hexahydrate` | 7791-18-6 | [TBD] | Magnesium Chloride Hexahydrate | Cloruro de magnesio hexahidratado | كلوريد المغنيسيوم سداسي الماء | 塩化マグネシウム六水和物 | 염화마그네슘 육수화물 |
| `potassium-chloride` | 7447-40-7 | [TBD] | Potassium Chloride | Cloruro de potasio | كلوريد البوتاسيوم | 塩化カリウム | 염화칼륨 |
| `sodium-hexametaphosphate` | 10124-56-8 | [TBD] | Sodium Hexametaphosphate | Hexametafosfato de sodio | هيكساميتافوسفات الصوديوم | ヘキサメタリン酸ナトリウム | 헥사메타인산나트륨 |
| `citric-acid-monohydrate` | 5949-29-1 / 77-92-9 (anhydrous) | [TBD] | Citric Acid Monohydrate | Ácido cítrico monohidrato | حمض الستريك أحادي الهيدرات | クエン酸一水和物 | 시트르산 일수화물 |
| `trisodium-citrate-dihydrate` | 6132-04-3 / 68-04-2 (anhydrous) | [TBD] | Trisodium Citrate Dihydrate | Citrato trisódico dihidrato | سترات ثلاثي الصوديوم ثنائية الهيدرات | クエン酸三ナトリウム二水和物 | 시트르산삼나트륨 이수화물 |
| `sodium-bicarbonate` | 144-55-8 | [TBD] | Sodium Bicarbonate | Bicarbonato de sodio | بيكربونات الصوديوم | 炭酸水素ナトリウム | 탄산수소나트륨 |

#### B. 行业名（8 个）

| slug | icon | en | es | ar | ja | ko |
|---|---|---|---|---|---|---|
| `feed-additives` | `feed` | Feed Additives | Aditivos para alimentación animal | إضافات الأعلاف | 飼料添加物 | 사료 첨가제 |
| `food-additives` | `food` | Food Additives | Aditivos alimentarios | الإضافات الغذائية | 食品添加物 | 식품 첨가제 |
| `leather-processing` | `leather` | Leather Processing | Curtido de cuero | معالجة الجلود | 皮革処理 | 가죽 가공 |
| `industrial-manufacturing` | `industrial` | Industrial Manufacturing | Manufactura industrial | التصنيع الصناعي | 工業製造 | 산업 제조 |
| `agriculture` | `agriculture` | Agriculture | Agricultura | الزراعة | 農業 | 농업 |
| `water-treatment` | `water` | Water Treatment | Tratamiento de agua | معالجة المياه | 水処理 | 수처리 |
| `aluminum-industry` | `aluminum` | Aluminium Industry | Industria del aluminio | صناعة الألمنيوم | アルミニウム工業 | 알루미늄 산업 |
| `oilfield-drilling` | `oilfield` | Oilfield Drilling | Perforación Petrolera | حفر النفط | 油田掘削 | 유전 시추 |

#### C. 规格项（169 项，`dict.spec_item`）

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `free_boric_acid_h3bo3_pct` | Free boric acid (H₃BO₃), % | Ácido bórico libre (H₃BO₃), % | حمض البوريك الحر (H₃BO₃)، % | 遊離ホウ酸（H₃BO₃）、% | 유리 붕산 (H₃BO₃), % |
| `ph_200_g_l_solution` | pH (200 g/L solution) | pH (disolución de 200 g/L) | الأس الهيدروجيني (محلول 200 g/L) | pH（200 g/L溶液） | pH (200 g/L 용액) |
| `ph_10_pct_solution` | pH (10% solution) | pH (disolución al 10 %) | الأس الهيدروجيني (محلول 10 %) | pH（10%溶液） | pH (10% 용액) |
| `water_insoluble_matter_pct` | Water-insoluble matter, % | Materia insoluble en agua, % | المواد غير الذائبة في الماء، % | 水不溶分、% | 수불용분, % |
| `potassium_fluoroborate_kbf4_pct` | Potassium fluoroborate (KBF₄), % | Fluoroborato de potasio (KBF₄), % | فلوروبورات البوتاسيوم (KBF₄)، % | ホウフッ化カリウム（KBF₄）、% | 플루오로붕산칼륨 (KBF₄), % |
| `moisture_h2o_pct` | Moisture (H₂O), % | Humedad (H₂O), % | الرطوبة (H₂O)، % | 水分（H₂O）、% | 수분 (H₂O), % |
| `lead_pb_pct` | Lead (Pb), % | Plomo (Pb), % | الرصاص (Pb)، % | 鉛（Pb）、% | 납 (Pb), % |
| `water_pct` | Water, % | Agua, % | الماء، % | 水分、% | 수분, % |
| `copper_cu_pct` | Copper (Cu), % | Cobre (Cu), % | النحاس (Cu)، % | 銅（Cu）、% | 구리 (Cu), % |
| `dissolution_time_standard_type_min` | Dissolution time (standard type), min | Tiempo de disolución (tipo estándar), min | زمن الذوبان (النوع القياسي)، min | 溶解時間（標準型）、min | 용해 시간 (표준형), min |
| `mercury_hg_pct` | Mercury (Hg), % | Mercurio (Hg), % | الزئبق (Hg)، % | 水銀（Hg）、% | 수은 (Hg), % |
| `cadmium_cd_mg_kg` | Cadmium (Cd), mg/kg | Cadmio (Cd), mg/kg | الكادميوم (Cd)، mg/kg | カドミウム（Cd）、mg/kg | 카드뮴 (Cd), mg/kg |
| `fluorine_f_pct` | Fluorine (F), % | Flúor (F), % | الفلور (F)، % | フッ素（F）、% | 불소 (F), % |
| `chloride_as_cl_pct` | Chloride (as Cl), % | Cloruro (como Cl), % | الكلوريد (محسوباً كـ Cl)، % | 塩化物（Clとして）、% | 염화물 (Cl 기준), % |
| `chromium_cr_pct` | Chromium (Cr), % | Cromo (Cr), % | الكروم (Cr)، % | クロム（Cr）、% | 크롬 (Cr), % |
| `cryolite_ratio_naf_alf3` | Cryolite ratio (NaF / AlF₃) | Relación de criolita (NaF / AlF₃) | نسبة الكريوليت (NaF / AlF₃) | 氷晶石比（NaF / AlF₃） | 빙정석 비율 (NaF / AlF₃) |
| `ph_1_pct_aqueous_solution` | pH (1% aqueous solution) | pH (disolución acuosa al 1 %) | الأس الهيدروجيني (محلول مائي 1 %) | pH（1%水溶液） | pH (1% 수용액) |
| `hardness_strength_pct` | Hardness (strength), % | Dureza (resistencia), % | الصلابة (المتانة)، % | 硬度（強度）、% | 경도 (강도), % |
| `ph_12_6_g_l_25_deg_c` | pH (12.6 g/L, 25 °C) | pH (12,6 g/L, 25 °C) | الأس الهيدروجيني (12.6 g/L، 25 °C) | pH（12.6 g/L、25 °C） | pH (12.6 g/L, 25 °C) |
| `degree_of_hydrolysis_pct` | Degree of hydrolysis, % | Grado de hidrólisis, % | درجة التحلل المائي، % | 加水分解度、% | 가수분해도, % |
| `lead_pb_mg_kg` | Lead (Pb), mg/kg | Plomo (Pb), mg/kg | الرصاص (Pb)، mg/kg | 鉛（Pb）、mg/kg | 납 (Pb), mg/kg |
| `silicon_si_pct` | Silicon (Si), % | Silicio (Si), % | السيليكون (Si)، % | ケイ素（Si）、% | 규소 (Si), % |
| `calcium_chloride_cacl2_pct` | Calcium chloride (CaCl₂), % | Cloruro de calcio (CaCl₂), % | كلوريد الكالسيوم (CaCl₂)، % | 塩化カルシウム（CaCl₂）、% | 염화칼슘 (CaCl₂), % |
| `arsenic_as_mg_kg` | Arsenic (As), mg/kg | Arsénico (As), mg/kg | الزرنيخ (As)، mg/kg | ヒ素（As）、mg/kg | 비소 (As), mg/kg |
| `assay_kh3_c2o4_2_2h2o_pct` | Assay KH₃(C₂O₄)₂·2H₂O, % | Riqueza KH₃(C₂O₄)₂·2H₂O, % | المحتوى KH₃(C₂O₄)₂·2H₂O، % | 含量 KH₃(C₂O₄)₂·2H₂O、% | 함량 KH₃(C₂O₄)₂·2H₂O, % |
| `potassium_hydroxide_koh_pct` | Potassium hydroxide (KOH), % | Hidróxido de potasio (KOH), % | هيدروكسيد البوتاسيوم (KOH)، % | 水酸化カリウム（KOH）、% | 수산화칼륨 (KOH), % |
| `arsenic_as_pct` | Arsenic (As), % | Arsénico (As), % | الزرنيخ (As)، % | ヒ素（As）、% | 비소 (As), % |
| `sodium_chloride_nacl_pct` | Sodium chloride (NaCl), % | Cloruro de sodio (NaCl), % | كلوريد الصوديوم (NaCl)، % | 塩化ナトリウム（NaCl）、% | 염화나트륨 (NaCl), % |
| `heavy_metals_as_pb_pct` | Heavy metals (as Pb), % | Metales pesados (como Pb), % | المعادن الثقيلة (محسوبة كـ Pb)، % | 重金属（Pbとして）、% | 중금속 (Pb 기준), % |
| `aluminium_al_pct` | Aluminium (Al), % | Aluminio (Al), % | الألمنيوم (Al)، % | アルミニウム（Al）、% | 알루미늄 (Al), % |
| `calcium_formate_pct` | Calcium formate, % | Formiato de calcio, % | فورمات الكالسيوم، % | ギ酸カルシウム、% | 포름산칼슘, % |
| `iodine_adsorption_value_mg_g` | Iodine adsorption value, mg/g | Índice de adsorción de yodo, mg/g | قيمة امتزاز اليود، mg/g | ヨウ素吸着量、mg/g | 요오드 흡착가, mg/g |
| `ionicity_pct` | Ionicity, % | Ionicidad, % | الأيونية، % | イオン度、% | 이온화도, % |
| `calcium_ca_pct` | Calcium (Ca), % | Calcio (Ca), % | الكالسيوم (Ca)، % | カルシウム（Ca）、% | 칼슘 (Ca), % |
| `loss_on_ignition_pct` | Loss on ignition, % | Pérdida por ignición, % | الفقد بالحرق، % | 強熱減量、% | 강열 감량, % |
| `iron_fe_pct` | Iron (Fe), % | Hierro (Fe), % | الحديد (Fe)، % | 鉄（Fe）、% | 철 (Fe), % |
| `sodium_na_pct` | Sodium (Na), % | Sodio (Na), % | الصوديوم (Na)، % | ナトリウム（Na）、% | 나트륨 (Na), % |
| `sulphate_so4_pct` | Sulphate (SO₄), % | Sulfato (SO₄), % | الكبريتات (SO₄)، % | 硫酸塩（SO₄）、% | 황산염 (SO₄), % |
| `formate_hcoo_pct` | Formate (HCOO⁻), % | Formiato (HCOO⁻), % | الفورمات (HCOO⁻)، % | ギ酸イオン（HCOO⁻）、% | 포르메이트 (HCOO⁻), % |
| `particle_size_retained_on_1_00_mm_pct` | Particle size (retained on 1.00 mm), % | Tamaño de partícula (retenido en 1,00 mm), % | حجم الحبيبات (المحتجز على 1.00 mm)، % | 粒度（1.00 mm残留）、% | 입도 (1.00 mm 잔류분), % |
| `silica_sio2_pct` | Silica (SiO₂), % | Sílice (SiO₂), % | السيليكا (SiO₂)، % | シリカ（SiO₂）、% | 실리카 (SiO₂), % |
| `total_arsenic_as_mg_kg` | Total arsenic (As), mg/kg | Arsénico total (As), mg/kg | الزرنيخ الكلي (As)، mg/kg | 総ヒ素（As）、mg/kg | 총 비소 (As), mg/kg |
| `basicity_pct` | Basicity, % | Basicidad, % | القاعدية، % | 塩基度、% | 염기성, % |
| `dissolution_time_min` | Dissolution time, min | Tiempo de disolución, min | زمن الذوبان، min | 溶解時間、min | 용해 시간, min |
| `potassium_formate_dry_basis_pct` | Potassium formate (dry basis), % | Formiato de potasio (base seca), % | فورمات البوتاسيوم (على أساس جاف)، % | ギ酸カリウム（乾燥基準）、% | 포름산칼륨 (건조 기준), % |
| `ph_suspension` | pH (suspension) | pH (suspensión) | الأس الهيدروجيني (معلق) | pH（懸濁液） | pH (현탁액) |
| `calcium_oxide_cao_pct` | Calcium oxide (CaO), % | Óxido de calcio (CaO), % | أكسيد الكالسيوم (CaO)، % | 酸化カルシウム（CaO）、% | 산화칼슘 (CaO), % |
| `magnesium_mg_pct` | Magnesium (Mg), % | Magnesio (Mg), % | المغنيسيوم (Mg)، % | マグネシウム（Mg）、% | 마그네슘 (Mg), % |
| `ph_50_g_l_solution` | pH (50 g/L solution) | pH (disolución de 50 g/L) | الأس الهيدروجيني (محلول 50 g/L) | pH（50 g/L溶液） | pH (50 g/L 용액) |
| `potassium_k_pct` | Potassium (K), % | Potasio (K), % | البوتاسيوم (K)، % | カリウム（K）、% | 칼륨 (K), % |
| `manganese_mn_pct` | Manganese (Mn), % | Manganeso (Mn), % | المنغنيز (Mn)، % | マンガン（Mn）、% | 망간 (Mn), % |
| `moisture_pct` | Moisture, % | Humedad, % | الرطوبة، % | 水分、% | 수분, % |
| `ignition_residue_pct` | Ignition residue, % | Residuo de ignición, % | متبقي الحرق، % | 強熱残分、% | 강열 잔분, % |
| `apparent_density_g_ml` | Apparent density, g/mL | Densidad aparente, g/mL | الكثافة الظاهرية، g/mL | 見掛け密度、g/mL | 겉보기 밀도, g/mL |
| `ph_10_g_l_solution` | pH (10 g/L solution) | pH (disolución de 10 g/L) | الأس الهيدروجيني (محلول 10 g/L) | pH（10 g/L溶液） | pH (10 g/L 용액) |
| `alkalinity_as_ca_oh_2_pct` | Alkalinity (as Ca(OH)₂), % | Alcalinidad (como Ca(OH)₂), % | القلوية (محسوبة كـ Ca(OH)₂)، % | アルカリ度（Ca(OH)₂として）、% | 알칼리도 (Ca(OH)₂ 기준), % |
| `residual_acrylamide_monomer_pct` | Residual acrylamide monomer, % | Monómero de acrilamida residual, % | مونومر الأكريلاميد المتبقي، % | 残留アクリルアミドモノマー、% | 잔류 아크릴아미드 단량체, % |
| `aluminium_oxide_al2o3_pct` | Aluminium oxide (Al₂O₃), % | Óxido de aluminio (Al₂O₃), % | أكسيد الألمنيوم (Al₂O₃)، % | 酸化アルミニウム（Al₂O₃）、% | 산화알루미늄 (Al₂O₃), % |
| `boron_b_pct` | Boron (B), % | Boro (B), % | البورون (B)، % | ホウ素（B）、% | 붕소 (B), % |
| `effective_ph_range` | Effective pH range | Intervalo de pH efectivo | نطاق الأس الهيدروجيني الفعال | 有効pH範囲 | 유효 pH 범위 |
| `moisture_free_water_pct` | Moisture (free water), % | Humedad (agua libre), % | الرطوبة (الماء الحر)، % | 水分（遊離水）、% | 수분 (유리수), % |
| `loss_on_heating_pct` | Loss on heating, % | Pérdida por calentamiento, % | الفقد بالتسخين، % | 加熱減量、% | 가열 감량, % |
| `iron_oxide_fe2o3_pct` | Iron oxide (Fe₂O₃), % | Óxido de hierro (Fe₂O₃), % | أكسيد الحديد (Fe₂O₃)، % | 酸化鉄（Fe₂O₃）、% | 산화철 (Fe₂O₃), % |
| `sulphur_compounds_as_k2so4_pct` | Sulphur compounds (as K₂SO₄), % | Compuestos de azufre (como K₂SO₄), % | مركبات الكبريت (محسوبة كـ K₂SO₄)، % | 硫黄化合物（K₂SO₄として）、% | 황 화합물 (K₂SO₄ 기준), % |
| `potassium_aluminium_sulphate_pct` | Potassium aluminium sulphate, % | Sulfato de potasio y aluminio, % | كبريتات البوتاسيوم والألمنيوم، % | 硫酸カリウムアルミニウム、% | 황산알루미늄칼륨, % |
| `specific_surface_area_m2_g` | Specific surface area, m²/g | Superficie específica, m²/g | المساحة السطحية النوعية، m²/g | 比表面積、m²/g | 비표면적, m²/g |
| `basicity` | Basicity | Basicidad | القاعدية | 塩基度 | 염기성 |
| `cadmium_cd_pct` | Cadmium (Cd), % | Cadmio (Cd), % | الكادميوم (Cd)، % | カドミウム（Cd）、% | 카드뮴 (Cd), % |
| `ph_aqueous_solution` | pH (aqueous solution) | pH (disolución acuosa) | الأس الهيدروجيني (محلول مائي) | pH（水溶液） | pH (수용액) |
| `ammonium_chloride_nh4cl_dry_basis_pct` | Ammonium chloride (NH₄Cl, dry basis), % | Cloruro de amonio (NH₄Cl, base seca), % | كلوريد الأمونيوم (NH₄Cl، على أساس جاف)، % | 塩化アンモニウム（NH₄Cl、乾燥基準）、% | 염화암모늄 (NH₄Cl, 건조 기준), % |
| `sodium_hydroxide_naoh_pct` | Sodium hydroxide (NaOH), % | Hidróxido de sodio (NaOH), % | هيدروكسيد الصوديوم (NaOH)، % | 水酸化ナトリウム（NaOH）、% | 수산화나트륨 (NaOH), % |
| `potassium_fluoroaluminate_k3alf6_pct` | Potassium fluoroaluminate (K₃AlF₆), % | Fluoroaluminato de potasio (K₃AlF₆), % | فلورو ألومينات البوتاسيوم (K₃AlF₆)، % | ヘキサフルオロアルミン酸カリウム（K₃AlF₆）、% | 플루오로알루민산칼륨 (K₃AlF₆), % |
| `ammoniacal_nitrogen_as_n_pct` | Ammoniacal nitrogen (as N), % | Nitrógeno amoniacal (como N), % | النيتروجين الأمونياكي (محسوباً كـ N)، % | アンモニア性窒素（Nとして）、% | 암모니아성 질소 (N 기준), % |
| `methylene_blue_adsorption_value_mg_g` | Methylene blue adsorption value, mg/g | Índice de adsorción de azul de metileno, mg/g | قيمة امتزاز أزرق الميثيلين، mg/g | メチレンブルー吸着量、mg/g | 메틸렌블루 흡착가, mg/g |
| `total_magnesium_as_mgcl2_pct` | Total magnesium (as MgCl₂), % | Magnesio total (como MgCl₂), % | المغنيسيوم الكلي (محسوباً كـ MgCl₂)، % | 総マグネシウム（MgCl₂として）、% | 총 마그네슘 (MgCl₂ 기준), % |
| `zinc_zn_pct` | Zinc (Zn), % | Zinc (Zn), % | الزنك (Zn)، % | 亜鉛（Zn）、% | 아연 (Zn), % |
| `total_alkali_chlorides_as_nacl_pct` | Total alkali chlorides (as NaCl), % | Cloruros de álcali total (como NaCl), % | كلوريدات القلوي الكلي (محسوبة كـ NaCl)، % | 総アルカリ塩化物（NaClとして）、% | 총 알칼리 염화물 (NaCl 기준), % |
| `loss_on_drying_pct` | Loss on drying, % | Pérdida por desecación, % | الفقد بالتجفيف، % | 乾燥減量、% | 건조 감량, % |
| `moisture_loss_on_drying_pct` | Moisture (loss on drying), % | Humedad (pérdida por desecación), % | الرطوبة (الفقد بالتجفيف)، % | 水分（乾燥減量）、% | 수분 (건조 감량), % |
| `ash_pct` | Ash, % | Cenizas, % | الرماد، % | 灰分、% | 회분, % |
| `appearance` | Appearance | Aspecto | المظهر | 外観 | 외관 |
| `nitrate_no3_pct` | Nitrate (NO₃), % | Nitrato (NO₃), % | النترات (NO₃)، % | 硝酸塩（NO₃）、% | 질산염 (NO₃), % |
| `loss_on_ignition_550_deg_c_30_min_pct` | Loss on ignition (550 °C, 30 min), % | Pérdida por ignición (550 °C, 30 min), % | الفقد بالحرق (550 °C، 30 min)، % | 強熱減量（550 °C、30 min）、% | 강열 감량 (550 °C, 30 min), % |
| `phosphorus_pentoxide_p2o5_pct` | Phosphorus pentoxide (P₂O₅), % | Pentóxido de fósforo (P₂O₅), % | خماسي أكسيد الفوسفور (P₂O₅)، % | 五酸化リン（P₂O₅）、% | 오산화인 (P₂O₅), % |
| `sodium_formate_pct` | Sodium formate, % | Formiato de sodio, % | فورمات الصوديوم، % | ギ酸ナトリウム、% | 포름산나트륨, % |
| `particle_size_through_0_5_mm_sieve_pct` | Particle size (through 0.5 mm sieve), % | Tamaño de partícula (a través de tamiz de 0,5 mm), % | حجم الحبيبات (عبر منخل 0.5 mm)، % | 粒度（0.5 mmふるい通過）、% | 입도 (0.5 mm 체 통과분), % |
| `sulphate_as_so4_pct` | Sulphate (as SO₄), % | Sulfato (como SO₄), % | الكبريتات (محسوبة كـ SO₄)، % | 硫酸塩（SO₄として）、% | 황산염 (SO₄ 기준), % |
| `attached_moisture_pct` | Attached moisture, % | Humedad adherida, % | الرطوبة الملتصقة، % | 付着水分、% | 부착 수분, % |
| `sulphide_as_na2s_pct` | Sulphide (as Na₂S), % | Sulfuro (como Na₂S), % | الكبريتيد (محسوباً كـ Na₂S)، % | 硫化物（Na₂Sとして）、% | 황화물 (Na₂S 기준), % |
| `potassium_carbonate_k2co3_pct` | Potassium carbonate (K₂CO₃), % | Carbonato de potasio (K₂CO₃), % | كربونات البوتاسيوم (K₂CO₃)، % | 炭酸カリウム（K₂CO₃）、% | 탄산칼륨 (K₂CO₃), % |
| `fineness_through_250_um_sieve_pct` | Fineness (through 250 μm sieve), % | Finura (a través de tamiz de 250 μm), % | النعومة (عبر منخل 250 μm)، % | 細かさ（250 μmふるい通過）、% | 미세도 (250 μm 체 통과분), % |
| `solubility_in_water` | Solubility in water | Solubilidad en agua | الذوبانية في الماء | 水に対する溶解性 | 물에 대한 용해도 |
| `particle_size_2_00_0_63_mm_pct` | Particle size (2.00 – 0.63 mm), % | Tamaño de partícula (2,00 – 0,63 mm), % | حجم الحبيبات (2.00 – 0.63 mm)، % | 粒度（2.00 – 0.63 mm）、% | 입도 (2.00 – 0.63 mm), % |
| `melting_point_deg_c` | Melting point, °C | Punto de fusión, °C | نقطة الانصهار، °C | 融点、°C | 융점, °C |
| `chloride_cl_pct` | Chloride (Cl), % | Cloruro (Cl), % | الكلوريد (Cl)، % | 塩化物（Cl）、% | 염화물 (Cl), % |
| `sodium_carbonate_na2co3_pct` | Sodium carbonate (Na₂CO₃), % | Carbonato de sodio (Na₂CO₃), % | كربونات الصوديوم (Na₂CO₃)، % | 炭酸ナトリウム（Na₂CO₃）、% | 탄산나트륨 (Na₂CO₃), % |
| `manganese_sulphate_mnso4_h2o_pct` | Manganese sulphate (MnSO₄·H₂O), % | Sulfato de manganeso (MnSO₄·H₂O), % | كبريتات المنغنيز (MnSO₄·H₂O)، % | 硫酸マンガン（MnSO₄·H₂O）、% | 황산망간 (MnSO₄·H₂O), % |
| `iron_content_fe_pct` | Iron content (Fe), % | Contenido de hierro (Fe), % | محتوى الحديد (Fe)، % | 鉄含量（Fe）、% | 철 함량 (Fe), % |
| `viscosity_average_molecular_weight` | Viscosity-average molecular weight | Peso molecular medio en viscosidad | الوزن الجزيئي المتوسط اللزوجة | 粘度平均分子量 | 점도 평균 분자량 |
| `chloride_as_kcl_pct` | Chloride (as KCl), % | Cloruro (como KCl), % | الكلوريد (محسوباً كـ KCl)، % | 塩化物（KClとして）、% | 염화물 (KCl 기준), % |
| `solid_content_pct` | Solid content, % | Contenido de sólidos, % | محتوى المواد الصلبة، % | 固形分、% | 고형분, % |
| `assay_na2moo4_2h2o_pct` | Assay (Na₂MoO₄·2H₂O), % | Riqueza (Na₂MoO₄·2H₂O), % | المحتوى (Na₂MoO₄·2H₂O)، % | 含量（Na₂MoO₄·2H₂O）、% | 함량 (Na₂MoO₄·2H₂O), % |
| `molybdenum_mo_pct` | Molybdenum (Mo), % | Molibdeno (Mo), % | الموليبدنوم (Mo)، % | モリブデン（Mo）、% | 몰리브덴 (Mo), % |
| `ammonium_nh4_pct` | Ammonium (NH₄), % | Amonio (NH₄), % | الأمونيوم (NH₄)، % | アンモニウム（NH₄）、% | 암모늄 (NH₄), % |
| `phosphate_po4_pct` | Phosphate (PO₄³⁻), % | Fosfato (PO₄³⁻), % | الفوسفات (PO₄³⁻)، % | リン酸塩（PO₄³⁻）、% | 인산염 (PO₄³⁻), % |
| `sodium_diformate_pct` | Sodium diformate (%) | Diformiato de sodio (%) | ثنائي فورمات الصوديوم (%) | 二ギ酸ナトリウム（%） | 디포름산나트륨(%) |
| `formic_acid_pct` | Formic acid (%) | Ácido fórmico (%) | حمض الفورميك (%) | ギ酸（%） | 포름산(%) |
| `particle_size_through_2_5_mm_sieve_pct` | Particle size through 2.5 mm sieve (%) | Granulometría que pasa por tamiz de 2,5 mm (%) | الحجم الجسيمي المار عبر منخل 2.5 مم (%) | 粒度（2.5 mm 篩通過率）（%） | 입도(2.5 mm 체 통과율)(%) |
| `mercury_hg_mg_kg` | Mercury (Hg) (mg/kg) | Mercurio (Hg) (mg/kg) | الزئبق (Hg) (ملغ/كغ) | 水銀（Hg）（mg/kg） | 수은(Hg)(mg/kg) |
| `potassium_diformate_dry_basis_pct` | Potassium diformate, dry basis (%) | Diformiato de potasio, base seca (%) | ثنائي فورمات البوتاسيوم، على أساس جاف (%) | 二ギ酸カリウム（乾燥基準）（%） | 디포름산칼륨, 건조 기준(%) |
| `heavy_metals_as_pb_mg_kg` | Heavy metals (as Pb) (mg/kg) | Metales pesados (como Pb) (mg/kg) | المعادن الثقيلة (كـ Pb) (ملغ/كغ) | 重金属（Pb として）（mg/kg） | 중금속(Pb 기준)(mg/kg) |
| `calcium_propionate_dry_basis_pct` | Calcium propionate, dry basis (%) | Propionato de calcio, base seca (%) | بروبيونات الكالسيوم، على أساس جاف (%) | プロピオン酸カルシウム（乾燥基準）（%） | 프로피온산칼슘, 건조 기준(%) |
| `free_acid_or_free_alkali` | Free acid or free alkali | Ácido libre o álcali libre | حمض حر أو قلوي حر | 遊離酸または遊離アルカリ | 유리산 또는 유리알칼리 |
| `fluorine_f_mg_kg` | Fluorine (F) (mg/kg) | Flúor (F) (mg/kg) | الفلور (F) (ملغ/كغ) | フッ素（F）（mg/kg） | 불소(F)(mg/kg) |
| `iron_fe_mg_kg` | Iron (Fe) (mg/kg) | Hierro (Fe) (mg/kg) | الحديد (Fe) (ملغ/كغ) | 鉄（Fe）（mg/kg） | 철(Fe)(mg/kg) |
| `colour_pt_co_hazen` | Colour, Pt-Co (Hazen) | Color, Pt-Co (Hazen) | اللون، Pt-Co (Hazen) | 色度（Pt-Co、Hazen） | 색도(Pt-Co, Hazen) |
| `evaporation_residue_pct` | Evaporation residue (%) | Residuo de evaporación (%) | بقايا التبخر (%) | 蒸発残分（%） | 증발 잔사(%) |
| `ferrous_sulphate_monohydrate_pct` | Ferrous sulphate monohydrate (%) | Sulfato ferroso monohidrato (%) | كبريتات الحديدوز أحادية الهيدرات (%) | 硫酸亜鉄一水和物（%） | 황산제일철 일수화물(%) |
| `particle_size_through_180_um_sieve_pct` | Particle size through 180 μm sieve (%) | Granulometría que pasa por tamiz de 180 μm (%) | الحجم الجسيمي المار عبر منخل 180 ميكرومتر (%) | 粒度（180 μm 篩通過率）（%） | 입도(180 μm 체 통과율)(%) |
| `zinc_sulphate_monohydrate_pct` | Zinc sulphate monohydrate (%) | Sulfato de zinc monohidrato (%) | كبريتات الزنك أحادية الهيدرات (%) | 硫酸亜鉛一水和物（%） | 황산아연 일수화물(%) |
| `total_phosphorus_p_pct` | Total phosphorus (P) (%) | Fósforo total (P) (%) | الفوسفور الكلي (P) (%) | 全リン（P）（%） | 총인(P)(%) |
| `citrate_soluble_phosphorus_p_pct` | Citrate-soluble phosphorus (P) (%) | Fósforo soluble en citrato (P) (%) | الفوسفور الذائب في السترات (P) (%) | クエン酸可溶性リン（P）（%） | 구연산 가용 인(P)(%) |
| `chromium_cr_mg_kg` | Chromium (Cr) (mg/kg) | Cromo (Cr) (mg/kg) | الكروم (Cr) (ملغ/كغ) | クロム（Cr）（mg/kg） | 크롬(Cr)(mg/kg) |
| `calcium_carbonate_caco3_dry_basis_pct` | Calcium carbonate (CaCO3), dry basis (%) | Carbonato de calcio (CaCO3), base seca (%) | كربونات الكالسيوم (CaCO3)، على أساس جاف (%) | 炭酸カルシウム（CaCO3）（乾燥基準）（%） | 탄산칼슘(CaCO3), 건조 기준(%) |
| `calcium_ca_dry_basis_pct` | Calcium (Ca), dry basis (%) | Calcio (Ca), base seca (%) | الكالسيوم (Ca)، على أساس جاف (%) | カルシウム（Ca）（乾燥基準）（%） | 칼슘(Ca), 건조 기준(%) |
| `hydrochloric_acid_insoluble_matter_pct` | Hydrochloric-acid-insoluble matter (%) | Materia insoluble en ácido clorhídrico (%) | المادة غير الذائبة في حمض الهيدروكلوريك (%) | 塩酸不溶物（%） | 염산 불용물(%) |
| `potassium_sorbate_dry_basis_pct` | Potassium sorbate, dry basis (%) | Sorbato de potasio, base seca (%) | سوربات البوتاسيوم، على أساس جاف (%) | ソルビン酸カリウム（乾燥基準）（%） | 소륭산칼륨, 건조 기준(%) |
| `aldehyde_as_hcho_pct` | Aldehyde (as HCHO) (%) | Aldehído (como HCHO) (%) | الألدهيد (كـ HCHO) (%) | アルデヒド（HCHO として）（%） | 알데히드(HCHO 기준)(%) |
| `clarity_and_free_alkali` | Clarity and free alkali | Claridad y álcali libre | الصفاء والقلوي الحر | 清澄度および遊離アルカリ | 청명도 및 유리알칼리 |
| `sodium_acetate_trihydrate_pct` | Sodium acetate trihydrate (%) | Acetato de sodio trihidratado (%) | أسيتات الصوديوم الثلاثي (%) | 酢酸ナトリウム三水和物（%） | 아세트산나트륨 삼수화물(%) |
| `oxalic_acid_dihydrate_pct` | Oxalic acid dihydrate (%) | Ácido oxálico dihidratado (%) | حمض الأكساليك ثنائي الماء (%) | シュウ酸二水和物（%） | 옥살산 이수화물(%) |
| `acetic_acid_pct` | Acetic acid (%) | Ácido acético (%) | حمض الأسيتيك (%) | 酢酸（%） | 초산(%) |
| `ferric_chloride_fecl3_pct` | Ferric chloride (FeCl₃) (%) | Cloruro férrico (FeCl₃) (%) | كلوريد الحديديك (FeCl₃) (%) | 塩化鉄(III)（FeCl₃）（%） | 염화철(III)(FeCl₃)(%) |
| `ferrous_chloride_fecl2_pct` | Ferrous chloride (FeCl₂) (%) | Cloruro ferroso (FeCl₂) (%) | كلوريد الحديدوز (FeCl₂) (%) | 塩化鉄(II)（FeCl₂）（%） | 염화철(II)(FeCl₂)(%) |
| `monopotassium_phosphate_kh2po4_pct` | Monopotassium phosphate (KH₂PO₄) (%) | Fosfato monopotásico (KH₂PO₄) (%) | فوسفات البوتاسيوم الأحادي (KH₂PO₄) (%) | リン酸二水素カリウム（KH₂PO₄）（%） | 인산일칼륨(KH₂PO₄)(%) |
| `water_soluble_p2o5_pct` | Water-soluble P₂O₅ (%) | P₂O₅ soluble en agua (%) | P₂O₅ القابل للذوبان في الماء (%) | 水溶性P₂O₅（%） | 수용성 P₂O₅(%) |
| `potassium_oxide_k2o_pct` | Potassium oxide (K₂O) (%) | Óxido de potasio (K₂O) (%) | أكسيد البوتاسيوم (K₂O) (%) | 酸化カリウム（K₂O）（%） | 산화칼륨(K₂O)(%) |
| `water_soluble_magnesium_mg_pct` | Water-soluble magnesium (Mg) (%) | Magnesio soluble en agua (Mg) (%) | المغنيسيوم القابل للذوبان في الماء (Mg) (%) | 水溶性マグネシウム（Mg）（%） | 수용성 마그네슘(Mg)(%) |
| `water_soluble_sulphur_s_pct` | Water-soluble sulphur (S) (%) | Azufre soluble en agua (S) (%) | الكبريت القابل للذوبان في الماء (S) (%) | 水溶性硫黄（S）（%） | 수용성 황(S)(%) |
| `copper_sulphate_pentahydrate_pct` | Copper sulphate pentahydrate (%) | Sulfato de cobre pentahidratado (%) | كبريتات النحاس خماسية الماء (%) | 硫酸銅五水和物（%） | 황산구리 오수화물(%) |
| `soluble_humic_acid_dry_basis_pct` | Soluble humic acid, dry basis (%) | Ácido húmico soluble, base seca (%) | حمض الهيوميك القابل للذوبان، بالأساس الجاف (%) | 可溶性フミン酸（乾燥基準）（%） | 수용성 휴믹산, 건조 기준(%) |
| `ph_1_100_dilution` | pH (1:100 dilution) | pH (dilución 1:100) | الأس الهيدروجيني (تخفيف 1:100) | pH（1:100希釈） | pH(1:100 희석) |
| `borax_decahydrate_pct` | Borax decahydrate (Na₂B₄O₇·10H₂O) (%) | Bórax decahidratado (Na₂B₄O₇·10H₂O) (%) | البوراكس عشاري الماء (Na₂B₄O₇·10H₂O) (%) | ホウ砂十水和物（Na₂B₄O₇·10H₂O）（%） | 붕사 십수화물(Na₂B₄O₇·10H₂O)(%) |
| `magnesium_chloride_mgcl2_pct` | Magnesium chloride (MgCl₂) (%) | Cloruro de magnesio (MgCl₂) (%) | كلوريد المغنيسيوم (MgCl₂) (%) | 塩化マグネシウム（MgCl₂）（%） | 염화마그네슘(MgCl₂)(%) |
| `alkali_chlorides_as_cl_pct` | Alkali chlorides (as Cl⁻) (%) | Cloruros alcalinos (como Cl⁻) (%) | الكلوريدات القلوية (بصيغة Cl⁻) (%) | アルカリ金属塩化物（Cl⁻として）（%） | 알칼리 염화물(Cl⁻ 기준)(%) |
| `calcium_magnesium_ca_mg_pct` | Calcium + magnesium (Ca + Mg) (%) | Calcio + magnesio (Ca + Mg) (%) | الكالسيوم + المغنيسيوم (Ca + Mg) (%) | カルシウム＋マグネシウム（Ca + Mg）（%） | 칼슘+마그네슘(Ca + Mg)(%) |
| `ph_30_g_l_solution` | pH (30 g/L solution) | pH (solución 30 g/L) | الأس الهيدروجيني (محلول 30 غ/لتر) | pH（30 g/L溶液） | pH(30 g/L 용액) |
| `acidity_or_alkalinity` | Acidity or alkalinity | Acidez o alcalinidad | الحموضة أو القلوية | 酸性またはアルカリ性 | 산성 또는 알칼리성 |
| `assay_on_dry_basis_pct` | Assay (on dry basis), % | Riqueza (sobre base seca), % | المحتوى (على أساس جاف)، % | 含量（乾燥基準）、% | 함량 (건조 기준), % |
| `calcium_salt_g_100_g` | Calcium salt, g/100 g | Sal de calcio, g/100 g | ملح الكالسيوم، g/100 g | カルシウム塩、g/100 g | 칼슘염, g/100 g |
| `calcium_salt_pct` | Calcium salt, % | Sal de calcio, % | ملح الكالسيوم، % | カルシウム塩、% | 칼슘염, % |
| `chloride_g_100_g` | Chloride, g/100 g | Cloruro, g/100 g | الكلوريد، g/100 g | 塩化物、g/100 g | 염화물, g/100 g |
| `chloride_pct` | Chloride, % | Cloruro, % | الكلوريد، % | 塩化物、% | 염화물, % |
| `citric_acid_content_g_100_g` | Citric acid content, g/100 g | Contenido de ácido cítrico, g/100 g | محتوى حمض الستريك، g/100 g | クエン酸含量、g/100 g | 시트르산 함량, g/100 g |
| `easy_carbonisable_substances` | Easy carbonisable substances | Sustancias fácilmente carbonizables | المواد سهلة التفحم | 易炭化性物質 | 탄화되기 쉬운 물질 |
| `inactive_phosphate_as_p2o5_pct` | Inactive phosphate (as P₂O₅), % | Fosfato inactivo (como P₂O₅), % | الفوسفات غير النشط (محسوباً كـ P₂O₅)، % | 不活性リン酸（P₂O₅として）、% | 비활성 인산염 (P₂O₅ 기준), % |
| `iron_mg_kg` | Iron, mg/kg | Hierro, mg/kg | الحديد، mg/kg | 鉄、mg/kg | 철, mg/kg |
| `iron_salt_mg_kg` | Iron salt, mg/kg | Sal de hierro, mg/kg | ملح الحديد، mg/kg | 鉄塩、mg/kg | 철염, mg/kg |
| `light_transmittance_pct` | Light transmittance, % | Transmitancia de luz, % | نفاذية الضوء، % | 透過率、% | 투과율, % |
| `moisture_g_100_g` | Moisture, g/100 g | Humedad, g/100 g | الرطوبة، g/100 g | 水分、g/100 g | 수분, g/100 g |
| `oxalate_g_100_g` | Oxalate, g/100 g | Oxalato, g/100 g | الأوكسالات، g/100 g | シュウ酸塩、g/100 g | 옥살산염, g/100 g |
| `oxalate_pct` | Oxalate, % | Oxalato, % | الأوكسالات، % | シュウ酸塩、% | 옥살산염, % |
| `solubility_test` | Solubility test | Ensayo de solubilidad | اختبار الذوبانية | 溶解性試験 | 용해성 시험 |
| `sulphate_g_100_g` | Sulphate, g/100 g | Sulfato, g/100 g | الكبريتات، g/100 g | 硫酸塩、g/100 g | 황산염, g/100 g |
| `sulphate_pct` | Sulphate, % | Sulfato, % | الكبريتات، % | 硫酸塩、% | 황산염, % |
| `sulphated_ash_g_100_g` | Sulphated ash, g/100 g | Cenizas sulfatadas, g/100 g | الرماد الكبريتي، g/100 g | 硫酸灰分、g/100 g | 황산 회분, g/100 g |
| `total_alkali_as_nahco3_pct` | Total alkali (as NaHCO₃), % | Álcali total (como NaHCO₃), % | القلوي الكلي (محسوباً كـ NaHCO₃)، % | 総アルカリ（NaHCO₃として）、% | 총 알칼리 (NaHCO₃ 기준), % |
| `total_phosphate_as_p2o5_pct` | Total phosphate (as P₂O₅), % | Fosfato total (como P₂O₅), % | الفوسفات الكلي (محسوباً كـ P₂O₅)، % | 総リン酸（P₂O₅として）、% | 총 인산염 (P₂O₅ 기준), % |
| `water_insoluble_matter` | Water-insoluble matter | Materia insoluble en agua | المواد غير الذائبة في الماء | 水不溶分 | 수불용분 |

#### D. 外观（24 项，`dict.appearance`）

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `white_crystalline_powder` | White crystalline powder | Polvo cristalino blanco | مسحوق بلوري أبيض | 白色の結晶性粉末 | 백색 결정성 분말 |
| `white_crystalline_powder_or_flakes` | White crystalline powder or flakes | Polvo cristalino blanco o escamas | مسحوق بلوري أبيض أو قشور | 白色の結晶性粉末またはフレーク | 백색 결정성 분말 또는 플레이크 |
| `white_powder_crystals_or_granules` | White powder, crystals or granules | Polvo, cristales o gránulos blancos | مسحوق أو بلورات أو حبيبات بيضاء | 白色の粉末、結晶または粒状 | 백색 분말, 결정 또는 입자 |
| `white_crystals_or_crystalline_powder` | White crystals or crystalline powder | Cristales blancos o polvo cristalino | بلورات بيضاء أو مسحوق بلوري | 白色の結晶または結晶性粉末 | 백색 결정 또는 결정성 분말 |
| `white_granules_or_powder` | White granules or powder | Gránulos o polvo blancos | حبيبات أو مسحوق أبيض | 白色の粒状または粉末 | 백색 입상 또는 분말 |
| `yellow_to_brownish_yellow_powder` | Yellow to brownish-yellow powder | Polvo de amarillo a amarillo pardusco | مسحوق من الأصفر إلى الأصفر البني | 黄色から黄褐色の粉末 | 황색에서 황갈색의 분말 |
| `white_powder_or_crystals` | White powder or crystals | Polvo blanco o cristales | مسحوق أبيض أو بلورات | 白色の粉末または結晶 | 백색 분말 또는 결정 |
| `white_powder_or_crystalline_granules` | White powder or crystalline granules | Polvo blanco o gránulos cristalinos | مسحوق أبيض أو حبيبات بلورية | 白色の粉末または結晶性粒状 | 백색 분말 또는 결정성 입자 |
| `white_or_light_grey_powder` | White or light grey powder | Polvo blanco o gris claro | مسحوق أبيض أو رمادي فاتح | 白色または淡灰色の粉末 | 백색 또는 담회색 분말 |
| `slightly_pink_crystalline_powder` | Slightly pink crystalline powder | Polvo cristalino ligeramente rosado | مسحوق بلوري وردي قليلاً | わずかに桃色を帯びた結晶性粉末 | 약간 분홍빛을 띤 결정성 분말 |
| `white_off_white_flakes` | White, off-white flakes | Escamas blancas a blanco apagado | قشور بيضاء إلى بيضاء مائلة للاصفرار | 白色からオフホワイトのフレーク | 백색에서 미백색 플레이크 |
| `white_granules_powder_or_lumps` | White granules, powder or lumps | Gránulos, polvo o terrones blancos | حبيبات أو مسحوق أو كتل بيضاء | 白色の粒状、粉末または塊状 | 백색 입상, 분말 또는 덩어리 |
| `green_to_reddish_brown_crystalline_powder` | Green to reddish-brown crystalline powder | Polvo cristalino de verde a pardo rojizo | مسحوق بلوري من الأخضر إلى البني المحمر | 緑色から赤褐色の結晶性粉末 | 녹색에서 적갈색의 결정성 분말 |
| `white_flakes` | White flakes | Escamas blancas | قشور بيضاء | 白色のフレーク | 백색 플레이크 |
| `white_to_light_yellow_flakes_granules_or_powder` | White to light yellow flakes, granules or powder | Escamas, gránulos o polvo de blanco a amarillo claro | قشور أو حبيبات أو مسحوق من الأبيض إلى الأصفر الفاتح | 白色から淡黄色のフレーク、粒状または粉末 | 백색에서 담황색의 플레이크, 입자 또는 분말 |
| `colourless_or_white_crystals_or_crystalline_powder` | Colourless or white crystals or crystalline powder | Cristales incoloros o blancos, o polvo cristalino | بلورات عديمة اللون أو بيضاء أو مسحوق بلوري | 無色または白色の結晶もしくは結晶性粉末 | 무색 또는 백색 결정 또는 결정성 분말 |
| `colourless_or_white_crystals` | Colourless or white crystals | Cristales incoloros o blancos | بلورات عديمة اللون أو بيضاء | 無色または白色の結晶 | 무색 또는 백색 결정 |
| `white_crystalline_powder_or_granules` | White crystalline powder or granules | Polvo cristalino blanco o gránulos | مسحوق بلوري أبيض أو حبيبات | 白色の結晶性粉末または粒状 | 백색 결정성 분말 또는 입상 |
| `black_granules_or_powder` | Black granules or powder | Gránulos o polvo negro | حبيبات أو مسحوق أسود | 黒色の粒状または粉末 | 검은색 입상 또는 분말 |
| `white_to_off_white_granules` | White to off-white granules | Gránulos blancos a blanco apagado | حبيبات بيضاء إلى بيضاء مائلة | 白色から類白色の顆粒 | 백색 내지 미백색 과립 |
| `colourless_clear_liquid` | Colourless clear liquid | Líquido incoloro y transparente | سائل عديم اللون شفاف | 無色透明の液体 | 무색 투명 액체 |
| `white_to_slightly_yellow_powder_or_granules` | White to slightly yellow powder or granules | Polvo o gránulos blancos a ligeramente amarillos | مسحوق أو حبيبات بيضاء إلى صفراء قليلًا | 白色からわずかに黄色の粉末または顆粒 | 백색 내지 엷은 황색 분말 또는 과립 |
| `blue_crystals_or_crystalline_powder` | Blue crystals or crystalline powder | Cristales o polvo cristalino azules | بلورات أو مسحوق بلوري أزرق | 青色結晶または結晶性粉末 | 청색 결정 또는 결정성 분말 |
| `white_powder_or_granules` | White powder or granules | Polvo blanco o gránulos | مسحوق أبيض أو حبيبات | 白色の粉末または粒状 | 백색 분말 또는 입자 |

#### E. 等级（14 项，`dict.grade`）

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `agricultural_grade` | Agricultural grade | Grado agrícola | درجة زراعية | 農業用グレード | 농업용 등급 |
| `anionic` | Anionic | Aniónico | أنيوني | アニオン型 | 음이온성 |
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

#### F. 起订量（2 项，`dict.moq`）

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `20gp` | One 20GP container | Un contenedor 20GP | حاوية 20GP واحدة | 20GPコンテナ1本 | 20GP 컨테이너 1개 |
| `one_tonne` | One tonne | Una tonelada | طن واحد | 1トン | 1톤 |

#### G. 规格表三列表头与脚注

| key | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| `spec_col_item` | Test item | Ensayo | بند الفحص | 検査項目 | 검사항목 |
| `spec_col_value` | Specification | Especificación | المواصفة | 規格値 | 규격치 |
| `spec_col_method` | Test method | Método de ensayo | طريقة الفحص | 試験方法 | 시험방법 |
| `spec_unit_note` | Values are confirmed per grade at quotation; the COA of the shipped batch prevails. | Los valores se confirman por grado en la cotización; prevalece el COA del lote enviado. | تُؤكَّد القيم لكل درجة عند عرض السعر، وتكون شهادة التحليل الخاصة بالتشغيلة المشحونة هي المرجع. | 規格値はグレードごとに見積時に確定します。出荷ロットの COA が優先します。 | 기준값은 등급별로 견적 시 확정하며, 출하 로트의 COA가 우선합니다. |

## 5. 素材与图片清单

### 5.1 与现行产品和行业直接相关的素材

| 位置 | 用途 | 建议尺寸 / 比例 | 内容描述 | 真实素材要求 |
|---|---|---|---|---|
| 全站 header / favicon | 品牌识别 | logo SVG 高 40px；favicon 32×32 | 使用当前真实 EDO 品牌资产，不用旧占位晶体标 | 必须使用用户确认的品牌文件 |
| 首页与行业卡 ×8 | 行业识别 | SVG 48×48，移动 40×40 | `feed` / `food` / `leather` / `industrial` / `agriculture` / `water` / `aluminum` / `oilfield`，与 JSON 一一对应 | 可用设计图标；图标与行业顺序必须同步 |
| 行业页头图 ×8 | 行业场景 | 1200×400，3:1 | 饲料、食品、皮革、工业制造、农业、水处理、铝工业、油田钻井 | 抽象图可占位；写实场景必须用真实或有授权素材 |
| 46 个产品页 | 产品外观/结构辅助 | SVG 320×320；实拍建议 1200×1200 | 不为产品虚构颜色、晶体或工厂实况；外观以 `dict.appearance` 文字为准 | 抽象图可占位；产品实拍必须真实，否则不放 |
| 社交分享卡 | 五语分享 | 1200×630 | 当前品牌 logo + 定位语；五语各一张，阿语 RTL | 可用品牌设计稿，不使用虚构证书或客户 logo |
| 质量页 | 文件流程 | SVG 800×300 | 规格确认 → COA/MSDS/TDS → 出货文件 | 可用示意图；证书扫描件必须真实，否则不放 |

### 5.2 使用边界

- 抽象图形、图标、流程图可以先占位；它们不得暗示未证实的产品外观、产能、认证或客户关系。
- 工厂、实验室、仓库、团队、产品实拍、证书与客户案例必须使用真实且获授权的素材，否则不如不放。
- 食品行业场景图只用于食品级产品线，不把工业级产品拍成食品生产场景。

## 6. 结构化数据与分享信息

| 页面 | Schema 类型 | 当前字段与数量边界 |
|---|---|---|
| 首页 | Organization、WebSite | 名称、URL、真实联系方式；描述覆盖当前八行业 |
| 产品中心 | CollectionPage、ItemList、BreadcrumbList | ItemList 仅 46 个 published 产品 |
| 行业总览 | CollectionPage、ItemList、BreadcrumbList | ItemList 仅当前 8 个行业 |
| 行业详情 | CollectionPage、BreadcrumbList | 只输出当前行业 URL 与产品关系 |
| 产品详情 | Product、BreadcrumbList | 46 个当前 slug；不输出价格、库存、offers 或待确认 HS |
| 指南 | WebPage、FAQPage、BreadcrumbList | 与 `site.json → schema.pages.guides` 及当前 dist 一致；不输出 Article schema |
| FAQ | FAQPage、BreadcrumbList | 12 条 Question / AcceptedAnswer，与可见文案一致 |
| 其他固定页 | AboutPage / ContactPage / WebPage + BreadcrumbList | 使用当前页面与真实联系信息 |
- 社交分享：`og:title` / `og:description` 与 §3 当前 TDK 一致；`og:image` 1200×630 绝对 URL；`twitter:card = summary_large_image`。
- 每页 5 个 hreflang alternate + x-default，x-default 指向英文；canonical 使用当前语言绝对 URL 并带尾斜杠。
- sitemap（315 条）、AI 索引导出与 ItemList 只接受 published 产品和当前行业，不接受历史下架 URL。

## 7. 上线前内容检查表

| # | 检查项 | 当前状态 | 判定 |
|---|---|---|---|
| 1 | 产品清单 | 46 个 published，order 1–46 | PASS |
| 2 | 行业清单与计数 | 8 行业；12 / 7 / 8 / 9 / 11 / 9 / 3 / 8（按 industry order），共 67 行 | PASS |
| 3 | 页面与索引 | HTML 316 页、sitemap 315 条 | PASS |
| 4 | HS 编码 | 46 条全 `[TBD]`，列与详情项隐藏 | PASS（隐藏）；待用户回填 |
| 5 | 规格数据 | 366 行、169 个规格标签；只展示限值，不展示 Typical result | PASS；公开口径待用户最终确认 |
| 6 | 文档下载 | 46 条 documents 为空，无空卡或死链 | PASS |
| 7 | MOQ | 45 条 20gp + sodium-molybdate one_tonne，五语 dict 完整 | PASS |
| 8 | 五语结构 | 五语各 69 顶层键 / 2780 叶子节点，key 集合一致 | PASS |
| 9 | 五语 TDK | 64 × 5 = 320 条，含 guides 与英文 404 | PASS |
| 10 | 字典覆盖 | 169 spec_item / 24 appearance / 14 grade / 2 moq | PASS |
| 11 | facts 占位 | 0 个 `[TBD]` | PASS |
| 12 | 认证清单 | certifications 为空，不渲染认证清单 | PASS（无认证声明） |
| 13 | 营业时间 | [TBD] | BLOCK |
| 14 | 行业归属与食品等级线 | 46 条均来自当前 JSON；食品用途按对应等级线描述 | PASS（数据一致）；待用户业务复核 |

## 8. 开放问题（需用户 / 主理人裁决）

| # | 问题 | 影响 | 建议 |
|---|---|---|---|
| 1 | 46 条 HS 编码及位数口径 | 错误编码会影响清关；当前全隐藏 | 由用户提供并统一复核后回填，未回填前不展示 |
| 2 | 46 条行业归属与主等级（含食品级等级线） | 影响行业筛选、相关产品和采购路径 | 按 §2.4 / §2.5 逐条业务复核；内容侧不自行改映射 |
| 3 | 规格限值是否全部可公开 | 涉及商业信息；Typical result 与限值必须区分 | 只公开确认的 Specification 限值，批次结果以 COA 为准 |
| 4 | 认证与注册的真实证据 | 决定质量页是否可显示认证清单 | 提供编号、机构、有效期前保持空数组 |
| 5 | 真实产品与应用场景素材 | 影响可信度与外观判断 | 没有真实授权素材时继续使用抽象图，不用图库冒充实况 |
| 6 | 五语译名的目标市场确认 | 影响采购检索与当地技术沟通 | 当前以五语 locale 为准，目标市场复核后统一改语言包与本文档 |

## 9. 变更记录（历史归档，不是现行计划）

> **阅读边界**：v1–v16 与 v28 只描述当时状态，产品数、行业数、行业名称、产品 slug、MOQ 与推荐位均不得当作当前依据；v17–v27 未逐条回写。**v31 是当前唯一有效版本**，现行状态只看 §0–§8（其中 §2.13 覆盖前文冲突区块）与磁盘 JSON。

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
| v17–v27 | 本文件未逐版回写；不再从旧文案推算中间状态 | 避免把历史规格卡或旧构建计数误当当前事实 |
| v28 | **按当前 JSON 全面重置现行内容策划**：42 个 published 产品、7 个行业、59 个 SEO page-key（含 guides 与英文 404）、五语 295 条 TDK；删除食品行业现行页面/关键词/素材计划；移除下架产品 `cobalt-sulphate-heptahydrate`、`edta`、`eddha-fe-6`、`disodium-octaborate-tetrahydrate`、`sodium-hexametaphosphate`、`caustic-soda-flakes`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`soda-ash`、`sodium-bicarbonate`、`calcium-carbide`；纳入 13 个新品与油田钻井页；行业计数改为 feed 12 / leather 8 / industrial 5 / agriculture 11 / water 8 / aluminium 3 / oilfield 8；MOQ 改为 41 条 20gp + 钼酸钠 1 吨；规格规模改为 327 行 / 147 标签。明确 Typical result 不公开，规格限值不等于批次典型值或批次保证 | 独立验收发现旧策划仍停留在 v16 的 30 产品口径；首轮只改本文档；复核后获授权重写五语 7 个行业 intro / applications / SEO，并将 guides Schema 校正为实际 WebPage / FAQPage / BreadcrumbList |
| v29 | **恢复食品行业与 4 个产品，现行目录变为 46 产品 / 8 行业**：恢复 `food-additives`（order 2）与 `sodium-hexametaphosphate`、`citric-acid-monohydrate`、`trisodium-citrate-dihydrate`、`sodium-bicarbonate`；`potash-alum` / `calcium-propionate` / `potassium-sorbate` 追加食品归属。行业展开 67 行、HTML 316 / sitemap 315；五语各 64 个 SEO 键、合计 320 条 TDK；字典扩为 169 spec_item / 24 appearance / 14 grade / 2 moq；首页 H1 改为 `Your Spec. Our Standard.`，stats 改为 20+ / 150+，`home.inspection` 改为四步规格确认流程，首页与行业卡改为八行业。指南 Schema 保持实际 `WebPage / FAQPage / BreadcrumbList`，无 Article | 产品与五语语言包已先落盘；本次只同步本文档，不提交 |

| v31 | **采购转化五语同步（46 产品 / 8 行业 / 全部 URL 不变）**：五语新增 `home.search` 9 键、`home.hero.tagline`、`products.*` 11 键（含筛选栏重置按钮 `products.filter_reset`）、46 个产品各 8 个标量键、`quality.process` 4 步、`contact.form` 19 键；`home.h1` / `seo.home` / `seo.quality` 五语重写；`home.value_props.items[0].title` 改为 `Export Documentation Support`，`home.quality` / `quality` / `about` 统一为 trading supplier 与「不保证目的国清关」口径；修正阿语食品行业卡 `معتمدة` 虚构认证词；`content/site.json → form.fields[]` 新增 7 个可选字段。五语叶子键各 2367 个零差异，320 条 TDK 与本文档机械比对零差异；新增 §2.13 现行母版、多等级产品核查报告与待确认量化声明清单。不改 `products.json` / `industries.json` / `src/` / `docs/site-spec.md`，不提交 | 第 31 批采购转化优化；严守真实边界，不引入未经核实数字 |

| v32 | **评审合并版（v31 采购转化 + 黄金冶金替换食品 + About 五语重写）**：按用户拍板，行业 order 2 由 `food-additives` 改为 `gold-refining-metallurgy`（8 行业不变，icon `metallurgy`，五语 `/industries/food-additives/` 301 至各自行业总览）；产品 46 → 49，新增 `gold-leaching-agent`、`sodium-carbonate`、`magnesium-oxide`，6 个既有产品追加冶金归属、4 个产品移除食品归属；About 五语按新补丁重写（每语 15 键），保留 v31 的合规 `about.intro`（不保证清关结果），facts 移除未核实量化数字；`home.hero.sub` 沿用 v31 合规版。五语叶子键零差异，331 HTML / 330 sitemap / 202 警告 / 57 占位，0 阻断。按用户参数表录入 `gold-leaching-agent` 有效成分 ≥38%、最适 pH 11（±1）、标准用量 6–7 kg/ton、无需额外 pH 调节剂及适用矿种；回收率 98.8%、周期缩短 15–30%、低毒环保与参考价按用户选择不公开。随后按用户指令全量删除 `food_grade`：4 个产品等级枚举、五语 `dict.grade.food_grade`、78 处 summary/SEO 与 45 条食品用途应用项、西语表单 2 处占位符清理，渲染产物 0 残留；随后按用户「报价时确认」指令，3 个含 GB 1886 国标的产品标准、规格值与方法全部改为「报价时确认」，并清理对应文案标准号与搜索索引占位，全站 0 残留；仅保留旧食品行业 301。构建 331 HTML / 330 sitemap / 0 阻断，经用户批准合入 main 上线 | 合并 `EDOCHEM-黄金提炼与冶金-评审包.zip` 与 `EDOCHEM-About-五语.patch`；未虚构浸出剂配方、CAS、规格或认证 | 

## 文案关键取舍

1. **现行计划只认 JSON，不从旧文档递推。** 46 个产品、8 个行业、67 条归属关系、64 个 SEO page-key 均机械提取，历史 v28 的 42/7 口径不混入现行章节。
2. **一词一页，产品与行业不抢词。** 行业页承接应用采购词，46 个产品页承接产品名 + CAS，指南页承接选型/文件/包装信息词。
3. **五语不另写“近似译文”。** 产品名、行业名、正文与 320 条 TDK 直接取语言包；策划文档只同步，不擅自改线上承诺。
4. **典型值与规格限值严格分开。** 页面只展示规格限值和检验方法，食品用途必须对应食品级等级线；实际批次结果以出货 COA 为准。
5. **缺失信息不包装成卖点。** 46 条 HS 全待确认即隐藏；documents 为空即不显示下载卡；认证为空即不声称持证。
6. **v31 采购转化优先于旧营销数字。** 新写或改写的段落一律不引入未经核实数字，已有数字改为「报价时确认」口径并列入 §2.13 待确认清单；首页 `home.stats` / `home.inspection` 仅保留键不渲染。

## 必须由用户提供的真实信息清单

| # | 信息 | 落点 | 当前状态 |
|---|---|---|---|
| 1 | 46 条 HS 编码与位数口径 | `products.json → hs_code` | 全部待提供；当前隐藏 |
| 2 | 46 条行业归属与主等级业务确认 | `industries[]` / `grade` / `grades[]` | 已按当前 JSON 同步，待用户复核 |
| 3 | 食品级等级线与规格限值公开授权 | `product.<slug>.summary` / `specs[]` | 当前声明食品级按报价确认；Typical result 不公开 |
| 4 | 正式 COA / SDS / TDS 文件（若要开放下载） | `documents[]` | 当前全部为空；只显示按需说明 |
| 5 | 认证名称、编号、机构、有效期 | `site.json → certifications[]` | 空数组，不能添加认证暗示 |
| 6 | 真实产品、工厂、实验室、团队与应用场景素材 | 产品与行业图片位 | 无真实授权素材则不放假照片 |
| 7 | 五语产品译名与商务承诺的目标市场复核 | 五语 locales | 当前与语言包一致，市场确认后统一修订 |
| 8 | 品牌、地址、联系方式或表单配置变更 | `site.json` / `contact` 文案 | 当前策划不改这些真实配置；变更需同步全站 |
| 9 | 10 个多等级产品的等级专属 COA / TDS 与食品级标准依据 | `products.json → grades[] / standard / specs[]` | 全部 `documents[]` 为空；页面统一 `Confirm on request`，详见 §2.13 |
| 10 | §2.13 待确认量化声明（20,000 MT、30+/150+/20+、近 20 年、5–15 人、7 天、免费样品、MOQ） | `site.json → facts`、五语 `home.stats` / `about` / `guides` / `faq` | 待用户提供可核验依据，本批新文案未新增数字 |

## 需要用户拍板的决策

1. **HS 与规格公开边界**：请确认 46 条 HS 的 6/8/10 位口径与真实编码，并确认当前 366 行 Specification 限值是否全部可公开；Typical result 仍不公开。
2. **行业映射与食品级口径**：请确认 §2.4 / §2.5 的 46 条行业归属和主等级，尤其是 7 个食品行业产品的食品级线与五语译名是否符合目标市场采购习惯。
3. **食品行业归因收紧**：`sodium-hexametaphosphate` 与 `sodium-bicarbonate` 当前等级枚举无 `food_grade`、标准字段为工业标准；请拍板「提供食品级 COA/TDS 后保留」还是「先移出 food-additives」。
4. **量化声明口径**：请拍板 20,000 MT 是否改称「年供货量」、以及 `home.stats`（30+/150+/20+）在保留键的前提下是否永久不渲染。
