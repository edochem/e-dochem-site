# 设计规范 · design-spec.md

> 2026-12-29 待审阅增量：[黄金提炼与冶金分类更新](metallurgy-update.md)。本增量涉及行业枚举、图标与场景映射、产品目录和五语口径；旧批次记录作为历史保留。

> B2B 基础化工品外贸进出口企业官网
>
> - 版本：**v2.0**（v1.0 → v2.0 的全部改动见 **§14 变更记录**）
> - 产出：ui-designer（颜一屏）
> - 阶段：Phase 2 / Task #3
> - 依据：`docs/site-spec.md`（v1.0，唯一权威）、`docs/content-plan.md`、`content/locales/*.json`（五语实测文案长度）、`content/products.json`（30 条）、`content/site.json`、`content/source/product-technical-documentation-en.md`（28 个产品的真实 COA / SDS 素材）
> - 交付对象：frontend-engineer（照抄 §12 的 CSS 自定义属性即可开工）
> - 本文所有色值、字号、间距均为**具体数值**。出现「适中」「合适」即为不合格。
> - 硬约束：**不使用外部图片、外部字体、外部图标库**；所有图形为手写 SVG（§11）；所有样式写在外部 CSS 文件中（§13 冲突项 C1）。
> - **v2 速览**：唯一强调色由琥珀橙 `#B3541E` 改为**青绿 `#0F766E`**；success 由 `#1F6F43` 调整为 `#2A6E2D`；`[TBD]` 归入 warning 语义族；§7.4 键名修正；§7.18 扩展为「有文件 / 无文件」两套形态。

---

## 0. 怎么用这份文档

| 你要做的事 | 看哪一节 |
|---|---|
| 拿到色值、字号、间距、圆角、阴影、断点，直接写 `tokens.css` | **§12**（唯一需要逐字复制的部分） |
| 判断某个元素该用什么颜色 | §3.6 用色规则 |
| 写组件 CSS | §7（每个组件含尺寸 + 全状态 + 焦点态） |
| 处理窄屏 | §6（尤其 §6.3 产品表降级，方案已定，不要另起炉灶） |
| 写 `rtl.css` | §9 |
| 画 SVG | §11（母题 + 尺寸规范 + 图标清单） |
| 排页面 | §8（五张线框，区块顺序已按 site-spec §3 冻结） |
| 想知道 v2 改了什么、为什么改 | **§14 变更记录**（含全部实算对比度与决策理由） |
| 写文件下载区块 | §7.18（形态 A 有文件 / 形态 B 无文件，两套互斥） |
| 判断某个颜色能不能用在这里 | §3.2 禁止组合 + §3.5 语义色边界 + §3.6 用色规则 |

**本文不改动任何文案。** 文案归 content-strategist。发现文案与设计冲突的地方统一列在 §13，由主理人裁决。

---

## 1. 设计方向

**克制、工程师感、可信 —— 参照物：Linear 官网的排版纪律 + 默克（Merck）技术文档的表格密度。**

一句话理由：采购决策链上的人（采购经理、供应链、质检）是在**比对参数与文件**，不是在感受品牌情绪；所以视觉的任务是**让 CAS / HS / 规格 / MOQ / 包装这类数据最快被扫到、且看起来像出自一家严谨的公司**，而不是用大图和动效制造气氛。Linear 提供了「大量留白 + 精确字距 + 极少颜色」的可信感，默克技术文档提供了「密集表格仍然清晰」的秩序感，两者结合正好覆盖本站的两类核心页面（营销型首页 + 数据型产品页）。

**明确不做**：
- 不做渐变炫彩、不做玻璃拟态、不做大幅插画、不做滚动视差、不做自动轮播。
- 不做「工厂实拍照」「实验室照」「证书图」「客户 logo 墙」的任何视觉替代品（包括用抽象图形去暗示「我们有工厂」）。抽象图形只表达**物质本身**（晶体、粉末、颗粒），不表达**企业实力**。

---

## 2. 设计原则（五条）

**原则 1 · 参数优先于装饰。**
任何一屏里，数据（CAS / HS / 规格值 / MOQ / 包装）的视觉权重必须高于装饰图形。装饰图形的不透明度上限是 12%（§11.3），且永远不允许压在数据文字下方 12px 以内。判断标准：把页面截图缩小到 25%，仍能一眼找到产品名与 CAS 号。

**原则 2 · 文件可信，所以文件要有位置。**
COA / MSDS / TDS 在本站不是附件，是产品的一部分。因此每个产品详情页的「可提供文件」区块使用与规格表同级的排版规格（同字号、同行高、同分隔线），不使用「小字脚注」处理。文件区块在数据为空时**不显示死链**，改显示说明文字（文案已由 content-strategist 提供 `documents.available_on_request`）。

**原则 3 · 克制的颜色 = 克制的承诺。**
全站只有两个**有色相**的家族：深蓝（品牌 / 结构）与青绿（唯一的强调色）。青绿 `#0F766E` 只用于三类东西：① 关键数字与强调下划线 ② 当前态指示（导航指示条、语言切换器当前项） ③ 强调 chip。**青绿不作为按钮底色**（实测白字配 `#0F766E` 为 5.47:1，虽达标但会把视线引到次要动作上），**也不出现在深蓝底上**（实测仅 2.07:1，见 §3.3）。凡是不承担信息功能的元素，一律中性灰。

> **强调色与语义色的边界（v2 明确）**：语义色（success / warning / danger / info）**不是**强调色，不计入「两色相」预算；它们各自绑定「状态 + 图标 + 文字」三重表达（§10.7）。`[TBD]` 占位标记归入 **warning 语义族**（琥珀），因此全站色相结构为：**深蓝（品牌）+ 青绿（唯一强调）+ 四个语义色**，与 v1 的结构完全一致，只是把原来兼任「强调」的琥珀退回了纯语义角色。详见 §7.19。

**原则 4 · 留白是给「非母语读者」的缓冲。**
目标访客的英语不是母语，五语中还有阿拉伯语（RTL）与日韩语。行宽上限 720px（正文，约 65–75 个拉丁字符）、正文行高 1.7、阿拉伯语行高再 +0.2（§4.4）。宁可多留白，不压缩行距换信息密度。

**原则 5 · 页面必须在数据为空时依然完整。**
当前 `site.facts` 全部为 `[TBD]`、`certifications` 为空数组、`products[].documents` 全为空、`moq` / `shelf_life` / 规格值全为 `[TBD]`。设计上必须让这些状态看起来像**「这一格还没填」**，而不是**「页面坏了」**。具体手段：① `[TBD]` 用虚线框 chip（§7.19），宽度自适应不塌陷 ② 认证区块整块不渲染时，上下文区块的间距自动收拢，不留空洞 ③ trust strip 的数字区固定最小高度，真实数字回填后布局不跳动（§7.17）。

---

## 3. 配色系统

### 3.1 深色模式决策：**不做自动深色模式**

**结论：站点不响应 `prefers-color-scheme`，永远是浅色主题。** 只保留两类「深底区块」（首屏顶部条、CTA 条、页脚），用 §3.3 的深蓝 token。

理由（四条，按权重排序）：

1. **读者在强光下。** 目标访客的典型场景是展会现场、车间、仓库、码头，用手机或笔记本在明亮环境里看规格表。白底黑字在强光下的可读性优于深底浅字（深色主题在直射光下反光更严重）。
2. **密集表格在深底上会掉线。** 本站的核心是 8 列产品表与规格表。深底上 1px 分隔线的可见度显著下降，需要提高线宽或亮度才能维持 3:1 的图形边界对比度，这会让表格显得更粗更乱。
3. **两套主题 = 两倍验收成本。** 浅色 + 深色意味着 251 个页面 × 两套配色 × 五语的对比度都要验证，而深色模式在 B2B 采购场景的收益接近零。本次交付的时间应花在数据正确性与无障碍上。
4. **SVG 图形需要双版本。** 抽象晶体图形的描边在深底上需要反相，且 `logo-dark.svg` 已由 `site.json` 预留但未提供；多一套主题会引入「图形与底色不匹配」的失败模式。

**但**：为了未来若用户要求深色模式时不返工，§3.4 给出**完整的深色 token 表（已实测对比度，标注为「备用，本次不启用」）**。前端**不要**在 CSS 里写 `@media (prefers-color-scheme: dark)`，只把 §3.4 的值以注释形式留在 `tokens.css` 末尾。

### 3.2 浅色主题（默认，全站生效）

| Token | HEX | 用途 | 配白 `#FFFFFF` | 配 surface `#F4F6F8` | 配 surface-2 `#EAEEF2` |
|---|---|---|---|---|---|
| `--color-bg` | `#FFFFFF` | 页面背景 | — | — | — |
| `--color-surface` | `#F4F6F8` | 区块交替底、卡片底、表头底 | — | — | — |
| `--color-surface-2` | `#EAEEF2` | 表头底（强调）、chip 底、代码块底 | — | — | — |
| `--color-border` | `#D5DCE4` | **仅装饰性**分隔线（1px，不承担信息） | 1.38 ❌ 不可用于控件边界 | — | — |
| `--color-border-strong` | `#6E7C8A` | 输入框边框、卡片边框、表格外框（承担信息，需 ≥3:1） | **4.27** ✅ | **3.95** ✅ | **3.67** ✅ |
| `--color-text` | `#0F1A24` | 正文、H1–H4、表格数据 | **17.59** AAA | **16.24** AAA | **15.09** AAA |
| `--color-text-2` | `#465463` | 次要文字、表头、导语 | **7.75** AAA | **7.16** AAA | **6.65** AAA |
| `--color-text-3` | `#5A697A` | 辅助文字、图注、字段 hint、页脚次要 | **5.62** AA | **5.19** AA | **4.82** AA |
| `--color-brand` | `#123C63` | 主按钮底、链接、H2 装饰线、深底区块底 | **11.34** AAA | **10.47** AAA | **9.72** AAA |
| `--color-brand-strong` | `#0B2A47` | 主按钮 hover / active、页脚底 | **14.62** AAA | — | — |
| `--color-brand-tint` | `#E8EFF6` | 链接 hover 底、选中行底、chip 底 | 品牌色配此底 **9.78** AAA | — | — |
| `--color-accent` | `#0F766E` | 关键数字、强调下划线、当前导航指示 | **5.47** AA | **5.05** AA | **4.69** AA |
| `--color-accent-strong` | `#0B5C56` | accent 文字出现在 accent-tint 底上时 | **7.84** AAA | **7.23** AAA | — |
| `--color-accent-tint` | `#E6F2F1` | accent 底色（极小面积） | accent-strong 配此底 **6.84** AA；accent 配此底 **4.78** AA | — | — |

> **v2 强调色**：琥珀橙 `#B3541E` → **青绿 `#0F766E`**（色相 175°，介于品牌深蓝 209° 与 success 绿 123° 之间，是三者中相互区分度最好的位置）。三个浅底全部达到正文级 4.5:1（最弱的 surface-2 为 4.69:1），因此**不需要**「仅限大字」的降级使用。
> **禁止组合 1**：`--color-accent`（`#0F766E`）配 `--color-brand`（`#123C63`）= **2.07:1**；配 `--color-brand-strong`（`#0B2A47`）= **2.67:1**。任何情况下不得出现（比 v1 的琥珀 2.27:1 更差）。深底区块**不使用任何强调色**，见 §3.3。
> **禁止组合 2**：`--color-border`（`#D5DCE4`）用作输入框 / 按钮边框 = 1.38:1，违反 WCAG 1.4.11。输入框边框一律用 `--color-border-strong`。
> **禁止组合 3**：`--color-accent`（`#0F766E`）**不得**用于任何状态 / 占位标记（`[TBD]`、成功、警告、错误）；反过来，语义色**不得**用于任何强调用途。理由见 §7.19。

### 3.3 深底区块（浅色主题内的一部分，不是深色模式）

用于：CTA 条、页脚、首页首屏顶部装饰条。**只有这三种位置允许深底。**

| Token | HEX | 用途 | 对比度（配 `--color-brand` `#123C63`） | 对比度（配 `--color-brand-strong` `#0B2A47`） |
|---|---|---|---|---|
| `--color-on-brand` | `#FFFFFF` | 深底上的标题与正文 | **11.34** AAA | **14.62** AAA |
| `--color-on-brand-2` | `#C6D4E2` | 深底上的次要文字 | **7.51** AAA | **9.69** AAA |
| `--color-on-brand-3` | `#A9BDD0` | 深底上的辅助文字、标签 | **5.87** AA | **7.57** AA |
| `--color-on-brand-4` | `#8FA8BF` | 深底上的最弱文字（仅 ≥18px 使用） | **4.60** AA | **5.93** AA |
| `--color-on-brand-divider` | `#2A5A85` | 深底上的分隔线 | 1.9（装饰性，不承担信息） | — |
| `--color-on-brand-focus` | `#FFFFFF` | 深底上的焦点环 | **11.34** AAA | **14.62** AAA |

深底上的按钮（唯一形态）：**反白按钮** —— 底 `#FFFFFF`、字 `--color-brand`（11.34:1）、hover 底 `#E8EFF6`（9.78:1）。

**深底区块不使用任何强调色（v2 判定）**：
- 主强调色 `#0F766E` 配 `--color-brand` `#123C63` = **2.07:1**、配 `--color-brand-strong` `#0B2A47` = **2.67:1**，均低于图形边界 3:1 的下限 → **不可用**（比 v1 琥珀的 2.27:1 更差）。
- 同色相的浅色变体 `#5EEAD4` 配 `#123C63` = 7.66:1、配 `#0B2A47` = 9.88:1，技术上可用；**但本次不引入**。理由：CTA 条与页脚目前没有任何需要强调的元素（只有 H2 + 正文 + 反白按钮），引入一个「深底专用强调色」会多出一个 token 与一套「什么时候用哪个」的判断规则，却解决不了任何现存问题。若将来需要在深底上强调一个数字（例如 CTA 条里的响应时效），再引入 `--color-accent-on-brand: #5EEAD4`，并限定「仅用于深底上的关键数字，≤ 1 处/区块，不用于按钮底、不用于图标、不用于文字段落」。
- 结论：**深底区块 = 结构色（`--color-on-brand*`）+ 反白按钮，仅此两类。**

### 3.4 深色主题 token（**备用，本次不启用**）

> 前端请把下表以注释形式放在 `tokens.css` 末尾，**不要**写 `@media (prefers-color-scheme: dark)`。启用需主理人批准（§13 开放问题 O2）。

| Token | 浅色值 | 深色值 | 深底对比度实测 |
|---|---|---|---|
| `--color-bg` | `#FFFFFF` | `#0B1B2B` | — |
| `--color-surface` | `#F4F6F8` | `#12283D` | — |
| `--color-surface-2` | `#EAEEF2` | `#1A3550` | — |
| `--color-border` | `#D5DCE4` | `#2A4159` | 1.66（装饰性） |
| `--color-border-strong` | `#6E7C8A` | `#6B88A6` | 4.72 / 4.08 / 3.41（bg / surface / surface-2）✅ |
| `--color-text` | `#0F1A24` | `#E8EDF2` | **14.78** AAA |
| `--color-text-2` | `#465463` | `#A8B7C6` | **8.50** AAA |
| `--color-text-3` | `#5A697A` | `#96A7B8` | **7.06** AAA（surface-2 上 5.10 AA） |
| `--color-brand`（链接色） | `#123C63` | `#7FB2E5` | **7.80** AAA（surface 上 6.73） |
| `--color-brand-strong`（按钮底） | `#0B2A47` | `#1A4B7C` | 白字配此底 **8.97** AAA |
| `--color-brand-tint` | `#E8EFF6` | `#17324C` | — |
| `--color-accent` | `#0F766E` | `#5EEAD4` | **11.77** AAA（surface 上 10.16，surface-2 上 8.51） |
| `--color-accent-strong` | `#0B5C56` | `#5EEAD4` | 同上（深底下不需要更暗的变体） |
| `--color-accent-tint` | `#E6F2F1` | `#10343A` | accent 配此底 **9.02** AAA |
| `--color-success` | `#2A6E2D` | `#6FCF97` | **9.16** AAA |
| `--color-warning` | `#8A5A00` | `#F2C14E` | **10.38** AAA |
| `--color-danger` | `#B3261E` | `#FF8A80` | **7.63** AAA |
| `--color-info` | `#1D4E89` | `#7FB2E5` | **7.80** AAA |

### 3.5 语义色（浅色主题）

| 语义 | 文字 / 图标色 | 底色 | 文字配底色对比度 | 用途 |
|---|---|---|---|---|
| 成功 success | `#2A6E2D` | `#EAF4EE` | **5.55** AA（配白 6.24，配 surface 5.76，配 surface-2 5.35） | 表单提交成功、文件可下载、文件状态「正式」 |
| 警告 warning | `#8A5A00` | `#FDF3E2` | **5.39** AA（配白 5.93） | 示例产品线提示、**`[TBD]` 占位标记**、文件状态「参考模板」 |
| 危险 danger | `#B3261E` | `#FDECEA` | **5.72** AA（配白 6.54） | 表单字段错误、提交失败 |
| 信息 info | `#1D4E89` | `#E8F0FA` | **7.30** AAA（配白 8.39） | 提示条、样品政策说明 |

**v2 · success 由 `#1F6F43` 调整为 `#2A6E2D`（色相 147° → 123°）**：
- 原因：强调色换成青绿 `#0F766E`（色相 175°）后，它与原 success `#1F6F43`（色相 147°）只差 28°，亮度对比仅 **1.12:1**——两者在色觉障碍用户眼中几乎无法区分，而「强调」与「成功状态」是两种完全不同的语义，不能共用一个视觉通道。
- 调整后：success `#2A6E2D` 与 accent `#0F766E` 色相差 **52°**、与 brand `#123C63`（209°）色相差 86°，三者形成清晰的三档。
- 对比度未受损：配白 6.24（原 6.15）、配自身 tint 5.55（原 5.47）、配 surface 5.76、配 surface-2 5.35，全部 ≥4.5:1。
- **warning `#8A5A00` 不变**：琥珀（色相 39°）与青绿（175°）相差 136°，是全站区分度最高的一对，不存在冲突。

**语义色使用规则**：任何语义状态必须**同时**有文字 + 图标（§7.14），不单靠颜色。错误提示的图标是 16px 圆圈感叹号，成功是 16px 对勾。**语义色不得用于任何强调用途**（不得当关键数字色、不得当导航指示条、不得当按钮底色）；**强调色不得用于任何状态标记**（不得当 `[TBD]`、不得当成功 / 警告 / 错误）。

### 3.6 用色规则（判断「这里该用什么色」）

| 场景 | 用什么 |
|---|---|
| 页面背景 | `--color-bg`，全站只有这一种页面底色 |
| 区块需要区分层次 | 交替使用 `--color-bg` 与 `--color-surface`，**不用阴影、不用渐变** |
| 正文 | `--color-text` |
| 表格表头文字 | `--color-text-2`（配 `--color-surface-2` 底，6.65:1） |
| 说明 / hint / 图注 | `--color-text-3`（最低 4.82:1，已达标） |
| 链接 | `--color-brand`，hover 加 `--color-brand-tint` 底 + 下划线 |
| 主按钮 | 底 `--color-brand`、字 `#FFFFFF`；hover 底 `--color-brand-strong` |
| 次按钮 | 底 `--color-bg`、边框 `--color-border-strong`、字 `--color-brand` |
| 危险按钮（仅表单重置 / 清空） | 底 `--color-bg`、边框 `--color-danger`、字 `--color-danger`（6.54:1） |
| 关键数字（如「7 个行业」「30 条产品」） | `--color-accent` `#0F766E`（5.47:1），仅用于 ≤ 4 处/屏 |
| 当前导航项 | 文字 `--color-brand` + 底部 2px `--color-accent` 指示条 |
| 表格行 hover | 底 `--color-surface`（不是 tint，避免与「选中」混淆） |
| 输入框边框 | `--color-border-strong`（3.95–4.27:1）；focus 时 `--color-brand` 2px |
| 输入框错误态 | 边框 `--color-danger` 2px + 错误文字 `--color-danger` + 图标 |
| `[TBD]` 占位数据 | **warning 语义族**：字 `--color-warning` `#8A5A00`、底 `--color-warning-bg` `#FDF3E2`、1px dashed `#C9A227`。**不得**用 `--color-accent`（§7.19） |
| 禁用态 | 底 `--color-surface`、字 `#8A98A6`（2.72:1，**禁用态允许低于 4.5**，因为它不承载可读信息，但必须同时有 `disabled` 属性） |
| 占位符 placeholder | `--color-border-strong` `#6E7C8A`（4.27:1）——不用更浅的色，placeholder 在本站承载示例格式（如 `e.g. 25 MT`），属于信息 |
| 深底区块（CTA 条 / 页脚） | 只有 `--color-on-brand*` 前景色 + 反白按钮。**不使用任何强调色**（§3.3） |

---

## 4. 字体阶梯

### 4.1 零 webfont 决策（硬约束）

**结论：全站不加载任何字体文件，100% 使用系统字体栈。**

理由：
1. **合规**：欧盟法院对 Google Fonts 的判例（2022 年慕尼黑地方法院）认定「加载 Google Fonts 导致用户 IP 传给 Google」构成 GDPR 违规。目标市场含欧美，不能承担这个风险。
2. **可用性**：中东、南美部分地区的外部 CDN 访问不稳定；字体加载失败会导致首屏文字不可见（FOIT）或版式跳动（CLS）。site-spec §8.1 要求 CLS ≤ 0.05、第三方脚本 0 个，webfont 与之冲突。
3. **性能**：site-spec §8.1 明确「零 webfont」。系统字体栈让首屏文字在 HTML 到达时立即可渲染。
4. **五语覆盖**：阿拉伯语、日文、韩文的字形数据量极大（阿拉伯文需连字与变体，日韩文需 2000+ 字形），自托管一套多语字体动辄 2–8MB，远超本站「首页总资源 ≤ 300KB」的预算。

**唯一的例外路径（本次不启用）**：若用户坚持要自定义字体（例如品牌字标），必须满足：① 自托管在同域 `/assets/fonts/` ② 单一 `woff2` 子集，**体积预算 ≤ 60KB**（latin 子集）③ 用 `font-display: swap` + `size-adjust` 兜底防止 CLS ④ 只用于拉丁语（en / es），`ar` / `ja` / `ko` 仍走系统栈 ⑤ 需主理人批准。**本次交付不实现。**

### 4.2 五语字体栈

前端实现方式：`html[lang]` 选择器覆盖 `font-family`，**不要**用一份混合栈（混合栈会让日文页面在韩文系统上取到日文字体，且阿拉伯文在无阿拉伯字体的系统上回退不可控）。

```css
/* 默认（en / es）：拉丁 */
html { font-family: var(--font-latin); }
html[lang="ar"] { font-family: var(--font-arabic); }
html[lang="ja"] { font-family: var(--font-japanese); }
html[lang="ko"] { font-family: var(--font-korean); }
```

| Token | 语言 | 字体栈 | 为什么是这个顺序 |
|---|---|---|---|
| `--font-latin` | en / es | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif` | `system-ui` 在 macOS/iOS 取 SF、在 Windows 取 Segoe UI、在 Android 取 Roboto，三大平台都是各自最清晰的正文字体。`"Helvetica Neue"` 覆盖旧 macOS；`Arial` 是最后的通用兜底。**不放** `Inter` / `Roboto` 等 webfont 名。 |
| `--font-arabic` | ar | `"Segoe UI", "Geeza Pro", "Noto Naskh Arabic", "Noto Sans Arabic", Tahoma, "Arial", sans-serif` | Windows 上 Segoe UI 自带阿拉伯字形且与拉丁混排最协调（CAS 号与数字穿插在阿语句子里）；macOS/iOS 上 Geeza Pro 是系统默认阿拉伯字体；Android 上 Noto Naskh Arabic 覆盖最广。Tahoma 是老 Windows 的阿拉伯兜底。**不放** `Arial` 在 Geeza 之前（Arial 的阿拉伯字形在旧版里是拼贴式，不连字）。 |
| `--font-japanese` | ja | `"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Yu Gothic", Meiryo, "Noto Sans JP", sans-serif` | Hiragino（macOS/iOS）字形最现代；Yu Gothic UI（Win10+）是 Windows 的 UI 字体，比 Meiryo 更适合正文；Meiryo 覆盖老 Windows；Noto Sans JP 覆盖 Android / Linux。**不放** `"MS PGothic"`**（字形老旧、字宽不稳）**。 |
| `--font-korean` | ko | `"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "Nanum Gothic", sans-serif` | Apple SD Gothic Neo（macOS/iOS）与 Malgun Gothic（Windows）分别是各自平台的默认韩文 UI 字体，字重档位齐全（400/500/600/700 都有），能保证标题与正文的字重层级不塌。 |

**混排规则**：CAS 号、HS 编码、邮箱、电话、URL、化学式一律用 `--font-mono` 并加 `dir="ltr"` + `unicode-bidi: isolate`（§9.3），**不要**用 `lang="en"` 包裹（会触发字体切换导致基线跳动）。

```css
--font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
```

等宽字体只用于：CAS 号、HS 编码、规格值（如 `99.0 %`）、产品 slug、代码。**不用于**任何正文或标题。

### 4.3 字号阶梯（桌面 ≥1024px / 移动 <640px）

移动端**不缩放正文**（不用 `vw`），只降标题层级。所有值写在 §12 的 token 里。

| 级别 | Token | 桌面字号 / 行高 / 字重 / 字距 | 移动字号 / 行高 | 用途 |
|---|---|---|---|---|
| H1 | `--text-h1` | 44px / 1.15 / 700 / -0.02em | 32px / 1.2 | 每页唯一。首页 H1（实测 en 69 字符、es 96 字符）在 720px 行宽内 en 占 2 行、es 占 3 行，均可接受 |
| H2 | `--text-h2` | 32px / 1.25 / 700 / -0.015em | 26px / 1.3 | 区块标题 |
| H3 | `--text-h3` | 24px / 1.35 / 600 / -0.01em | 21px / 1.4 | 子区块标题、卡片组标题 |
| H4 | `--text-h4` | 19px / 1.45 / 600 / 0 | 18px / 1.45 | 卡片标题、规格表分组、FAQ 问题 |
| 导语 lead | `--text-lead` | 18px / 1.7 / 400 / 0 | 17px / 1.7 | 首屏副标题、页面导语、CTA 条正文 |
| 正文 body | `--text-body` | 16px / 1.7 / 400 / 0 | 16px / 1.7 | 默认。**移动端保持 16px**（<16px 会触发 iOS 输入框自动放大） |
| 辅助 small | `--text-small` | 14px / 1.6 / 400 / 0 | 14px / 1.6 | 说明、hint、图注、页脚链接 |
| 标签 label | `--text-label` | 13px / 1.4 / 600 / 0.04em（大写） | 13px / 1.4 | 表头、字段标签、chip、面包屑 |
| 极小 caption | `--text-caption` | 12px / 1.5 / 500 / 0.02em | 12px / 1.5 | 页脚版权、法律注释 |
| 等宽数据 mono | `--text-mono` | 15px / 1.5 / 400 / 0 | 14px / 1.5 | 表格中的 CAS / HS / 规格值 |
| 大数字 stat | `--text-stat` | 32px / 1.1 / 700 / -0.02em | 26px / 1.15 | trust strip 与 about facts 的数值 |

**字距规则**：负字距只用于拉丁语（en / es）的 H1–H3。`ar` / `ja` / `ko` 的 `letter-spacing` 一律 `0`（阿拉伯文加字距会断开连字，日韩文加字距会显得松散）。实现：`html[lang="ar"] h1, html[lang="ja"] h1, ... { letter-spacing: 0; }`。

**大写规则**：`text-transform: uppercase` 只用于 `--text-label` 级别的拉丁语标签。`ar` / `ja` / `ko` 无大小写概念，禁止使用。

### 4.4 各语言调校

| 语言 | 调校项 | 值 | 理由 |
|---|---|---|---|
| **ar** | 全局行高 | 各级 `line-height` **+0.2**（H1 1.35 / H2 1.45 / body 1.9） | 阿拉伯文有上下延伸的字母与变音符号，1.7 行高会相互碰撞 |
| **ar** | 字重上限 | 700（不用 800/900） | 系统阿拉伯字体的高字重会糊掉字形细节；且部分系统只有 400/700 两档 |
| **ar** | H1 字号 | 40px（比拉丁小 4px） | 阿拉伯文词形更长，96 字符的西语 H1 级别在阿语是 61 字符但视觉宽度更大 |
| **ar** | 字距 | 0 | 见上 |
| **ja** | 行高 | body 1.8（比拉丁 +0.1） | 日文无词间空格，行距是唯一的分组线索 |
| **ja** | 字距 | 0 | — |
| **ja** | H1 字号 | 40px | 31 个全角字符在 44px 下占宽过大 |
| **ja** | 字体特性 | `font-feature-settings: "palt"` **不启用** | 会让拉丁数字与单位间距异常；保持默认 |
| **ko** | 行高 | body 1.75 | 韩文有词间空格，接近拉丁 |
| **ko** | 字距 | 0 | — |
| **ko** | H1 字号 | 40px | 36 字符韩文在 44px 下偏宽 |
| **es** | 无特殊调校 | — | 96 字符 H1 靠换行解决，不缩字号（缩小会削弱层级） |

### 4.5 数字与单位排版（化学品的特殊要求）· v4

| 项 | 规则 |
|---|---|
| 规格值 | 保持 `products.json` 原样（`"99.0 %"`，数值 + 空格 + 单位），**不本地化、不改千分位** |
| 规格值字体 · **数值型** | `--font-mono` 15px，`text-align: end`（右对齐便于数值比对），`font-variant-numeric: tabular-nums`，`white-space: nowrap` |
| 规格值字体 · **文本型**（v4 新增例外） | `--font-mono` 15px，**`text-align: start`**，`overflow-wrap: break-word`，**允许换行最多 3 行**，不加 `nowrap` |
| 数值型 / 文本型判定 | **构建期**按 §7.7.2 的正则打 `data-value-type="numeric" \| "text"`，CSS 只读 class；**不在运行时判断**。实测 269 行 = 228 数值型 / 41 文本型 |
| 规格项标签 | `--text-body` 16px，`--color-text-2`，左对齐（`text-align: start`） |
| 检验方法（v4 新增） | `--text-small` **14px**，`--color-text-2`（不是 `--color-text-3`），`text-align: start`，允许换行最多 2 行；方法里的标准号单独包 `<span class="std-no" dir="ltr">`（`isolate` + `nowrap`，**不换等宽字体**，理由见 §7.7.5） |
| CAS | `--font-mono` 15px，`dir="ltr"` + `unicode-bidi: isolate`；**单值 `nowrap`；多值（用 ` / ` 分隔，实测最长 34 字符）允许在 ` / ` 处换行，最多 2 行** |
| HS 编码 | `--font-mono` 15px，`dir="ltr"` + `unicode-bidi: isolate` + `white-space: nowrap`（6–8 位纯数字，任何位置断开都读不出来） |
| 化学式 / 分子量 / 依据标准 | 三个非翻译技术字段一律 `dir="ltr"` + `isolate`；化学式含 `<sub>`（§7.7.6）；分子量用 `--font-mono` 15px + `tabular-nums`；**依据标准用 `--text-small` 14px 非等宽**（值常为英文叙述，等宽在 258px 列宽下会折 4 行），允许换行（桌面 3 行 / 平板 4 行 / 移动 5 行），不 `nowrap` |
| 数字字体特性 | `font-variant-numeric: tabular-nums` 用于表格与 trust strip，保证列对齐 |
| 百分号与单位 | 不加空格处理（保持数据原样），不做 `&nbsp;` 干预 |

> **v4 修正的两处 v1 规定**：① v1 写「规格值一律右对齐 + nowrap」——实测 41/269 行是长句（外观描述等，最长 71 字符），右对齐后左边缘参差、nowrap 会撑破列宽，故拆为数值型 / 文本型两套规则；② v1 写「CAS 一律 nowrap」——多值 CAS（`7784-24-9 / 10043-67-1 (anhydrous)`）在 10% 的产品表列里放不下，故允许在 ` / ` 处换行。

---

## 5. 间距与栅格

### 5.1 间距刻度（4px 基数）

`4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 / 80 / 96 / 128`

Token 命名：`--space-1: 4px` … `--space-13: 128px`（完整表见 §12）。**禁止使用刻度外的值**（例如 18px、30px、56px）。

### 5.2 区块纵向间距

| 位置 | 桌面 ≥1024 | 平板 640–1023 | 移动 <640 |
|---|---|---|---|
| 页面顶部 → 面包屑 | 24px | 20px | 16px |
| 面包屑 → H1 | 16px | 16px | 12px |
| H1 → 导语 | 16px | 16px | 12px |
| 导语 → 首个内容区块 | 48px | 40px | 32px |
| 区块之间（section → section） | **96px** | **72px** | **56px** |
| 区块内 H2 → 区块内容 | 32px | 24px | 24px |
| 首屏 hero 顶部内边距 | 96px | 72px | 48px |
| 首屏 hero 底部内边距 | 96px | 72px | 48px |
| CTA 条上下内边距 | 80px | 64px | 48px |
| 页脚上下内边距 | 64px | 48px | 40px |

### 5.3 容器与行宽

| Token | 值 | 用途 |
|---|---|---|
| `--container-max` | 1200px | 全站内容最大宽度（含表格、卡片网格）。宽屏 ≥1280px 时居中，**不无限拉伸** |
| `--container-prose` | 720px | 正文段落、导语、FAQ 答案、隐私政策正文 |
| `--container-narrow` | 880px | 联系页表单列（单列表单的可读宽度上限） |
| 两侧安全边距 | 24px（桌面）/ 20px（平板）/ 16px（移动） | 320px 视口下内容区 = 288px |

### 5.4 栅格

| 断点 | 列数 | gutter | 两侧边距 | 典型用法 |
|---|---|---|---|---|
| ≥1280px | 12 | 24px | 24px（容器居中，1200px 封顶） | 行业卡 4 列、产品卡 3 列、联系页 7+5 分栏 |
| 1024–1279px | 12 | 24px | 24px | 同上，卡片列数不变 |
| 640–1023px | 8 | 20px | 20px | 行业卡 2 列、产品卡 2 列、联系页单列（表单在上、直联在下） |
| <640px | 4 | 16px | 16px | 全部单列；仅 trust strip 与属性速览用 2 列 |

### 5.5 圆角与阴影

| Token | 值 | 用途 |
|---|---|---|
| `--radius-none` | 0 | 表格、规格表、分隔线 |
| `--radius-sm` | 2px | chip、`[TBD]` 标记 |
| `--radius-md` | 4px | 按钮、输入框、卡片、Alert |
| `--radius-lg` | 8px | 移动端菜单面板、成功面板 |
| `--shadow-card` | `0 1px 2px rgba(15,26,36,0.06)` | **仅**用于移动端菜单面板与语言切换器下拉 |
| `--shadow-none` | `none` | 卡片一律用边框不用阴影（工业极简 + 避免 CLS） |

**卡片不使用阴影**。卡片 = `1px solid var(--color-border)` + `--color-bg` 底 + `--radius-md`。

---

## 6. 响应式断点策略

### 6.1 断点数值（mobile-first，`min-width` 媒体查询）

| 名称 | 断点 | 媒体查询 | 典型设备 |
|---|---|---|---|
| 移动 small | 320–479px | 默认（无查询） | iPhone SE / 小屏安卓 |
| 移动 large | 480–639px | `@media (min-width: 480px)` | 主流手机横屏 / 大屏手机 |
| 平板 | 640–1023px | `@media (min-width: 640px)` | iPad 竖屏 / 小平板 |
| 桌面 | 1024–1279px | `@media (min-width: 1024px)` | 笔记本 |
| 宽屏 | ≥1280px | `@media (min-width: 1280px)` | 台式机 / 大屏 |

**为什么是 640 而不是 768**：产品表在 640px 以下必须卡片化（§6.3），而 640px 恰好是「2 列卡片 + 完整 6 字段」能站住的最小宽度。768px 会让 640–767px 这一段（大量安卓平板与大屏手机横屏）落进「桌面表格被挤压」的坏状态。

**全局硬规则**：320px–1920px 全区间无横向滚动（site-spec F16）。任何 `overflow-x` 只允许出现在 `<pre>`（本站无）与显式声明的滚动容器（本站**不设**任何横向滚动容器，见 §6.3）。

### 6.2 各断点布局变化

| 区块 | <480 | 480–639 | 640–1023 | ≥1024 |
|---|---|---|---|---|
| 页头 | logo 文字标 + 汉堡按钮（60px 高） | 同左 | logo + 汉堡 + 语言切换器（72px 高） | logo + 7 项横向导航 + 语言切换器 + 主 CTA 按钮（72px 高） |
| 首页首屏 | 单列；H1 32px；主/次 CTA 上下堆叠，全宽 | 单列；CTA 并排（各占 50%） | 单列；CTA 并排 | 左右分栏：左 7 列文案 + CTA，右 5 列抽象晶体图形 |
| trust strip | 2×2 网格 | 2×2 网格 | 4×1 横排 | 4×1 横排 |
| 行业卡（7 个） | 1 列 | 1 列 | 2 列 | 4 列（7 个卡片 → 4+3，第二行左对齐） |
| 主推产品卡（6 条） | 1 列 | 1 列 | 2 列 | 3 列 |
| 产品表 | 卡片（§6.3） | 卡片（§6.3） | 卡片（§6.3） | 表格（**当前 7 列**，HS 隐藏；HS 显示时 8 列，§6.3） |
| 规格表（详情页） | 三行块（§7.7.3） | 三行块 | 三行块（2 列并排） | **三列表 32% / 34% / 34%，宽 1152px**（§7.7.1） |
| 属性速览（**9 项 + HS 条件项**） | 2 列 × 5 行 | 2 列 | **3 列** | 4 列 × 3 行（§7.20） |
| 联系页 | 表单单列；直联方式在表单下方 | 同左 | 表单单列（宽度 100%）；直联方式在下方 | 左 7 列表单 + 右 5 列直联方式（右侧 sticky） |
| FAQ 手风琴 | 单列，宽度 100% | 同左 | 宽度 720px 居中 | 宽度 720px 居中 |
| 页脚 | 单列堆叠（4 组） | 单列 | 2×2 | 4 列（品牌 / 导航 / 联系 / 语言） |
| 面包屑 | 最多显示 3 级（中间折叠为 `…`，用 `<span>` 隐藏而非 `display:none`，保留可访问性由 aria-label 承担） | 同左 | 全部显示 | 全部显示 |

### 6.3 产品表降级策略（**核心决策**）

**决策：≥1024px 用表格；<1024px 全部卡片化。不用横向滚动。**

#### 为什么不用横向滚动（理由必须写清，前端不要改主意）

1. **横向滚动会隐藏关键字段。** 采购比价时需要同时看 CAS + HS + 等级 + MOQ。横向滚动意味着任何时刻都有一半字段在视口外，而采购**不知道**视口外还有列（没有视觉线索）。
2. **RTL 下方向困惑。** 阿拉伯语页面表格列序翻转，横向滚动条的方向与内容方向相反，是 RTL 站点最常见的可用性缺陷。
3. **键盘可达性差。** 横向滚动容器需要 `tabindex="0"` + `role="region"` + `aria-label` 才能被键盘滚动，且在 59 行 × 7 个表格的页面里会插入 7 个额外 tab 停靠点，打断「落地 → 找到产品 → 提交询盘」的键盘路径。
4. **移动端误触。** 横向滚动区与页面纵向滚动冲突，滑动表格时容易误触发页面滚动。

#### 桌面表格（≥1024px）

8 列，列宽百分比固定（`table-layout: fixed`）。**单元格内边距：`padding: 12px`（四边各 12px）**——v1–v4 从未规定产品表单元格内边距，导致列宽无法核算（v5 补齐，下面的所有像素核算都以此为前提）。

| 列 | 宽度 | 对齐 | 字体 | 备注 |
|---|---|---|---|---|
| 产品名 | **18%**（v6 由 21% 下调，让 3% 给详情列） | start | `--text-body` 600，链接 | 允许换行最多 2 行；**实测最长 38 字符**（en/es 均为 `EDTA (Ethylenediaminetetraacetic Acid)` / `EDTA (ácido etilendiaminotetraacético)`，v1 写的「es 54 字符」是旧 35 条产品集的数字，已更正）。⚠️ **HS 显示态在 1024–1136px 区间会折 3 行**，见下方「v6 详情列改文本链接的连带后果」 |
| CAS No. | **13%** | start | `--text-mono` 15px | `dir="ltr"` + `isolate`；**单值（26/30）`nowrap`；多值（4/30）在 ` / ` 与括号前空格处换行，最多 3 行**。见下方「CAS 列宽复核（v5）」 |
| HS Code | 9% | start | `--text-mono` | `dir="ltr"` + `nowrap` |
| 外观 | 12% | start | `--text-small` | 来自 `dict.appearance` |
| 等级 | 11% | start | `--text-small` | 来自 `dict.grade`（**只显示主等级 `grade` = `grades[0]`**，不渲染全部 `grades[]`；多等级在详情页属性速览里展开，见 §7.20） |
| MOQ | 9% | start | `--text-small` | 当前全为 `[TBD]` |
| 包装 | 15% | start | `--text-small` | 来自 `product.<slug>.packaging`（短文案 ≤40 字符）；es 最长 38 字符会换 2 行 |
| 详情 | **13%**（v6 由 10% 上调） | center | **文本链接** `--text-small` 14px/600（v6 由「次按钮 44px」改为文本链接） | 文案 `products.row_cta`。**去掉按钮底色、内边距与 40/44px 高度**——按 §7.2 默认链接态（`--color-brand` + 下划线）。**五语字符数上限见下方「详情列字符数上限（v6）」**。移动端卡片内的 CTA **保持次按钮形态不变**（卡片有整行宽度，不需要压缩） |

##### HS 列全局条件渲染（v4 新增，site-spec §5.4.4）

`hsColumnVisible = products.some(p => p.status !== "draft" && p.hs_code !== "[TBD]")`——**全站一个布尔值，不是 per-row**。当前 30 条 `hs_code` 全为 `[TBD]` → **HS 列整列不渲染，表格实际是 7 列**。

| 列 | HS 显示（8 列） | HS 隐藏（7 列，**当前状态**） | 变化 |
|---|---|---|---|
| 产品名 | **18%** | **27%** | **+9** |
| CAS No. | 13% | 13% | — |
| HS Code | 9% | **整列不渲染** | −9 |
| 外观 | 12% | 12% | — |
| 等级 | 11% | 11% | — |
| MOQ | 9% | 9% | — |
| 包装 | 15% | 15% | — |
| 详情 | **13%** | **13%** | — |
| 合计 | 100% | 100% | — |

**为什么 9% 全部给产品名（不平均分配）**：产品名是行标识，也是该行唯一能进入详情页的入口。实测最长 38 字符在 16px/600 下约 **334px**：HS 显示时 18%（1152px 内容宽下 207px − 24px 内边距 = 183px）与 HS 隐藏时 27%（311px − 24px = 287px）都折 2 行，27% 时第二行更短、行高更稳。其余六列都是短值（单值 CAS ≤ 10 字符、MOQ / 等级为 chip、包装 ≤ 40 字符），加宽它们只增加空白；平均分配（每列 +1.3%）在视觉上看不出差别，却让产品名继续吃紧。**HS 恢复显示时（真实 HS 码填入后）自动回到 8 列宽度，不需要改任何其他列。**

> **v6 提示**：本段的「都折 2 行」只在 **≥1137px** 成立。HS 显示态（18%）在 **1024–1136px** 区间内容宽只有 152–179px，38 字符产品名的最长不可断片段 `(Ethylenediaminetetraacetic`（约 172px）会超出 → 折 3 行。详见下方「v6 详情列改文本链接的连带后果」。**当前 HS 全为 `[TBD]`，该状态不会触发。**

##### CAS 列宽复核（v5，D8）

**结论：必须调宽（10% → 13%）+ 允许换行，两者都要。只允许换行不够。**

**为什么只换行不够**：v1 的 10% 在 1024px 下是 98px，扣掉 24px 内边距只剩 **74px 内容宽**；15px 等宽字体的字符宽约 9px，74px 只容得下 **8 个字符**。而单值 CAS 最长 10 字符（`14075-53-7`，90px）、多值 CAS 的最长分段 11 字符（`(anhydrous)`，99px）——**在 10% 下这些数字会被从中间断开**（`10043-67-1` → `10043-6` / `7-1`），这比溢出更糟：CAS 号断开会读成两个不同的号。**因此列宽必须先满足「最长不可断片段」**。

**实测数据（30 条）**

| 类型 | 条数 | 最长值 | 字符数 | 最长不可断片段 |
|---|---|---|---|---|
| 单值 CAS | 26 | `14075-53-7` | 10 | 10 字符 = 90px |
| 多值 CAS | 4 | `7784-24-9 / 10043-67-1 (anhydrous)`（potash-alum） | 34 | `(anhydrous)` 11 字符 = **99px** |
| 多值 CAS | — | `5949-29-1 / 77-92-9 (anhydrous)`（citric-acid-monohydrate） | 31 | `(anhydrous)` 11 字符 = 99px |
| 多值 CAS | — | `6132-04-3 / 68-04-2 (anhydrous)`（trisodium-citrate-dihydrate） | 31 | `(anhydrous)` 11 字符 = 99px |
| 多值 CAS | — | `7440-44-0 / 64365-11-3`（activated-carbon-coconut-shell） | 22 | `64365-11-3` 10 字符 = 90px |

**列宽取值**：内容宽需 ≥ **99px**（最长不可断片段）+ 24px 内边距 = **123px**。1024px（内容宽 976px）下 123 / 976 = **12.6% → 取 13%**（127px − 24px = **103px 内容宽 ≥ 99px ✅**，余量 4px）；≥1280px（内容宽 1152px）下 13% = 150px − 24px = 126px ✅。

**3% 从产品名出**：HS 隐藏时 33% → **30%**（1024px 下 293px − 24px = 269px，38 字符 334px 仍折 2 行 ✅）；HS 显示时 24% → **21%**（218px，38 字符折 2 行 ✅）。**不取自其他列**：包装 15% 在 1024px 下已是 122px 内容宽（es 38 字符 293px → 3 行），再压会变成 4 行；MOQ 9% 的 64px 内容宽刚好放下 `[TBD]` chip（约 51px），再压会溢出。

**换行规则（与 §4.5 一致，v5 补齐产品表侧）**

| 情形 | 规则 |
|---|---|
| 单值 CAS（26/30） | `white-space: nowrap`，1 行。最长 10 字符 = 90px ≤ 103px ✅ |
| 多值 CAS（4/30） | 允许在 **` / ` 之后**与**括号前的空格**处换行，**最多 3 行**；`overflow-wrap: normal`（**禁止 `break-word`**——会把 `10043-67-1` 从中间断开）；`word-break: keep-all` |
| 行高 | 单值行 60px（不变）；多值行 3 × 22.5px + 24px 内边距 = **92px**（4 行受影响） |
| 方向 | `<span class="bidi-ltr" dir="ltr">` 整体包裹（§9.3）；多值时**整串包一个 span**，不要按段拆多个 span（拆开会破坏 ` / ` 的分隔语义在 RTL 下的呈现） |

**为什么产品表是 3 行、属性速览是 2 行**：属性速览的列宽是 258px（内容宽 234px，26 字符/行），34 字符折 2 行；产品表的列宽只有 103px（11 字符/行），34 字符必须折 3 行。**两处规则不冲突，是列宽不同导致的行数不同**——§4.5 写「多值最多 2 行」是属性速览的规则，产品表以本节为准（最多 3 行）。

##### 详情列：改为文本链接 + 列宽 13%（v6，D12 裁决）

**裁决**：详情列的 CTA **由次按钮改为文本链接**，列宽 **10% → 13%**，产品名让 3%（21% → 18% / 30% → 27%）。

**为什么不是「列宽不够」而是「按钮 chrome 不该出现在这一列」**：次按钮（§7.1）的 `padding: 0 20px`（40px）+ `View details`（12 字符 14px ≈ 92px）= **132px**，而 13% 在 1024px 下只有 127 − 24 = **103px** 内容宽 —— **13% 仍然装不下按钮**。把列宽加到能装按钮（需 156px = 16%）会让产品名再丢 3%，而 38 字符的产品名已经为 CAS 让过一次。**去掉按钮 chrome 后，同样的 103px 装 92px 的文字绰绰有余**，且链接样式在 §7.2 已有规范，不需要新组件。

**文本链接的规格（v6 新增，前端照抄）**

| 项 | 值 |
|---|---|
| 字号 / 字重 | `--text-small` **14px / 600**（与其余数据列的 14px 同级；600 是为了在去掉按钮底色后仍能读出「可点击」） |
| 字体族 | **不指定**，继承 `html[lang]` 的语言栈（§4.2）——不要写 `font-family: var(--font-latin)` |
| 色 | `--color-brand`（默认）；hover `--color-brand-strong`；**visited 与默认相同**（§7.2） |
| 下划线 | 默认 `text-decoration: underline`；`text-underline-offset: 3px`；`text-decoration-thickness: 1px`；hover 变 2px |
| hover 底色 | **不加** `--color-brand-tint` 底（§7.2 的「行内链接加 `padding: 0 2px` + 底色」规则**不适用**于本列）——两个理由：① `padding: 0 2px` 会吃掉 4px 宽度，把 103px 的可用宽度压到 99px；② 该列已有行 hover 的 `--color-surface` 底，再叠一层底色会出现两层底 |
| 对齐 | `text-align: center`（方向无关，RTL 下不需要改） |
| 换行 | **不换行**（`white-space: nowrap`）—— 超宽时宁可溢出也不折行：折行会让「详情」列出现两行文字，视觉上像坏掉（主理人否决候选②的理由） |
| 最小可点击区 | **44×44px**。行最小高度 60px、单元格 `padding: 12px` → 内容盒高 36px，14px/1.6 的行盒高 22.4px → 需上下各外扩 **11px**：`position: relative` + `::after { content: ""; position: absolute; inset: -11px 0; }`。**只上下外扩、不横向外扩**（与 §7.24 同一原则，避免与相邻列的点击区重叠）。外扩 11px 仍在 12px 内边距之内，不会越出单元格、不会与上下行重叠 |
| 键盘 | 焦点环按全局规格（`outline: 2px solid var(--color-focus); outline-offset: 2px`） |
| `aria` | 链接文案即 `products.row_cta`；**不加** `aria-label`（与产品名链接同目标，读屏读链接文案即可） |
| 无障碍 · 每行停靠点 | 仍是 **2 个**（产品名链接 + 详情链接），与 v1 一致；**不要**给整行加 `tabindex` |

```css
.product-table .row-cta {
  display: inline-block;                     /* 让 ::after 的定位盒确定（inline 元素的绝对定位子元素盒高不可靠） */
  position: relative;
  font-size: var(--text-small-size);        /* 14px；不指定 font-family，继承 html[lang] */
  font-weight: 600;
  line-height: 1.6;                          /* 22.4px 行盒 */
  color: var(--color-brand);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-thickness: 1px;
  white-space: nowrap;
}
.product-table .row-cta::after { content: ""; position: absolute; inset: -11px 0; }  /* 44px 高点击区，不横向外扩 */
.product-table .row-cta:hover { color: var(--color-brand-strong); text-decoration-thickness: 2px; }
.product-table .row-cta:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
```

> **窄屏卡片不变**：<1024px 的卡片里 CTA **仍是次按钮 44px 高、宽度 100%**（§6.3 卡片布局图）。卡片有整行宽度（≥256px），不需要压缩。**两处形态不同是刻意的，不是遗漏。**

##### 详情列字符数上限（v6，约束内容侧）

**规则**：`products.row_cta` 的**渲染宽度必须 ≤ 103px**（13% 列在 1024px 下的内容宽：127px − 24px 内边距）。**这是最窄表格态（1024px）的约束**；≥1280px 下内容宽 126px，更宽松。

**按各语言字号实算的上限**（字号 14px / 字重 600；每字符平均前进宽度按各文种在 14px 下的**保守上限**取值，不是理想值）：

| 语言 | 14px/600 下每字符宽（保守） | 字符数上限 | 现值 | 实测余量 |
|---|---|---|---|---|
| **en** | 0.55em = 7.7px（拉丁，含空格） | **≤ 13 字符** | `View details` = 12 | 保守 92px ≤ 103 ✅（按实际字形累加约 77px） |
| **es** | 0.55em = 7.7px | **≤ 13 字符** | `Ver detalle` = 11 | 保守 85px ≤ 103 ✅ |
| **ar** | 0.50em = 7.0px（阿拉伯文连字，字符更窄） | **≤ 14 字符** | `عرض التفاصيل` = 12 | 保守 84px ≤ 103 ✅ |
| **ja** | 1.0em = 14px（全角） | **≤ 7 个全角字符** | `詳細を見る` = 5 | 70px ≤ 103 ✅ |
| **ko** | 音节 1.0em = 14px；空格 0.3em = 4.2px | **≤ 7 个全角当量** | `상세 보기` = 4 音节 + 1 空格 | 60px ≤ 103 ✅ |

**结论：五语现有标签全部通过，内容侧无需缩短任何语言。**

**超出时的处理（写死，不要临时决定）**：若某语言标签超出上表上限，**由内容侧缩短该语言标签**（例如 es `Ver detalle` → `Ver`、en `View details` → `Details`），**不要为了装下长标签而改版式**——不改列宽、不改字号、不允许折行、不加 `text-overflow: ellipsis`（省略号会让访客不知道点进去是什么）。

> **估算口径说明（可审计）**：上表的「每字符宽」是**保守上限**而非实测值——14px/600 的拉丁字符实际平均约 6.4px（`View details` 实际约 77px），取 7.7px 是为了留出不同系统字体（SF / Segoe UI / Roboto）的字宽差异。因此上表算出的字符数上限**偏紧是刻意的**。若要精确校验，应在构建期用 `canvas.measureText` 或等价手段实测渲染宽度并断言 ≤ 103px（属构建侧，不在设计范围内）。

##### v6 详情列改文本链接的连带后果（必须记录，勿自行「修掉」）

产品名让出 3% 后，**HS 显示态**（18%）在 **1024–1136px** 区间内容宽只有 152–179px，而 38 字符产品名的最长不可断片段 `(Ethylenediaminetetraacetic`（16px/600 下约 172px）会超出该宽度：

| 状态 | 1024px 产品名内容宽 | 38 字符产品名 | 是否触发 |
|---|---|---|---|
| **HS 隐藏（当前状态，27%）** | 264 − 24 = **240px** | 最长片段 172px ≤ 240 ✅ | **不触发**（当前 30 条 `hs_code` 全为 `[TBD]`） |
| HS 显示（18%）· ≥1137px | ≥ 196px | 172px ✅ 折 2 行 | 不触发 |
| HS 显示（18%）· **1024–1136px** | **152–179px** | 172px **超出** → 折 3 行，且 `(Ethylenediaminetetraacetic` 需要 `overflow-wrap: break-word` 才不会被撑破（会从词中间断开） | **触发** |

**处理方式**：**本轮不改**（主理人裁决只改详情列与 §7.20）。**HS 回填真实编码后必须重新复核这一段**——届时两个选项：① 详情列的 3% 从别处取（包装 15% 已折 3 行、MOQ 9% 的 64px 刚够放 `[TBD]` chip，都不能再压）；② 接受产品名在 1024–1136px 折 3 行并补 `overflow-wrap: break-word`。**在 HS 回填之前不要预先改版式。**

**实现机制（前端必须按这个做）**

```css
.product-table { table-layout: fixed; }
.product-table th, .product-table td { padding: 12px; }
/* 每个 <col> 带语义 class，宽度不依赖 nth-child 序号（HS 隐藏时列序会前移） */
.product-table col.col-name    { width: 18%; }   /* v6 由 21% 下调，让 3% 给详情列 */
.product-table col.col-cas     { width: 13%; }
.product-table col.col-hs      { width: 9%; }
.product-table col.col-appear  { width: 12%; }
.product-table col.col-grade   { width: 11%; }
.product-table col.col-moq     { width: 9%; }
.product-table col.col-pack    { width: 15%; }
.product-table col.col-cta     { width: 13%; }   /* v6 由 10% 上调（文本链接，非按钮） */

/* HS 隐藏：<col class="col-hs"> 与该列 <th>/<td> 都不输出，产品名吸收 9% */
.product-table[data-hs="hidden"] col.col-name { width: 27%; }

/* CAS：单值不换行，多值允许 3 行 */
.product-table .cas { font-family: var(--font-mono); font-size: 15px; direction: ltr; unicode-bidi: isolate; white-space: nowrap; }
.product-table .cas--multi { white-space: normal; overflow-wrap: normal; word-break: keep-all; }
```

- **列宽必须走外部 CSS，不能用 `<col>` 的 HTML `width` 属性**——HTML 属性无法按条件切换；外部样式表不受 CSP `style-src 'self'` 限制（§13 C1 只禁 `style=` 属性与 `<style>` 元素）。
- `<table>` 上由构建期写 `data-hs="visible"` / `data-hs="hidden"`。
- **HS 隐藏时必须整列不输出，不能用 `display: none`**：`display: none` 会让 `nth-child` 序号错位，且读屏仍会读出一个空列。
- **窄屏卡片同步**：HS 行不渲染，`data-label` 也不注入，不留空位。
- **CAS 多值由构建期打标**（`cas--multi`，判定：值含 ` / `），不在运行时判断——与 §7.7.2 的 `data-value-type` 同一原则。

- 表头：底 `--color-surface-2`、字 `--color-text-2` `--text-label`（大写 + 0.04em）、高 48px、`position: sticky; top: 72px`（页头高度），z-index 低于页头。
- 数据行：最小高度 **60px**（v6 更正理由：不再是「因为行内 CTA 按钮必须 ≥44×44px」，而是 ① 与产品名链接的可点击高度对齐——§7.2 规定产品名链接的可点击高度 = 单元格高度；② 详情列文本链接的 44px 点击区靠 `::after { inset: -11px 0 }` 外扩，需要 60px 的行高才不越出单元格）、`border-bottom: 1px solid var(--color-border)`、hover 底 `--color-surface`。**行高数值 60px 未变。**

  > ⚠️ **「最小高度 60px」在桌面表格态目前是描述性的、没有被强制（v9 补注）**
  >
  > 实现写的是 `.product-table tbody tr { min-height: var(--table-row-min-h); }`，但 **CSS 规范里 `min-height` 不适用于 `display: table-row`** —— 所以在桌面表格态这条规则**不生效**，行高完全由内容决定；只有在窄屏卡片态（`tr` 被改成 `display: block`）下才生效。
  >
  > **这不是 bug**：实测所有行的实际行高都 ≥60px（内容 + 24px 内边距已超过），所以视觉上与规范一致。**但规范里的「最小高度」在表格态并未被强制**，前端若依赖它做布局会落空。
  >
  > **若要真正成立**，需改为给单元格设 `height`（table-cell 的 `height` 被浏览器当作最小高度）：`.product-table tbody td { height: var(--table-row-min-h); }`。**本轮不改实现**（交付前引入改动有回归风险），此处只让规格如实描述现状。
  >
  > **顺带记录实测行高**：1024px 下最高行由**外观列**决定（en / es 各 18/26 与 16/26 行以 Appearance 为最高内容），MOQ 列已不是行高元凶（新文案下 en 6/26、es 8/26、ko 6/26）。**`col-moq` 保持 9%，8 列 / 7 列分配表未改。**
- 表格外框：`1px solid var(--color-border)` + `--radius-md`，**不设**斑马纹（斑马纹在 8 列密集表格里会干扰跨列扫视）。
- 空态：某行业无产品时，整张表不渲染，该行业分组只显示 H2 + 一句「暂无产品」+ 该行业的 CTA。**当前数据不会触发**（7 个行业各 5 条），但组件必须支持。

#### 卡片（<1024px）

**关键实现约束：同一份 `<table>` DOM，用 CSS 变成卡片，不复制 DOM、不用 JS。** 理由：避免构建出两份 HTML（HTML 体积预算 50KB）、避免 JS 依赖（无 JS 时仍要可用）。

CSS 策略（前端照做）：

```css
@media (max-width: 1023px) {
  .product-table, .product-table tbody, .product-table tr, .product-table td { display: block; }
  .product-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } /* 视觉隐藏但保留给读屏 */
  .product-table tr { border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 16px; margin-bottom: 16px; }
  .product-table td { display: flex; justify-content: space-between; gap: 16px; padding: 8px 0; border-bottom: 1px solid var(--color-border); }
  .product-table td:last-child { border-bottom: 0; }
  .product-table td::before { content: attr(data-label); font: var(--text-label); color: var(--color-text-2); flex: 0 0 auto; }
}
```

**无障碍硬要求（易漏，前端必须做）**：`display: block` 会让浏览器丢弃表格语义，VoiceOver / NVDA 会把单元格读成普通文本。必须在 `<table>` 上显式写 `role="table"`、`<tr role="row">`、`<td role="cell">`、`<th role="columnheader">`，**并且** `data-label` 值必须与 `<th>` 文案一致（由构建从 `products.table.*` 注入，不要在前端硬编码）。

卡片内部布局：

```
┌──────────────────────────────────────────────┐
│ Sodium Bicarbonate (Feed Grade)        → 链接 │  ← H4 级，18px/600，--color-brand
├──────────────────────────────────────────────┤
│ CAS No.          144-55-8                    │  ← 标签 13px --color-text-2 / 值 mono 15px
│ HS Code          2836.30                     │  ← **条件渲染**：HS 隐藏时这一行不出现
│ Appearance       White powder                │
│ Grade            Feed grade                  │
│ MOQ              [TBD]                       │  ← is-tbd chip
│ Packaging        25 kg polypropylene bag     │
├──────────────────────────────────────────────┤
│ [        View details（44px 高，全宽）      ] │
└──────────────────────────────────────────────┘
```

- 卡片间距 16px（移动）/ 20px（平板）。
- 平板（640–1023px）卡片可 2 列并排（每列约 300–460px），字段仍为「标签左 / 值右」单列排布。**不做**字段 2 列网格（2 列网格会让标签与值对不齐）。
- 产品名若超过 2 行，允许 3 行（移动端 288px 宽度下卡片内容宽 256px，**实测最长 38 字符**约 334px → 2 行；v1 写的「es 54 字符占 3 行」是旧 35 条产品集的数字，已更正）。
- **HS 行与桌面表格同步条件渲染**：`data-hs="hidden"` 时不输出该 `<td>`，也不注入 `data-label`，卡片内不留空行。

#### 降级交叉点检查表

| 视口 | 形态 | 必查项 |
|---|---|---|
| 1920px | 表格，容器 1200px 居中 | 表格不超容器；两侧留白 ≥ 360px |
| 1440px | 表格 | 单值 CAS / HS 不换行；产品名最多 2 行；**多值 CAS（4 条）折 3 行且不在数字中间断开** |
| 1280px | 表格 | 同上 |
| 1024px | 表格（最窄的表格态） | **当前 7 列**（HS 隐藏）在 976px 内容宽内可读：产品名 27% = 264px、CAS 13% = 127px、外观 12% = 117px、等级 11% = 107px、MOQ 9% = 88px、包装 15% = 146px、详情 13% = 127px，**全部 ≥ 78px ✅**；CAS 内容宽 127 − 24 = **103px ≥ 99px（最长不可断片段）✅**；**详情列内容宽 127 − 24 = 103px ≥ 五语 `row_cta` 保守宽度（en 92px / es 85px / ar 84px / ja 70px / ko 60px）✅ 且文本链接 `nowrap` 不折行 ✅**；HS 恢复显示时 8 列最小列宽为 HS 9% = 88px ✅、产品名 18% = 176px（⚠️ 38 字符产品名在此折 3 行，见「v6 连带后果」） |
| 1023px | 卡片 | 无残留表格边框；表头视觉隐藏但可读屏；HS 隐藏时卡片内无 HS 行、无空行 |
| 768px | 卡片 2 列 | 卡片内字段不换行到 3 行 |
| 390px | 卡片 1 列 | 标签与值不重叠；MOQ 的 `[TBD]` chip 不撑破行 |
| 320px | 卡片 1 列 | 无横向滚动；产品名 3 行内 |

### 6.4 移动端导航形态（必须写清）

**形态：顶部栏 + 全屏下拉面板（不是侧边抽屉，不是底部栏）。**

理由：侧边抽屉在 RTL 下需要镜像滑出方向、且在小屏上会遮住一半内容；底部栏会与手机浏览器的手势条冲突。全屏面板在 320px 上最简单、最不易出错，且能容纳 7 个导航项 + 5 个语言项 + 主 CTA。

| 项 | 规格 |
|---|---|
| 顶部栏高度 | 60px（<640px）/ 72px（≥640px） |
| 顶部栏内容 | 左：logo 图形标 + `brand.short_name` 文字（≤ 14 字符，超出截断为 `…`）；右：语言切换器（仅显示当前语言代码，如 `EN`，点击展开）+ 汉堡按钮 |
| 汉堡按钮 | 48×48px 可点击区（视觉 24×24 图标），`aria-expanded` / `aria-controls` / `aria-label`（`nav.menu_open` / `nav.menu_close` 切换） |
| 面板 | 从顶部栏下方展开，宽度 100%，高度 = 视口剩余高度（`100dvh - 60px`），底 `--color-bg`，`border-top: 1px solid var(--color-border)`，无阴影无遮罩 |
| 面板内容顺序 | ① 主 CTA 按钮（全宽，48px 高，置顶——移动端访客的第一目标是询价）② 7 个导航项（每项 48px 高，`--text-h4` 18px/600，分隔线 1px `--color-border`）③ 语言切换器（5 项，每项 44px 高，当前项 `aria-current="true"` + accent 指示）④ 邮箱（若 `site.contact.email` 非占位） |
| 打开动画 | 高度从 0 到满，`180ms ease-out`；`prefers-reduced-motion: reduce` 时无动画（直接显示） |
| 关闭方式 | ① 点汉堡按钮 ② 按 `Esc` ③ 点任一导航项（跳转即关闭）④ 视口放大到 ≥1024px 自动关闭 |
| 焦点管理 | 打开时焦点移到面板第一个可聚焦元素（主 CTA）；关闭时焦点回到汉堡按钮；面板打开期间焦点在面板内循环（focus trap），`Tab` 到最后一项回到第一项 |
| 滚动 | 面板打开时 `body` 锁定纵向滚动（`overflow: hidden`），面板内部可滚动 |
| 无 JS 兜底 | 面板默认可见性由 `:target` 或 `<details>` 承载？**决定：不用 `<details>`**（`<details>` 无法做 focus trap 与 Esc）。改为：无 JS 时导航面板**始终展开在页面顶部**（作为普通文档流区块，位于页头下方），JS 可用时加 `.js-enabled` class 到 `<html>` 并把面板改为折叠。实现：`html:not(.js) .mobile-nav { display: block; position: static; }` |

**语言切换器在移动端的形态**：顶部栏只显示当前语言代码按钮（如 `EN`），点击后**在面板内**展开 5 个语言项（不是独立浮层）。理由：移动端再开一个浮层会出现两层叠加，Esc 与 focus trap 逻辑变复杂。

---

## 7. 组件样式规范

> 每个组件给出：**尺寸 / 默认态 / hover / active / focus-visible / disabled /（表单类）error**。
> 所有可点击元素最小可点击区 **44×44px**（site-spec §8.2）。视觉尺寸可以小于 44px，但必须用 `::before` 或 padding 把可点击区撑到 44px。
> 焦点环统一规格（全局，不逐组件重复）：`outline: 2px solid var(--color-focus); outline-offset: 2px; border-radius: inherit`。`--color-focus` 浅底为 `#123C63`（对白 11.34:1），深底为 `#FFFFFF`。**禁止** `outline: none` 而不给替代样式；**禁止**用 `box-shadow` 代替 outline（box-shadow 在 forced-colors 模式下会消失）。

### 7.1 按钮

四种变体 + 一种深底专用变体。圆角统一 `--radius-md`（4px）。字重 600。过渡 `background-color 120ms ease, border-color 120ms ease`，`prefers-reduced-motion` 下无过渡。

| 变体 | 尺寸 | 默认 | hover | active | disabled | focus-visible |
|---|---|---|---|---|---|---|
| **主按钮 primary** | 高 48px；padding `0 24px`；字号 16px | 底 `--color-brand`；字 `#FFFFFF`；边框 1px 同色 | 底 `--color-brand-strong` | 底 `#081E33`；`transform: translateY(1px)` | 底 `--color-surface`；字 `#8A98A6`；边框 `--color-border`；`cursor: not-allowed` | 2px `--color-focus` 环，offset 2px |
| **次按钮 secondary** | 高 48px（大）/ 44px（**卡片内**，v6 起表格行内不再用按钮）；padding `0 20px` | 底 `--color-bg`；字 `--color-brand`；边框 1px `--color-border-strong` | 底 `--color-brand-tint`；边框 `--color-brand` | 底 `#DCE6F0` | 底 `--color-surface`；字 `#8A98A6`；边框 `--color-border` | 同上 |
| **文字按钮 ghost** | 高 44px；padding `0 12px`；字号 16px | 底透明；字 `--color-brand`；无边框；带下划线 `text-decoration: underline; text-underline-offset: 3px` | 底 `--color-brand-tint`；下划线变 2px | 底 `#DCE6F0` | 字 `#8A98A6`；无下划线 | 同上 |
| **危险按钮 danger** | 高 48px；padding `0 20px` | 底 `--color-bg`；字 `--color-danger`；边框 1px `--color-danger` | 底 `#FDECEA` | 底 `#F9DAD6` | 底 `--color-surface`；字 `#8A98A6`；边框 `--color-border` | 同上，环用 `--color-danger` |
| **反白按钮 on-brand**（仅深底区块） | 高 48px；padding `0 24px` | 底 `#FFFFFF`；字 `--color-brand` | 底 `#E8EFF6` | 底 `#DCE6F0` | 底 `rgba(255,255,255,0.4)`；字 `rgba(11,42,71,0.6)` | 环 `#FFFFFF` |

**尺寸档位**：
- `--btn-h-lg: 48px`（默认，用于所有页面 CTA）
- `--btn-h-md: 44px`（**卡片内** CTA、语言切换器项；v6 起**表格行内不再使用按钮**——详情列改为文本链接，见 §6.3）
- **不使用** 32px / 36px 档（低于 44px 可点击下限）

**图标 + 文字**：图标在文字的 inline-start 侧，间距 8px，图标 20×20px。方向性图标（箭头）在 RTL 下镜像（§9.4）。**主 CTA 不加图标**（文案已足够，加图标只会增加宽度导致移动端换行）。

**主 CTA 宽度规则**：移动端（<480px）主 CTA 宽度 100%；≥480px 时宽度自适应（`min-width: 180px`）。首页首屏主/次 CTA 在 480–639px 并排时各占 50%，gap 12px。

### 7.2 链接

| 状态 | 样式 |
|---|---|
| 默认（正文内） | 色 `--color-brand`；`text-decoration: underline`；`text-underline-offset: 3px`；`text-decoration-thickness: 1px` |
| hover | 色 `--color-brand-strong`；下划线 2px；背景 `--color-brand-tint`（仅行内链接加，`padding: 0 2px`） |
| focus-visible | 2px `--color-focus` 环 + `--color-brand-tint` 底 |
| visited | **与默认相同**（B2B 站点不做 visited 区分，否则表格里的产品链接颜色会不一致） |
| 外部链接 | 文字后加 14px 外链图标（↗），`aria-label` 追加「新窗口打开」；本站**几乎没有**外链（仅社交与表单服务），社交链接在页脚 |

**表格内的产品名链接**：色 `--color-brand`，600 字重，无下划线（整行 hover 时已给出反馈），hover 时加下划线。行内链接的可点击高度 = 单元格高度（60px），满足 44px 要求。

**表格内的「详情」链接（v6 新增）**：产品表详情列的 CTA 已由次按钮改为文本链接（主理人 v6 裁决，理由与完整规格见 §6.3「详情列：改为文本链接 + 列宽 13%（v6）」）。与产品名链接的两处差异：① **默认带下划线**（产品名链接默认无下划线）——去掉按钮底色后，下划线是这一列唯一的可点击信号；② **不加 hover 底色**（`--color-brand-tint` + `padding: 0 2px` 的行内链接规则不适用，会吃掉 4px 宽度且与行 hover 底叠成两层）。其余（色、focus-visible 环、visited 与默认相同）完全遵循本节。

### 7.3 输入框与表单控件

| 项 | 值 |
|---|---|
| 高度 | 48px（text / email / tel / select） |
| 文本域 | 最小高度 120px（4 行），`resize: vertical`（不允许 horizontal） |
| 内边距 | `0 14px`（文本域 `12px 14px`） |
| 字号 | **16px**（`--text-body`）——低于 16px 会让 iOS Safari 在聚焦时自动放大页面 |
| 边框 | 1px `--color-border-strong`（`#6E7C8A`，对白 4.27:1） |
| 圆角 | `--radius-md` 4px |
| 底色 | `--color-bg` |
| 文字色 | `--color-text` |
| placeholder | 色 `--color-border-strong` `#6E7C8A`（4.27:1，不使用更浅的灰） |
| hover | 边框 `--color-text-3` |
| focus | 边框 `--color-brand` 2px（用 `box-shadow: inset 0 0 0 1px var(--color-brand)` 实现，避免布局跳动）+ 外圈 2px `--color-focus` 环 offset 2px |
| disabled | 底 `--color-surface`；字 `#8A98A6`；边框 `--color-border` |
| **error** | 边框 `--color-danger` 2px；底 `#FDECEA`（仅聚焦时）；下方错误文字 `--color-danger` `--text-small` 14px + 16px 错误图标 |
| 必填标记 | 标签右侧 `*`（`contact.form.required_mark`），色 `--color-danger`，`aria-hidden="true"`（语义由 `required` + `aria-required` 承担） |
| 选填标记 | 标签右侧 `(optional)`（`contact.form.optional_mark`），色 `--color-text-3`，13px |

**select 下拉**：使用原生 `<select>`（不自定义下拉 UI）。样式：与 text 一致 + inline-end 侧 20px 箭头图标（用 `<select>` 外包一层 `<div class="select-wrap">` 的 `::after` 伪元素绘制，**不要**用 `background-image: url(data:...)`——虽然 `img-src 'self' data:` 允许 data URI，但伪元素方案在 forced-colors 模式下更稳）。`appearance: none`。

**checkbox（consent）**：20×20px 视觉框，可点击区 44×44px（用 `<label>` 包住整行，label 最小高度 44px）。选中态：底 `--color-brand` + 白色对勾（内联 SVG `fill="currentColor"`）。focus-visible：2px `--color-focus` 环。error 态：边框 `--color-danger`。

**字段标签**：上置（label 在 input 上方），`--text-label` 13px/600，色 `--color-text-2`，下边距 8px。**不采用左右布局**（阿拉伯语与长标签会挤压输入框）。

**字段 hint**（`quantity_hint` / `grade_or_spec_hint`）：input 下方 6px，`--text-small` 14px，色 `--color-text-3`。有 hint 时 error 文字出现在 hint 之后（不替换 hint）。

**字段间距**：上下字段之间 24px；同一行两字段 gap 20px（桌面）/ 16px（移动）。

### 7.4 询盘表单（联系页核心组件）

**字段清单（10 业务字段 + honeypot，命名冻结，来自 site-spec §5.6.1）**：

| 顺序 | 字段名 | 控件 | 必填 | 布局（桌面 2 列网格） |
|---|---|---|---|---|
| 1 | `name` | text | ✅ | 左列 |
| 2 | `company` | text | ✅ | 右列 |
| 3 | `country` | text | ✅ | 左列 |
| 4 | `email` | email | ✅ | 右列 |
| 5 | `phone_or_whatsapp` | tel | — | 左列 |
| 6 | `product` | select（按行业 `<optgroup>` 分组） | — | 右列 |
| 7 | `quantity` | text（+ hint） | — | 左列 |
| 8 | `grade_or_spec` | text（+ hint） | — | 右列 |
| 9 | `message` | textarea | ✅ | 跨 2 列 |
| 10 | `consent` | checkbox | ✅ | 跨 2 列 |
| 11 | `website` | honeypot | — | **视觉隐藏**，见下 |
| — | 提交按钮 | button | — | 跨 2 列，`text-align: start`，宽度自适应，移动端 100% |

**网格**：`display: grid; grid-template-columns: 1fr 1fr; gap: 24px 20px;`；<640px 时 `grid-template-columns: 1fr`。textarea / consent / submit 用 `grid-column: 1 / -1`。

**表单宽度**：桌面 7 列（约 660px）；平板与移动 100%。表单外框：**无边框无底色**（表单直接落在页面底色上，不套卡片——卡片会让「这是一个表单」的信号变弱，也让 10 个字段的视觉层级变平）。

**honeypot 字段**：`<div class="hp" aria-hidden="true">` 内含 `<label>` + `<input type="text" name="website" tabindex="-1" autocomplete="off">`。CSS：`.hp { position: absolute; inset-inline-start: -9999px; width: 1px; height: 1px; overflow: hidden; }`。**禁止**用 `display: none`（爬虫会跳过该字段，honeypot 失效）。**禁止**用 `visibility: hidden`（同理会降低爬虫触发率）。

**校验错误态（三层，同时出现）**：

1. **顶部错误汇总条**（`role="alert"`，`aria-live="assertive"`，`tabindex="-1"`）：底 `#FDECEA`、边框-inline-start 4px `--color-danger`、内边距 16px 20px、圆角 4px；内容 = 16px 错误图标 + 汇总文案（`contact.form.error_validation`）+ 出错字段名列表（每项是跳到该字段的锚点链接）。位置：表单顶部、第一个字段之上，下边距 24px。**只在提交失败后出现**。
2. **字段级错误**：input 边框 `--color-danger` 2px；input 下方 6px 处错误文字（`--text-small` 14px，色 `--color-danger`）+ 16px 图标；`aria-describedby` 指向错误元素 id；`aria-invalid="true"`。
3. **焦点**：提交失败后焦点移到**第一个出错字段**（不是汇总条）。汇总条靠 `role="alert"` 自动播报；`tabindex="-1"` 让它可被脚本聚焦以便读屏从头读，但**不要**把焦点留在汇总条上。

**提交中态**：按钮 `disabled` + `aria-busy="true"`；文案切换为 `contact.form.submitting`（`Sending…`）；按钮内 inline-start 侧显示 16px 旋转指示器（纯 CSS `@keyframes` 旋转一个 16px 圆环描边；`prefers-reduced-motion: reduce` 下改为静态三点）。表单所有 input 加 `readonly`（**不是** `disabled`——`disabled` 会让值不随表单提交，且会丢失焦点位置）。10 秒超时后进入失败态。

**成功态**：表单整体隐藏（`hidden` 属性），替换为**成功面板**：
- 底 `#EAF4EE`、边框 1px `--color-success`、圆角 8px、内边距 32px 24px（移动 24px 16px）
- 内容：32px 成功图标 + `contact.form.success` 文案（`--text-lead` 18px）+ 1px 分隔线 + 「提交后会发生什么」3 步（`contact.next_steps`，`--text-small`）+ 一个次按钮 **`contact.form.send_another`**（en = `Send another inquiry`；点击后重新显示表单并清空，焦点移到第一个字段）
- 焦点移到成功面板（`tabindex="-1"` + `focus()`）
- 成功面板**不显示**邮箱与电话（避免「成功后又给一堆联系方式」的噪音）

**失败态（服务端 / 网络）**：表单保留全部已填内容；在表单顶部显示 Alert：

| 场景 | Alert 变体 | 额外元素 |
|---|---|---|
| 400/422 有字段级错误 | danger，字段级错误映射到对应字段 + 顶部汇总 | — |
| 400/422 无字段级信息 | danger，`error_validation` | — |
| 403 | danger，`error_rejected` | — |
| 429 | warning，`error_rate_limit` | — |
| 5xx / 网络超时 | danger，`error_generic` / `error_network` | **必须同时显示邮箱作为备选**（`mailto:`，带预填主题） |
| honeypot 命中 | success（对外显示为成功），`error_honeypot` | 不暴露机制 |
| 提交过快（<2s） | warning，`error_too_fast` | 焦点留在提交按钮 |

Alert 位置：表单顶部，`role="alert"`，下边距 24px，可聚焦（`tabindex="-1"`）。

**URL 预填的视觉反馈**：从产品详情页 CTA 进入（`?product=<slug>`）时，产品下拉已选中该项；**在表单上方显示一行上下文条**：「正在询价：`<产品名>`」（`--text-small` 14px，色 `--color-text-2`，底 `--color-brand-tint`，内边距 8px 12px，圆角 4px，下边距 24px）。行业页进入（`?industry=<slug>`）时显示「行业：`<行业名>`」。理由：预填是隐式的，访客需要确认「我确实在为这个产品询价」；这条上下文条让销售在邮件里也能对上号。

**上下文条的文案键（v2 修正，以实际落地的语言包为准）**：

| 场景 | 键 | 实际值（en） | 渲染 |
|---|---|---|---|
| `?product=<slug>` | **`contact.context.product_template`** | `Inquiring about: {{product}}` | `{{product}}` 替换为 `product.<slug>.name` |
| `?industry=<slug>` | **`contact.context.industry_template`** | `Industry: {{industry}}` | `{{industry}}` 替换为 `industry.<slug>.name` |

> `contact.context` 是 `contact` 下**新增的独立子对象**，**不在 `contact.form` 里**（v1 误写为 `contact.form.context_product` / `context_industry`，已作废，前端不要按旧键名读取）。`contact.form` 现为 **38 键**（v1 的 37 键 + 新增 `contact.form.send_another` = `Send another inquiry`，用于成功面板的「再发一条询盘」按钮，§7.4 成功态）。
> 上下文条本身用 `<p class="form-context">` + `aria-live="polite"`（预填发生在页面加载时，不需要 assertive）；`{{product}}` / `{{industry}}` 的值**只做白名单匹配后取语言包里的名称**，不直接拼接到 DOM（§5.6.7）。

### 7.5 卡片（通用）

| 项 | 值 |
|---|---|
| 底 | `--color-bg` |
| 边框 | 1px `--color-border`（`#D5DCE4`，装饰性；卡片内的文字承担信息，故边框不需 3:1） |
| 圆角 | `--radius-md` 4px |
| 内边距 | 24px（桌面）/ 20px（平板）/ 16px（移动） |
| 阴影 | 无 |
| hover（仅当整卡可点击时） | 边框 `--color-border-strong`；底 `--color-surface`；`transition: 120ms` |
| focus-visible（整卡可点击时） | 卡片本身不加 outline；焦点环加在卡内的标题链接上（避免双环） |
| 整卡可点击实现 | 伪元素覆盖：`card__link::after { content:""; position:absolute; inset:0; }`，卡片 `position: relative`。**禁止**把整个卡片包在 `<a>` 里（读屏会把整卡文字读成一个超长链接名） |

**整卡可点击的卡片**（行业卡、产品卡）：卡片内**只允许一个链接**（标题链接），其余文字为普通文本；用 `::after` 扩大点击区。卡片内**不放**第二个按钮（否则会出现嵌套交互区，键盘与读屏都难处理）。

### 7.6 产品表格 / 产品卡片

见 §6.3（尺寸、列宽、卡片化 CSS、无障碍 role 要求全部在那里）。补充项：

| 项 | 值 |
|---|---|
| 表格外框 | 1px `--color-border` + `--radius-md`；`overflow: hidden`（让圆角生效） |
| 表头 sticky | `top: var(--header-h)`（72px 桌面 / 60px 移动）；z-index 10；底 `--color-surface-2`；下边框 1px `--color-border-strong`（sticky 表头必须有明显下边框，否则滚动时会与数据行混在一起） |
| 行 hover | 底 `--color-surface`；产品名链接加下划线 |
| 行 focus-within | 行底 `--color-brand-tint`（键盘用户需要知道自己在哪一行） |
| 行内 CTA · **桌面表格（≥1024px）** | **文本链接**（v6 由次按钮改为文本链接）：`--text-small` 14px/600，`--color-brand` + 下划线，`white-space: nowrap`，`text-align: center`；44px 点击区靠 `::after { inset: -11px 0 }`。完整规格与 CSS 见 §6.3「详情列：改为文本链接 + 列宽 13%（v6）」 |
| 行内 CTA · **窄屏卡片（<1024px）** | **次按钮 44px 高**，`products.row_cta` 文案，宽度 100%（卡片有整行宽度，不需要压缩）。**卡片形态 v6 未改。** |
| 表格标题 | 每张表上方有 H2（行业名）+ 计数（`products.count_template`，如 `5 products`，色 `--color-text-3` `--text-small`） |
| 表格与表格间距 | 48px（桌面）/ 40px（平板）/ 32px（移动） |

**行业分组锚点**：每张表的 H2 带 `id="industry-<slug>"`，`scroll-margin-top: calc(var(--header-h) + 16px)`（保证锚点跳转后标题不被 sticky 页头遮住）。

### 7.7 规格表（产品详情页）· v3 三列

**形态：三列数据表（检测项 / 规格限值 / 检验方法），不是两列键值表。** 数据来自 `specs[]` 的 `item` / `value` / `method`（site-spec §5.4.1，v2 新增 `method`）。

**实测数据基线（决定下面所有尺寸，勿凭感觉改）**：当前 **30 条**产品 / **269 行**规格 / 每产品 **6–15 行**；146 个不同 `item` 枚举（键最长 41 字符）；`method` 269 条、75 个不同值（最长 38 字符 `Colour comparison after acid digestion`，平均 16.3 字符），其中 **16 处是标准号**（`GB/T 13079`、`GB 5009.12`、`GB/T 12496.10`、`GB 10665 gasometer method`）；`value` 最长 **71 字符**；**228/269 行是数值型**、41 行是文本型（其中 30 行是 `appearance` 行，如 `White crystalline powder or flakes, free from visible impurities`）；**30/30 产品的每一行都有 `method`**（没有「部分行缺方法」的情况，但前端仍须容忍 `method` 为空）。

> **v4 数据基线已复核（30 条已落地）**：用户已拍板把 2 个带变体的产品拆成 4 个独立产品（**28 → 30 条**），`specs[]` 不再有 `variant` 字段（实测 `variant` 出现次数 = **0**）。在 30 条数据上重跑全部统计：**269 行不变**、每产品 **6–15 行**（原 6–16）、146 个 `item` 枚举、75 个 `method` 值、标准号 16 处、数值型 **228** / 文本型 **41**、`appearance` 行 30 行——**与 v3 基线完全一致，列宽比例无需调整**。拆分后的四个 slug：`polyacrylamide-anionic` / `polyacrylamide-cationic` / `calcium-chloride-dihydrate` / `calcium-chloride-anhydrous`。

#### 7.7.1 桌面（≥1024px）

| 项 | 值 |
|---|---|
| 结构 | `<table>` + `<thead>`（3 个 `<th scope="col">`）+ `<tbody>`（每行 `<th scope="row">` + 2 个 `<td>`） |
| 表格宽度 | **内容宽（1200px 容器内 1152px）**，不再用 v1 的 720px。理由见下方「v1 偏离说明」 |
| 列宽 | `table-layout: fixed` + `<col>` 的 **HTML `width` 属性**（CSP 禁 `style=`，见 §13 C1）：检测项 **32%** / 规格限值 **34%** / 检验方法 **34%**（= 369 / 392 / 392 px @1152px） |
| 列间沟 | 检测项列 `padding: 12px 16px`；限值列 `padding: 12px 24px 12px 16px`；方法列 `padding: 12px 16px 12px 24px` → 限值与方法之间留 **48px** 沟（两列都是左/右对齐，没有竖线时靠沟区分） |
| 行高 | 最小 **48px**；`vertical-align: top`（多行单元格必须顶对齐，否则检测项会浮在中间） |
| 分隔线 | 行间 `1px solid var(--color-border)`；**无竖线、无斑马纹**（同 §6.3 理由：密集表格里斑马纹干扰跨列扫视） |
| 表头 | 底 `--color-surface-2`、字 `--color-text-2`（配 surface-2 **6.65:1**）、`--text-label` 13px/600、高 48px、`border-bottom: 1px solid var(--color-border)`；**不 sticky**（最多 16 行 ≈ 816–1000px，吸顶收益为零，且会与 72px 页头形成两层吸顶） |
| 表头大小写 | `text-transform: uppercase; letter-spacing: 0.04em` **仅 `html[lang="en"]` / `html[lang="es"]`**；`ar` / `ja` / `ko` 必须 `text-transform: none; letter-spacing: 0`（阿语字距会破坏连字，见 §4.4） |
| 检测项列 | `--text-body` 16px/1.5，色 `--color-text-2`（配白 7.75:1），`text-align: start`，允许换行（2 行可接受） |
| 规格限值列 | `--font-mono` 15px/1.5，色 `--color-text`，`font-variant-numeric: tabular-nums`；**数值型 `text-align: end`、文本型 `text-align: start`**（判定规则见 7.7.2） |
| 检验方法列 | `--text-small` **14px/1.5**，色 **`--color-text-2`**（不是 `--color-text-3`：方法是采购判断「这个指标怎么测」的依据，不是图注；14px + 常规字重已经足够表达次要层级），`text-align: start`，允许换行（2 行可接受） |
| 值含 `[TBD]` | 渲染为 `is-tbd` chip（§7.19），高 22px；数值型靠 `end`、文本型靠 `start` |
| 脚注 | 表下方 16px，`dict.spec_unit_note` 文案，`--text-small` 14px，色 `--color-text-3`（4.82:1），前加 16px info 图标 |
| 外框 | `1px solid var(--color-border)` + `--radius-md` |
| 空态 | `specs[]` 为空则整块不渲染（site-spec §3.3）；**不渲染「暂无规格」占位** |

**v1 偏离说明（必须知晓）**：v1 规定规格表 720px（与正文同宽）。三列后 720px 会让每列只剩约 240px——方法列 38 字符折 2 行、外观类限值 71 字符折 4 行，几乎每一行都变多行，表格高度翻倍，「扫一行看一个指标」的价值消失。**决定：规格表与产品表（§7.6）一样用满内容宽 1152px**，理由是两者都是数据表而非正文，视觉上与产品表对齐；正文段落仍用 `--container-prose` 720px，两者宽度差是有意的层级区分（正文 = 阅读，表格 = 核对）。

#### 7.7.2 限值列的「数值型 / 文本型」判定（构建期，勿在前端硬编码）

限值列右对齐（`text-align: end`）只在数值上成立。实测 41/269 行是长句（外观描述、`Nominal ±10% (12 million)`、`≥ 8 million (nominal ±10%)`），右对齐后左边缘参差，反而更难读。**因此按内容分两类，由构建期打标，CSS 只读 class**：

```js
// 构建期：给每个 <td> 打 data-value-type
const NUMERIC = /^[≤≥<>±]?\s*\d[\d.,]*(\s*[–\-~]\s*\d[\d.,]*)?\s*(%|mg\/kg|g\/L|g\/100g|ppm|mL|°C|meq\/g|mg\/L)?$/i;
const type = NUMERIC.test(value.trim()) ? 'numeric' : 'text';
```

```css
.spec-table td[data-value-type="numeric"] { text-align: end; white-space: nowrap; font-variant-numeric: tabular-nums; }
.spec-table td[data-value-type="text"]    { text-align: start; overflow-wrap: break-word; }
```

- 该正则对现有 269 行实测结果：**228 数值型 / 41 文本型**。若 content 侧新增规格值，前端必须重跑这条统计（可写成构建期 warning：文本型占比 > 30% 时报警）。
- **不要**用 CSS `:has()` 或 JS 在运行时判断（无 JS 时会失效，且 269 次运行时判断无必要）。
- 这条规则与 §4.5「规格值右对齐」不冲突：§4.5 描述的是数值型；文本型是 v3 新增的例外。**§4.5 待同步一句「文本型限值左对齐」，本次未改（v3 范围外）**。

#### 7.7.3 窄屏（<1024px）降级：行内三行块（**推荐方案**）

**决策：<1024px 统一降级为「一行 = 一个三行块」，不保留三列，不隐藏方法列。**

**为什么这样降级（四条理由）**

1. **三列在 640–1023px 物理上放不下。** 该区间内容宽 600px（640 − 2×20），三列平均 200px：方法列内容宽仅 168px，38 字符的方法折 2 行；外观类限值 71 字符折 4 行；检测项标签折 2 行。单行从 48px 变成 120px+，纵向对齐带来的扫读收益被折行完全抵消。
2. **真正需要跨行比对的只有「限值」。** 检测项是行标识、方法是对该行的补充说明，两者都不需要跨行对齐。降级后限值仍在块内等宽（mono + `tabular-nums` + 统一缩进），比对价值保留。
3. **与 §6.3 产品表降级是同一套实现。** 同一份 `<table>` DOM + `display: block` + 显式 `role` + 构建期注入 `data-label`。前端只写一套变形逻辑，验收成本减半，也不会出现「产品表是卡片、规格表是横向滚动」的两种心智模型。
4. **不隐藏方法列。** 方法是采购判断「这个指标怎么测的」的依据（决定能不能用自己实验室复测），隐藏等于把这条信息从页面上删掉，而它恰恰是本站相对贸易商的差异化内容。

**明确拒绝的三个方案**

| 方案 | 拒绝理由 |
|---|---|
| 窄屏隐藏「检验方法」列 | 直接删信息；且 28/28 产品每行都有方法，隐藏后表格与真实 COA 的列结构不符 |
| 横向滚动 | §6.3 已给四条理由（隐藏字段 / RTL 方向困惑 / 键盘可达性差 / 移动端误触），规格表同样适用 |
| 方法折叠进 `<details>` | 269 行会产生 269 个可展开元素，键盘路径从「扫表」变成「逐行展开」，且默认收起等于变相隐藏 |

**CSS（前端照做）**

```css
@media (max-width: 1023px) {
  .spec-table, .spec-table tbody, .spec-table tr, .spec-table th, .spec-table td { display: block; }
  .spec-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } /* 视觉隐藏，保留给读屏 */
  .spec-table tr { border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 12px 16px; margin-bottom: 12px; }
  .spec-table th[scope="row"] { font: var(--text-body); font-weight: 600; color: var(--color-text); padding: 0 0 4px; }
  .spec-table td { padding: 4px 0; border: 0; text-align: start; }   /* 块内无列概念，一律 start */
  .spec-table td[data-label]::before { content: attr(data-label); font: var(--text-label); color: var(--color-text-3); margin-inline-end: 8px; }
}
```

**块内布局（移动 1 列 / 平板 2 列，gap 20px）**

```
┌────────────────────────────────────────────┐
│ Assay / active content                     │ ← th[scope=row]，16px/600，--color-text
│ 99.0 %                                     │ ← 限值，mono 15px，--color-text，start（无标签）
│ Test method  GB/T 13079                    │ ← 13px 标签 --color-text-3 + 14px 方法 --color-text-2
└────────────────────────────────────────────┘
┌────────────────────────────────────────────┐
│ Appearance                                 │
│ White crystalline powder or flakes, free   │ ← 文本型，start，允许 3 行
│ from visible impurities                    │
│ Test method  Visual comparison             │
└────────────────────────────────────────────┘
```

**块内的三条硬规则**

- **限值单元格不写 `data-label`**（块的第一行已经是检测项，再加「Specification」标签是重复噪音）；**方法单元格必须写 `data-label`**，值由构建从 `dict.spec_col_method` 注入（与 `<th>` 文案一致，不在前端硬编码）。
- `::before` **不写冒号**（五语标点不同，用 `margin-inline-end: 8px` 分隔）。
- 无障碍硬要求同 §6.3：`display: block` 会让浏览器丢弃表格语义，必须显式写 `role="table"` / `role="row"` / `role="cell"` / `role="rowheader"` / `role="columnheader"`。

**降级交叉点检查表**

| 视口 | 形态 | 必查项 |
|---|---|---|
| 1920px | 三列表，容器 1200px 居中 | 表格不超容器；方法列最长值不折行 |
| 1280px | 三列表 | 标准号 `GB/T 13079` 不在 `/` 后断开 |
| 1024px | 三列表（最窄表格态，内容宽 976px） | 三列 = 312 / 332 / 332 px；检测项最多 2 行；无横向滚动 |
| 1023px | 三行块，平板 2 列 | 无残留表格边框；表头视觉隐藏但可读屏；`data-label` 与 `<th>` 文案一致 |
| 768px | 三行块，2 列 | 方法行不折到 3 行 |
| 390px | 三行块，1 列 | 71 字符的外观值折 3 行内，不撑破卡片 |
| 320px | 三行块，1 列 | 无横向滚动；`GB/T 12496.10` 不被拆开 |

#### 7.7.4 RTL（阿拉伯语）

| 项 | 规则 |
|---|---|
| 列序 | 由 `dir` 自动翻转：**检测项在右 → 规格限值居中 → 检验方法在左**。**禁止**用 `direction: ltr` 强行固定列序（那会让阿语页面的表格读起来像英文表格） |
| 对齐 | 全部逻辑属性：检测项 `text-align: start`（RTL 下靠右）、数值型限值 `text-align: end`（RTL 下靠左）、文本型限值与方法 `text-align: start`（靠右） |
| **v1 错误已删除** | v1 写「值列在 RTL 下改为 `text-align: start`」，并注明理由是「始终靠向标签列的对侧」——**这条规定自相矛盾且错误**：`end` 本身就是逻辑值，RTL 下自动变成靠左，恰好就是「靠向检测项列的对侧」，与 LTR 下靠右是同一条规则。**v3 删除该规定，统一用 `text-align: end`。** |
| 数值型限值 | `<span class="bidi-ltr" dir="ltr">` + `unicode-bidi: isolate`（§9.3），保证 `0.5 % max` 不被重排 |
| 文本型限值 · **有本地化覆盖**（v7 拆分） | `product.<slug>.spec_value.<检验项目>` 存在且**非空字符串** → **按页面方向排版，不加 `dir="ltr"`、不加 `unicode-bidi: isolate`**，允许换行。理由：本地化后是阿语散文，强行 `dir="ltr"` + `isolate` 会把整段排成 LTR 段落，可读性反而崩坏。**实测 30 个产品共 40 条覆盖、覆盖 9 类检验项目**（`appearance` 30 / `solubility_in_water` 2 / `viscosity_average_molecular_weight` 2 / `acidity_or_alkalinity` 1 / `basicity` 1 / `degree_of_hydrolysis_pct` 1 / `ionicity_pct` 1 / `solubility_test` 1 / `water_insoluble_matter` 1），阿语页面已按此规则渲染，实测可读性正常 |
| 文本型限值 · **无覆盖的原始限值**（v7 拆分） | 维持 `dir="ltr"` + `unicode-bidi: isolate`，**必须允许换行**（§9.3 现行「规格值 `white-space: nowrap`」只适用于数值型；71 字符的外观值加 nowrap 会撑破列宽）。**实测当前只有 1 行落在此分支**：`eddha-fe-6` / `chelated_iron_fe_pct` / `6.0 ± 0.3` |
| 方法列标准号 | 单独包 `<span class="bidi-ltr" dir="ltr">`（见 7.7.5） |
| 内边距 | 一律 `padding-inline-*`，禁止 `padding-left / padding-right` |
| 窄屏块标签 | `::before` 用 `margin-inline-end`，不用 `margin-right` |

#### 7.7.5 长文本与标准号处理

| 内容 | 规则 |
|---|---|
| 检测项 | 允许换行，**最多 2 行**；`overflow-wrap: break-word`（41 字符的枚举键可能无空格）；**禁止省略号截断**（采购必须看到完整指标名，截断等于给错信息） |
| 数值型限值 | `white-space: nowrap`（实测数值型最长 24 字符，34% 列宽足够） |
| 文本型限值 | 允许换行，**最多 3 行**；`overflow-wrap: break-word`；不截断 |
| 检验方法 | 允许换行，最多 2 行；标准号整体不换行 |
| 标准号识别 | 构建期正则：`/(GB\/T|GB|HG\/T|HG|YS\/T|YS|JB\/T|T\/[A-Z]{2,}|ISO|ASTM|EN)\s?\d[\d.]*(?:—\d{4})?/g` → 包 `<span class="std-no" dir="ltr">`；CSS：`.std-no { direction: ltr; unicode-bidi: isolate; white-space: nowrap; }` |
| 标准号字体 | **不换 `--font-mono`**。理由：方法列整列是散文，插入等宽字体会让整列出现两种灰度与节奏；标准号的可读性靠 nowrap + isolate 已足够（与 CAS/HS 不同，那两列整列都是等宽） |
| 换行禁则 | 不使用 `hyphens: auto`（会把 `Polyacrylamide` 拆成 `Poly-acrylamide`，化学名拆词是硬伤）；`line-break: strict` 用于 ja/ko |

#### 7.7.6 `<sub>` 下标规则（O11 已批准，设计侧只补这一条）

构建期已把 Unicode 下标字符（`₂` `₃` `ₙ` `ₘ` `₍` `₎` `₋`）转成 `<sub>`。**设计侧唯一要保证的是：下标不撑破表格行高。**

```css
sub {
  font-size: max(0.75em, 11px);   /* 15px mono → 11.25px；16px body → 12px；下限 11px */
  line-height: 0;                  /* 关键：内联盒对行盒的高度贡献为 0 */
  position: relative;
  vertical-align: baseline;
  bottom: -0.25em;                 /* 纯绘制偏移，不参与行盒计算 */
}
```

| 规则 | 数值 | 理由 |
|---|---|---|
| 字号比例 | `0.75em`，下限 `11px` | 化学式下标是辅助信息，但低于 11px 在 1x 屏上会糊；`max()` 保证在 13px 的 `--text-label` 里下标仍 ≥ 11px |
| 行高 | `line-height: 0` | 内联盒高度贡献为 0，行盒高度仍由父元素的 strut（`line-height: 1.5`）决定 → **含下标的行仍然是 48px，行高不被撑破** |
| 定位 | `position: relative; bottom: -0.25em` | 相对位移只影响绘制、**不参与行盒计算**，绝对安全 |
| **禁用** | `vertical-align: sub` | 由浏览器按字体度量下移，不同字体下移量 0.2–0.4em 不等，15px mono 与 16px body 混排时基线会跳；且在部分字体下会增大行盒 |
| **禁用** | `vertical-align: -0.25em` | 长度值会移动基线并**参与**行盒计算，可能把 48px 行撑到 52px |
| 方向 | 化学式整体 `dir="ltr"` + `unicode-bidi: isolate`（O11 已批准）；`<sub>` 本身不需要额外 `dir` | 与 §9.3 一致 |
| 数字特性 | `<sub>` 继承父级 `tabular-nums`，不额外设置 | — |

> 该规则是**全站通用**的（化学式也出现在 §7.20 属性速览的「化学式」项里），建议写进 `base.css` 而不是 `spec-table` 作用域内；此处给出数值，v3 未改 §7.20。

#### 7.7.7 表头文案与语言包键名（**已裁决**）

**已裁决键名（主理人批准）：`dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`（全局键，3 个 × 5 语 = 15 个叶子键）；en 值用源文档 COA 原词 `Test item` / `Specification` / `Test method`。** 窄屏的 `data-label` 复用 `dict.spec_col_method`，**不新增键**。

| 方案 | 判定 | 理由 |
|---|---|---|
| **`dict.spec_col_*`（已采纳）** | ✅ | ① 规格表的非枚举文案**已经住在 `dict` 里**——`dict.spec_unit_note`（规格表脚注）就在 `dict` 下，三个表头与它放在一起，规格表的整套文案在一处；② 避免与 `dict.spec_item`（**行标签枚举字典**，146 项）混淆——`products.table.spec_item` 这类命名会与它撞语义；③ `products.*` 是 `/products/` **列表页**的页面级文案命名空间（`h1` / `intro` / `table` / `row_cta` / `cta` / `empty_state`），把详情页表头塞进去需要新建一个尚不存在的 `products.detail` 子对象，混用页面级与组件级文案；④ 前端渲染整张规格表只需 `dict` + `specs[]` 两个来源，不用再查 `products.*` |
| `products.detail.specs.col_*` | ❌ | 需新建 `products.detail` 命名空间；且与既有 `products.table.*`（列表页表头）形成「两个表头命名空间」，前端容易取错 |
| `product.<slug>.specs.col_*`（按产品） | ❌ | 30 产品 × 3 键 × 5 语 = **450 个重复键，零信息量**；三列表头对所有产品完全相同；且会触发 site-spec §5.4.3 的「未使用键 = warning / 缺键 = error」校验噪音 |

**中文措辞仍需统一**：site-spec §3.3 写「检验项目 / 指标限值 / 检验方法」，主理人指令写「检测项 / 规格限值 / 检验方法」，源文档 COA 是 `Test item / Specification / Test method`。**键名已按本节定（`item` / `value` / `method`，与 `specs[]` 字段名一一对应）；中文措辞请 content-strategist 与 site-spec 统一**，设计侧不替文案做决定。

**落地状态（v5 更正）**：三个键已全部落地——`content/locales/*.json` 五语均已存在 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`，`dict.spec_item` 也已补齐为 **146 项**（与 `products.json` 实际使用的 146 个 `item` 枚举一一对应），30 个 `product.<slug>` 键已就位。site-spec 侧**无需任何改动**：§5.5.5 已是 `~~products.spec_table.*~~` + 「v3 已删除」+ V42 迁移守卫，V38 现行判定已改为要求 `dict.spec_col_*`，E10 / E15 已改为「不得创建 `products.spec_table`（V42 阻断）」。

> **v5 更正（设计侧误报）**：v4 在此处写「site-spec 现行文本仍在三处引用旧键名 `products.spec_table`，不改会导致 V38 阻断构建」。**这是误报**——设计侧当时读到的是 architect v3 更新之前的版本。**已核实：site-spec 的三处均已正确，文档里剩下的 `products.spec_table` 字样全部是变更记录里的历史对照（带删除线或明确标注已删除），不参与判定。** 前端只需按 `dict.spec_col_*` 取键，**不要**创建 `products.spec_table`（V42 阻断）。

#### 7.7.8 与 v1 的差异汇总

| # | v1 | v3 | 原因 |
|---|---|---|---|
| 1 | 两列键值表 | **三列**（检测项 / 规格限值 / 检验方法） | site-spec §3.3 与 §5.4.1 v2 已定 `specs[].method` |
| 2 | 无表头行 | **有 `<thead>`，3 个 `<th scope="col">`** | 三列必须有列名，否则方法列会被误读成第二组限值 |
| 3 | 宽 720px | **宽 1152px（满内容宽）** | 三列在 720px 下几乎每行都折行 |
| 4 | 值列一律 `text-align: end` | **数值型 `end` / 文本型 `start`**（构建期打标） | 41/269 行是长句，右对齐后左边缘参差 |
| 5 | 移动端单列（标签在上、值在下） | **<1024px 三行块**（检测项 / 限值 / 方法+标签） | 方法列必须保留，且三列在 600px 放不下 |
| 6 | RTL 下值列改 `text-align: start` | **删除，统一 `text-align: end`** | v1 规定自相矛盾；`end` 是逻辑值，两个方向同规则 |
| 7 | 规格值一律 `nowrap` | **仅数值型 `nowrap`，文本型允许换行** | 71 字符的外观值加 nowrap 会撑破列宽 |
| 8 | 无下标规则 | **新增 `<sub>` 字号 / 行高规则** | O11 已批准 |

> **v4 删除**：v3 曾设计 `variant` 分组行（`<tr class="spec-group">` + `scope="rowgroup"`）。**用户已拍板方案 B——变体拆成独立产品（28 → 30）**，`specs[]` 不再有 `variant` 字段，每个产品内部检验项目不重复。**因此规格表就是普通的三列表，不具备也不需要任何分组能力**：不渲染分组行、窄屏降级里也没有对应处理、不要写 `scope="rowgroup"`。

### 7.8 行业卡片（首页 / 行业总览）

| 项 | 值 |
|---|---|
| 尺寸 | 桌面 4 列（每列约 279px）；平板 2 列；移动 1 列 |
| 内边距 | 24px 桌面 / 20px 平板 / 16px 移动 |
| 内容顺序 | ① 行业图标 48×48px（对应 `industries.json` 的 `icon` 字段）② 行业名（H4 19px/600，`--color-text`，是链接）③ 一句话描述（`--text-small` 14px，色 `--color-text-2`，最多 3 行）④ 产品数（`industries.product_count_template`，如 `5 products`，`--text-label` 13px，色 `--color-text-3`）⑤ 卡片 CTA 文案（`industries.card_cta`，`--text-small` 14px，色 `--color-brand`，inline-end 侧 16px 箭头图标） |
| 内部间距 | 图标→标题 16px；标题→描述 8px；描述→产品数 16px；产品数→CTA 16px |
| 卡片高度 | 不固定（内容自适应），同一行内 `align-items: stretch` 让高度一致 |
| 最小高度 | 200px（避免 7 个卡片高度差异过大） |
| hover | 边框 `--color-border-strong`；底 `--color-surface`；箭头图标 `translateX(4px)`（RTL 下 `translateX(-4px)`） |
| 整卡可点击 | 是（标题链接 + `::after` 覆盖） |
| 图标色 | `--color-brand`（描边 1.5px，`stroke: currentColor`），**不填色** |

### 7.9 导航栏（桌面 ≥1024px）

| 项 | 值 |
|---|---|
| 高度 | 72px（`--header-h`） |
| 定位 | `position: sticky; top: 0; z-index: 100` |
| 底色 | `--color-bg`（**不加** `backdrop-filter`：性能与兼容性都不划算） |
| 下边框 | 1px `--color-border` |
| 内容布局 | 左：logo（图形标 32px + 文字标 `brand.name`）；中：7 项导航；右：语言切换器 + 主 CTA 按钮 |
| 导航项 | 高度 72px（整行可点击），`--text-body` 16px/500，色 `--color-text-2`，左右 padding 14px，项间距 4px |
| 导航项 hover | 色 `--color-text`；底 `--color-surface` |
| 当前项 | 色 `--color-brand`；字重 600；底部 2px `--color-accent` 指示条（用伪元素实现，避免影响盒模型）；`aria-current="page"` |
| 主 CTA | 主按钮 44px 高，`nav.cta` 文案（en `Request a Quote` 15 字符、es `Solicitar cotización` 19 字符、ar `اطلب عرض سعر`——宽度自适应，**不截断**） |
| logo | `<a>` 包住图形 + 文字，`aria-label` 为 `brand.name`；图形 32×32px SVG + 文字 `--text-h4` 19px/700 色 `--color-brand` |
| 导航项数量 | 7 项（home / products / industries / about / quality / faq / contact）；`privacy` **不进主导航**（合规页不是采购路径），只在页脚 |
| skip link | 页头第一个可聚焦元素，视觉隐藏，focus 时显示：`position: absolute; top: 8px; inset-inline-start: 8px;` 底 `--color-brand` 字白，高 44px，padding `0 16px`，圆角 4px |

**窄桌面（1024–1279px）的宽度预算（必须实现，否则会溢出）**：内容宽 976px。logo 约 180px + 7 项导航（en 合计约 560px；es 因 `Preguntas frecuentes` 等长词合计约 680px）+ 语言切换器 88px + 主 CTA 约 168px。
- **en / ja / ko / ar**：1024–1279px 区间把语言切换器收为「当前语言代码按钮」（88px → 56px）并把导航项 padding 降到 10px、字号 15px → 合计约 940px，可放进 976px ✅
- **es**：仍超出 → **es 语言的桌面导航断点提高到 1200px**（v9 由 1180px 上调），即 `html[lang="es"]` 在 1024–1199px 区间使用汉堡形态。理由是西语导航词长显著长于其他四语（实测 es nav 平均 11.4 字符 vs en 6.9 字符）。**本规范按语言区分的规则共两条**：这一条按语言区分的**断点**，加上下面一条按语言区分的**紧凑规则**（v7 补入）。

  > **v9 上调 1180 → 1200 的依据（前端实测）**：品牌名已换成真实的 `EDO`（3 字符）后复测，**1180 处余量为 0、品牌名被省略号截断 35/39px**；截断窗口实测是 **1180–1183（4px）**，**1184 刚好放下（余量 0，39/39 完整）**，1185–1199 余量 +0.4 → +14.4。**取 1200 而非 1184**：1184 的余量是 **0**，在 Windows（Segoe UI）或 Android（Roboto）上必然失效（`--font-latin` 三平台字宽差异可达 ±10%）。1200 留 **15.4px（1.4%）** 余量。**代价**：1184–1199 这 16px 区间的西语用户退回汉堡 —— 判定为纯改善，截断的品牌名比多一次点击更伤信任。**若 1200 实测仍不够，不要继续抬到 1240**（会扩大西语用户被迫用汉堡的区间），应缩短 `Solicitar cotización`（19 字符，五语最长的主 CTA）。

**西语导航项的紧凑内边距（v7 正式条款 · v9 修订 · 适用于 ≥1024px 全区间）**

```css
/* 无媒体查询包裹：适用于 ≥1024px 全区间，不限于 1024–1279px */
html[lang="es"] .site-nav__link { padding-inline: 10px; font-size: 15px; }
```

| 项 | 规则 |
|---|---|
| 作用范围 | **≥1024px 全区间**（不限于 1024–1279px）。该规则**不带媒体查询包裹** |
| 与 1200px 断点的关系（v9） | **两者独立，不要合并**：断点决定 es 在 **1024–1199px** 用汉堡形态；紧凑规则决定 es 在桌面导航**可见**的所有宽度都用 10px / 15px。因 es 的 `.site-nav` 在 1024–1199px 被断点隐藏，**紧凑规则的实际可见生效区间是 ≥1200px** |
| **禁止**的写法 | **不要**把紧凑规则写进 `@media (min-width: 1024px) and (max-width: 1279px)`——那会让 es 在 ≥1280px 回到 14px padding / 16px 字号，把品牌名挤到省略 |
| 理由（v9 更新） | 品牌名已由占位符 `{{BRAND_NAME}}` 换成真实的 **`EDO`（3 字符）**，但**仍然溢出**（1180 处余量 0、截断 35/39px）。保留全宽度紧凑规则是**长期有效的设计约束，不是临时兜底** |
| **复测结论（v9 · 原 v7 条款作废）** | ~~真实品牌名替换占位符后，需在 1280 / 1440 两个断点复测；若不再溢出，可把紧凑规则收回到 1024–1279px 区间~~ **→ 已复测作废。改为：已复测（品牌名 `EDO`，3 字符）—— 1180 处余量 0、品牌名被截断 35/39px；放宽紧凑内边距回 14px / 16px 后余量变为 −33.7px、品牌名宽度变为 0（整个消失）。紧凑规则必须全宽度保留，勿收窄作用范围。** |
| 数值 | `padding-inline: 10px`（原 14px）、`font-size: 15px`（原 16px）。**导航项高度 72px、项间距 4px、字重 500 均未改** |

### 7.10 语言切换器

**形态：下拉按钮（不是 5 个平铺链接）。** 理由：5 个平铺链接在页头占约 380px，会挤压导航；且阿拉伯语项 `العربية` 与日韩语项混排时基线不齐。

| 项 | 值 |
|---|---|
| 触发按钮 | 44×44px 最小可点击区；内容 = 地球图标 20px + 当前语言代码（`EN` / `ES` / `AR` / `JA` / `KO`，大写，`--text-label` 13px/600）+ 12px 箭头（▼）；`aria-haspopup="true"`、`aria-expanded`、`aria-label` = `nav.lang_switch_label` |
| 下拉面板 | 宽 200px；底 `--color-bg`；边框 1px `--color-border-strong`；圆角 `--radius-md`；`--shadow-card`；`margin-top: 8px`；`inset-inline-end: 0` |
| 面板项 | 每项 44px 高，padding `0 16px`；内容 = 语言自称（`meta.label`：`English` / `Español` / `العربية` / `日本語` / `한국어`）+ inline-end 侧语言代码（13px，色 `--color-text-3`） |
| 每项属性 | `<a href="..." lang="en" hreflang="en">`；`lang` 属性必须与该语言一致（读屏据此切换发音） |
| 当前项 | 底 `--color-brand-tint`；色 `--color-brand`；字重 600；`aria-current="true"`；行首 3px `--color-accent` 指示条 |
| hover | 底 `--color-surface` |
| focus-visible | 2px `--color-focus` 环 |
| 打开 / 关闭 | 点击触发按钮切换；点击外部关闭；`Esc` 关闭并把焦点还给触发按钮；打开时焦点移到当前语言项 |
| 键盘 | 面板内 `Tab` 顺序遍历 5 项；`ArrowDown` / `ArrowUp` 在项间移动（增强，非必需）；面板打开时焦点不逃逸到页面其他部分（focus trap） |
| 无 JS 兜底 | **不渲染页头下拉**（`html:not(.js) .lang-switcher { display: none; }`），由页脚的语言区块（`footer.lang_title` + 5 个链接，始终可用）承担语言切换。**不用 `<details>`**（与移动导航同理，`<details>` 无法做 focus trap 与 Esc） |
| 移动端 | 见 §6.4：顶部栏只显示语言代码按钮，点击后在导航面板内展开 5 项 |

**RTL 特殊要求**：`العربية` 项带 `lang="ar"`，其文字方向自动 RTL；下拉面板在 `dir="rtl"` 页面下靠左对齐（`inset-inline-end: 0` 自动处理）。

### 7.11 面包屑

| 项 | 值 |
|---|---|
| 位置 | 页头下方，H1 上方（间距见 §5.2） |
| 结构 | `<nav aria-label="Breadcrumb"><ol>`，每项 `<li>` |
| 字号 | `--text-label` 13px/500，色 `--color-text-3` |
| 分隔符 | `/` 字符（不是图标），色 `--color-border-strong`，左右各 6px，`aria-hidden="true"` |
| 链接 | 色 `--color-text-2`；hover 加下划线；focus-visible 2px 环 |
| 当前项 | `<span aria-current="page">`，色 `--color-text`，字重 600，**不可点击** |
| 层级 | 首页 / 产品中心 / `<行业名>` / `<产品名>`（最多 4 级） |
| 移动端（<640px） | 中间层级折叠：只显示「首页 / … / `<当前项>`」；被折叠的层级用 `<span class="visually-hidden">` 保留在 DOM 中供读屏。**不**用 `display: none`（会丢失层级信息） |
| 高度 | 最小 44px 行高（链接可点击区 ≥44px）：`min-height: 44px; display: flex; align-items: center` |
| RTL | 分隔符 `/` 不镜像（斜杠在中性方向上）；`aria-label` 使用当前语言 |

### 7.12 页脚

| 项 | 值 |
|---|---|
| 底色 | `--color-brand-strong`（`#0B2A47`）；文字 `--color-on-brand-2` `#C6D4E2`（对底 9.69:1） |
| 上边框 | 无（底色已区分） |
| 内边距 | 上 64px / 下 40px（桌面）；上 48px / 下 32px（平板）；上 40px / 下 24px（移动） |
| 布局 | 桌面 4 列（品牌 / 导航 / 联系 / 语言，各占 3 列）；平板 2×2；移动单列堆叠 |
| 品牌列 | logo（`brand.logo_dark`，若未提供则用白色文字标）+ `footer.tagline`（`--text-small` 14px，色 `--color-on-brand-3`，最大宽度 280px） |
| 导航列 | `footer.nav_title`（`--text-label` 13px/600，色 `--color-on-brand`，大写仅拉丁语）+ 8 个链接（7 主导航 + privacy），每项 44px 行高，`--text-small` 14px，色 `--color-on-brand-2`，hover 色 `#FFFFFF` + 下划线 |
| 联系列 | `footer.contact_title` + 邮箱（`mailto:`）+ 电话（`tel:`）+ WhatsApp（仅当 `site.contact.whatsapp` 非占位）+ 地址（`site.contact.address`，单行，`dir="ltr"`）+ 社交链接（`site.social[]`，`href` 为占位则不渲染） |
| 语言列 | `footer.lang_title` + 5 个语言链接（每项 44px 高，带 `lang` + `hreflang`，当前项 `aria-current="true"` 色 `#FFFFFF` 字重 600） |
| 分隔线 | `footer.legal_note` 上方 1px `--color-on-brand-divider`（装饰性） |
| 底部行 | `footer.copyright`（`--text-caption` 12px，色 `--color-on-brand-3`）+ `footer.legal_note`（`--text-caption` 12px，色 `--color-on-brand-3`，最大宽度 720px）+ 备案号（`site.legal.icp` 非空时渲染） |
| **示例产品线声明** | `footer.legal_note` 是「当前产品为示例清单」的常驻声明（content-plan §0.5 要求「必须上线，且在页面可见」）。设计上必须让它在每个页面都可见：12px 字号 + 9.69:1 对比度已满足可读性；**禁止**用 `<details>` 折叠、**禁止**放进 tooltip、**禁止**因小屏而隐藏 |
| 链接可点击区 | 每项 44px 高（`min-height: 44px; display: inline-flex; align-items: center`） |

### 7.13 标签 / 徽标（chip）

| 变体 | 底 | 文字 | 边框 | 尺寸 | 用途 |
|---|---|---|---|---|---|
| 中性 chip | `--color-surface-2` | `--color-text-2`（6.65:1） | 无 | 高 24px，padding `0 8px`，13px/500，圆角 2px | 等级、外观、文件类型 |
| 品牌 chip | `--color-brand-tint` | `--color-brand`（9.78:1） | 无 | 同上 | 「主推」「本行业」 |
| 强调 chip | `--color-accent-tint` `#E6F2F1` | `--color-accent-strong` `#0B5C56`（**6.84:1**） | 无 | 同上 | 关键提示（**全站强调色唯一的块状用法**） |
| 成功 chip | `#EAF4EE` | `#2A6E2D`（**5.55:1**） | 无 | 同上 | 「可下载」、文件状态「正式」 |
| 警告 chip | `#FDF3E2` | `#8A5A00`（**5.39:1**） | 无 | 同上 | 文件状态「参考模板 / 待补全」 |
| **`[TBD]` chip** | `#FDF3E2`（= `--color-warning-bg`） | `#8A5A00`（= `--color-warning`，**5.39:1**） | **1px dashed `#C9A227`** | 高 24px（行内 22px），padding `0 6px`，**等宽字体 13px**，圆角 2px | 占位数据。**语义色，不得用于强调**（§7.19） |
| **可点击 chip `chip--link`**（v5 新增） | 默认 `--color-surface`；hover / focus / 当前态 `--color-brand-tint` | `--color-brand`（配 surface **10.47:1**、配 brand-tint **9.78:1**） | 1px `--color-border-strong`（配 surface **3.95:1**，满足控件边界 ≥3:1）；hover / 当前态改 1px `--color-brand` | 高 24px，padding `0 10px`，13px/600，圆角 2px | 所属行业 chip 组（§7.24）。**全站唯一的可点击 chip 变体** |

chip 一律 `display: inline-flex; align-items: center; white-space: nowrap`（不换行）。

**可点击性（v5 更正）**：v1–v4 写「chip 不可点击（无 hover / focus 态）」——这条对**上表前六种变体**仍然成立（它们是纯展示标记）。**唯一例外是 `chip--link`**（§7.24 所属行业 chip 组）：它是 `<a>`，必须有 hover / active / focus-visible 三态与 44×44px 最小点击区，完整规范见 §7.24.2 / §7.24.3。**除 §7.24 外，全站不得再出现可点击 chip。**

### 7.14 提示 / Alert

| 变体 | 底 | 边框 | 文字 | 图标 | 用途 |
|---|---|---|---|---|---|
| info | `#E8F0FA` | 1px `#BBD3EC` | `#1D4E89`（对底 7.30:1） | 20px ⓘ | 样品政策说明、文件说明 |
| success | `#EAF4EE` | 1px `#B6D8C2` | `#2A6E2D`（**5.55:1**） | 20px ✓ | 表单成功、文件可下载 |
| warning | `#FDF3E2` | 1px `#E8CE9B` | `#8A5A00`（5.39:1） | 20px ⚠ | 示例产品线提示、提交过快、文件为参考模板 |
| danger | `#FDECEA` | 1px `#F0BDB8` | `#B3261E`（5.72:1） | 20px ⊘ | 字段错误、提交失败 |

| 项 | 值 |
|---|---|
| 内边距 | 16px 20px（移动 12px 16px） |
| 圆角 | `--radius-md` 4px |
| 图标位置 | inline-start 侧，20×20px，与文字间距 12px，`flex-shrink: 0` |
| 文字 | `--text-small` 14px/1.6；标题（可选）`--text-body` 16px/600 |
| 无障碍 | 动态出现时用 `role="alert"`（assertive）或 `role="status"`（polite）；静态页面上的常驻提示用 `<div class="alert" role="note">` |
| 语义 | 图标 + 文字同时表达状态，**不单靠颜色** |

### 7.15 FAQ 折叠面板

**使用原生 `<details>` + `<summary>`（零 JS，site-spec §3.1 已定）。**

| 项 | 值 |
|---|---|
| 容器宽度 | 720px（`--container-prose`），居中 |
| 每项 | `<details>`，下边框 1px `--color-border`；首项上边框 1px `--color-border` |
| summary | 最小高度 56px，padding `16px 0`（可点击区 = 整行，≥44px ✅）；`--text-h4` 19px/600，色 `--color-text`；inline-end 侧 20px 图标（`+` / `−`，用 CSS `rotate` 切换） |
| summary hover | 色 `--color-brand` |
| summary focus-visible | 2px `--color-focus` 环，offset 2px，圆角 4px |
| summary 默认标记 | `list-style: none` + `::-webkit-details-marker { display: none }`，改用自绘图标 |
| 展开内容 | padding `0 0 24px 0`；`padding-inline-end: 40px`（避免文字顶到图标列）；`--text-body` 16px/1.7，色 `--color-text-2` |
| 展开动画 | **不做**（`<details>` 无原生过渡；用 JS 做高度动画会破坏零 JS 约定）。`prefers-reduced-motion` 天然满足 |
| 首页 FAQ | 只显示前 3 条 + 「查看全部问题」链接（`home.faq.cta`）；不使用 `<details name>`（互斥展开非必需） |
| FAQ 页 | 12 条全部为折叠面板；不分组（12 条一页可扫完） |
| RTL | 图标在 inline-end 侧（自动翻转）；内容 padding 用 `padding-inline-end` |
| 结构化数据 | FAQPage JSON-LD 由构建注入，与 `<details>` 无关 |

### 7.16 CTA 条

| 项 | 值 |
|---|---|
| 底色 | `--color-brand`（`#123C63`） |
| 内边距 | 上 80px / 下 80px（桌面）；64px（平板）；48px（移动） |
| 内容布局 | 桌面：左文右钮（文字占 8 列，按钮占 4 列，inline-end 对齐）；平板与移动：文字在上、按钮在下（按钮 100% 宽） |
| 文字 | H2（`--text-h2` 32px/700，色 `#FFFFFF`，对底 11.34:1）+ 正文（`--text-lead` 18px，色 `--color-on-brand-2` `#C6D4E2`，对底 7.51:1，最大宽度 640px） |
| 按钮 | 反白按钮（§7.1 on-brand 变体），48px 高，文案 `cta.button` |
| 装饰 | 允许在 inline-end 侧加抽象晶体图形（不透明度 ≤ 12%，§11.3），**不得**压在文字上 |
| 出现位置 | 每个页面底部（隐私政策页除外），上边距 = 区块间距 96px |
| 焦点 | 按钮 focus-visible 环用 `#FFFFFF` |

### 7.17 trust strip（首页首屏信任条）

数据来自 `home.hero.trust_strip[]`（4 项，`value` 全部是 `{{site.facts.*}}` 令牌，**当前全部渲染为 `[TBD]`**）。

| 项 | 值 |
|---|---|
| 位置 | 首屏 CTA 按钮下方 48px（桌面）/ 40px（平板）/ 32px（移动） |
| 布局 | 桌面与平板：4 列横排（`grid-template-columns: repeat(4, 1fr)`）；移动：2×2 网格 |
| 每项结构 | 上：`value`（`--text-stat` 32px/700，色 `--color-accent`，`font-variant-numeric: tabular-nums`）；下：`label`（`--text-small` 14px，色 `--color-text-2`，最多 2 行） |
| **`label` 最大宽度**（v8 补齐） | **`max-width: 22ch`** —— 口径、各语言 `ch` 基准差异与生效区间见下方「`label` 的 `max-width: 22ch` 口径（v8 补齐）」。**这是行宽（measure）约束，不是「必须单行」约束** |
| 分隔 | 桌面与平板：每项 inline-start 侧 1px `--color-border` 竖线（首项无）；移动：2×2 网格无竖线，改用 24px 间距 |
| **`value` 最小高度** | **固定 `min-height: 40px`（桌面）/ 34px（移动）** —— 真实值（如 `45+`、`7–14 days`、`1 MT`）与 `[TBD]` chip 的高度差不能导致下方 label 跳动 |
| `[TBD]` 时的呈现 | `value` 位置渲染 `is-tbd` chip（24px 高）在 40px 容器内垂直居中；`label` 正常显示（label 是语言包里的真实文案，不受占位影响） |
| 数字与单位 | 若回填后的 `facts` 值是「数值 + 单位」（如 `45 countries`），数字用 `--color-accent`、单位用 `--color-text-2` 14px。**当前数据全为 `[TBD]`，此规则待数据回填后按实际格式实现**；若值是纯文字（如 `T/T`、`CIF, FOB`），整体用 `--color-accent`，不做拆分（避免把 `T/T` 拆错） |
| 无障碍 | 用 `<dl>`（`<dt>` = label，`<dd>` = value）或 `<ul>`；读屏顺序为 value → label |

#### `label` 的 `max-width: 22ch` 口径（v8 补齐）

> **v8 补齐的原因**：v1–v7 的 §7.17 只写了 label「最多 2 行」，**没有规定 max-width**；`max-width: 22ch` 是前端自发的实现选择，此前是一个无人维护的魔法数。v8 把它写进规范并给出口径。

```css
.trust-strip__label { font-size: var(--text-small-size); color: var(--color-text-2); margin-block-start: var(--space-2); max-width: 22ch; }
```

**① `22ch` 的口径：`ch` 是「0」字形（U+0030）的前进宽度，不是平均字符宽。**

14px 下 `system-ui` 的「0」≈ 0.55em ≈ **7.7px**，而拉丁小写字母平均只有 ≈ 0.46em ≈ 6.4px。因此：

> **22ch ≈ 171px ≈ 26–27 个拉丁字符（14px 下）** —— **不是 22 个字符。**

按字符数估算会得出错误结论。**判断某个标签会不会折行，必须按渲染宽度算，不能按字符数算。**

**② 各语言的 `ch` 基准不同（不要假设五语一致）**

| 语言 | `ch` 取自 | 22ch ≈ | 实际字符容量 |
|---|---|---|---|
| **en / es** | `system-ui` 的拉丁「0」≈ 0.55em = 7.7px | **171px** | ~26–27 个拉丁字符 |
| **ar** | 栈首 `"Segoe UI"` / `"Geeza Pro"` 的「0」**仍是拉丁字形**（§4.2 的 `--font-arabic` 栈首是拉丁字体） | **171px** | ~25–27 个阿拉伯字符（阿语字符更窄 ≈ 0.45em） |
| **ja / ko** | CJK 字体的**半角「0」≈ 0.5em = 7px** | **154px** | **仅 ~11 个全角字符**（全角 = 1em = 14px） |

**ja/ko 的 22ch 只有拉丁约一半的字符容量。** 当前 ja/ko 标签最长 9–10 字符（126–130px < 154px），**触发不到，本轮不需要按 `html[lang]` 区分**。

⚠️ **将来 ja/ko 标签变长时会先在 ja/ko 折行**（11 个全角字符就折），届时才需按 `html[lang]` 区分（如 `html[lang="ja"] .trust-strip__label, html[lang="ko"] .trust-strip__label { max-width: 14em; }` 或直接不设）。**在此之前不要预先加语言覆盖。**

**③ 生效区间：`22ch` 只在 ≥1024px 是绑定约束**

| 视口 | 每列宽度 | 谁是绑定约束 |
|---|---|---|
| **≥1024px** | 容器 1200px、内容 ~1152px，4 列减去 3 个 `--space-6`（24px）的 `padding-inline-start` → 每列约 **270px** | **`max-width: 22ch`（171px）绑定** |
| **640–1023px** | 640px 下内容 ~592px，每列约 **130px** | **列宽更窄，`max-width` 不起作用**（标签在这里本来就折得更多） |
| <640px | 2×2 网格，每列更宽 | `max-width` 仍可能绑定，但 2×2 下不涉及 4 项横排的对齐问题 |

**④ 折行不破坏对齐（为什么「最多 2 行」是安全的）**

`value` 有固定 `min-height: 40px`（本节表格已规定，目的是「真实值与 `[TBD]` chip 的高度差不能导致下方 label 跳动」）且单行 → 四个 `value` 顶对齐；`label` 首行在所有列同一 y（40px + `--space-2` 8px = **48px**）。**折行只让该列的块变高**，grid 行高取最高 cell，折 2 行只让其他列下方多一行留白。**当前数据不存在折 3 行的风险**（实测最长 es 标签 38 字符 ≈ 239px → 2 行）。

**⑤ 实测基线（30 条产品无关；信任条 4 项 × 5 语，v8 复核）**

| # | en | es | ar | ja | ko |
|---|---|---|---|---|---|
| 0 | 34 | 38 | 30 | 8 | 13 |
| 1 | 17 | 25 | 20 | 6 | 7 |
| 2 | 30 | 34 | 25 | 9 | 11 |
| 3 | 13 | 19 | 10 | 4 | 5 |

（单位：字符数。**注意这是字符数不是宽度**——判断折行请按 ① 的口径换算。）

**en / es / ar 的第 0、2 项今天就已经折 2 行**，只有 ja / ko 四项全单行。**2 行是本组件的常态，不是异常。**

**⑥ 不要放宽 `max-width`（v8 记录的设计判断）**

放宽到 28ch（≈216px）**救不了已经折 2 行的第 0、2 项**（es 38 / 34 字符 ≈ 239 / 214px），只会把 es 从「3 单行 + 1 两行」变成「2 单行 + 2 两行」，**参差反而更明显**；且 `22ch` 的作用是**限制行宽**（14px 说明文字 ≈ 26 字符/行），放宽会削弱这个约束。**若将来确需放宽，先复核五语全部 4 项的渲染宽度，而不是只看某一项。**

**⑦ 一条邻接约束（value 侧，不属本条）**

`value` 若折行会打破「四个 label 首行同 y」的对齐。当前 4 项 `value` 全为 `[TBD]` chip（24px，在 40px 容器内垂直居中）不会折行；**但 `site.facts` 回填后需复核 value 是否单行**——尤其在 640–1023px 的 ~130px 列里，32px 字号装 `50,000 t` 这类较长值可能折 2 行。**这属数据回填时的复核项，与本条的 label 宽度约束互不冲突。**

**about 页的 facts 区块（6 项）** 复用同一组件，布局为 3×2 网格（桌面）/ 2×3（平板）/ 1×6（移动）。

### 7.18 文档下载区块

**两种形态**：`documents[]` 非空 → 形态 A（文件列表）；`documents[]` 为空 → 形态 B（按需提供说明）。**两者互斥，不同时出现。** 当前 `products.json` 的 30 条 `documents[]` 全为空数组，故现网形态为 B；客户已提供 28 个产品的 COA 规格数据与 SDS（`content/source/product-technical-documentation-en.md`），一旦写入 `products.json` 即切换为形态 A。

#### 形态 A · 有文件（`documents[]` 非空）

**布局**：桌面 3 列（每列约 279px，与行业卡同栅格）；平板 2 列；移动 1 列。每个文件一张卡，卡片规格同 §7.5（底 `--color-bg`、边框 1px `--color-border`、圆角 4px、内边距 24/20/16px、**无阴影**）。

**单卡内部结构（从上到下）**：

| 顺序 | 元素 | 规格 |
|---|---|---|
| 1 | 文件类型图标 | 32×32px 文档图标（§11.5-B 的 `coa` / `msds` / `tds`），色 `--color-brand`，`aria-hidden="true"` |
| 2 | 文件类型名 | `documents.coa` / `documents.msds` / `documents.tds`（H4 19px/600，色 `--color-text`）。**不是链接**，仅作标题 |
| 3 | 文件名 | `--text-small` 14px，色 `--color-text-2`，`--font-mono`，`word-break: break-all`（长文件名不断行会撑破卡片），最多 2 行（超出省略号 + `title` 属性不用于承载信息，仅作辅助） |
| 4 | 元数据行 | 一行 inline 元素，间距 8px，垂直居中：① **文件类型标签**（中性 chip，24px 高，13px/500，大写：`PDF` / `HTML`）② **语言标签**（中性 chip：`documents[].lang`，如 `EN`）③ **文件大小**（`--text-caption` 12px，色 `--color-text-3`，如 `248 KB`） |
| 5 | 更新时间 | `--text-caption` 12px，色 `--color-text-3`，格式 `Updated 2026-12`（ISO 8601 的年月，**不本地化日期格式**，避免五语维护 5 套日期规则；年份与月份用数字，月份不写文字） |
| 6 | 文件状态标签（**条件渲染**） | 见下方「文件状态」 |
| 7 | 下载按钮 | **次按钮** 44px 高，宽度 100%，inline-start 侧 16px 下载图标 + 文案。整卡不作为链接（卡片内已有按钮，避免嵌套交互区） |

**下载按钮的无障碍要求（硬项）**：

| 项 | 要求 |
|---|---|
| 元素 | `<a href="{url}" download="{filename}">`，**不用** `<button>`（无 JS 也要能下载） |
| `aria-label` | **必须包含文件类型名 + 文件名 + 文件格式**，例如 `aria-label="Download COA — Certificate of Analysis, calcium-formate-coa.pdf (PDF, 248 KB)"`。**禁止**只写「下载」/ `Download` / `下载此文件`——读屏用户无法从一串「下载」中分辨出是哪个文件 |
| 可见文案 | `documents.coa` 对应的短名（如 `Download COA`），由 content-strategist 提供键（见 §13 O13）；可见文案与 `aria-label` 不必相同，但 `aria-label` 必须以可见文案开头或包含它（WCAG 2.5.3 Label in Name） |
| 可点击区 | 44px 高 × 卡片内宽（≥ 44×44px ✅） |
| 焦点态 | 2px `--color-focus` 环，offset 2px |
| hover | 底 `--color-brand-tint`，边框 `--color-brand` |
| 新窗口 | **不**加 `target="_blank"`（下载不需要新窗口；加了会让读屏播报「在新窗口打开」而实际不打开） |
| 外链图标 | 不加 `external` 图标（同域文件，不是外链） |
| 死链保护 | `url` 为空串 / 占位 / 非根绝对路径 → **该条 `documents[]` 元素整条不渲染**，且不计入计数 |

**文件状态标签（条件渲染，来自素材 §3.2 / §3.3 的合规要求）**：

`content/source/product-technical-documentation-en.md` 的发布前清单明确写着：COA 的「Typical result」列必须替换为客户自己的批次或第三方实验室数据；SDS 是「参考模板，必须补全公司信息并由合格安全专业人员审核后才能提供给客户」。因此**设计上必须能表达「这份文件还不是最终版」**，否则页面会构成「以模板冒充正式文件」的合规风险（与本站「严禁编造事实」的底线冲突）。

| 状态 | 触发条件 | 标签 | 视觉 |
|---|---|---|---|
| 正式 | `documents[].status === "final"`（或字段缺省且构建判定为已审核） | 无标签（不渲染） | — |
| 参考模板 / 待补全 | `documents[].status === "template"` | 警告 chip：`--color-warning-bg` 底 + `--color-warning` 字（5.39:1）+ 20px ⚠ 图标，文案如 `Reference template — company details to be completed` | 卡片边框同时改为 1px `--color-warning-border` `#E8CE9B`，让整张卡在列表里可被扫出来 |
| 不可用 | `documents[].status === "withdrawn"` | **整条不渲染**（不出现「已撤回」的文件，避免采购下载到过期文件） | — |

> 状态标签的文案键需 content-strategist 补齐（见 §13 O13）。**在 `status` 字段落地前，形态 A 一律按「参考模板」渲染**——宁可保守，不可把模板当正式文件发出去。

**形态 A 的整块上方说明**：H2 `documents.h2` 之后、卡片之前，渲染一行 `--text-small` 14px、色 `--color-text-3` 的说明（文案键待补，见 §13 O13），说明这些文件的性质与适用范围。若全部文件均为「参考模板」状态，该说明**必须**出现且不可折叠。

#### 形态 B · 无文件（`documents[]` 为空，**当前状态**）

| 项 | 规格 |
|---|---|
| 下载链接 | **不渲染任何下载链接**（不制造死链） |
| 呈现 | 一段说明：`documents.available_on_request`（`--text-body` 16px，色 `--color-text-2`），前加 20px info 图标，底 `--color-surface`，边框 1px `--color-border`，圆角 4px，内边距 16px 20px |
| 禁止 | 「暂无文件」「敬请期待」「即将上传」这类暗示性文案（文案由 content-strategist 提供，设计只负责不制造死链） |
| 与形态 A 的切换 | 同一区块位置、同一 H2，切换时不产生额外空白（区块上下间距不变） |

#### 质量页的 documents 区块（不变）

3 项说明（`quality.documents.items[]`，title + text），用 3 列卡片（桌面）/ 1 列（移动），**不含下载链接**（`site.certifications` 为空，无证书可下）。

#### 跨形态的共同规则

| 项 | 要求 |
|---|---|
| 图标 | 文档图标一律 `--color-brand` 描边、不填色（§11.2），`aria-hidden="true"` |
| 计数 | 形态 A 显示文件数（`{{count}} documents`，键待补）；形态 B 不显示计数 |
| RTL | 文件名 `--font-mono` + `dir="ltr"` + `unicode-bidi: isolate`（§9.3）；元数据行随 dir 自动翻转 |
| 移动端 | 卡片单列；下载按钮 100% 宽；文件名允许 3 行 |
| `prefers-reduced-motion` | 无动效 |

### 7.19 `is-tbd` 占位样式（关键组件）

**设计目标**：① 一眼可辨认「这是待填数据」② 正式上线时（`flags.show_tbd_placeholder = false`）该 class 不存在，页面不残留任何痕迹 ③ 占位模式下页面不显得坏掉。

#### v2 配色决策：**保留琥珀，但归入 warning 语义族（不新增色相）**

| 候选 | 结论 | 理由 |
|---|---|---|
| **A · 保留琥珀，统一到 `--color-warning` 族** | ✅ **采用** | ① 「数据待确认」本质就是一个 warning 状态，归入 warning 族是语义正确的；② 琥珀（色相 39°）与新的青绿强调色（175°）相差 **136°**，是全站区分度最高的一对，占位标记在 30 行表格里会非常醒目——这正是占位模式要的；③ **不新增任何色相**：`--color-warning` / `--color-warning-bg` 本来就在调色板里（v1 时琥珀同时兼任强调与警告，v2 只是把它退回纯语义角色），所以「深蓝 + 青绿 + 四个语义色」的结构与 v1 完全一致 |
| B · 改用中性灰虚线 | ❌ 不采用 | ① 灰色在通用 UI 语义里是「禁用 / 空值」，不是「待填」——30 行表格里一片灰 chip 会被读成「这些数据不可用」，比琥珀更糟；② 灰色已被 `--color-disabled-text` `#8A98A6` 占用，语义冲突；③ 「待填」是一个**需要被注意**的状态，用中性色会降低可见度，与「占位模式要明显可辨认」的硬约束冲突 |
| C · 改用青绿（accent） | ❌ 不采用 | ① 会让「待填数据」与「关键数字 / 强调」同色，占位模式下 30 行表格全是强调色，视觉噪音极大；② 强调色一旦兼任状态标记，「唯一强调色」原则失效；③ 与「强调色不得用于任何状态标记」的规则（§3.5）直接冲突 |

**因此：`is-tbd` 是语义色（warning 族），不得用于任何强调用途；青绿强调色也不得用于 `[TBD]` 或任何状态标记。** 这条边界在 §3.5 与 §12.1 的 token 注释里各写一次，防止前端顺手复用。

#### 规格（v2）

```css
.is-tbd {
  display: inline-flex;
  align-items: center;
  height: 22px;                    /* 行内 22px，独立 chip 24px */
  padding: 0 6px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1;
  letter-spacing: 0;
  font-weight: 500;
  color: var(--color-warning);          /* #8A5A00，对 #FDF3E2 = 5.39:1 */
  background-color: var(--color-warning-bg);   /* #FDF3E2 */
  border: 1px dashed var(--color-tbd-border);  /* #C9A227 */
  border-radius: var(--radius-sm);      /* 2px */
  white-space: nowrap;
  vertical-align: middle;
}
```

> **v2 变更**：文字色由 `#7A5B00`（5.74:1）统一为 `--color-warning` `#8A5A00`（**5.39:1**，仍高于 4.5:1），底色与虚线边框不变。这样「is-tbd 属于 warning 族」在 token 层面是字面成立的，调色板里少一个色值。`--color-tbd-border` `#C9A227` 是唯一的例外色值（虚线「占位」语义的载体），它**只**用于这一处，装饰性（对白 2.42:1），不承载信息——信息由文字 + 底色承担。

**为什么这样设计（逐条理由）**：

| 决策 | 理由 |
|---|---|
| 虚线边框 + 琥珀底 | 「虚线」在通用 UI 语义里就是「占位 / 待填」，不需要额外解释；琥珀底与 warning Alert 同族，访客会自然建立「琥珀 = 需要注意的东西」的联想 |
| 归入 warning 族而非强调色 | 见上方决策表。**这是 v2 最重要的一条边界**：状态色与强调色必须分家，否则「唯一强调色」原则会在占位模式下失效 |
| 等宽字体 | `[TBD]` 是机器标记（content-plan §0.3 明确），等宽字体把它与真实数据（也用等宽）区分开的**同时**保持宽度稳定；与 CAS / HS 的等宽风格一致，不显突兀 |
| 13px（比正文小 3px） | 避免 `[TBD]` 在表格里比真实数据更抢眼；它不是数据，是标记 |
| 不用删除线 | 删除线会让人以为「这个值被否决了」，与「待填」语义冲突 |
| 不用红色 | 红色 = 错误。`[TBD]` 不是错误，是「还没填」。用红色会让占位模式下的页面看起来像报错页 |
| `white-space: nowrap` | 防止 `[TBD]` 被拆成 `[TB` / `D]` |
| 无图标 | 加图标会让 30 行表格里出现 30 个重复图标，视觉噪音远大于信息量 |
| 不加 `title` / tooltip | 悬停提示在移动端不可用，且会遮挡数据 |

**不同上下文中的尺寸**：

| 上下文 | 高度 | 字号 |
|---|---|---|
| 表格单元格（MOQ / 规格值） | 22px | 13px |
| 属性速览（详情页 9 项 + HS 条件项） | 24px | 13px |
| trust strip / about facts 的 value 位 | 24px（容器 `min-height: 40px`，垂直居中） | 14px |
| 正文句子里出现的 `[TBD]` | 22px，`vertical-align: middle` | 13px |

**占位模式页面提示条（默认不做，理由如下）**：当页面内存在 `is-tbd` 时在页头下方加一条「本页部分数据待确认」的提示条。**默认不实现**，理由：① 该提示条只在占位期存在，会让正式版与预览版长得不一样，增加验收成本 ② `reports/tbd-report.txt` 已承担「哪里还没填」的告知职责 ③ 提示条占首屏 40px，削弱首屏的 10 秒判断目标。如主理人要求做，见 §13 开放问题 O3。

**必须遵守的渲染规则**：`is-tbd` class 加在**包裹 `[TBD]` 文本的元素**上（`<span class="is-tbd">[TBD]</span>`），**不要**加在父容器（`<td>` / `<dd>`）上——否则整格变琥珀底，30 行表格会变成一片琥珀色。

### 7.20 键值表（属性速览）· v4 九项

产品详情页的「关键属性速览」**9 项 + HS 条件项**（site-spec §3.3 区块 3）：**外观 / 等级 / CAS / HS 编码（条件）/ 化学式 / 分子量 / 依据标准 / MOQ / 包装 / 保质期**。

**渲染顺序固定**（HS 放在 CAS 之后，两个都是编号类标识，采购会连着看）：外观 → 等级 → CAS → HS（条件）→ 化学式 → 分子量 → 依据标准 → MOQ → 包装 → 保质期。**HS 隐藏时不留空位**——网格自动回流，不占第 4 格。

| 项 | 值 |
|---|---|
| 布局 · 桌面 ≥1024px | **4 列**；9 项 → 4 + 4 + 1（末行 1 项 + 3 个空位）；HS 显示时 10 项 → 4 + 4 + 2 |
| 布局 · 平板 640–1023px | **3 列**（v4 由 4 列改为 3 列）；9 项 → 3 + 3 + 3 正好填满；HS 显示时 10 项 → 3 + 3 + 3 + 1。理由：平板内容宽 600px，4 列时每列仅 150px，93 字符的「依据标准」会折 5 行；3 列每列 200px 折 3 行 |
| 布局 · 移动 <640px | **2 列**；9 项 → 5 行（末行 1 项）；HS 显示时 10 项 → 5 行正好填满 |
| 每项结构 | 标签（`--text-label` 13px/600，色 `--color-text-3`，大写仅拉丁语，前加 16px 属性图标）+ 值 |
| 值 · 默认 | `--text-body` 16px/600，色 `--color-text` |
| 项间距 | 上下 24px，左右 24px（桌面）/ 20px（平板）/ 16px（移动） |
| 分隔 | 每项底部 1px `--color-border`（不是完整卡片框，避免 9–10 个框的噪音） |
| 容器 | 底 `--color-surface`，圆角 4px，内边距 24px（桌面）/ 20px（平板）/ 16px（移动） |
| 对齐 | 网格 `align-items: start`（标签与值顶对齐；值折 2–3 行时标签不居中漂浮） |
| 值区最小高度 | 24px（`[TBD]` chip 与真实值高度一致，网格不跳） |

#### 7.20.0 属性标签的来源与回退链（v6 补齐，D14）

**规则（与 site-spec §5.5.5 / §5.5.6 一致）**：属性速览每一项的**标签文案**按以下顺序取值，命中即止：

```
product.<slug>.attributes.<key>   →   products.attributes.<key>   →   （无则构建失败）
        本键优先（per-product 覆盖）          全局回退（10 键）
```

- `products.attributes` 是**全局键，固定 10 个**：`appearance` `grade` `cas` `hs_code` `formula` `molecular_weight` `standard` `moq` `packaging` `shelf_life`。
- `product.<slug>.attributes` 是**可选的 per-product 覆盖**，键不固定（只写要覆盖的那几个）。
- **值**（不是标签）来自 `products.json` 的对应字段，见 §7.20.1 的「数据来源」列——**标签走语言包，值走数据文件，两条链不要混**。

**实测状态（30 条，v6 复核）**

| 项 | 实测 |
|---|---|
| `products.attributes` | **10 键齐全**（含 v4 新增的 `formula` / `molecular_weight` / `standard`） |
| `product.<slug>.attributes` | **30/30 条都存在，且键集完全一致（7 键）**：`appearance` `grade` `cas` `hs_code` `moq` `packaging` `shelf_life` |
| 两者的值是否一致 | **30/30 完全一致**（当前覆盖是冗余的，值等于全局值） |

> ⚠️ **前端必须实现回退，否则会渲染出裸键名**：30 条的 `product.<slug>.attributes` **都只有 7 键，没有 `formula` / `molecular_weight` / `standard`**。若只读 per-product 键而不回退到 `products.attributes`，这三项的标签会取不到值——表现为**标签为空或漏成键名**（`Chemical formula` 变成 `formula` 或空白）。这三项恰恰是 v4 新增、采购最关心的字段。
>
> **不要因为「值都一致」就省掉回退链**：per-product 覆盖是给未来留的能力（某个产品要用不同叫法时只改一处），现在冗余不代表可以短路。

**构建期校验建议（属构建侧，非设计决策）**：断言 `products.attributes` 的 10 键齐全（site-spec V38 已有此阻断）；per-product 覆盖键必须是 10 键的子集，出现未知键即 warning（否则拼错键名会静默失效）。

#### 7.20.1 每一项的值样式（v4 新增，逐项定死）

| 项 | 字体 | 方向 | 换行 | 数据来源 |
|---|---|---|---|---|
| 外观 | 16px/600 `--color-text` | 跟随语言 | 最多 **2 行**（最长枚举如 `Dark red-brown to black micro-granules or powder`） | `dict.appearance[appearance]` |
| 等级 | 主等级 16px/600；**其余等级为 §7.13 chip**（24px 高、13px）追加在主等级后，chip 间 8px | 跟随语言 | 主等级不换行；chip 组 `flex-wrap: wrap` | `dict.grade[grades[i]]`，`grades[0]` 为主等级。**1–4 个等级，9/30 产品为多等级** |
| CAS No. | `--font-mono` 15px | `dir="ltr"` + `unicode-bidi: isolate` | **允许在 ` / ` 处换行，最多 2 行**（实测最长 34 字符：`7784-24-9 / 10043-67-1 (anhydrous)`）；**不 `nowrap`** | `products.json` 的 `cas`（非翻译字段） |
| HS Code（**条件**） | `--font-mono` 15px | `dir="ltr"` + `isolate` + `nowrap`（`2836.30` 很短） | 不换行 | `hs_code`；**`hsColumnVisible = false` 时整项不渲染**（不留空位） |
| 化学式 | `--font-mono` 15px | **整体** `dir="ltr"` + `isolate`（含 `<sub>`，规则见 §7.7.6） | 最多 2 行（实测最长 16 字符：`Alₙ(OH)ₘCl₍₃ₙ₋ₘ₎`） | `formula`（非翻译字段，Unicode 下标由构建期转 `<sub>`） |
| 分子量 | `--font-mono` 15px + `tabular-nums` | `dir="ltr"` + `isolate` | 最多 2 行（实测最长 26 字符：`Polymeric — not applicable`；另有 `111.0 / 147.0`、`435.2 (nominal)` 等写法） | `molecular_weight`（非翻译字段，**按原文保留为字符串，不转数字**） |
| 依据标准 | **`--text-small` 14px 非等宽**（不用 `--font-mono`），色 `--color-text` | `dir="ltr"` + `isolate` | 允许换行：**桌面最多 3 行 / 平板 4 行 / 移动 5 行** + `overflow-wrap: break-word`；**不 `nowrap`** | `standard`（非翻译字段）。实测最长 93 字符 `Enterprise standard; EU Fertilising Products Regulation (EU) 2019/1009 chelated micronutrient`；另有 `GB/T 13940 · GB/T 17514 · GB/T 31246` 这类多编号并列 |
| MOQ | `[TBD]` chip（§7.19） | — | 不换行 | `moq`（当前全为 `[TBD]`） |
| 包装 | 16px/600 | 跟随语言 | 最多 **3 行** | **`product.<slug>.packaging_detail`（完整描述）**，不是产品表用的短文案 `packaging`（≤40 字符）。v1 未区分这两者，v4 修正 |
| 保质期 | 16px/600 | 跟随语言 | 最多 2 行（最长 47 字符） | `product.<slug>.shelf_life` 本地化覆盖 → 缺省回退 `products.json` 的 `shelf_life` |

**为什么 CAS / 依据标准允许换行、HS 不允许**：HS 是 6–8 位的纯数字串，任何位置断开都读不出来；CAS 多值用 ` / ` 分隔，` / ` 本身就是语义分隔符，在此处换行不损失信息；依据标准是多个编号的并列列表（` · ` 分隔）或一段英文叙述，强制单行会把 258px 的格子撑成横向滚动。

**为什么「依据标准」不用等宽字体（v4 判定）**：它的值 frequently 是英文叙述而非纯编号（`Enterprise standard; EU Fertilising Products Regulation (EU) 2019/1009 chelated micronutrient`），等宽字体在 258px 列宽下只有约 30 字符/行、93 字符要折 4 行；14px 非等宽约 36 字符/行、折 3 行。**标准号本身仍需 `dir="ltr"` + `isolate`**，只是不换字体。

**为什么不给「依据标准」跨两列（`grid-column: span 2`）**：它排在第 7 位，跨列会在网格里留下空洞（桌面 4 列时第 3 行剩 1 格放不下 2 格的项），要么用 `grid-auto-flow: dense` 补洞——而 dense 会让**视觉顺序偏离 DOM 顺序**，与 WCAG 1.3.2（有意义序列）冲突。**接受它折 3 行**，比制造空洞或打乱顺序都便宜。

#### 7.20.2 新增的 3 个属性图标（v4 补充）

现有 §11.5 的属性图标是 7 个（`appearance` / `grade` / `cas` / `hs_code` / `moq` / `packaging` / `shelf_life`）。**新增 3 个**，规格与现有一致：`viewBox="0 0 16 16"`、描边 `1.25`、`fill: none`、`stroke="currentColor"`、渲染 16px、色 `--color-text-3`。

| 键 | 属性 | 图形描述 | 为什么这样画 |
|---|---|---|---|
| `formula` | 化学式 | 六边形轮廓 + 内部一条 45° 短斜线 + 斜线末端一个 1.5px 圆点（键角示意） | **不画任何具体原子或数字**——画错化学式比不画更糟（§11.5 H 已排除分子结构式）。六边形沿用 M3 母题，与其他属性图标同族 |
| `molecular_weight` | 分子量 | 天平：一条横梁 + 中心支点三角 + 两侧各一个 3px 浅弧托盘 | 天平是「称量」的通用符号，不涉及具体数值，也不会与 `moq` 的箱子图标混淆 |
| `standard` | 依据标准 | 文档轮廓（右上折角）+ 内部一条粗横线（编号行） | 与 §11.5 B 的 32×32 文档图标同族，但 16×16 版本只保留「文档 + 一行编号」，不画对勾 / 菱形 / 折线 |

> **§11.5 的属性图标清单已同步为 ×10（v5 完成）**，本节描述与 §11.5 C 段一致。三个新图标的规格与现有 7 个完全相同，前端不要另起一套。

### 7.21 行业锚点导航（产品中心页）

| 项 | 值 |
|---|---|
| 位置 | 页面导语下方 32px，7 张表格之上 |
| 布局 | 桌面：横向 7 个锚点链接；平板：横向换行（`flex-wrap`）；移动：2 列 × 4 行网格（**不横向滚动**） |
| 每项 | 高 44px，padding `0 16px`，`--text-small` 14px/600，色 `--color-brand`，底 `--color-surface`，圆角 4px；hover 底 `--color-brand-tint`；当前项底 `--color-brand` 字白 |
| 计数 | 每项末尾显示产品数（`5`），`--text-caption` 12px，色 `--color-text-3` |
| 零 JS 可用 | 纯锚点 `<a href="#industry-feed-additives">`；JS 增强（F19，P1）时加 `aria-current` 高亮当前可视区块 |
| 标签文案 | `products.industry_nav_label` = `Filter by industry`（en）。文案说的是「Filter」但实现是锚点跳转，语义不符；设计按「锚点跳转」实现，文案差异见 §13 开放问题 O4 |

### 7.22 空态 / 404

| 场景 | 呈现 |
|---|---|
| 404 页 | 居中单列（最大宽度 560px）：480×320 抽象图形（§11.6 M5）+ `notfound.h1`（`--text-h1`）+ `notfound.text`（`--text-lead`）+ 主按钮 `notfound.back_home`（→ `/`）+ 语言入口（`notfound.lang_links_label` + 5 个语言首页链接，每项 44px 高，带 `lang`）。**不渲染** canonical / hreflang / JSON-LD |
| 某行业无产品（数据异常，当前不触发） | 该行业分组只渲染 H2 + 一句「暂无产品」（文案需 content-strategist 补键，见 §13 O5）+ 该行业 CTA。**不渲染空表格**（空表格边框会显得像坏掉） |
| 认证区块为空（**当前状态**） | 质量页 `quality.certifications` 区块**整块不渲染**。设计上要保证：H1 + 导语之后直接是「质检流程」H2，间距正常（96px），不出现空白洞。**不得**渲染「暂无认证」的占位卡片——那会暗示「应该有认证但没有」 |
| 规格表为空（`specs[]` 为空数组） | 详情页规格表区块整块不渲染，属性速览与「应用场景」之间的间距正常收拢 |
| 相关产品不足 4 条 | 只渲染实际条数（1–4 条），卡片网格左对齐，不居中、不补空位 |
| 行业 FAQ 缺省 | 整块不渲染（site-spec §3.2 第 6 项） |

### 7.23 采购流程步骤条（首页 5 步 / 详情页 5 步）

| 项 | 值 |
|---|---|
| 布局 | 桌面：5 列横排（每步一个单元，无边框，靠序号与连接线组织）；平板：3+2；移动：1 列纵向时间轴 |
| 序号 | 32×32px 圆（`border: 1.5px solid var(--color-brand)`，字 `--color-brand` `--text-label` 13px/700，底 `--color-bg`）；`aria-hidden="true"`（步骤顺序由 `<ol>` 表达） |
| 连接线 | 桌面：序号之间 1px `--color-border` 横线（`aria-hidden`）；移动：序号左侧 1px 竖线 |
| 标题 | `--text-h4` 19px/600，色 `--color-text`，与序号间距 16px（桌面为上下 16px） |
| 正文 | `--text-small` 14px/1.6，色 `--color-text-2`，与标题间距 8px |
| 结构 | `<ol>`，每项 `<li>`；标题用 `<h3>`（在 H2 之下，层级正确） |
| 图标 | **不加图标**（5 步 × 5 个图标 = 25 个图标，噪音大于信息；序号已足够） |
| RTL | 横排方向自动翻转；连接线用逻辑属性 |

### 7.24 所属行业 chip 组（产品详情页）· v5 新增

**位置**：产品详情页 H1 与摘要之下、关键属性速览之上（site-spec §3.3 区块 2）。**只出现在产品详情页**，其他页面不使用。

**语义**：告诉访客「这个产品属于哪些行业」，每个 chip 是指向对应行业页的链接。**主行业（`industries[0]`）排在首位并带 `aria-current`**，其余行业按 `industries[]` 原顺序追加。1–3 个 chip（实测 30 条中 **23 条为多行业**）。

#### 7.24.1 结构与无障碍

```html
<nav class="industry-chips" aria-label="Industries">
  <ul class="industry-chips__list">
    <li><a class="chip chip--link is-current" href="/industries/food-additives/" aria-current="true">Food Additives</a></li>
    <li><a class="chip chip--link" href="/industries/industrial-manufacturing/">Industrial Manufacturing</a></li>
  </ul>
</nav>
```

| 项 | 值 | 理由 |
|---|---|---|
| 容器 | `<nav>` + `aria-label` 取 **`nav.industries`**（en `Industries` / ar `القطاعات`）。**不要**用 `aria-labelledby` 指向可见标题——这一组没有可见标题 | 读屏用户需要知道这组链接是什么；`nav` 地标 + 名称是最轻的方案 |
| 列表 | `<ul>` / `<li>`，**不要**用 `<div>` 平铺 | 读屏会播报「列表 2 项」，用户能预判数量 |
| `aria-current` | 主行业 chip 写 `aria-current="true"`（**不是** `page`——它不是当前页，只是「本产品的主行业」） | `aria-current="page"` 会让读屏误报「当前页」 |
| chip 文案 | `industry.<slug>.name`（五语）；**不截断**（es 最长 `Aditivos para alimentación animal` 33 字符） | 行业名是导航线索，截断等于给错信息 |
| 图标 | **不加图标**（chip 已有边框与底色，再加 16px 图标会让 24px 高的 chip 拥挤） | §7.13 的 chip 一律无图标 |
| 键盘 | chip 是原生 `<a>`，Tab 顺序跟随 DOM；**不写 `tabindex`**；不实现 roving tabindex | 1–3 个链接不需要方向键导航 |
| 焦点可见性 | `:focus-visible`：2px `--color-focus` 环，`outline-offset: 2px`（与 §10.2 全站一致） | — |
| 跳过 | 不加 skip link（页头已有 skip to content） | — |

#### 7.24.2 视觉与状态

| 状态 | 底 | 字 | 边框 | 其他 |
|---|---|---|---|---|
| 默认 | `--color-surface` | `--color-brand`（配 surface **10.47:1**） | 1px `--color-border-strong`（配 surface **3.95:1**，满足 WCAG 1.4.11 控件边界 ≥3:1） | 高 24px，padding `0 10px`，`--text-label` 13px/600，圆角 `--radius-sm` 2px，`white-space: nowrap` |
| hover | `--color-brand-tint` | `--color-brand`（配 brand-tint **9.78:1**） | 1px `--color-brand` | 下划线（`text-decoration: underline; text-underline-offset: 3px`） |
| active | `#DCE6F0` | `--color-brand` | 1px `--color-brand` | 无位移 |
| focus-visible | 同 hover | 同 hover | 同 hover | 2px `--color-focus` 环，offset 2px |
| **主行业（`is-current`）** | `--color-brand-tint` | `--color-brand`（**9.78:1**） | 1px `--color-brand` | 底色与边框**同时**变化，不单靠颜色表达「主行业」（§10.7）；`aria-current="true"` |
| visited | **不区分**（`a:visited` 不写样式） | — | — | 行业页不是「已读内容」，区分 visited 只会制造噪音 |

**为什么主行业用 `--color-brand-tint` 而不是 `--color-brand` 反白**：反白 chip（底 `#123C63` 字白）会与页面主 CTA 按钮（§7.1 primary）抢视觉重量，把一个辅助导航元素提到与「询价」同级。`--color-brand-tint` 底 + `--color-brand` 字（9.78:1）已足够区分，且仍在两色系内。

**为什么不用强调色**：§3.6 与 v2 边界——`--color-accent` 只用于「关键数字 / 强调下划线 / 当前态指示 / 强调 chip」四类位置；行业 chip 是导航，不是强调。**主行业 chip 不得用 `--color-accent`**。

#### 7.24.3 布局与换行（含 44×44px 点击区）

| 项 | 值 |
|---|---|
| 容器宽度 | 与摘要同宽：`--container-prose` **720px**（chip 组不撑满 1152px，否则 3 个 chip 会散在一条 1152px 的行上、彼此失去关联） |
| 排列 | `display: flex; flex-wrap: wrap;` **`column-gap: 8px; row-gap: 20px;`** `align-items: center` |
| 与摘要间距 | 上 16px（紧贴摘要），下 0（属性速览区块自带 48px 区块间距） |
| 最小点击区 | **44×44px**。chip 视觉高 24px，用 `position: relative` + `::after { content: ""; position: absolute; inset: -10px 0; }` 把可点击区撑到 **44px 高**、宽度保持 chip 自身宽度（**不横向扩展**，避免与相邻 chip 的点击区重叠） |
| 为什么 `row-gap` 是 20px 而不是 8px | 点击区上下各外扩 10px，两个上下相邻 chip 的点击区会重叠 12px（8px 间距下），点下排 chip 的上沿会误触上排 chip。**行距 20px = 10 + 10，保证点击区不重叠**。列距 8px 安全，因为点击区不横向外扩 |
| 桌面 / 平板 | 单行放得下就单行；放不下自动换行（es 3 个 chip 约 766px > 720px → 换 2 行） |
| 移动 <640px | 容器 288px；chip 不换行（§7.13 `white-space: nowrap`），因此**每个长 chip 独占一行**（es 33 字符 chip 约 251px ≤ 288px ✅）；3 个行业 = 3 行，行距 20px |

**移动端 3 行 chip 是否过高**：3 × 24px + 2 × 20px = **112px**。可接受——多行业产品（23/30）的访客需要知道全部行业，而这 112px 位于首屏 H1 之下、属性速览之上，不影响 CTA 路径。

#### 7.24.4 RTL

| 项 | 规则 |
|---|---|
| 排列方向 | flex 自动翻转（主行业 chip 在**右侧**），无需额外规则 |
| 间距 | `column-gap` / `row-gap` 与方向无关，**不要**写 `margin-left / margin-right` |
| 文字 | chip 文案是阿拉伯语行业名（`industry.<slug>.name`），`dir` 跟随 `<html>`；**不写 `dir="ltr"`**（行业名不是编号类内容） |
| 下划线 | `text-underline-offset` 与方向无关 |
| 焦点环 | `outline-offset` 与方向无关 |
| 验收 | ar 页面在 390px 视口下：主行业 chip 在最右；3 个 chip 换行时行距 20px；点击区不重叠 |

#### 7.24.5 CSS（前端照抄）

```css
.industry-chips { max-width: var(--container-prose); margin-block-start: 16px; }
.industry-chips__list {
  display: flex; flex-wrap: wrap; align-items: center;
  column-gap: 8px; row-gap: 20px;          /* row-gap 20px 是为 44px 点击区服务的，不是视觉偏好 */
  list-style: none; margin: 0; padding: 0;
}
.chip--link {
  position: relative;                       /* 为 ::after 点击区扩展 */
  display: inline-flex; align-items: center;
  height: 24px; padding: 0 10px;
  font: var(--text-label); font-weight: 600; white-space: nowrap;
  color: var(--color-brand); background: var(--color-surface);
  border: 1px solid var(--color-border-strong); border-radius: var(--radius-sm);
  text-decoration: none;
}
.chip--link::after { content: ""; position: absolute; inset: -10px 0; }  /* 44px 高点击区，不横向外扩 */
.chip--link:hover,
.chip--link:focus-visible { background: var(--color-brand-tint); border-color: var(--color-brand); text-decoration: underline; text-underline-offset: 3px; }
.chip--link:active { background: #DCE6F0; }
.chip--link:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.chip--link.is-current { background: var(--color-brand-tint); border-color: var(--color-brand); }
```

**三条易错点**：① 忘记 `position: relative`（`::after` 会跑到别处）；② 把点击区写成 `inset: -10px`（**四边都外扩 10px**，会让左右相邻 chip 的点击区重叠 12px）；③ 用 `min-height: 44px` 撑点击区（会把 chip 的视觉高度撑到 44px，破坏 24px 的 chip 规格）。

---

## 8. 关键页面线框与视觉说明

> 区块顺序**严格按 site-spec §3 冻结**，不得增删或调序。
> 每页标注：**视觉重心**（该页第一眼应该落在哪）与 **CTA 位置**。

### 8.1 首页 `/`

**视觉重心：首屏 H1 + 主 CTA。** 10 秒内要回答「这家卖我要的东西、可以询价」。
**CTA 位置：首屏主 CTA（`hero.cta_primary` → `/contact/`）、首屏次 CTA（`hero.cta_secondary` → `/products/`）、底部 CTA 条。**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ [skip link]                                                                │
│ ┌── 页头 72px sticky ───────────────────────────────────────────────────┐  │
│ │ ◆ logo  Home Products Industries About Quality FAQ Contact  🌐EN ▾ [Request a Quote]│
│ └──────────────────────────────────────────────────────────────────────┘  │
├────────────────────────────────────────────────────────────────────────────┤
│  首屏 HERO（底 --color-bg，右侧 5 列抽象晶体图形，不透明度 ≤12%）         │
│  padding-top 96px / padding-bottom 96px                                   │
│                                                                            │
│  ┌── 左 7 列 ───────────────────────────┐  ┌── 右 5 列 ───────────────┐   │
│  │ H1 44px/700                          │  │                          │   │
│  │ Basic chemicals supplied to          │  │   [抽象晶格 + 颗粒点阵]  │   │
│  │ specification, with export           │  │   2400×1200 图形         │   │
│  │ documentation.                       │  │   描边 1px，opacity 8%   │   │
│  │                                      │  │   不压文字               │   │
│  │ 导语 18px/1.7，--color-text-2，       │  │                          │   │
│  │ 最大宽度 640px（实测 en 265 字符     │  │                          │   │
│  │ ≈ 4 行）                             │  │                          │   │
│  │                                      │  │                          │   │
│  │ [Send a product inquiry]（主 48px）  │  │                          │   │
│  │ [Browse the product list]（次 48px） │  │                          │   │
│  └──────────────────────────────────────┘  └──────────────────────────┘   │
│                                                                            │
│  ── trust strip（4 列，上 48px）───────────────────────────────────────   │
│  │ [TBD]      │ [TBD]        │ [TBD]              │ [TBD]            │     │
│  │ Countries  │ Typical lead │ Typical minimum    │ Payment terms    │     │
│  │ and regions│ time         │ order quantity     │                  │     │
│  └────────────┴──────────────┴────────────────────┴──────────────────┘     │
├────────────────────────────────────────────────────────────────────────────┤
│  ② 应用行业（底 --color-surface，padding 96px）                            │
│  H2 Applications by industry（32px/700）                                   │
│  导语（--color-prose 720px，--color-text-2）                               │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐   ← 4 列，gap 24px           │
│  │ ⬡ 图标 │ │ ⬡      │ │ ⬡      │ │ ⬡      │      卡片最小高 200px      │
│  │ Feed   │ │ Food   │ │ Leather│ │ Indus. │      整卡可点击              │
│  │ 一句话 │ │ 一句话 │ │ 一句话 │ │ 一句话 │                              │
│  │ 5 prod.│ │ 5 prod.│ │ 5 prod.│ │ 5 prod.│                              │
│  │ View → │ │ View → │ │ View → │ │ View → │                              │
│  └────────┘ └────────┘ └────────┘ └────────┘                              │
│  ┌────────┐ ┌────────┐ ┌────────┐   ← 第二行 3 个，左对齐                │
│  │ Agric. │ │ Water  │ │ Alum.  │                                          │
│  └────────┘ └────────┘ └────────┘                                          │
│  [See all seven industries]（文字按钮，居中，上 32px）                     │
├────────────────────────────────────────────────────────────────────────────┤
│  ③ 主推产品（底 --color-bg，padding 96px）                                │
│  H2 Representative products + 导语                                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐   ← 3 列 × 2 行 = 6 条            │
│  │ 产品名   │ │ 产品名   │ │ 产品名   │      每卡：产品名（H4 链接）       │
│  │ 摘要 2行 │ │ 摘要     │ │ 摘要     │      + 摘要（--text-small 3 行）  │
│  │ CAS 77-92-9│ │ CAS    │ │ CAS      │      + CAS / 外观 / 等级 三行键值 │
│  │ White cry.│ │        │ │          │      + 「View details」文字按钮    │
│  └──────────┘ └──────────┘ └──────────┘                                   │
│  [See the full product list]（次按钮，居中，上 32px）                     │
├────────────────────────────────────────────────────────────────────────────┤
│  ④ 质量与文件（底 --color-surface，padding 96px）                          │
│  H2 The paperwork your QA and customs teams ask for                        │
│  导语 + 4 项（COA / MSDS / TDS / 发票装箱单提单）                          │
│  桌面：2 列 × 2 行卡片（每卡 32px 文档图标 + 标题 H4 + 正文 small）        │
│  → 视觉重心：这一区块是「文件可信」的落点，卡片底色用 --color-bg 与        │
│    区块底 --color-surface 形成对比                                         │
│  [See how we handle documents]（文字按钮 → /quality/）                     │
├────────────────────────────────────────────────────────────────────────────┤
│  ⑤ 采购流程 5 步（底 --color-bg，padding 96px）                            │
│  H2 How an inquiry becomes a shipment                                      │
│  ① ② ③ ④ ⑤  ← 5 列横排，序号 32px 圆 + 连接线                            │
│  标题 H4 + 正文 small                                                     │
├────────────────────────────────────────────────────────────────────────────┤
│  ⑥ 首页 FAQ 前 3 条（底 --color-surface，padding 96px）                    │
│  H2 Common questions（居中，--container-prose 720px）                     │
│  ▸ Q1（summary 56px 高）                                                   │
│  ▸ Q2                                                                      │
│  ▸ Q3                                                                      │
│  [See all questions]（文字按钮 → /faq/）                                  │
├────────────────────────────────────────────────────────────────────────────┤
│  ⑦ 底部 CTA 条（底 --color-brand，padding 80px）                          │
│  H2 Tell us what you are buying（白字 32px）                               │
│  正文（--color-on-brand-2，18px，最大宽 640px）                            │
│  [Request a quotation]（反白按钮，48px，右对齐）      [抽象晶体 ≤12% 装饰]  │
├────────────────────────────────────────────────────────────────────────────┤
│  页脚（底 --color-brand-strong，padding 64/40px）                          │
│  品牌+tagline │ Navigation 8 项 │ Contact │ Language 5 项                 │
│  ─────────────────────────────────────────────────────                    │
│  © {{year}} {{legal_name}}  ·  legal_note（示例产品线声明，12px，必须可见） │
└────────────────────────────────────────────────────────────────────────────┘
```

**首屏关键尺寸**：H1 44px；导语最大宽 640px；主/次 CTA 间距 12px（横向并排，≥480px）或上下堆叠（<480px，各 100% 宽，间距 12px）；trust strip 上边距 48px。

**首页 FAQ 区块与 FAQ 页的差异**：首页只放 3 条且默认全部折叠（不预展开任何一条，避免首屏外的内容抢占注意力）。

### 8.2 产品中心 `/products/`

**视觉重心：第一张产品表（饲料行业）的表头与第一行产品名。** 采购来这一页是为了扫品类。
**CTA 位置：每行「View details」→ 产品详情；页面底部 CTA 条 → `/contact/`。**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ 页头（72px sticky）                                                        │
├────────────────────────────────────────────────────────────────────────────┤
│ 面包屑：Home / Products（44px 高）                                         │
│ H1 Basic chemical product list（44px）                                     │
│ 导语（--container-prose 720px，18px/1.7，--color-text-2）                  │
│                                                                            │
│ ── 行业锚点导航（导语下 32px）─────────────────────────────────────────    │
│ [Feed 5] [Food 5] [Leather 5] [Industrial 5]                               │
│ [Agriculture 5] [Water 5] [Aluminium 5]      ← 桌面 7 个横排，44px 高       │
│                                                移动 2 列 × 4 行            │
│ ───────────────────────────────────────────────────────────────────────    │
│                                                                            │
│ ② H2 Feed Additives  ·  5 products        ← id="industry-feed-additives"   │
│ ┌──────────────────────────────────────────────────────────────────────┐  │
│ │ Product      │CAS No.│HS Code│Appearance│Grade │MOQ  │Packaging│Details│  │
│ │ (24%)        │(10%)  │(9%)   │(12%)     │(11%) │(9%) │(15%)    │(10%)  │  │
│ ├──────────────┼───────┼───────┼──────────┼──────┼─────┼─────────┼───────┤  │
│ │ Sodium Bicar.│144-55-8│2836.30│White pow.│Feed  │[TBD]│25 kg PP  │[View] │  │
│ │ (Feed Grade) │       │       │          │grade │     │bag       │       │  │
│ ├──────────────┼───────┼───────┼──────────┼──────┼─────┼─────────┼───────┤  │
│ │ ... 5 行，每行最小高 60px                                             │  │
│ └──────────────────────────────────────────────────────────────────────┘  │
│    ↑ 表头 sticky top:72px，底 --color-surface-2，下边框 --color-border-strong│
│                                                                            │
│ （表格间距 48px）                                                          │
│ ② H2 Food Additives · 5 products  + 表格（5 行）                           │
│ ... 依次 7 个行业分组，每组 H2 + 计数 + 表格                               │
│                                                                            │
│ ③ 底部 CTA 条（底 --color-brand，padding 80px）                            │
│ H2 Looking for a grade that is not listed?                                 │
│ 正文 + [Send a specification inquiry]（反白按钮）                          │
├────────────────────────────────────────────────────────────────────────────┤
│ 页脚                                                                      │
└────────────────────────────────────────────────────────────────────────────┘
```

**窄屏（<1024px）变形**：锚点导航变 2 列网格；每张表变卡片（§6.3），卡片内 6 个字段 + 全宽「View details」按钮；H2 + 计数保留在卡片组上方。

**滚动行为**：页头 sticky 72px + 表头 sticky 72px = 滚动时表头紧贴页头下方。表头 `z-index: 10`，页头 `z-index: 100`。

### 8.3 行业详情页 `/industries/<slug>/`

**视觉重心：H1 + 该行业产品表。** 采购来这一页是为了确认「这家供不供我这个行业的东西、供哪些」。
**CTA 位置：底部 CTA 条主按钮「Request a `<行业名>` quote」→ `/contact/?industry=<slug>`；产品表每行「View details」→ 产品详情。**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ 页头                                                                      │
├────────────────────────────────────────────────────────────────────────────┤
│ 面包屑：Home / Industries / Feed Additives                                 │
│                                                                            │
│ H1 Chemicals for animal feed and premixes（44px）                          │
│ 导语（--container-prose 720px，18px/1.7）                                  │
│                                                                            │
│ ── 区块间距 48px ──────────────────────────────────────────────────────    │
│ ③ H2 Typical applications                                                  │
│  ┌──────────────────────────┐ ┌──────────────────────────┐                 │
│  │ H3 Compound feed         │ │ H3 Premix and trace      │   桌面 3 列     │
│  │    formulation           │ │    element blending      │   平板 2 列     │
│  │ 正文 small               │ │ 正文 small               │   移动 1 列     │
│  └──────────────────────────┘ └──────────────────────────┘                 │
│  ┌──────────────────────────┐                                              │
│  │ H3 Ruminant diet         │   ← 3 项，末行左对齐                         │
│  │    buffering             │                                              │
│  └──────────────────────────┘                                              │
│                                                                            │
│ ④ H2 Products for this industry + 导语                                     │
│ ┌── 产品表（同 §8.2，8 列 / 窄屏卡片）─────────────────────────────────┐  │
│ │ 4–5 行该行业产品                                                     │  │
│ └──────────────────────────────────────────────────────────────────────┘  │
│   ↑ 这是本页的视觉重心：表头下边框用 --color-border-strong 加粗暗示          │
│                                                                            │
│ ⑤ H2 Why buyers work with us                                               │
│  3 项，桌面 3 列卡片：H3 标题 + 正文（--text-small）                        │
│  （卡片底 --color-surface，与区块底 --color-bg 区分）                      │
│                                                                            │
│ ⑥ H2 Questions from feed buyers（缺省则整块不渲染）                         │
│  3 条 <details>，--container-prose 720px 居中                               │
│                                                                            │
│ ⑦ 底部 CTA 条                                                              │
│ H2 Send us your premix formula requirements                                │
│ 正文 + [Request a Feed Additives quote]（反白按钮）                        │
├────────────────────────────────────────────────────────────────────────────┤
│ 页脚                                                                      │
└────────────────────────────────────────────────────────────────────────────┘
```

**行业页可选的行业头图**：content-plan §5.2 第 9 项列了「行业页头图 1200×400」。**设计决定：不作为独立区块插入**，理由是 site-spec §3.2 的区块清单里没有它，插入会破坏冻结的区块顺序。改为：把抽象纹理作为 ④ 产品表区块的**背景纹理**（不透明度 ≤ 6%，仅在区块右半侧），不占独立高度。若主理人要求独立头图，需先修订 site-spec §3.2（见 §13 O6）。

### 8.4 产品详情页 `/products/<slug>/` · v4

**视觉重心：H1（产品名）+ 关键属性速览。** 采购与技术评估人核对参数从这里开始。
**CTA 位置：底部 CTA 条主按钮「Request a quote for `<产品名>`」→ `/contact/?product=<slug>`（自动预选下拉项）。**
**区块顺序严格按 site-spec §3.3（9 个区块），不得增删或调序。** 示例数据取自 `citric-acid-monohydrate`（真实数据）。

```
┌────────────────────────────────────────────────────────────────────────────┐
│ 页头                                                                      │
├────────────────────────────────────────────────────────────────────────────┤
│ ① 面包屑：Home / Products / Food Additives / Citric Acid Monohydrate      │
│                                                                            │
│ ② H1 Citric Acid Monohydrate（44px/700）                                   │
│    摘要（--text-lead 18px，--color-text-2，--container-prose 720px）       │
│    所属行业 chip 组（v4 补，site-spec §3.3 区块 2）：                       │
│    [Food Additives ●主行业] [Industrial Manufacturing]                    │
│    ↑ chip 24px 高、13px，指向对应行业页；主行业（industries[0]）在前并带    │
│      aria-current；chip 组的无障碍标签取 nav.industries                     │
│                                                                            │
│ ── 48px ───────────────────────────────────────────────────────────────    │
│ ③ 关键属性速览（底 --color-surface，圆角 4px，内边距 24px）· 9 项          │
│  桌面 4 列 × 3 行（4 + 4 + 1）；HS 隐藏时不留空位；平板 3 列；移动 2 列     │
│  ┌────────────┬────────────┬────────────┬────────────┐                    │
│  │ ◦ APPEARANCE│ ◦ GRADE   │ ◦ CAS NO.  │ ◦ FORMULA │  ← HS 隐藏，第 4 格让给化学式
│  │ Colourless  │ Premium    │ 5949-29-1 /│ C₆H₈O₇·H₂O │                    │
│  │ or white    │ grade      │ 77-92-9    │ (sub 转换) │                    │
│  │ crystals    │            │ (anhydrous)│            │                    │
│  ├────────────┼────────────┼────────────┼────────────┤                    │
│  │ ◦ MOL. WT. │ ◦ STANDARD │ ◦ MOQ      │ ◦ PACKAGING│                    │
│  │ 210.14     │ GB/T 8269.1│ [TBD]      │ 25 kg PP   │                    │
│  │            │ —2025      │            │ woven bag  │                    │
│  │            │            │            │ with PE    │                    │
│  │            │            │            │ liner      │                    │
│  ├────────────┼────────────┼────────────┼────────────┤                    │
│  │ ◦ SHELF LIFE│           │            │            │  ← 末行 1 项 + 3 空位
│  │ 24 months in│           │            │            │                    │
│  │ unopened... │           │            │            │                    │
│  └────────────┴────────────┴────────────┴────────────┘                    │
│  多等级产品（如 2 个等级）：◦ GRADE  Premium grade [Feed grade]            │
│    ↑ 主等级 16px/600，其余等级为 §7.13 chip 追加（9/30 产品为多等级）       │
│                                                                            │
│ ④ H2 Specifications（32px）                                                │
│ ┌── 规格表 1152px（满内容宽）· 三列 32% / 34% / 34% ───────────────────┐  │
│ │ TEST ITEM                    │ SPECIFICATION      │ TEST METHOD      │  │  ← thead 48px
│ ├──────────────────────────────┼────────────────────┼──────────────────┤  │    底 --color-surface-2
│ │ Appearance                   │ Colourless or white│ Visual           │  │    13px/600 --color-text-2
│ │                              │ crystals           │                  │  │    不 sticky
│ │ Citric acid content, g/100 g │      99.5 – 100.5  │ Titration        │  │  ← 数值型 end
│ │ Light transmittance, %       │           ≥ 99.0   │ Spectrophotometric│ │    mono 15px tabular-nums
│ │ Moisture, g/100 g            │        7.5 – 9.0   │ Karl Fischer /   │  │
│ │                              │                    │ loss on drying   │  │  ← 方法 14px --color-text-2
│ │ Easy carbonisable substances │           ≤ 1.0    │ Colour comparison│  │    允许 2 行
│ │                              │                    │ after acid digest│  │
│ │ Sulphated ash, g/100 g       │           ≤ 0.05   │ Gravimetric      │  │
│ │ Chloride, g/100 g            │          ≤ 0.005   │ Turbidimetric    │  │
│ │ …（共 12 行）                                                                │
│ │ Water-insoluble matter       │ Filter membrane    │ Visual           │  │  ← 文本型 start
│ │                              │ essentially unchan…│                  │  │    允许 3 行
│ └─────────────────────────────────────────────────────────────────────┘  │
│   行高最小 48px，vertical-align: top，行间 1px --color-border，无竖线无斑马纹│
│   ⓘ Values are confirmed per grade at quotation; the COA of the shipped    │
│      batch prevails.（--text-small 14px，--color-text-3，表下 16px）        │
│   ↑ 窄屏 <1024px：整表降级为「行内三行块」（检测项 / 限值 / 方法+标签），   │
│     同一份 DOM + display:block + role + data-label，不隐藏方法列（§7.7.3）  │
│                                                                            │
│ ⑤ H2 Applications                                                          │
│  3–5 条 <ul>（--text-body 16px，--color-text-2），列表符号用 6px 圆点      │
│                                                                            │
│ ⑥ H2 Documents                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │ ⓘ COA, MSDS and TDS are provided on request with your quotation.     │  │
│  │    Tell us the format and language your destination requires.        │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│   ↑ documents[] 为空（30 条全为空）：只渲染说明，不渲染任何下载链接         │
│   底 --color-surface，边框 1px --color-border，内边距 16px 20px            │
│                                                                            │
│ ⑦ H2 How ordering works（5 步）                                            │
│  ① Send your specification ② Receive a quotation ③ Confirm the grade       │
│  ④ Production and packing ⑤ Documents and departure                       │
│                                                                            │
│ ⑧ H2 Related products（最多 4 条）                                         │
│  筛选：与本产品 industries[] 有任一交集的其他 published 产品，              │
│        按「共同行业数降序 → order 升序」取前 4，排除自身；无交集时不渲染    │
│  4 列卡片（桌面）/ 2 列（平板）/ 1 列（移动）                              │
│  每卡：产品名（H4 链接）+ 摘要 2 行 + CAS（mono）                          │
│                                                                            │
│ ⑨ 底部 CTA 条                                                              │
│ H2 Need a quotation for Citric Acid Monohydrate?                           │
│ 正文 + [Request a quote for Citric Acid Monohydrate]（反白按钮）           │
├────────────────────────────────────────────────────────────────────────────┤
│ 页脚                                                                      │
└────────────────────────────────────────────────────────────────────────────┘
```

**v4 对本线框的三处修正（前端最容易照错的地方）**

| # | v1 画法 | v4 画法 | 原因 |
|---|---|---|---|
| 1 | 规格表 **720px 两列**（标签 40% / 值 60%），无表头 | **1152px 三列**（32% / 34% / 34%）+ `<thead>` 三列表头 | §7.7 v3 已改；720px 下三列几乎每行都折行 |
| 2 | 属性速览 **7 项、4 列 × 2 行** | **9 项 + HS 条件项、4 列 × 3 行**（平板 3 列 / 移动 2 列） | site-spec §3.3 已定 9 项；HS 当前隐藏，不留空位 |
| 3 | 无所属行业 chip 组 | H1 下方补 **所属行业 chip 组**（主行业在前 + `aria-current`） | site-spec §3.3 区块 2（v2 新增），v1/v3 线框均遗漏 |

**规格表在窄屏的形态**（同一份 DOM，CSS 变形，详见 §7.7.3）：

```
┌────────────────────────────────────────────┐
│ Citric acid content, g/100 g               │ ← th[scope=row]，16px/600，--color-text
│ 99.5 – 100.5                               │ ← mono 15px，start，无 data-label
│ Test method  Titration                     │ ← 13px 标签 --color-text-3 + 14px 方法
└────────────────────────────────────────────┘
┌────────────────────────────────────────────┐
│ Water-insoluble matter                     │
│ Filter membrane essentially unchanged,     │ ← 文本型，start，允许 3 行
│ no more than 3 visible particles           │
│ Test method  Visual                        │
└────────────────────────────────────────────┘
```

**详情页 CTA 文案长度问题（实测）**：最长 `product.<slug>.cta.button` = `Request a quote for EDTA (Ethylenediaminetetraacetic Acid)`（**59 字符**；v1 引用的 `Request a quote for Sodium Bicarbonate (Feed Grade)` 54 字符是旧产品集的例子，该产品已不在产品线内）。48px 高按钮在桌面 4 列宽（约 280px）会换行 2 行。**设计决定：底部 CTA 条的按钮允许自动换行，最小高度 48px，内边距 `12px 24px`，不设 `white-space: nowrap`**；移动端按钮 100% 宽，换行 2 行可接受。**不要**为了单行而缩小字号（会破坏按钮层级）。

**详情页 H1 长度**：**实测最长产品名 38 字符**（en `EDTA (Ethylenediaminetetraacetic Acid)` / es `EDTA (ácido etilendiaminotetraacético)`），在 44px/700 下约 920px、720px 行宽下占 **2 行**（v1 写的「es 54 字符占 3 行」是旧产品集的数字，已更正）。H1 允许 3 行，不缩字号。

**所属行业 chip 组**：**完整组件规范见 §7.24（v5 新增）**，线框只标位置与文案。此处摘要：chip 高 24px、13px/600、内边距 `0 10px`、圆角 2px、底 `--color-surface`、边框 1px `--color-border-strong`、字 `--color-brand`；**列距 8px、换行时行距 20px**（行距 20px 是为 44×44px 点击区不重叠服务的，不是视觉偏好）；主行业 chip 底 `--color-brand-tint` + 边框 `--color-brand` + `aria-current="true"`；chip 组与摘要间距 16px；容器 `<nav aria-label>` 取 `nav.industries`；chip 是 `<a>`，点击区用 `::after { inset: -10px 0 }` 撑到 44px 高（**不横向外扩**）。

### 8.5 联系与询盘页 `/contact/`

**视觉重心：表单的第一个字段（Your name）。** 这一页只有一个任务。
**CTA 位置：表单提交按钮（唯一）；备选为右侧邮箱 / WhatsApp。**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ 页头                                                                      │
├────────────────────────────────────────────────────────────────────────────┤
│ H1 Send us your specification（44px）                                      │
│ 导语（--container-prose 720px，18px/1.7）                                  │
│                                                                            │
│ ┌── 左 7 列：表单（约 660px）────────┐ ┌── 右 5 列：直联方式 ──────────┐  │
│ │ [上下文条：正在询价：Citric Acid   │ │ H2 Other ways to reach us     │  │
│ │  Anhydrous]（仅 ?product= 时出现） │ │ （H3 视觉，语义 H2）          │  │
│ │                                    │ │                               │  │
│ │ [错误汇总条 role=alert]（仅失败时）│ │ ◦ Email                       │  │
│ │                                    │ │   {{EMAIL}}（mailto: 44px 高）│  │
│ │ Your name *                        │ │ ◦ Phone                       │  │
│ │ [____________________________]     │ │   {{PHONE}}（tel:）           │  │
│ │                                    │ │ ◦ WhatsApp                    │  │
│ │ Company *        Country *         │ │   {{WHATSAPP}}（占位则不渲染）│  │
│ │ [_____________]  [_____________]   │ │ ◦ Address                     │  │
│ │                                    │ │   {{ADDRESS}}（dir=ltr）      │  │
│ │ Email *          Phone or WhatsApp │ │ ◦ Business hours              │  │
│ │ [_____________]  [_____________]   │ │   [TBD]（hours_value）        │  │
│ │                                    │ │                               │  │
│ │ Product          Quantity          │ │ ⓘ Inquiries are answered by   │  │
│ │ [▾ Select a ▾]   [e.g. 25 MT]      │ │   email. We confirm the       │  │
│ │                  ⓘ hint            │ │   response time for your      │  │
│ │                                    │ │   inquiry.（response_note）   │  │
│ │ Grade or specification             │ │                               │  │
│ │ [____________________________]     │ │ ── 右侧栏 sticky top: 96px ── │  │
│ │ ⓘ hint                            │ │                               │  │
│ │                                    │ │                               │  │
│ │ Message *                          │ │                               │  │
│ │ [                            ]     │ │                               │  │
│ │ [   textarea 最小 120px        ]   │ │                               │  │
│ │ [                            ]     │ │                               │  │
│ │                                    │ │                               │  │
│ │ ☐ I agree that {{legal_name}} may  │ │                               │  │
│ │   contact me regarding this        │ │                               │  │
│ │   inquiry. See our Privacy Policy. │ │                               │  │
│ │                                    │ │                               │  │
│ │ [Send inquiry]（主按钮 48px）      │ │                               │  │
│ │                                    │ │                               │  │
│ │ （提交成功后：表单隐藏，替换为     │ │                               │  │
│ │   成功面板，底 #EAF4EE）           │ │                               │  │
│ └────────────────────────────────────┘ └───────────────────────────────┘  │
│                                                                            │
│ ④ H2 What happens after you send（3 步，--container-prose 外，3 列）        │
│  ① We read your specification ② We send a quotation ③ We arrange samples   │
│                                                                            │
│ （本页**不渲染**底部 CTA 条 —— 表单本身就是转化终点，再放 CTA 是噪音）      │
├────────────────────────────────────────────────────────────────────────────┤
│ 页脚                                                                      │
└────────────────────────────────────────────────────────────────────────────┘
```

**联系页的关键设计决策**：
1. **不放底部 CTA 条**。site-spec §3.1 联系页的区块清单里没有 CTA 条（其他页都有），遵循清单。表单已是终点。
2. **右侧栏 sticky**（`position: sticky; top: 96px`）：表单较长（10 字段），滚动时直联方式应始终可见。移动端不 sticky（在表单下方）。
3. **`hours_value` 当前为 `[TBD]`**：该行渲染 label + `is-tbd` chip，不隐藏整行（隐藏会让「Business hours」标签孤立）。
4. **提交成功面板占据左 7 列**，右侧直联方式保持不变。

---

## 9. RTL（阿拉伯语）适配规范

> 全部 `ar` 页面 `<html lang="ar" dir="rtl">`。**只用一份 CSS**，方向差异集中在一个 `rtl.css` 文件里，便于审查（site-spec §7.5）。

### 9.1 必须使用逻辑属性的场合（禁止物理属性）

| 用途 | ✅ 用 | ❌ 禁用 |
|---|---|---|
| 外边距 / 内边距 | `margin-inline-start` / `margin-inline-end` / `padding-inline` / `padding-block` | `margin-left` / `margin-right` / `padding-left` / `padding-right` |
| 定位偏移 | `inset-inline-start` / `inset-inline-end` / `inset: 0` | `left` / `right` |
| 边框 | `border-inline-start` / `border-inline-end` | `border-left` / `border-right` |
| 圆角 | `border-start-start-radius` 等逻辑圆角 | `border-top-left-radius` 等 |
| 尺寸 | `inline-size` / `block-size` / `min-inline-size` | `width` / `height`（**例外**：`<img>` / `<svg>` 的 `width`/`height` HTML 属性是允许的，那是固有尺寸不是布局方向） |
| 文本对齐 | `text-align: start` / `end` | `text-align: left` / `right` |
| 浮动 / 清除 | 不使用（用 flex / grid） | `float: left` / `right` |
| 变换位移 | 用 `margin-inline-start` 替代；必须用 transform 时在 `[dir="rtl"]` 下取反 | 直接写 `transform: translateX(4px)` |

**grid / flex 自动翻转**：`grid-template-columns` 与 `flex-direction: row` 在 `dir="rtl"` 下自动从右向左排列，**不需要**任何 RTL 覆盖。**不要**在 `rtl.css` 里写 `direction: ltr` 之类的全局补丁。

### 9.2 `rtl.css` 里允许出现的规则（白名单）

只有这三类规则可以出现在 `rtl.css`：

1. **方向性图标的镜像**：`[dir="rtl"] .icon--directional { transform: scaleX(-1); }`（清单见 §9.4）
2. **位移 / 动画方向取反**：`[dir="rtl"] .industry-card:hover .icon--directional { transform: scaleX(-1) translateX(-4px); }`
3. **必须物理化的例外**：sticky 表头的 `left: 0` / `right: 0`（部分浏览器对 `inset-inline` 在 `position: sticky` 上的支持不一致）、下拉面板的 `inset-inline-end` 兜底、honeypot 的 `inset-inline-start: -9999px` 兜底（老浏览器）。

**不允许**出现在 `rtl.css` 的：字体、字号、颜色、间距数值、display / position 的结构性改动。字体与行高用 `html[lang="ar"]` 选择器写在 `base.css`（§4.4）。

### 9.3 双向文本（bidi）处理

**必须用 `dir="ltr"` + `unicode-bidi: isolate` 包裹的内容**（不包裹会导致 `144-55-8` 被重排成 `8-55-144`）：

| 内容 | 包裹方式 | 附加样式 |
|---|---|---|
| CAS 号（`144-55-8`） | `<span class="bidi-ltr">144-55-8</span>` | `font-family: var(--font-mono);` 单值 `white-space: nowrap`；**多值（`7784-24-9 / 10043-67-1 (anhydrous)`，实测最长 34 字符）允许在 ` / ` 处换行，最多 2 行** |
| HS 编码（`2836.30`） | 同上 | `font-family: var(--font-mono); white-space: nowrap;` |
| 规格值 · **数值型**（`99.0 %`、`0.5 % max`） | 同上 | 同上 + `tabular-nums` + `white-space: nowrap` |
| 规格值 · **文本型**（v4 新增，`Colourless or white crystals`，实测最长 71 字符） | 同上 | `font-family: var(--font-mono);` **允许换行最多 3 行**，不加 `nowrap`（`isolate` 保留，防止整句被重排） |
| 检验方法（`Permanganate oxidation – iodometry`） | 整串 `<span class="bidi-ltr">` | 允许换行最多 2 行；**其中的标准号单独再包一层** `<span class="std-no" dir="ltr">`（`isolate` + `nowrap`，如 `GB/T 13079`、`GB/T 12496.10`） |
| 邮箱（`sales@example.com`） | `<a class="bidi-ltr" dir="ltr">` | `unicode-bidi: isolate` |
| 电话（`+86 21 1234 5678`） | 同上 | `white-space: nowrap` |
| 地址（`site.contact.address`，拉丁单行） | `<span class="bidi-ltr" dir="ltr">` | 允许换行 |
| URL | 同上 | — |
| 化学式（`C₆H₈O₇·H₂O`、`Alₙ(OH)ₘCl₍₃ₙ₋ₘ₎`） | `formula` 字段**整体**包 `<span class="bidi-ltr" dir="ltr">`；`dict.spec_item` 标签与 `specs[].value` 里的**化学式片段**单独包（判定：从任一上下标字符向两侧扩展到最近的空白或非化学式字符） | 下标由构建期转 `<sub>`（§7.7.6）；允许换行最多 2 行 |
| 分子量（`210.14`、`Polymeric — not applicable`） | 整体包 `<span class="bidi-ltr" dir="ltr">` | `font-family: var(--font-mono); tabular-nums`；允许换行最多 2 行 |
| 依据标准（`GB/T 8269.1—2025`、`GB/T 13940 · GB/T 17514 · GB/T 31246`） | 整体包 `<span class="bidi-ltr" dir="ltr">` | `--text-small` 14px **非等宽**；**允许换行**（桌面 3 行 / 平板 4 行 / 移动 5 行，实测最长 93 字符），不 `nowrap` |

> **v4 修正**：v1 的「规格值一律 `nowrap`」只适用于数值型；文本型限值（41/269 行）必须允许换行，否则 71 字符的外观值会撑破列宽。判定规则见 §7.7.2（构建期打 `data-value-type`）。

**统一 CSS**：

```css
.bidi-ltr, [dir="ltr"] {
  direction: ltr;
  unicode-bidi: isolate;
}
```

**不要用** `unicode-bidi: bidi-override`（会强制覆盖阿拉伯文的字符方向，破坏连字）。**不要用** `<bdo>`（语义过重且样式不可控）。

**混合段落**：阿拉伯语句子里夹英文产品名（如 `Sodium Bicarbonate`）时，**不要**手工包 `dir`——浏览器 bidi 算法会正确处理整词；只有「数字 + 连字符」这类易被拆错的串才需要包。

### 9.4 图标方向翻转规则

| 图标 | 是否镜像 | 理由 |
|---|---|---|
| 箭头 →（行业卡 CTA、CTA 条按钮后置） | ✅ 镜像（`scaleX(-1)`） | 表达「前进」方向，随阅读方向翻转 |
| 面包屑分隔符 `/` | ❌ 不镜像 | 斜杠在中性方向上，镜像后变成 `\` 反而更怪 |
| 汉堡菜单 ☰ | ❌ 不镜像 | 三条横线对称 |
| 关闭 ✕ | ❌ 不镜像 | 对称 |
| 地球（语言切换器） | ❌ 不镜像 | 对称 |
| 下载 ↓ | ❌ 不镜像 | 垂直方向 |
| 外链 ↗ | ✅ 镜像 | 表达「向外」，随方向翻转 |
| 返回 / 上一页 ← | ✅ 镜像 | 方向性 |
| 成功 ✓ / 错误 ⊘ / 警告 ⚠ / 信息 ⓘ | ❌ 不镜像 | 通用符号，镜像后语义可能改变 |
| 晶体 / 颗粒 / 六边形 | ❌ 不镜像 | 非方向性 |
| 7 个行业图标 | ❌ 不镜像 | 非方向性 |
| 3 个文档图标 | ❌ 不镜像 | 非方向性 |
| 社交图标（LinkedIn / WhatsApp） | ❌ 不镜像 | 品牌标识，禁止变形 |

**实现**：给所有方向性图标的 SVG 根元素加 `class="icon--directional"`，然后 `[dir="rtl"] .icon--directional { transform: scaleX(-1); }`。**不要**逐个图标写规则。

### 9.5 表格列序

- **列序随 `dir` 自动翻转**：`<table>` 的第一列在 RTL 下渲染在最右侧。这是**正确行为**，不要用 `direction: ltr` 把表格强行改回 LTR——阿拉伯语采购看表格时，产品名应该在右侧（阅读起点）。
- 表头 `text-align: start`（RTL 下自动右对齐）。
- 数值列（CAS / HS / 规格值）的 `text-align: end` 在 RTL 下会变成左对齐。**规定**：规格表的值列在 RTL 下改为 `text-align: start`（§7.7），保持数值始终靠向标签列的对侧。
- 表格内的 `dir="ltr"` 包裹（§9.3）不影响列序，只影响单元格内容的字符方向。
- sticky 表头在 RTL 下需确认 `left: 0` 与 `right: 0` 同时设置（`inset-inline: 0` 的浏览器支持不一致）。

### 9.6 表单

| 项 | 规则 |
|---|---|
| 标签与输入框 | 上置布局，天然无方向问题 |
| 字段网格 | `grid-template-columns: 1fr 1fr` 自动翻转（`name` 在右列 = 阅读起点） |
| 错误提示 | 位于 input 下方，图标在文字的 inline-start 侧（自动翻转） |
| 错误汇总条 | `border-inline-start: 4px`（自动翻转到右侧） |
| checkbox + label | checkbox 在文字的 inline-start 侧（自动翻转）；`<label>` 包裹整行 |
| select 箭头 | `::after` 用 `inset-inline-end: 14px`（自动翻转） |
| 输入框内文字 | 邮箱 / 电话输入框加 `dir="ltr"`（阿拉伯语用户输入邮箱时字符方向应为 LTR），但 `text-align: start` 保持随页面方向 |
| placeholder | 阿拉伯语 placeholder 随页面方向；`e.g. 25 MT` 这类拉丁示例会被 bidi 算法正确处理，无需额外包裹 |
| 提交按钮 | `text-align: start`（RTL 下按钮靠右） |

### 9.7 焦点顺序与键盘

- **焦点顺序必须与视觉顺序一致**（site-spec §8.2）。RTL 下视觉顺序是从右到左，`Tab` 顺序随之从右到左——这是**正确**的，不要用 `tabindex` 强行改成 LTR。
- skip link 位置用 `inset-inline-start: 8px`（RTL 下在右上角）。
- 移动端导航面板采用全屏形态，无方向问题。
- 语言切换器下拉面板 `inset-inline-end: 0`（RTL 下靠左）。

### 9.8 RTL 验收清单（前端自测，逐条打勾）

| # | 检查项 | 通过标准 |
|---|---|---|
| 1 | 全部 `ar` 页面无横向滚动 | 320px / 768px / 1440px 三档均无 `scrollWidth > clientWidth` |
| 2 | CAS / HS / 规格值字符顺序 | `144-55-8` 显示为 `144-55-8`，不是 `8-55-144` |
| 3 | 邮箱 / 电话 | `sales@example.com` 完整不拆；`+86 21 ...` 的 `+` 位置正确 |
| 4 | 方向性图标 | 行业卡箭头、CTA 箭头、外链图标已镜像；晶体 / 行业 / 文档 / 状态图标未镜像 |
| 5 | 表格列序 | 产品名在最右侧；数值列未被强制 LTR |
| 6 | 表单 | label 在输入框上方；错误图标在文字的 inline-start 侧；checkbox 在文字的 inline-start 侧 |
| 7 | 粘性定位 | sticky 页头与 sticky 表头在 RTL 下无错位、无 1px 缝隙 |
| 8 | 焦点顺序 | `Tab` 顺序与视觉顺序一致（从右到左） |
| 9 | 文字截断 | 无 `text-overflow: ellipsis` 造成的阿拉伯文断词（阿拉伯文不能按字符截断） |
| 10 | 行高 | 阿语行高已 +0.2，上下延伸字符不碰撞 |

---

## 10. 无障碍要点（前端必须满足的硬项）

> 目标：WCAG 2.1 AA（site-spec §8.2）。以下为**硬项**，任一不满足即判定不可上线。

### 10.1 对比度

| 项 | 要求 | 本规范实测 |
|---|---|---|
| 正文文字 | ≥ 4.5:1 | `--color-text` 对白 17.59；`--color-text-2` 7.75；`--color-text-3` 5.62（对 surface-2 4.82）✅ |
| 大号文字（≥24px 或 ≥18.66px 粗体） | ≥ 3:1 | `--color-accent` `#0F766E` 对白 5.47 ✅（已达正文级，不需降级） |
| UI 组件边界（输入框、按钮、复选框） | ≥ 3:1 | `--color-border-strong` 对白 4.27 / 对 surface 3.95 / 对 surface-2 3.67 ✅ |
| 图形与图标（承载信息时） | ≥ 3:1 | 图标统一用 `--color-brand`（11.34）或 `--color-text-3`（5.62）✅ |
| 焦点环 | ≥ 3:1 | `--color-focus` `#123C63` 对白 11.34 ✅ |
| 禁用态 | 豁免（不承载信息） | `#8A98A6` 对 surface 2.72（豁免，但必须有 `disabled` 属性） |
| **禁止组合** | — | ① `--color-accent` 配 `--color-brand` = **2.07** ❌（配 brand-strong 2.67 ❌）；② `--color-border` 作控件边界 = 1.38 ❌；③ `--color-accent` 用于 `[TBD]` 或任何状态标记 ❌；④ 语义色用于任何强调用途 ❌ |
| 语义色区分度（非 WCAG 项，但为设计硬约束） | 色相差 ≥ 40° | accent `#0F766E`（175°）vs success `#2A6E2D`（123°）= 52° ✅；vs brand `#123C63`（209°）= 34°；vs warning `#8A5A00`（39°）= 136° ✅ |

### 10.2 焦点可见性

- 全站**不使用** `outline: none` 而不给替代样式。
- 焦点环：`outline: 2px solid var(--color-focus); outline-offset: 2px;`；深底上用 `#FFFFFF`。
- 焦点环不能被 `overflow: hidden` 裁掉：卡片 / 表格容器若 `overflow: hidden`，内层焦点元素需 `outline-offset` 小于容器内边距，或改用 `outline-offset: -2px`（仅在无法避免裁切时）。
- 粘性表头与 sticky 页头不得遮挡焦点元素：`scroll-margin-top: calc(var(--header-h) + 16px)` 加在所有可聚焦元素上（至少加在锚点目标与表单字段上）。
- 表格行 `:focus-within` 底色 `--color-brand-tint`，让键盘用户知道当前行。
- **forced-colors 模式**（Windows 高对比度）下：不要用 `box-shadow` 实现焦点或边框（会消失）；所有边框用 `border`；所有图标用 `currentColor`。

### 10.3 键盘路径

必须能纯键盘走完：**落地 → 找到产品 → 提交询盘**。

| 步骤 | 键盘操作 | 关键要求 |
|---|---|---|
| 落地首页 | `Tab` 第一个停靠点 = skip link；`Enter` 跳到 `<main>` | skip link focus 时可见（§7.9） |
| 打开导航 | `Tab` 到导航项，`Enter` 跳转 | 导航项可点击区 72px 高 |
| 移动端菜单 | `Tab` 到汉堡按钮，`Enter` 展开；面板内 focus trap；`Esc` 关闭且焦点回到汉堡 | 见 §6.4 |
| 语言切换 | `Tab` 到触发按钮，`Enter` 展开；面板内 `Tab` 遍历 5 项；`Esc` 关闭 | 见 §7.10 |
| 产品列表 | `Tab` 逐行经过产品名链接与「View details」按钮 | 每行 2 个停靠点（59 行 × 7 表 = 较多停靠点，可接受）；**不要**给整行加 `tabindex` |
| 产品详情 | `Tab` 依次经过面包屑、CTA | 属性区与规格表不可聚焦（不是交互元素） |
| 表单 | `Tab` 按字段顺序 1→10；`Space` 勾选 consent；textarea 内 `Enter` 换行 | 提交只能通过按钮 |
| 表单错误 | 提交失败后焦点自动到第一个出错字段 | 见 §7.4 |
| FAQ | `Tab` 到 `<summary>`，`Enter` / `Space` 展开 | 原生 `<details>` 行为 |

**禁止**：正数 `tabindex`（会破坏自然顺序）；`tabindex="0"` 加在非交互元素上（`div` / `span`）；用 `<div onclick>` 代替 `<button>` / `<a>`。

### 10.4 语义化结构

| 项 | 要求 |
|---|---|
| 地标 | 每页有 `<header>`、`<nav>`、`<main>`、`<footer>`；`<main id="main">` 与 skip link 的 `href="#main"` 对应；每页只有一个 `<main>` |
| 标题层级 | 每页唯一 `<h1>`；`h2` → `h3` 不跳级；**不为了字号好看而选错标签**（需要小号标题时用 `h4` + class，不用 `div`） |
| 导航 | 每个 `<nav>` 有 `aria-label`（主导航 / 面包屑 / 页脚导航 / 行业锚点导航，四个 `aria-label` 互不相同） |
| 列表 | 产品表是 `<table>`；行业卡是 `<ul>`；采购流程是 `<ol>`；FAQ 是 `<details>` |
| 表格 | `<th scope="col">` / `<th scope="row">`；窄屏卡片化后**必须**显式加 `role="table"` / `role="row"` / `role="cell"` / `role="columnheader"`（§6.3） |
| 链接 | 链接文本可读且自解释（不用「点击这里」「了解更多」）；图标按钮有 `aria-label` |
| 图片 | `<img>` 有 `alt`；纯装饰 SVG 用 `aria-hidden="true"` + `focusable="false"`；有意义 SVG 用 `role="img"` + `aria-label`（仅 logo） |
| 语言 | 语言切换器每项带 `lang`；`<html lang dir>` 正确；`ar` 页 `dir="rtl"` |
| 表单 | 每个字段有显式 `<label for>`；必填 `required` + `aria-required="true"` + 可见 `*`；错误 `aria-describedby` + `aria-invalid`；honeypot `aria-hidden="true"` + `tabindex="-1"` |

### 10.5 动效克制

- 全站**允许的动效**只有三种：① 按钮 / 链接 / 卡片的 `background-color` / `border-color` 过渡（120ms）② 移动端导航面板展开（180ms）③ 提交中按钮的旋转指示器。
- **禁止**：自动轮播、滚动视差、滚动触发动画、元素入场动画、数字滚动动画、加载骨架屏、强制滚动（`scroll-behavior: smooth` 仅可用于锚点跳转，且需在 `prefers-reduced-motion` 下关闭）。
- `@media (prefers-reduced-motion: reduce)` 下：所有 `transition-duration` 与 `animation-duration` 设为 `0.01ms`；旋转指示器改为静态。
- **CLS 硬要求**：所有装饰图形必须显式 `width` / `height`（或 `aspect-ratio`），非首屏图形加 `loading="lazy"`；trust strip 的 value 区固定 `min-height`（§7.17）。

### 10.6 表单错误播报

| 场景 | 播报方式 |
|---|---|
| 客户端校验失败 | 顶部汇总条 `role="alert"`（assertive）自动播报 + 焦点移到第一个出错字段 |
| 字段级错误 | `aria-describedby` 关联到错误元素；聚焦该字段时读屏读出「标签 + 错误」 |
| 提交中 | 按钮 `aria-busy="true"`；不播报（避免打断） |
| 提交成功 | 成功面板 `role="status"`（polite）+ 焦点移到面板，读屏读出成功文案 |
| 服务端错误 | Alert `role="alert"` + 焦点移到 Alert（`tabindex="-1"` + `focus()`） |
| 提交过快 / 频率限制 | Alert `role="alert"` + 焦点留在提交按钮 |

**禁止**：把错误文字只放在 `title` 属性里；只用颜色表示错误；错误文字出现在输入框的 `placeholder` 里。

### 10.7 其他硬项

| 项 | 要求 |
|---|---|
| 可点击区 | ≥ 44×44px（CSS 像素）。表格行内 CTA 44px 高；语言项 44px 高；面包屑链接 44px 行高；页脚链接 44px 行高 |
| 200% 缩放 | 320px 视口下 200% 缩放不出现内容丢失或横向滚动（正文 16px → 32px 仍可读） |
| 触控 | `touch-action: manipulation` 加在按钮与链接上（消除 300ms 延迟与双击缩放） |
| 颜色不单独表意 | 错误 = 颜色 + 图标 + 文字；当前导航项 = 颜色 + 字重 + 2px 指示条；`[TBD]` = 虚线边框 + 底色 + 等宽字体 |
| 读屏实测 | 至少用 VoiceOver（macOS）走一遍「落地 → 找到产品 → 提交询盘」；`ar` 页用 VoiceOver 阿拉伯语走一遍表格 |
| 跳过多余播报 | 装饰性 SVG `aria-hidden="true"`；装饰性 `<hr>` 与连接线 `aria-hidden="true"` |

---

## 11. 图形与图标方向

> **全部图形为手写 SVG，不引入图标库，不使用外部图片。** 本节给出可复用的母题、尺寸规范与完整图标清单。

### 11.1 视觉语言：五个几何母题

| 母题 | 几何 | 用途 | 语义 |
|---|---|---|---|
| **M1 晶格（hexagonal lattice）** | 正六边形网格，边长 24px，描边 1px，六边形共享边 | 首屏背景、CTA 条装饰、og:image | 「晶体结构」——物质的规整性 |
| **M2 颗粒（particle field）** | 圆点，半径 1.5px / 2.5px / 4px 三档，随机但**固定种子**分布（保证构建确定性），密度约 1 个 / 80×80px | 与 M1 叠加使用，模拟粉末 | 「粉末」——物质的分散性 |
| **M3 单晶（single crystal）** | 单个正六边形，边长 14px（logo 尺寸），描边 2px，内部一条 45° 高光线 | logo 图形标、行业图标底座、favicon | 品牌识别 |
| **M4 斜切角（chamfer）** | 45° 切角，尺寸 12px | 装饰性边角（**仅装饰，不用于信息容器**） | 「工业切割」——克制使用，全站不超过 3 处 |
| **M5 空态（void）** | 一个不完整的六边形（缺 1/3 边）+ 3 个散落颗粒 | 404 页 | 「找不到」 |

**母题组合规则**：
- M1 与 M2 可叠加（M2 的圆点落在 M1 六边形的顶点上，视觉上像晶格上的原子）。
- M3 **不与** M1 / M2 叠加（logo 必须干净）。
- M4 全站 ≤ 3 处，且不与 M1 同屏。
- **禁止**：渐变填充、模糊、投影、彩色填充、任何拟物化表现。

**v3 颜色约束（硬规则，P0）：全站抽象图形一律不表达产品颜色。**

- **不得画「白色晶体 / 白色粉末堆」作为产品形象。** 理由：**30 个产品里 22 个是白色/无色、8 个不是**（PAC 黄至棕黄色粉末、柠檬酸螯合铁 绿至红棕色结晶粉末、一水硫酸锰 淡粉色结晶、七水硫酸钴 玫瑰红色结晶、EDDHA-Fe 6% 暗红棕至黑色微粒、椰壳活性炭 黑色颗粒或粉末、电石 灰至棕色块状、硫酸铝 白至浅黄色片状/颗粒/粉末）。任何「画成白色」的图形都会让这 8 个产品的页面与图形互相矛盾。
- **五个母题只允许 `--color-brand` / `--color-brand-tint` / 中性钢灰的描边与几何**，**不填充白色**、不做写实晶体、不做体积感明暗。§11.3 的 `hero-lattice.svg`（描边 `#123C63` opacity 0.08 + 颗粒 `fill="#123C63"` opacity 0.12）与 §11.5 的 32 个图标（`fill: none`，唯一例外是 `currentColor` 强调点）**已符合此约束，本次无需改动**。
- **行业图标（48px）保持单色线性**，不引入任何产品颜色。
- **产品详情页不做「外观示意」插画。** 外观由 `dict.appearance` 的文字与属性速览承担（文字是买家验货依据，图形不是）。若将来某处确实需要一个占位图（例如产品卡片），它必须**默认用中性描边母题**、且能同时容纳上述 8 种非白色外观——即**不允许**任何带颜色暗示的填充。
- **术语澄清**：本规范中「晶格 / 晶体 / 颗粒」只指**几何形状**（六边形、圆点），**不指颜色**。§6.2 / §7.16 / §8.1 里出现的「抽象晶体图形」一律读作「M1 晶格描边母题」。
- 图形颜色仍受 §3.6 与 v2 两色系原则约束：**不得**使用 `--color-accent`、语义色或任何产品色。

### 11.2 SVG 尺寸与描边规范

| 项 | 值 |
|---|---|
| 图标网格 | `viewBox="0 0 24 24"`，安全区 2px（图形内容不超出 `2..22`） |
| 图标描边 | `stroke-width: 1.5`，`stroke-linecap: round`，`stroke-linejoin: round` |
| 图标填充 | `fill: none`，**唯一例外**：强调点用 `fill: currentColor`（如 M3 内部的高光线端点） |
| 图标颜色 | 全部 `stroke="currentColor"` / `fill="currentColor"`，颜色由 CSS 的 `color` 控制（图标自动跟随文字色与深底反色） |
| 行业图标 | `viewBox="0 0 48 48"`，描边 `2`，安全区 4px；**渲染尺寸 48px（桌面卡片）/ 40px（移动）** |
| 文档图标 | `viewBox="0 0 32 32"`，描边 `1.5`，渲染 32px（卡片）/ 24px（列表） |
| 属性图标 | `viewBox="0 0 16 16"`，描边 `1.25`，渲染 16px |
| 大型装饰图形 | 独立 SVG 文件，`<img src>` 引用 + 显式 `width` / `height` + `loading="lazy"`（非首屏）+ `alt=""`（装饰性） |
| 装饰图形不透明度 | M1 ≤ 8%，M2 ≤ 12%，M4 ≤ 10% |
| 装饰图形与文字的最小距离 | 文字包围盒外 12px（不压在文字下方） |
| 图形文件大小 | 单个装饰 SVG ≤ 6KB（gzip ≤ 2KB）；单个图标 ≤ 600B |

**渲染尺寸与 content-plan 的差异**：content-plan §5.2 第 6 项写「行业图标 SVG，64×64」，本规范定为 **48px 渲染**（源文件 `viewBox 0 0 48 48`）。理由：48px 与 19px 卡片标题的视觉重量更匹配，64px 在 4 列卡片（279px 宽）里会显得头重脚轻；且 48px 是 24px 网格的整数倍，缩放不糊。见 §13 开放问题 O7。

### 11.3 首屏装饰图形规格（首页）

| 项 | 值 |
|---|---|
| 文件 | `/images/abstract/hero-lattice.svg` |
| 画布 | `viewBox="0 0 1200 600"`（2:1），`preserveAspectRatio="xMidYMid slice"` |
| 内容 | M1 六边形晶格（边长 24px）+ M2 颗粒点阵（固定种子，约 90 个点） |
| 颜色 | 描边 `#123C63`，`opacity="0.08"`；颗粒 `fill="#123C63"` `opacity="0.12"` |
| 渲染 | 桌面：右 5 列（宽约 460px），高 400px；平板与移动：**不渲染** |
| 位置 | 与左 7 列文案同一行，垂直居中；左边界在文案列右边界外 24px |
| HTML 引用 | `<img src="/images/abstract/hero-lattice.svg" width="460" height="400" alt="" aria-hidden="true" fetchpriority="high">` |
| 体积 | ≤ 6KB |

**为什么移动端不渲染**：320–639px 视口下首屏只有约 500px 高度可用；H1（3 行 × 38px）+ 导语（4 行 × 29px）+ 两个 CTA（108px）+ trust strip（120px）已占满。图形会让首屏变成「只有标题」，削弱 10 秒判断目标。

### 11.4 内联 SVG 与外部 SVG 的选择（HTML 体积预算）

site-spec §8.1 要求单页 HTML ≤ 50KB（红线 80KB）。据此：

| 图形 | 引用方式 | 理由 |
|---|---|---|
| 7 个行业图标 | **内联**（构建时注入 HTML） | 需 `currentColor` 跟随文字色；7 × 约 400B = 2.8KB，可接受 |
| 3 个文档图标 | **内联** | 同上，1.2KB |
| 属性图标 ×10 | **内联** | 同上，2.0KB（v5 由 ×7 的 1.4KB 增至 ×10；每个约 200B） |
| UI 图标 ×11 | **内联** | 同上，约 2KB |
| 品牌 logo 图形 | **内联** | 需在深底反色 → 内联 + `currentColor`；logo 文字部分用 HTML 文本而非 SVG 文本（便于 SEO 与语言切换） |
| 首屏晶格纹理（460×400） | **外部 `<img>`** | 内联会占 6KB+ HTML，挤压 50KB 预算 |
| 404 空态图（480×320） | **外部 `<img>`** | 同上 |
| og:image | 外部 PNG（唯一位图，≤200KB） | 不参与首屏加载 |

**内联 SVG 的硬规则（CSP 相关，见 §13 C1）**：
- 全部用 **presentation attributes**（`fill="currentColor"` `stroke="currentColor"` `stroke-width="1.5"` `opacity="0.08"`），**禁止** `style="..."` 属性、**禁止** `<style>` 元素（CSP `style-src 'self'` 会拦截）。
- 根元素写 `aria-hidden="true" focusable="false"`，或 `role="img" aria-label="..."`（仅 logo）。
- 不写 `id`（避免与页面上其他 SVG 冲突）；本规范的所有图形都不需要 `<defs>`（不用渐变 / 裁剪 / 遮罩）。
- 样式全走外部 CSS（`class` + CSS 规则），SVG 内不写任何颜色字面量（除装饰图形的 `opacity` 与 `fill` 之外，颜色一律 `currentColor`）。

### 11.5 图标清单（A–E 共 33 个图标 + F 品牌图形 3 个 + G 装饰图形 3 个，全部手写 SVG）

> **v5 计数更正**：v1–v4 的小节标题写「共 32 个」，与分项之和不符（A 7 + B 3 + C 7 + D 11 + E 2 = **30**，加 F 的 3 个品牌图形为 33）。v5 按分项实数更正，并把 C 段由 ×7 扩为 **×10**（新增 `formula` / `molecular_weight` / `standard`），因此 A–E 合计 **33 个图标**。

**A. 行业图标 ×7**（`industries.json` 的 `icon` 字段一一对应，48×48，描边 2）

| `icon` 值 | 行业 | 图形描述（都在 M3 六边形底座内，或与六边形结合） |
|---|---|---|
| `feed` | 动物饲料添加剂 | 六边形 + 内部 3 个小颗粒呈三角形排列（饲料颗粒） |
| `food` | 食品添加剂 | 六边形 + 内部一条 45° 斜切的晶面线（结晶） |
| `leather` | 皮革处理 | 六边形 + 内部 3 条平行波浪线（皮革纹理） |
| `industrial` | 工业生产 | 六边形 + 内部一个齿轮的 6 个齿（与六边形边对齐） |
| `agriculture` | 农业 | 六边形 + 内部一条叶脉（主脉 + 2 条侧脉） |
| `water` | 水处理 | 六边形 + 内部 2 条水平波浪线（水波） |
| `aluminum` | 铝工业 | 六边形 + 内部一个同心六边形（电解槽 / 晶格嵌套） |

**B. 文档图标 ×3**（32×32，描边 1.5）

| 键 | 文件 | 图形描述 |
|---|---|---|
| `coa` | COA — Certificate of Analysis | 文档轮廓（右上折角）+ 内部 3 条横线 + 1 个小对勾（表示「已检验」） |
| `msds` | MSDS — Safety Data Sheet | 文档轮廓 + 内部 1 个菱形警示框（不填色） |
| `tds` | TDS — Technical Data Sheet | 文档轮廓 + 内部 1 个小折线图（技术数据） |

**C. 属性图标 ×10**（16×16，描边 1.25）· v5 由 ×7 扩充

| 键 | 属性 | 图形描述 |
|---|---|---|
| `appearance` | 外观 | 3 个散落小圆点（粉末） |
| `grade` | 等级 | 3 级阶梯（由低到高） |
| `cas` | CAS No. | `#` 字符形的简化（两条横线 + 两条竖线） |
| `hs_code` | HS Code | 2×2 的 4 个小方格（编码）。**HS 列隐藏时该图标不输出** |
| `formula` | 化学式（v5 新增） | 六边形轮廓 + 内部一条 45° 短斜线 + 斜线末端一个 1.5px 圆点（键角示意）。**不画任何具体原子、数字或键数**——画错化学式比不画更糟（§11.5 H 已排除分子结构式）；六边形沿用 M3 母题，与其他属性图标同族 |
| `molecular_weight` | 分子量（v5 新增） | 天平：一条横梁 + 中心支点三角 + 两侧各一个 3px 浅弧托盘。天平是「称量」的通用符号，不涉及具体数值，也不会与 `moq` 的箱子图标混淆 |
| `standard` | 依据标准（v5 新增） | 文档轮廓（右上折角）+ 内部一条粗横线（编号行）。与 B 段 32×32 文档图标同族，但 16×16 版本只保留「文档 + 一行编号」，不画对勾 / 菱形 / 折线 |
| `moq` | MOQ | 一个箱子轮廓 + 底部一条基线（最小包装量） |
| `packaging` | 包装 | 袋子轮廓（顶部收口 + 底部平直） |
| `shelf_life` | 保质期 | 圆环 + 内部一个 12 点方向的指针（时钟） |

**三个新图标的共同规格**（与现有 7 个完全一致，前端不要另起一套）：`viewBox="0 0 16 16"`、安全区 2px（图形内容不超出 `2..14`）、描边 `1.25`、`stroke-linecap: round`、`stroke-linejoin: round`、`fill="none"`、`stroke="currentColor"`、渲染 16px、色由 CSS 的 `color` 决定（属性速览里是 `--color-text-3`）、根元素 `aria-hidden="true" focusable="false"`、**不写 `id`、不写 `style=`**（§11.4 CSP 硬规则）。

**D. UI 图标 ×11**（24×24，描边 1.5）

| 键 | 用途 | 图形描述 | 方向性 |
|---|---|---|---|
| `arrow-right` | 行业卡 CTA、CTA 条按钮后置 | 水平箭头 `→` | ✅ |
| `chevron-down` | 语言切换器、下拉 | `∨` 形 | ❌ |
| `menu` | 移动端汉堡 | 3 条水平线（间距 5px） | ❌ |
| `close` | 关闭面板 | `✕`（两条对角线） | ❌ |
| `globe` | 语言切换器 | 圆 + 1 条竖椭圆 + 1 条横线 | ❌ |
| `download` | 文档下载 | 竖箭头向下 + 底部托盘线 | ❌ |
| `external` | 外链 | 箭头指向右上 `↗` + 方框左下角 | ✅ |
| `check` | 成功状态、checkbox 勾 | 对勾 `✓` | ❌ |
| `alert-circle` | 错误 / 危险 | 圆 + 竖线 + 点 | ❌ |
| `alert-triangle` | 警告 | 三角 + 竖线 + 点 | ❌ |
| `info-circle` | 信息 | 圆 + `i` | ❌ |

**E. 社交图标 ×2**（24×24，描边 1.5；`site.social[].icon` 一一对应）

| 键 | 图形描述 |
|---|---|
| `linkedin` | 圆角方框 + 内部 `in` 字形的简化（竖线 + 圆点 + 竖线） |
| `whatsapp` | 圆 + 内部一个对话气泡轮廓（不画品牌 logo 的精确形状，避免商标问题；`href` 为占位时不渲染） |

**F. 品牌图形 ×3**

| 文件 | 尺寸 | 图形描述 |
|---|---|---|
| `/images/brand/logo.svg` | 图形标 32×32（`viewBox 0 0 32 32`） | M3 单晶：正六边形边长 14，描边 2，内部一条 45° 高光线；**不含文字**（文字部分用 HTML 文本） |
| `/favicon.svg` | 32×32 | 同 M3 单晶，单色（`#123C63`），描边加粗到 3（缩到 16px 时仍可辨） |
| `/images/brand/logo-dark.svg` | 同 logo | 描边改 `#FFFFFF`（深底页脚用）；**文件不存在时页脚用白色文字标替代** |

**G. 大型装饰图形 ×3**

| 文件 | 尺寸 | 用途 | 母题 |
|---|---|---|---|
| `/images/abstract/hero-lattice.svg` | 1200×600 | 首页首屏 | M1 + M2 |
| `/images/abstract/empty-void.svg` | 480×320 | 404 页 | M5 |
| `/images/og/og-<lang>.png` | 1200×630 | 社交分享卡（五语各一张，含 RTL 版） | M1 + M3 + 品牌标 + 一句话 |

**H. 不做的图形（明确排除）**

| 排除项 | 理由 |
|---|---|
| 工厂 / 实验室 / 仓库 / 团队插画 | 即使是抽象插画也会暗示「我们有工厂」。site-spec §4.4 明确禁止 |
| 产品实拍 / 粉末照片 | 外观是买家验货依据，用抽象图形代替，不放假照片 |
| 证书 / 奖章 / 盾牌 / 对勾徽章（作为信任元素） | 暗示「已通过认证」。`site.certifications` 为空，不得出现 |
| 客户 logo / 地图上的出口国家标记 | 无真实数据支撑 |
| 分子结构式（精确化学式） | 容易画错，错误化学式比不画更糟（content-plan §5.2 第 8 项已说明） |
| 流程图（带箭头的复杂图） | 5 步序号条（§7.23）已足够 |

---

## 12. 设计 Token（原生 CSS 自定义属性）

> **前端直接复制本节到 `src/styles/tokens.css`。** 全站唯一样式来源。
> 不使用 Tailwind 配置、SCSS 变量、CSS-in-JS 或任何需要构建工具的语法。
> 断点无法用自定义属性写在媒体查询里，因此以注释形式给出（§12.2）。

### 12.1 `:root` 完整令牌

```css
/* ==========================================================================
   tokens.css — 全站唯一样式来源
   由 docs/design-spec.md §12 生成，请勿手改数值；改数值请先改设计规范。
   ========================================================================== */

:root {

  /* ---------- 1. 颜色：浅色主题（默认，全站生效） ---------- */

  /* 背景与表面 */
  --color-bg: #FFFFFF;
  --color-surface: #F4F6F8;
  --color-surface-2: #EAEEF2;

  /* 边框 */
  --color-border: #D5DCE4;          /* 仅装饰性分隔线，1.38:1，禁止用于控件边界 */
  --color-border-strong: #6E7C8A;   /* 控件边界，4.27:1（对白）/ 3.95:1（对 surface） */

  /* 文字 */
  --color-text: #0F1A24;            /* 17.59:1 */
  --color-text-2: #465463;          /* 7.75:1 */
  --color-text-3: #5A697A;          /* 5.62:1（对 surface-2 4.82:1） */

  /* 品牌（深蓝） */
  --color-brand: #123C63;           /* 11.34:1 */
  --color-brand-strong: #0B2A47;    /* 14.62:1 */
  --color-brand-tint: #E8EFF6;
  --color-brand-active: #081E33;      /* 主按钮 active 底 */
  --color-brand-active-tint: #DCE6F0; /* 次按钮 / 文字按钮 / 反白按钮 active 底 */

  /* 强调（青绿，全站唯一强调色；v2 由琥珀橙 #B3541E 改为 #0F766E）
     硬规则：不得用于任何状态 / 占位标记；不得出现在深蓝底上（配 brand 仅 2.07:1） */
  --color-accent: #0F766E;          /* 5.47:1（配 surface 5.05，配 surface-2 4.69） */
  --color-accent-strong: #0B5C56;   /* 7.84:1（配 accent-tint 6.84:1） */
  --color-accent-tint: #E6F2F1;

  /* 深底区块（CTA 条 / 页脚）上的前景色 */
  --color-on-brand: #FFFFFF;        /* 11.34:1 */
  --color-on-brand-2: #C6D4E2;      /* 7.51:1 */
  --color-on-brand-3: #A9BDD0;      /* 5.87:1 */
  --color-on-brand-4: #8FA8BF;      /* 4.60:1（仅 ≥18px 使用） */
  --color-on-brand-divider: #2A5A85; /* 装饰性 */

  /* 语义色（不得用于任何强调用途） */
  --color-success: #2A6E2D;         /* 6.24:1（配 success-bg 5.55:1）；v2 由 #1F6F43 调整，与 accent 拉开色相 */
  --color-success-bg: #EAF4EE;
  --color-success-border: #B6D8C2;
  --color-warning: #8A5A00;         /* 5.93:1（配 warning-bg 5.39:1） */
  --color-warning-bg: #FDF3E2;
  --color-warning-border: #E8CE9B;
  --color-danger: #B3261E;          /* 6.54:1 */
  --color-danger-bg: #FDECEA;
  --color-danger-bg-active: #F9DAD6;
  --color-danger-border: #F0BDB8;
  --color-info: #1D4E89;            /* 8.39:1 */
  --color-info-bg: #E8F0FA;
  --color-info-border: #BBD3EC;

  /* [TBD] 占位标记（is-tbd）—— 归入 warning 语义族，v2 起不再使用独立文字色
     硬规则：这是语义色，不得用于任何强调用途；强调色也不得用于 [TBD] */
  --color-tbd-text: var(--color-warning);      /* #8A5A00，配 tbd-bg 5.39:1 */
  --color-tbd-bg: var(--color-warning-bg);     /* #FDF3E2 */
  --color-tbd-border: #C9A227;                  /* 唯一例外色值：虚线「占位」语义载体，装饰性（对白 2.42:1） */

  /* 禁用与焦点 */
  --color-disabled-text: #8A98A6;
  --color-focus: #123C63;
  --color-focus-on-brand: #FFFFFF;

  /* ---------- 2. 字体栈（零 webfont） ---------- */

  --font-latin: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
  --font-arabic: "Segoe UI", "Geeza Pro", "Noto Naskh Arabic", "Noto Sans Arabic", Tahoma, Arial, sans-serif;
  --font-japanese: "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Yu Gothic", Meiryo, "Noto Sans JP", sans-serif;
  --font-korean: "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "Nanum Gothic", sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;

  /* 实际生效的字体族（由 html[lang] 覆盖，见 §12.3） */
  --font-body: var(--font-latin);

  /* ---------- 3. 字号阶梯（桌面；移动端覆盖见 §12.3） ---------- */

  --text-h1-size: 44px;
  --text-h1-lh: 1.15;
  --text-h1-weight: 700;
  --text-h1-tracking: -0.02em;

  --text-h2-size: 32px;
  --text-h2-lh: 1.25;
  --text-h2-weight: 700;
  --text-h2-tracking: -0.015em;

  --text-h3-size: 24px;
  --text-h3-lh: 1.35;
  --text-h3-weight: 600;
  --text-h3-tracking: -0.01em;

  --text-h4-size: 19px;
  --text-h4-lh: 1.45;
  --text-h4-weight: 600;

  --text-lead-size: 18px;
  --text-lead-lh: 1.7;

  --text-body-size: 16px;
  --text-body-lh: 1.7;

  --text-small-size: 14px;
  --text-small-lh: 1.6;

  --text-label-size: 13px;
  --text-label-lh: 1.4;
  --text-label-weight: 600;
  --text-label-tracking: 0.04em;

  --text-caption-size: 12px;
  --text-caption-lh: 1.5;
  --text-caption-weight: 500;
  --text-caption-tracking: 0.02em;

  --text-mono-size: 15px;
  --text-mono-lh: 1.5;

  /* v5 注释（不引入新 token）：属性速览的「依据标准」用
     font-size: var(--text-small-size)（14px）+ 默认字体族，**不用** --font-mono。
     理由：standard 的值常是英文叙述（如 93 字符的
     "Enterprise standard; EU Fertilising Products Regulation (EU) 2019/1009
     chelated micronutrient"），等宽字体在 258px 列宽下只有约 30 字符/行、折 4 行，
     14px 非等宽约 36 字符/行、折 3 行。标准号本身仍需 dir="ltr" + isolate（§9.3），
     只是不换字体族。**不要为此新增 --text-mono-small 之类的 token。** */

  --text-stat-size: 32px;
  --text-stat-lh: 1.1;
  --text-stat-weight: 700;
  --text-stat-tracking: -0.02em;

  /* ---------- 4. 间距（4px 基数） ---------- */

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-7: 32px;
  --space-8: 40px;
  --space-9: 48px;
  --space-10: 64px;
  --space-11: 80px;
  --space-12: 96px;
  --space-13: 128px;

  /* 区块纵向间距（按断点覆盖，见 §12.3） */
  --section-gap: 96px;
  --hero-pad-block: 96px;
  --cta-pad-block: 80px;
  --footer-pad-block: 64px;
  --page-gutter: 24px;

  /* ---------- 5. 容器与栅格 ---------- */

  --container-max: 1200px;
  --container-prose: 720px;
  --container-narrow: 880px;

  --grid-cols: 12;
  --grid-gutter: 24px;

  /* ---------- 6. 圆角与阴影 ---------- */

  --radius-none: 0;
  --radius-sm: 2px;
  --radius-md: 4px;
  --radius-lg: 8px;

  --shadow-card: 0 1px 2px rgba(15, 26, 36, 0.06);
  --shadow-none: none;

  /* ---------- 7. 组件尺寸 ---------- */

  --header-h: 72px;
  --btn-h-lg: 48px;
  --btn-h-md: 44px;
  --input-h: 48px;
  --input-px: 14px;
  --input-border-w: 1px;
  --input-border-w-focus: 2px;
  --table-row-min-h: 60px;
  --table-head-h: 48px;
  --table-cell-px: 16px;
  --table-cell-py: 12px;
  --card-pad: 24px;
  --chip-h: 24px;
  --chip-h-inline: 22px;
  --icon-sm: 16px;
  --icon-md: 20px;
  --icon-lg: 24px;
  --icon-industry: 48px;
  --icon-industry-mobile: 40px;
  --icon-doc: 32px;
  --tap-min: 44px;

  /* ---------- 8. 层级 ---------- */

  --z-base: 0;
  --z-table-head: 10;
  --z-skip-link: 90;
  --z-header: 100;
  --z-dropdown: 110;
  --z-mobile-nav: 120;

  /* ---------- 9. 动效 ---------- */

  --duration-fast: 120ms;
  --duration-base: 180ms;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);

  /* ---------- 10. 描边与图形 ---------- */

  --stroke-icon: 1.5;
  --stroke-icon-industry: 2;
  --stroke-icon-sm: 1.25;
  --stroke-lattice: 1;
  --decor-opacity-lattice: 0.08;
  --decor-opacity-particle: 0.12;
  --decor-opacity-chamfer: 0.10;
}

/* ---------- 11. 深色主题（备用，本次不启用） ----------
   启用需主理人批准（design-spec §3.1 / §13 O2）。
   前端不要写 @media (prefers-color-scheme: dark)。

:root {
  --color-bg: #0B1B2B;
  --color-surface: #12283D;
  --color-surface-2: #1A3550;
  --color-border: #2A4159;
  --color-border-strong: #6B88A6;
  --color-text: #E8EDF2;
  --color-text-2: #A8B7C6;
  --color-text-3: #96A7B8;
  --color-brand: #7FB2E5;
  --color-brand-strong: #1A4B7C;
  --color-brand-tint: #17324C;
  --color-accent: #5EEAD4;         /* 11.77:1（配 surface 10.16，配 surface-2 8.51） */
  --color-accent-strong: #5EEAD4;  /* 深底下不需要更暗的变体 */
  --color-accent-tint: #10343A;    /* accent 配此底 9.02:1 */
  --color-success: #6FCF97;        /* 9.16:1 */
  --color-warning: #F2C14E;
  --color-danger: #FF8A80;
  --color-info: #7FB2E5;
  --color-focus: #FFFFFF;
}
------------------------------------------------------------------ */
```

### 12.2 断点（无法用自定义属性，写成注释常量）

```css
/* 断点（mobile-first，min-width）
   --bp-sm: 480px    移动 large
   --bp-md: 640px    平板
   --bp-lg: 1024px   桌面
   --bp-xl: 1280px   宽屏
   --bp-es-nav: 1200px   西语导航专用断点（见 §7.9；v9 由 1180px 上调）

   用法示例：
   @media (min-width: 640px) { ... }
   @media (min-width: 1024px) { ... }
   @media (min-width: 1200px) { html[lang="es"] .site-nav { ... } }
*/
```

> ⚠️ **`--bp-es-nav` 不是真正的 CSS 自定义属性，此处仅作说明（v9 补注）**
>
> 它只是 `tokens.css` 里的一段**注释**，**全站没有任何地方引用它**（`grep -rn 'bp-es-nav' src/` 只命中这段注释本身）。真正生效的是 **`src/styles/layout.css:215` 里硬编码的媒体查询**（v9 起为 `@media (min-width: 1024px) and (max-width: 1199px)`）。
>
> **所以：改断点时必须同时改 `layout.css`，只改这段注释不会影响渲染** —— 这个断点目前没有单一事实来源，容易漏改。前端已在 `layout.css:215` 旁加注释指向 §7.9，与本注形成双向标注。
>
> **本轮不重构成真 token**（交付前引入改动有回归风险）。若将来重构，把 `layout.css` 的硬编码值改为 `var(--bp-es-nav)` 并在 `:root` 里声明即可。

### 12.3 响应式与语言覆盖（`tokens.css` 末尾追加）

> **顺序与写法说明（重要）**：§12.1 的 `:root` 是**桌面基准值**（与 §4.3 的桌面列一一对应）。移动端的覆盖用 `@media (max-width: 639px)` 写在**文件末尾**，而不是再写一个裸 `:root`——否则两个 `:root` 块会按书写顺序互相覆盖，调试时很难查。语言调校用 `html[lang="..."]`，其特异性高于 `:root`，所以**语言相关的字号必须放进媒体查询内部**（见下方阿语 H1 的写法）。
>
> `base.css` 里必须有一行 `body { font-family: var(--font-body); }`，否则 `--font-body` 的语言覆盖不会生效。

```css
/* ---------- 移动端覆盖（<640px） ---------- */
@media (max-width: 639px) {
  :root {
    --text-h1-size: 32px;
    --text-h1-lh: 1.2;
    --text-h2-size: 26px;
    --text-h2-lh: 1.3;
    --text-h3-size: 21px;
    --text-h3-lh: 1.4;
    --text-h4-size: 18px;
    --text-lead-size: 17px;
    --text-stat-size: 26px;
    --text-stat-lh: 1.15;
    --text-mono-size: 14px;
    --section-gap: 56px;
    --hero-pad-block: 48px;
    --cta-pad-block: 48px;
    --footer-pad-block: 40px;
    --page-gutter: 16px;
    --grid-cols: 4;
    --grid-gutter: 16px;
    --card-pad: 16px;
    --header-h: 60px;
  }
}

/* ---------- 平板覆盖（640–1023px） ---------- */
@media (min-width: 640px) and (max-width: 1023px) {
  :root {
    --section-gap: 72px;
    --hero-pad-block: 72px;
    --cta-pad-block: 64px;
    --footer-pad-block: 48px;
    --page-gutter: 20px;
    --grid-cols: 8;
    --grid-gutter: 20px;
    --card-pad: 20px;
  }
}

/* ---------- 阿拉伯语调校（行高 +0.2，字距归零，H1 40px 仅桌面） ---------- */
html[lang="ar"] {
  --font-body: var(--font-arabic);
  --text-h1-lh: 1.35;
  --text-h1-tracking: 0;
  --text-h2-lh: 1.45;
  --text-h2-tracking: 0;
  --text-h3-lh: 1.5;
  --text-h3-tracking: 0;
  --text-h4-lh: 1.6;
  --text-body-lh: 1.9;
  --text-small-lh: 1.75;
  --text-lead-lh: 1.9;
  --text-label-tracking: 0;
  --text-caption-tracking: 0;
}
@media (min-width: 640px) {
  html[lang="ar"] { --text-h1-size: 40px; }
}

/* ---------- 日语调校 ---------- */
html[lang="ja"] {
  --font-body: var(--font-japanese);
  --text-h1-tracking: 0;
  --text-h2-tracking: 0;
  --text-h3-tracking: 0;
  --text-body-lh: 1.8;
  --text-label-tracking: 0;
  --text-caption-tracking: 0;
}
@media (min-width: 640px) {
  html[lang="ja"] { --text-h1-size: 40px; }
}

/* ---------- 韩语调校 ---------- */
html[lang="ko"] {
  --font-body: var(--font-korean);
  --text-h1-tracking: 0;
  --text-h2-tracking: 0;
  --text-h3-tracking: 0;
  --text-body-lh: 1.75;
  --text-label-tracking: 0;
  --text-caption-tracking: 0;
}
@media (min-width: 640px) {
  html[lang="ko"] { --text-h1-size: 40px; }
}

/* ---------- 动效降级 ---------- */
@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-fast: 0.01ms;
    --duration-base: 0.01ms;
  }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

> **实现注意**：`html[lang="ar"]` 的选择器特异性（0,1,1）高于 `:root`（0,1,0），所以语言调校里**不能**无条件写 `--text-h1-size: 40px`——它会覆盖移动端的 32px。上表已把 H1 字号放进 `@media (min-width: 640px)` 内。**前端必须按此实现**，否则阿拉伯语 / 日语 / 韩语的移动端 H1 会是 40px（偏大，占 3 行）。

---

## 13. 与 site-spec / content-plan 的冲突与开放问题

### 13.1 冲突项（设计已按 site-spec 执行，但需主理人知晓）

| # | 事项 | 说明 | 设计采取的处理 |
|---|---|---|---|
| **C1** | **CSP `style-src 'self'` 禁止 `style` 属性与 `<style>` 元素** | site-spec §7.7 的 CSP 为 `style-src 'self'`（无 `'unsafe-inline'`）。这意味着**任何 `style="..."` 属性与 `<style>` 块都会被浏览器拦截**。前端常见的「用 `style` 属性控制 SVG 颜色 / 表格列宽 / 内联关键 CSS」写法全部不可用 | 设计规范已全面规避：所有样式走外部 CSS；SVG 一律用 presentation attributes（`fill="currentColor"` / `opacity="0.08"`）；表格列宽用 CSS `table-layout: fixed` + `<col>` 的 `width` **HTML 属性**（HTML 属性不受 CSP 约束）；图形不透明度写在 SVG 的 `opacity` presentation attribute 里。**前端必须自查全站无 `style=` 属性** |
| **C2** | **CSP `script-src 'self'` 与 JSON-LD** | site-spec §8.3 要求每页注入 JSON-LD（`<script type="application/ld+json">`）。主流浏览器对不可执行的 script 类型不执行 CSP 检查，但**这一点需实测确认** | 前端必须在 `deploy/headers` 落地后实测一次：若 JSON-LD 被 CSP 拦截，需在 CSP 里为该脚本加 `'sha256-<hash>'`（构建时计算）。**这是上线前必查项** |
| **C3** | 产品表列数 7 vs 8 | site-spec §3.1 写「列：产品名 / CAS / HS / 外观 / 等级 / MOQ / 详情」（7 列），但 §5.5.5 的 `products.table.*` 键有 8 个（多一个 `packaging`），`products.json` 也有 `packaging` 字段 | 设计按 **8 列** 实现（含包装），因为 `packaging` 是采购关心的字段且数据已有。若主理人确认 7 列，删除「包装」列并把 24% 宽度让给产品名即可 |
| **C4** | 首页首屏「信任条 3–4 项」与实际 4 项 | site-spec §3.1 写「3–4 项」，`en.json` 实际 4 项 | 按 4 项设计（4 列 / 2×2 网格）。若回填后减到 3 项，网格改为 3 列 |

### 13.2 开放问题（需主理人裁决）

| # | 问题 | 设计建议 | 影响 |
|---|---|---|---|
| **O1** | 产品表是否保留「包装」列 | **保留（8 列）**。理由：`packaging` 是经销商最关心的字段之一（混装能力），且 `dict.packaging` 已有五语翻译 | 表格列宽与窄屏卡片字段数 |
| **O2** | 是否启用深色模式 | **不启用**（§3.1 已给四条理由）。深色 token 已备好（§3.4） | 若启用，需额外验收 251 页 × 5 语 × 2 主题 |
| **O3** | 占位模式是否加「本页部分数据待确认」提示条 | **不加**（§7.19 已给三条理由） | 若加，占首屏 40px，且正式版与预览版外观不一致 |
| **O4** | `products.industry_nav_label` 文案为 `Filter by industry`，但实现是锚点跳转（非筛选） | 请 content-strategist 改为 `Jump to industry`（或各语言对应），或由前端实现 F19 的 JS 筛选（P1） | 文案与实现语义不符会影响无障碍与用户预期 |
| **O5** | ~~缺语言包键~~ **（v3 已关闭）** | ①「再发一条询盘」→ `contact.form.send_another`；② URL 预填上下文条 → `contact.context.product_template` / `contact.context.industry_template`（`contact.context` 是独立子对象，不在 `contact.form` 里）；③ 某行业无产品时的「暂无产品」→ **已落地为 `products.empty_state`**（en `No products listed for this industry yet.`）；④ 面包屑折叠 `…` 的 `aria-label` → **已落地为 `nav.breadcrumb_collapse_label`**（en `Show full breadcrumb`）。五语叶子键均为 **1832**，跨语言零差异 | 已关闭，无需后续动作。**但 v3 发现新的键缺口，见 §15.4**（规格表三列表头键 `dict.spec_col_*` 五语全缺；`dict.spec_item` 只有 28 项而 products 用了 146 项） |
| **O6** | 行业页是否加独立头图（content-plan §5.2 第 9 项列了 1200×400 行业抽象插画） | **不加独立区块**（site-spec §3.2 的区块清单里没有）。改为把纹理作为产品表区块的背景（不透明度 ≤6%） | 若加，需先修订 site-spec §3.2 的区块清单 |
| **O7** | 行业图标渲染尺寸 48px（设计）vs 64×64（content-plan §5.2 第 6 项） | **48px**（§11.2 已给理由）。请 content-strategist 同步修订素材清单 | 素材清单与实现不一致 |
| **O8** | 西语导航在 1024–1199px 区间溢出（v9：原为 1024–1179px） | **es 语言的桌面导航断点提高到 1200px**（§7.9；v9 由 1180px 上调）。这是本规范唯一按语言区分的断点 | 需前端实现 `html[lang="es"]` 的特殊断点；若不做，es 页面在 1024–1199px 会横向溢出或截断品牌名。**实测（品牌名 `EDO`）**：1180–1183 截断 35/39px、1184 余量 0、1200 余量 +15.4px |
| **O9** | logo 图形标是文件还是内联 SVG | **内联 SVG + HTML 文本**（§11.4）。理由：需要 `currentColor` 在深底页脚自动反白 | `site.json` 的 `brand.logo` / `brand.logo_dark` 已填路径但 `logo-dark.svg` **文件不存在**；若坚持文件方式，需补 `logo-dark.svg` |
| **O10** | `flags.sample_product_list = true` 时页脚 `legal_note` 的视觉强度 | 设计已按「必须可见」处理（12px + 9.69:1，不折叠）。是否需要更强（如页脚顶部一条 warning Alert）？ | 建议不加 Alert——页脚常驻已满足 content-plan §0.5 的「必须上线且可见」要求 |
| **O11** | ~~化学式的下标字符渲染风险~~ **（v3 已批准，设计侧已补完）** | 主理人已批准：构建期把 Unicode 下标转成 `<sub>`，化学式整体 `dir="ltr"` + `unicode-bidi: isolate`。**设计侧补充已落地为 §7.7.6**：`sub { font-size: max(0.75em, 11px); line-height: 0; position: relative; vertical-align: baseline; bottom: -0.25em; }`——`line-height: 0` + 相对位移保证下标**不撑破 48px 行高**；禁用 `vertical-align: sub` 与 `vertical-align: -0.25em`（前者随字体度量漂移，后者参与行盒计算） | 设计侧已闭环，**待前端实现**。实现后需在含下标的行上实测行高仍为 48px |
| **O12** | **（v2 新增）COA 若内联渲染需要 4 列规格表** | 真实 COA 数据是 **4 列**（`Test item` / `Specification` / `Typical result` / `Test method`），而 §7.7 规格表是 2 列（标签 / 值）。若决定把 COA 内联渲染到产品页（而非仅提供下载），需要新增一个 4 列表格变体：列宽 30/22/18/30%，`Typical result` 列用 `--font-mono` + `tabular-nums`，`Test method` 列用 `--text-small` 色 `--color-text-3`；窄屏降级为「每行一个 `<dl>`」而非卡片。**本次未实现**（§7.18 只做下载形态） | 需主理人决定「COA 内联 vs 仅下载」；内联会显著增加 HTML 体积（30 页 × 10 行 × 4 列），可能触碰 50KB 红线 |
| **O13** | **（v2 新增）`documents[]` schema 需扩展 + 4 个新语言包键** | site-spec §5.4 的 `documents[]` 元素只有 `{type, url, lang}`，**没有**文件名 / 大小 / 更新时间 / 状态字段。§7.18 形态 A 需要：`filename`（string）、`filesize`（string，如 `248 KB`，或由构建从文件元数据推导）、`updated`（ISO `YYYY-MM`）、`status`（`final` / `template` / `withdrawn`）。另需 4 个语言包键（5 语）：`documents.download`（如 `Download COA`）、`documents.updated_label`（如 `Updated`）、`documents.status_template`（如 `Reference template — company details to be completed`）、`documents.count_template`（如 `{{count}} documents`） | **不改 schema 则形态 A 无法落地**。需 requirement-architect 修订 site-spec §5.4，content-strategist 补键 |
| **O14** | ~~素材覆盖 28 个产品，`products.json` 有 35 条~~ **（v3 已关闭）** | 产品线已替换：`products.json` 现为 **30 条**，与 `content/source/product-technical-documentation-en.md` 的 28 个产品一致。§7.18 两种形态仍须共存（`documents[]` 在 30 条上**全部为空数组**——用户已决定 SDS 与批次 COA 暂不上线，因此**形态 A 本轮不会渲染**，形态 B 是唯一会出现的形态） | 已关闭。**但 v3 发现新的对不齐问题，见 §15.4**：`products.json` 的 28 个 slug 与语言包里的 35 个 `product.*` 键**零重叠**（25 个产品无键、32 个孤儿键） |

---

## 14. v2 变更记录

> v2 = 主理人 P0 指令（用户在 G2 提出的视觉改动 + 两处规范修正）。**只改了受影响的章节，未重写整份文档。** v1 的所有其他内容（间距、栅格、断点、组件尺寸、线框、RTL、无障碍、图形母题、token 结构）保持不变。

### 14.1 变更清单（按章节）

| 章节 | 变更类型 | 内容 |
|---|---|---|
| §2 原则 3 | 改写 | 「琥珀橙是唯一强调色」→「青绿是唯一强调色」；新增「强调色与语义色的边界」说明段，明确全站色相结构 = 深蓝（品牌）+ 青绿（唯一强调）+ 四个语义色 |
| §3.2 浅色主题表 | 改值 | `--color-accent` / `--color-accent-strong` / `--color-accent-tint` 三行全部换值并重算对比度；禁止组合由 2 条扩为 3 条（新增「强调色不得用于状态标记」与「语义色不得用于强调」） |
| §3.3 深底区块 | 新增判定 | 明确「深底区块不使用任何强调色」，给出实测数据与同色相浅色变体 `#5EEAD4` 的备选条件 |
| §3.4 深色主题（备用） | 改值 | accent / accent-strong / accent-tint 三行换值 |
| §3.5 语义色 | 改值 + 新增说明 | success `#1F6F43` → `#2A6E2D`（色相 147° → 123°）；新增「success 为何调整」与「warning 为何不变」两段理由 |
| §3.6 用色规则 | 新增行 | 新增 `[TBD]` 占位数据行与「深底区块」行；关键数字行补上 HEX 与对比度 |
| §7.4 询盘表单 | **修正键名错误** | `contact.form.context_product` / `context_industry` → **`contact.context.product_template` / `contact.context.industry_template`**；说明 `contact.context` 是 `contact` 下独立子对象；`contact.form` 现为 38 键；成功面板按钮键名补为 `contact.form.send_another` |
| §7.13 chip | 改值 + 新增行 | 强调 chip 换值；成功 chip 换值；新增「警告 chip」行（供 §7.18 文件状态使用）；`[TBD]` chip 归入 warning 族 |
| §7.14 Alert | 改值 | success 变体文字色 `#1F6F43` → `#2A6E2D`；warning 变体用途补上「文件为参考模板」 |
| §7.18 文档下载区块 | **扩展** | 由 3 行表格扩为「形态 A 有文件 / 形态 B 无文件」两套完整规范，含文件元数据、下载按钮无障碍要求、文件状态标签、跨形态共同规则 |
| §7.19 `is-tbd` | **配色重新决策** | 新增三方案对比表（保留琥珀 / 中性灰 / 青绿），结论为「保留琥珀并归入 warning 语义族」；CSS 改用 token 引用；文字色 `#7A5B00` → `--color-warning` `#8A5A00` |
| §10.1 对比度 | 改值 + 新增行 | 大号文字行、禁止组合行更新；新增「语义色区分度」行（色相差 ≥40° 的设计硬约束） |
| §12.1 CSS token | 改值 | `--color-accent*` 三项、`--color-success`、`--color-tbd-text` / `--color-tbd-bg`（改为引用 warning token）；深色备用块同步 |
| §13.2 开放问题 | 更新 + 新增 4 项 | O5 更新（① ② 已落地，③④ 仍缺）；新增 O11（化学式 Unicode 下标渲染风险）、O12（COA 4 列内联表）、O13（`documents[]` schema 扩展 + 4 个语言包键）、O14（素材 28 个产品 vs `products.json` 35 条） |
| 结尾三行 | 改写 | 「关键取舍」补上 v2 的核心收获（强调色与语义色的边界）；「最容易走样的 2 个点」第 2 点换成 v2 新风险（强调色/语义色边界），原 CSP 点以引用块保留 |

### 14.2 新强调色与全部实算对比度

**`--color-accent: #0F766E`**（青绿，色相 175°）。选它的理由：它是「品牌深蓝 209°」与「success 绿 123°」之间的中点（距深蓝 34°、距 success 52°），是三个色相里相互区分度最好的位置；同时三个浅底全部达到**正文级 4.5:1**，不需要「仅限大字」的降级使用。

| 组合 | 对比度 | 判定 |
|---|---|---|
| `--color-accent` `#0F766E` on `--color-bg` `#FFFFFF` | **5.47** | AA（正文级）✅ |
| `--color-accent` `#0F766E` on `--color-surface` `#F4F6F8` | **5.05** | AA ✅ |
| `--color-accent` `#0F766E` on `--color-surface-2` `#EAEEF2` | **4.69** | AA ✅（最弱的一档，仍高于 4.5） |
| `--color-accent` `#0F766E` on `--color-accent-tint` `#E6F2F1` | **4.78** | AA ✅ |
| `--color-accent-strong` `#0B5C56` on `#FFFFFF` | **7.84** | AAA ✅ |
| `--color-accent-strong` `#0B5C56` on `--color-surface` `#F4F6F8` | **7.23** | AAA ✅ |
| `--color-accent-strong` `#0B5C56` on `--color-accent-tint` `#E6F2F1` | **6.84** | AA ✅ |
| `--color-accent-tint` `#E6F2F1` 上的 `--color-text-3` `#5A697A` | **4.91** | AA ✅ |
| `--color-accent-tint` `#E6F2F1` 上的 `--color-brand` `#123C63` | **9.90** | AAA ✅ |
| `#FFFFFF` on `--color-accent` `#0F766E`（**不采用**，仅备查） | **5.47** | AA，但设计规则禁止 accent 作按钮底色 |
| `--color-accent` `#0F766E` on `--color-brand` `#123C63` | **2.07** | ❌ **禁止组合**（比 v1 琥珀 2.27 更差） |
| `--color-accent` `#0F766E` on `--color-brand-strong` `#0B2A47` | **2.67** | ❌ **禁止组合** |
| 备选浅变体 `#5EEAD4` on `--color-brand` `#123C63` | 7.66 | 技术可用，**本次不引入**（§3.3） |
| 备选浅变体 `#5EEAD4` on `--color-brand-strong` `#0B2A47` | 9.88 | 同上 |

**success 调整后的实算值**（`#1F6F43` → `#2A6E2D`，色相 147° → 123°）：

| 组合 | v1 `#1F6F43` | v2 `#2A6E2D` |
|---|---|---|
| on `#FFFFFF` | 6.15 | **6.24** ✅ |
| on `--color-success-bg` `#EAF4EE` | 5.47 | **5.55** ✅ |
| on `--color-surface` `#F4F6F8` | — | **5.76** ✅ |
| on `--color-surface-2` `#EAEEF2` | — | **5.35** ✅ |
| 与 accent 的亮度对比 | **1.12**（色相差 28°）❌ | **1.14**（色相差 52°）✅ |

**深色主题（备用，不启用）的 accent**：`--color-accent: #5EEAD4`（配 bg `#0B1B2B` **11.77**、配 surface `#12283D` **10.16**、配 surface-2 `#1A3550` **8.51**）、`--color-accent-tint: #10343A`（accent 配此底 **9.02**）。

### 14.3 `is-tbd` 配色最终决策

**决策：保留琥珀色，但归入 warning 语义族，不新增任何色相。**

| 项 | v1 | v2 |
|---|---|---|
| 文字色 | `#7A5B00`（配底 5.74:1） | **`--color-warning` `#8A5A00`**（配底 **5.39:1**） |
| 底色 | `#FDF3E2` | `--color-warning-bg` `#FDF3E2`（不变） |
| 边框 | `1px dashed #C9A227` | `1px dashed --color-tbd-border #C9A227`（不变） |
| 定位 | 未明确归属 | **warning 语义族**；token 层面字面成立（`--color-tbd-text: var(--color-warning)`） |

**理由（三方案对比，完整版见 §7.19）**：
- **不选中性灰**：灰色在通用语义里是「禁用 / 空值」而非「待填」，35 行表格里一片灰 chip 会被读成「数据不可用」，比琥珀更糟；且灰色已被 `--color-disabled-text` 占用，语义冲突；「待填」是需要被注意的状态，中性色会降低可见度。
- **不选青绿（accent）**：会让「待填数据」与「关键数字」同色，占位模式下 35 行表格全是强调色，视觉噪音极大；强调色兼任状态标记会让「唯一强调色」原则失效。
- **选琥珀 + 归入 warning 族**：① 「数据待确认」本质就是 warning 状态；② 琥珀（39°）与青绿（175°）色相差 **136°**，是全站区分度最高的一对，占位标记在表格里最醒目；③ **不新增色相**——`--color-warning` / `--color-warning-bg` 本来就在调色板里（v1 时琥珀同时兼任强调与警告，v2 只是把它退回纯语义角色），全站色相结构与 v1 完全一致；④ 文字色统一到 `--color-warning` 后调色板少一个色值，`#7A5B00` 移除。

**硬规则（已写入 §3.2 禁止组合 3、§3.5、§3.6、§7.13、§7.19、§12.1 token 注释，共 6 处）**：`is-tbd` 的琥珀是**语义色**，不得用于任何强调用途；青绿强调色**不得**用于 `[TBD]` 或任何状态标记。

### 14.4 §7.4 键名修正

| 项 | v1（错误） | v2（实际落地） |
|---|---|---|
| 产品上下文条 | `contact.form.context_product` | **`contact.context.product_template`**（`Inquiring about: {{product}}`） |
| 行业上下文条 | `contact.form.context_industry` | **`contact.context.industry_template`**（`Industry: {{industry}}`） |
| 所在对象 | 误写在 `contact.form` 下 | `contact.context` 是 `contact` 下**新增的独立子对象** |
| `contact.form` 键数 | 37 | **38**（新增 `contact.form.send_another` = `Send another inquiry`） |

前端按实际键名读取；旧键名已作废。

### 14.5 §7.18 扩展内容

由「3 行状态表」扩为**两套互斥形态**：

**形态 A · 有文件**（`documents[]` 非空）：桌面 3 列 / 平板 2 列 / 移动 1 列的卡片，每卡 7 个元素——① 32px 文档图标 ② 文件类型名（`documents.coa` 等，H4，**不是链接**）③ 文件名（`--font-mono` 14px，`word-break: break-all`，最多 2 行）④ 元数据行（文件类型 chip `PDF`/`HTML` + 语言 chip + 文件大小）⑤ 更新时间（`Updated 2026-12`，ISO 年月，**不本地化日期格式**）⑥ 文件状态标签（条件渲染）⑦ 下载按钮（次按钮 44px 高，100% 宽）。

**下载按钮无障碍硬项**：`<a href download>`（不用 `<button>`，无 JS 也要能下载）；**`aria-label` 必须包含文件类型名 + 文件名 + 格式 + 大小**（如 `Download COA — Certificate of Analysis, calcium-formate-coa.pdf (PDF, 248 KB)`），**禁止**只写「下载」；可见文案须被 `aria-label` 包含（WCAG 2.5.3 Label in Name）；不加 `target="_blank"`、不加外链图标；`url` 为空/占位/非根绝对路径 → 整条不渲染。

**文件状态标签（来自素材 §3.2 / §3.3 的合规要求）**：`final` → 无标签；`template` → 警告 chip + 卡片边框改 `--color-warning-border`；`withdrawn` → 整条不渲染。**`status` 字段落地前，形态 A 一律按「参考模板」渲染**——素材自己的发布前清单写明 COA 的典型值必须换成客户批次数据、SDS 是必须补全公司信息并经安全专业人员审核的参考模板，页面不得把模板当正式文件发出去。

**形态 B · 无文件**（当前 35 条全部如此）：保持 v1 设计不变——不渲染任何下载链接，只渲染 `documents.available_on_request` 说明（info 图标 + `--color-surface` 底 + 1px 边框 + 16px 20px 内边距）。

**跨形态共同规则**：图标一律 `--color-brand` 描边不填色；形态 A 显示文件数、形态 B 不显示；文件名 `dir="ltr"` + `unicode-bidi: isolate`；移动端按钮 100% 宽、文件名允许 3 行；无动效。

### 14.6 换色后产生的新禁止组合

| # | 组合 | 对比度 | 说明 |
|---|---|---|---|
| 1 | `--color-accent` 配 `--color-brand` / `--color-brand-strong` | 2.07 / 2.67 | **v1 已有，v2 更严重**（v1 琥珀为 2.27）。深底区块不使用任何强调色 |
| 2 | `--color-accent` 用于 `[TBD]` 或任何状态标记 | — | **v2 新增**。会导致占位模式下 35 行表格全是强调色，「唯一强调色」原则失效 |
| 3 | 语义色（success / warning / danger / info）用于任何强调用途 | — | **v2 新增**。不得当关键数字色、导航指示条、按钮底色 |
| 4 | `--color-accent` 与 `--color-success` 相邻使用且仅靠颜色区分 | 亮度 1.14 / 色相差 52° | **v2 新增**。两者均须配图标 + 文字（§10.7 已要求）；且**不得**把 accent 与 success 用在同一个组件里 |

### 14.7 v2 未改动的内容（确认）

间距阶梯、容器与栅格、圆角与阴影、断点数值、产品表降级策略（§6.3）、移动端导航形态、组件尺寸（按钮 48/44px、输入框 48px、表格行高 60px、chip 24px、tap 44px）、五张页面线框、RTL 规范（§9）、无障碍硬项（§10，除对比度数值）、图形母题与 32 个图标清单（§11）、token 的结构与命名（§12，除色值）——**全部保持 v1 不变**。

---

## 15. v3 变更记录

> v3 = 主理人 P0 指令（批准 success 换色 + 要求规格表改三列 + 批准 O11 下标方案 + 追加「图形不得表达产品颜色」）。**只改了 §7.7（重写）、§11.1（追加一段颜色约束）、§13.2（O5 / O11 / O14 状态标记），并追加本节。** 其余章节一字未动。

### 15.1 变更清单（按章节）

| 章节 | 变更类型 | 内容 |
|---|---|---|
| §7.7 | **重写** | 两列键值表 → **三列数据表**（检测项 / 规格限值 / 检验方法），拆为 7.7.1–7.7.9 九个小节：桌面布局、限值列数值型/文本型判定、窄屏三行块降级、RTL、长文本与标准号、`<sub>` 规则、`variant` 分组行、表头键名建议、与 v1 差异汇总 |
| §11.1 | **追加一段** | 新增「v3 颜色约束（硬规则，P0）：全站抽象图形一律不表达产品颜色」+ 术语澄清。**五个母题本身已是中性描边、未填充白色，无需改动图形本身**（详见 §15.3） |
| §13.2 O5 | 状态标记 | **已关闭**（③ `products.empty_state`、④ `nav.breadcrumb_collapse_label` 已落地；五语 1832 叶子键零差异） |
| §13.2 O11 | 状态标记 | **已批准**，设计侧补充落地为 §7.7.6；待前端实现 |
| §13.2 O14 | 状态标记 | **已关闭**（产品线已替换为 28 条，与源文档一致；`documents[]` 28 条全为空 → 形态 A 本轮不渲染） |
| §15 | 新增 | 本节 |

### 15.2 三列规格表最终数值（前端速查）

| 项 | 桌面 ≥1024px | 窄屏 <1024px |
|---|---|---|
| 形态 | 三列表（`<thead>` 3 × `<th scope="col">`） | 行内三行块（同一 DOM + `display: block` + 显式 role） |
| 宽度 | 内容宽 **1152px**（不再 720px） | 100%；平板 2 列 gap 20px / 移动 1 列 |
| 列宽 | 检测项 **32%** / 规格限值 **34%** / 检验方法 **34%**（`<col width>` HTML 属性） | — |
| 行高 | 最小 **48px**，`vertical-align: top`，行间 1px `--color-border`，无竖线无斑马纹 | 块内 `padding: 12px 16px`，块间距 12px |
| 表头 | 底 `--color-surface-2`、字 `--color-text-2`（6.65:1）、13px/600、高 48px、**不 sticky**；大写 + 0.04em 仅 en/es | 视觉隐藏但保留给读屏（`clip-path: inset(50%)`） |
| 检测项 | 16px/1.5，`--color-text-2`，`start`，最多 2 行，不截断 | 16px/600，`--color-text`，作为块标题 |
| 规格限值 | mono 15px/1.5，`--color-text`，`tabular-nums`；**数值型 `end` + nowrap / 文本型 `start` + 允许 3 行** | mono 15px，`start`，**无 `data-label`** |
| 检验方法 | **14px/1.5，`--color-text-2`**（不用 text-3），`start`，最多 2 行 | 14px `--color-text-2`，**必须带 `data-label`**（来自 `dict.spec_col_method`） |
| 标准号 | `<span class="std-no" dir="ltr">`，`isolate` + `nowrap`，**不换等宽字体** | 同左 |
| ~~`variant` 分组行~~ | **v4 已作废**（用户拍板方案 B：变体拆成独立产品，28 → 30 条，`specs[]` 不再有 `variant` 字段）。规格表是普通三列表，**不写 `scope="rowgroup"`、不渲染分组行** | 同左（无对应处理） |
| `<sub>` | `font-size: max(0.75em, 11px); line-height: 0; position: relative; vertical-align: baseline; bottom: -0.25em` | 同左（全站通用，建议写进 `base.css`） |
| RTL | 列序自动翻转（检测项在右）；对齐全用逻辑属性；**删除 v1「RTL 下值列改 start」的错误规定** | `::before` 用 `margin-inline-end` |
| 表头键名 | **`dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`**（全局，3 键 × 5 语） | `data-label` 复用 `dict.spec_col_method`，不新增键 |

### 15.3 图形颜色约束（P0，主理人追加指令）

**结论：§11 的五个几何母题本身已是「中性描边、未填充白色」，未发现任何白色晶体 / 白色粉末堆图形，因此图形本身无需改动；本次只追加一条硬规则把「不表达产品颜色」写死。**

| 检查项 | 现状 | 判定 |
|---|---|---|
| M1 晶格 | 六边形网格，描边 1px，`opacity 0.08` | ✅ 中性描边 |
| M2 颗粒 | 圆点，`fill="#123C63"` `opacity 0.12`（品牌深蓝填充，**不是白色**） | ✅ 中性 |
| M3 单晶 | 正六边形描边 2px + 一条 45° 高光线（描边，非白色填充） | ✅ 中性描边 |
| M4 斜切角 / M5 空态 | 纯描边几何 | ✅ 中性描边 |
| §11.3 `hero-lattice.svg` | 描边 `#123C63` + 颗粒 `fill="#123C63"` | ✅ 无白色填充 |
| §11.5 的 32 个图标 | `fill: none`，唯一例外是 `currentColor` 强调点 | ✅ 单色线性 |
| 行业图标 48px | 单色线性，描边 2 | ✅ 未引入产品颜色 |
| 产品详情页 | 无「外观示意」插画（外观由 `dict.appearance` 文字 + 属性速览承担） | ✅ 无需改 |
| §6.2 / §7.16 / §8.1 的「抽象晶体图形」措辞 | 指 M1 晶格描边母题 | ✅ 术语澄清已写入 §11.1 |

**为什么必须写死这条规则**：28 个产品中 **20 个白色/无色、8 个不是**（PAC 黄至棕黄色粉末、柠檬酸螯合铁 绿至红棕色结晶粉末、一水硫酸锰 淡粉色结晶、七水硫酸钴 玫瑰红色结晶、EDDHA-Fe 6% 暗红棕至黑色微粒、椰壳活性炭 黑色颗粒或粉末、电石 灰至棕色块状、硫酸铝 白至浅黄色片状/颗粒/粉末）。任何「画成白色」的图形都会让这 8 个产品的页面与图形互相矛盾；而按 `appearance` 枚举给每个产品画对应颜色的图形，会引入 23 种颜色、破坏 v2 定下的「全站只有深蓝 + 青绿两个有色相家族」原则，且把装饰图形变成事实性表述（画错颜色比不画更糟）。**图形只表达几何，不表达颜色。**

### 15.4 v3 发现的阻塞与漂移（未在 v3 范围内修改，需派工）

| # | 问题 | 证据 | 影响 | 建议归属 |
|---|---|---|---|---|
| **B1** | `products.json` 的 **28 个 slug 与语言包 35 个 `product.*` 键零重叠** | 25 个产品无对应语言包键；32 个 `product.*` 键是孤儿 | **阻塞**：28 个产品页的产品名 / 摘要 / 应用 / 文档文案全部取不到键 | content-strategist（补键）+ requirement-architect（确认 slug 命名） |
| **B2** | `dict.spec_item` 只有 **28 项**，而 `products.json` 实际用了 **146 个 `item` 枚举** | 缺 **145** 项，孤儿 27 项 | **阻塞**：规格表 269 行里绝大多数检测项标签取不到键；site-spec §5.4.3 的自校验（V18）必然报错 | content-strategist（site-spec §5.4.3 已预告「预计 100+ 项」） |
| **B3** | 规格表三列表头键 `dict.spec_col_item` / `spec_col_value` / `spec_col_method` **五语全缺** | 五个语言包对 `spec_col` / `col_item` / `col_value` / `col_method` 命中数均为 0；`products.detail` 不存在 | **阻塞**：表头不落地，规格表无法渲染 | content-strategist（15 个叶子键；建议 en 值 `Test item` / `Specification` / `Test method`） |
| **B4** | site-spec §5.4.3 有一段写给设计侧的 note：「抽象图形**必须按 `appearance` 枚举着色**，不得沿用『全站白色晶体』假设」 | 与主理人 v3 裁决「图形一律不表达产品颜色」**直接冲突** | 需求文档与设计规范不一致，前端可能按 site-spec 画彩色图形 | requirement-architect 修订该 note；本规范按主理人裁决执行（§11.1 + §15.3） |
| **D1** | §7.20 属性速览写「7 项」，site-spec §3.3 现为 **9 项**（新增 化学式 / 分子量 / 依据标准，HS 条件渲染） | site-spec §3.3 区块 3 | 组件规格与需求不一致（4 列 × 2 行的线框需要重排） | **v4 已修**（§7.20 重写为 9 项 + HS 条件渲染 + 多等级 chip） |
| **D2** | §6.3 产品表按 **8 列**定宽，但 site-spec §5.4.4 规定 HS 列**全局条件渲染**（`hsColumnVisible`），当前 28 条 `hs_code` 全为 `[TBD]` → 实际只有 **7 列** | site-spec §5.4.4 + `products.json` | 8 列宽度按 8 列计算，隐藏 HS 后 9% 宽度悬空；§6.3 的「1024px 最小列宽 78px」检查表需重算 | **v4 已修**（§6.3 给出 `data-hs="hidden"` 的 7 列宽度：产品名 33%） |
| **D3** | `specs[].variant` **未出现在 site-spec §5.4.1 字段表** | 2 个产品、4 个 variant 值已存在 | 字段无权威定义，「同一产品内 variant 必须连续」这条约束无处声明 | **v4 已作废**——用户拍板方案 B（变体拆成独立产品），字段整体删除，**不需要补字段行**；主理人已通知 requirement-architect 确认清除 |
| **D4** | 规格表里有 **30 行 `appearance`**（如 `White crystalline powder or flakes, free from visible impurities`），与属性速览的外观项重复 | 269 行中 30 行 `item = appearance` | 同一信息在同页出现两次；且这些行是文本型限值（正是 7.7.2 分类规则存在的原因） | **主理人已裁决保留**（采购拿页面与 COA 逐行核对）；site-spec §5.4.7 亦明确「这不是重复，是采购方看规格表的习惯」。**关闭** |
| **D5** | §4.5 与 §9.3 需同步两处例外 | §4.5「规格值右对齐」、§9.3「规格值 nowrap」 | §7.7.2 的「文本型左对齐」与 §7.7.5 的「文本型允许换行」是 v3 新增例外，§4.5 / §9.3 未同步 | **v4 已修**（§4.5 拆为数值型 / 文本型两行并补方法列；§9.3 拆为两行并补 4 个非翻译技术字段） |
| **D6** | **（v4 新发现）所属行业 chip 组（site-spec §3.3 区块 2，v2 新增）在本规范里完全没有设计** | site-spec §3.3 第 2 项：「H1 + 摘要 + **所属行业 chip 组**（渲染 `industries[]` 全部行业，主行业排在首位并带 `aria-current`；chip 为指向对应行业页的链接；无障碍标签取 `nav.industries`）」 | 前端无组件可照着写；§8.4 线框缺一个区块 | **v4 已在 §8.4 线框补上并给出线框级数值**；**独立组件规范（建议 §7.24）待 v5** |
| **D7** | **（v4 新发现）`grades[]` 多等级在属性速览里的呈现未设计** | site-spec §3.3 第 3 项：「等级（`grades[]` 多等级时，主等级在前、其余作为 chip 追加）」；10/28 产品有多个等级，1–4 个 | 前端不知道多等级怎么渲染 | **v4 已在 §7.20 定义**（主等级 16px/600 + 其余为 §7.13 chip）；产品表「等级」列仍只显示 `grade`（主等级） |
| **D8** | **（v4 新发现）多值 CAS 号会撑破列宽** | 实测最长 `cas` = 34 字符（`potash-alum`：`7784-24-9 / 10043-67-1 (anhydrous)`），另有 `citric-acid-monohydrate`、`trisodium-citrate-dihydrate` 各 31 字符；§4.5 现行规定 CAS `white-space: nowrap` | 产品表 CAS 列 10%（98–115px）放不下 34 字符不换行；属性速览 4 列（每列约 270px）同样放不下 | **v4 已在 §4.5 / §7.20 放宽**：CAS 允许在 ` / ` 处换行、最多 2 行。**§6.3 的 CAS 列宽（10%）仍需 v5 复核**（本轮范围限定为 HS 列宽，未改 CAS 列） |

### 15.5 v3 未改动的内容（确认）

§1 设计方向、§2 五条原则、§3.1–§3.6 全部色值与对比度（success `#2A6E2D` 已在 v2 落地，v3 无新增换色）、§4 字体阶梯、§5 间距与栅格、§6 响应式断点与产品表降级策略、§7.1–§7.6 与 §7.8–§7.23 全部组件、§8 五张线框、§9 RTL（除 §7.7.4 内联的修正）、§10 无障碍、§11.2–§11.5 图形尺寸与 32 个图标清单、§12 全部 token、§14 v2 变更记录——**全部保持不变**。

> **v4 已回补的三处**：§8.4 线框（规格表改三列 1152px + 属性速览 9 项 + 补所属行业 chip 组）、§7.20（7 → 9 项）、§6.3（HS 隐藏时的 7 列宽度）、§4.5 / §9.3（文本型例外）。见 §16。

---

## 16. v4 变更记录

> v4 = 主理人授权修四处漂移 + 删除 `variant` 分组设计。**只改了 §7.7（删 variant + 更新基线与键名状态）、§6.3（HS 隐藏列宽）、§7.20（7 → 9 项）、§8.4（线框）、§4.5 / §9.3（文本型例外 + 非翻译技术字段），并追加本节。配色与组件尺寸一律未动。**

### 16.1 变更清单（按章节）

| 章节 | 变更类型 | 内容 |
|---|---|---|
| §7.7 | **删除 + 更新** | ① **删除 7.7.7 `variant` 分组行整节**（`<tr class="spec-group">` / `scope="rowgroup"` / 窄屏小标题块），并在 7.7.8 末尾留一条「v4 删除」说明；② 数据基线在 **30 条**上重跑复核（269 行不变、每产品 6–15 行、数值型 228 / 文本型 41、`variant` 出现 0 次）；③ 7.7.7 表头键名由「建议」改为「**已裁决**」。~~并指出 site-spec 仍有三处引用旧键名 `products.spec_table`~~ → **该判断为误报，v5 已更正并删除**（site-spec 三处均已正确，见 §16.5 D9） |
| §6.2 | **改三行** | 各断点布局表里「产品表 = 表格（8 列）」改为「**当前 7 列**，HS 隐藏」；「规格表 = 双列（标签 40% / 值 60%）」改为「**三列表 32/34/34，宽 1152px**」；「属性速览（7 项）2 列 × 4 行 / 4 列 × 2 行」改为「**9 项 + HS 条件项**，2 列 × 5 行 / 3 列 / 4 列 × 3 行」。这三行是 v1 遗留、与 §7.7 v3 和 §7.20 v4 直接矛盾，必须同步 |
| §6.3 | **新增小节** | 新增「HS 列全局条件渲染」：给出 HS 显示（8 列）与隐藏（7 列，**当前状态**）两套列宽、9% 全给产品名的理由、`col` 语义 class + `data-hs` 的实现机制（**不能用 `<col>` HTML `width` 属性、不能用 `display: none`**）、窄屏卡片同步、1024px 最小列宽复核 |
| §7.20 | **重写** | 7 项 → **9 项 + HS 条件项**；桌面 4 列 × 3 行 / **平板 3 列**（v1 为 4 列）/ 移动 2 列；新增 7.20.1 逐项值样式表（10 行，含方向、换行、数据来源）与 7.20.2 三个新属性图标（`formula` / `molecular_weight` / `standard`）；修正「包装」用 `packaging_detail` 而非短文案 `packaging`；定义多等级 chip（`grades[]`，9/30 产品为多等级） |
| §8.4 | **重写线框** | ① 规格表由 720px 两列改为 **1152px 三列 + `<thead>`**（含窄屏三行块示意）；② 属性速览由 7 项 4×2 改为 **9 项 4×3**；③ **补上遗漏的「所属行业 chip 组」区块**（site-spec §3.3 区块 2，v1/v3 线框均缺）；④ 相关产品筛选条件改为「`industries[]` 有任一交集」；⑤ 示例数据换成真实的 `citric-acid-monohydrate` |
| §4.5 | **改写** | 「规格值字体」拆为**数值型 / 文本型**两行；新增「检验方法」行与「化学式 / 分子量 / 依据标准」行；CAS 由「一律 nowrap」改为「单值 nowrap、多值允许在 ` / ` 处换行最多 2 行」 |
| §9.3 | **改写** | 规格值拆为数值型 / 文本型两行；新增检验方法（标准号双层包裹）、分子量、依据标准三行；化学式行改为「`formula` 整体包裹 + 标签/限值里的化学式片段单独包裹」（对齐 site-spec §5.8.4） |
| §16 | 新增 | 本节 |

### 16.2 §6.3 · HS 隐藏时的列宽（**v4 数值，已被 v5 更新**）

> **⚠️ v5 已更新本节数值**：CAS 列 10% → **13%**（D8 复核结论：10% 在 1024px 下只剩 74px 内容宽，会把 10 字符的 CAS 从中间断开），产品名相应 33% → **30%**（HS 显示时 24% → **21%**），并新增「单元格内边距 12px」这一 v1–v4 缺失的前提。**前端以 §6.3 正文为准，本节仅作 v4 变更留痕。**

`hsColumnVisible = products.some(p => p.status !== "draft" && p.hs_code !== "[TBD]")`——全站一个布尔值。当前 30 条 `hs_code` 全为 `[TBD]` → **HS 列整列不渲染，实际 7 列**。

| 列 | HS 显示（8 列） | HS 隐藏（7 列，**当前**） | 变化 |
|---|---|---|---|
| 产品名 | 24% | **33%** | **+9** |
| CAS No. | 10% | 10% | — |
| HS Code | 9% | **整列不渲染** | −9 |
| 外观 | 12% | 12% | — |
| 等级 | 11% | 11% | — |
| MOQ | 9% | 9% | — |
| 包装 | 15% | 15% | — |
| 详情 | 10% | 10% | — |

**1024px（内容宽 976px）最小列宽复核**：产品名 33% = 322px、CAS 10% = 98px、外观 12% = 117px、等级 11% = 107px、MOQ 9% = 88px、包装 15% = 146px、详情 10% = 98px——**全部 ≥ 78px ✅**。HS 恢复显示时 8 列最小列宽为 HS 9% = 88px ✅。

**9% 全部给产品名的理由**：产品名是行标识，也是该行唯一进入详情页的入口；es 最长 54 字符在 16px/600 下约 460px，24%（276px）与 33%（380px）都折 2 行，但 33% 时第二行更短、行高更稳。其余六列都是短值，加宽只增加空白；平均分配（每列 +1.3%）在视觉上看不出差别，却让产品名继续吃紧。

**实现机制（两条硬约束）**：① 列宽必须走**外部 CSS 的 `col.col-xxx { width }`**（语义 class，不依赖 `nth-child` 序号，因为 HS 隐藏时列序会前移），**不能用 `<col>` 的 HTML `width` 属性**——HTML 属性无法按条件切换，而外部样式表不受 CSP `style-src 'self'` 限制；② HS 隐藏时**整列不输出**（`<col>` / `<th>` / `<td>` 都不生成），**不能用 `display: none`**——会让 `nth-child` 错位，且读屏仍会读出一个空列。

### 16.3 §7.20 · 属性速览九项（**最终数值**）

| 项 | 字体 | 方向 | 换行上限（桌面 / 平板 / 移动） | 来源 |
|---|---|---|---|---|
| 外观 | 16px/600 | 跟随语言 | 2 / 2 / 3 行 | `dict.appearance` |
| 等级 | 主等级 16px/600 + 其余为 §7.13 chip | 跟随语言 | 主等级不换行，chip 组 wrap | `dict.grade[grades[i]]`，9/30 为多等级 |
| CAS No. | mono 15px | `ltr` + isolate | 单值不换行；多值 2 / 2 / 3 行 | `cas`（最长 34 字符） |
| HS Code（条件） | mono 15px | `ltr` + isolate + nowrap | 不换行 | `hs_code`；隐藏时整项不渲染 |
| 化学式 | mono 15px（含 `<sub>`） | 整体 `ltr` + isolate | 2 / 2 / 3 行 | `formula`（最长 16 字符） |
| 分子量 | mono 15px + `tabular-nums` | `ltr` + isolate | 2 / 2 / 3 行 | `molecular_weight`（最长 26 字符） |
| 依据标准 | **14px 非等宽** | `ltr` + isolate | **3 / 4 / 5 行** | `standard`（最长 93 字符） |
| MOQ | `[TBD]` chip | — | 不换行 | `moq` |
| 包装 | 16px/600 | 跟随语言 | 3 / 3 / 4 行 | **`packaging_detail`**（不是短文案 `packaging`） |
| 保质期 | 16px/600 | 跟随语言 | 2 / 2 / 3 行 | `shelf_life`（最长 47 字符） |

**网格**：桌面 **4 列 × 3 行**（9 项 → 4 + 4 + 1；HS 显示时 10 项 → 4 + 4 + 2）／平板 **3 列**（v1 为 4 列，600px 下每列仅 150px、93 字符的标准会折 5 行）／移动 **2 列 × 5 行**。HS 隐藏时**不留空位**，网格自动回流。

**三个判定（都写了理由）**：① 依据标准**不用等宽**——值常是英文叙述，等宽在 258px 列宽下只有约 30 字符/行、93 字符折 4 行，14px 非等宽约 36 字符/行、折 3 行；② 依据标准**不跨两列**——它排第 7 位，跨列会留网格空洞，用 `grid-auto-flow: dense` 补洞则会让视觉顺序偏离 DOM 顺序，与 WCAG 1.3.2 冲突；③ CAS **不一律 nowrap**——多值用 ` / ` 分隔（实测最长 34 字符），在 ` / ` 处换行不损失信息，而 10% 的产品表列放不下 34 字符不换行。

**新增 3 个属性图标**（16×16、描边 1.25、`fill: none`、`currentColor`，与 §11.5 现有 7 个同规格）：`formula`（六边形 + 45° 短斜线 + 1.5px 圆点，**不画具体原子或数字**）、`molecular_weight`（天平：横梁 + 支点三角 + 两侧浅弧托盘）、`standard`（文档轮廓 + 一条粗横线，与 §11.5 B 的 32×32 文档图标同族但更简）。

### 16.4 `variant` 分组设计已删除（确认）

- §7.7 中 **7.7.7 整节已删除**；§7.7.8 差异表原第 8 行「新增分组行」已删除，改为表后一条「v4 删除」说明；§15.2 速查表的 `variant` 行已标为作废。
- **全文档不再出现** `<tr class="spec-group">`、`scope="rowgroup"`、`.spec-group`、窄屏分组小标题块。
- 规格表就是普通的三列表：**不需要也不具备任何分组能力**。
- `specs[].variant` 字段在 30 条数据里出现次数 = **0**，不需要 requirement-architect 补字段行（主理人已通知确认清除）。
- §15.4 的 **D3 已标为作废**。

### 16.5 v4 顺带发现的新漂移（未在授权范围内，留 v5）

| # | 问题 | 影响 | 建议 |
|---|---|---|---|
| **D6** | 所属行业 chip 组在 v1/v3 规范里**完全没有组件规范**（v4 只在 §8.4 给了线框级数值） | 前端只有线框可参考，缺 hover / focus / RTL / 移动端换行等状态 | **v5 已修**：新增 §7.24 完整组件规范（结构与无障碍 / 视觉与状态 / 布局与换行 / RTL / CSS），并在 §7.13 补「可点击 chip」变体 |
| **D7** | §11.5 的「属性图标 ×7」计数未更新（实际 9 项 + HS = 10 个图标） | 图标清单与 §7.20 不一致 | **v5 已修**：§11.5 C 段扩为 ×10（新增 `formula` / `molecular_weight` / `standard`），§11.4 内联预算 1.4KB → 2.0KB；顺带更正小节标题的「共 32 个」计数错误（分项实数为 A–E 33 个） |
| **D8** | §6.3 的 CAS 列宽 10%（98–115px）放不下 34 字符多值 CAS | 产品表该行会折 2 行，与「CAS 不换行」的旧检查项冲突 | **v5 已修**：CAS 10% → **13%**（产品名 33% → 30% / 24% → 21%），补齐 v1–v4 缺失的「单元格内边距 12px」，并明确单值 nowrap / 多值最多 3 行的换行规则。见 §6.3「CAS 列宽复核（v5）」 |
| **D9** | ~~site-spec 仍有三处引用旧键名 `products.spec_table`~~ **（v5 关闭：设计侧误报）** | ~~V38 会因缺 `products.spec_table` 而阻断构建~~ | **误报，已关闭。** 主理人逐行核实磁盘上的 `docs/site-spec.md`：§5.5.5 已是 `~~products.spec_table.*~~` + 「v3 已删除」+ V42 迁移守卫；V38 现行判定已改为要求 `dict.spec_col_*`；E10 / E15 已改为「不得创建 `products.spec_table`（V42 阻断）」。文档里剩下的 `products.spec_table` 字样全部是变更记录里的历史对照。**设计侧读到的是 architect v3 更新之前的版本，无需任何人改动。** |
| **D10** | §12.1 的 token 表未包含 `--text-small` 与 `--font-mono` 组合的「14px 非等宽」这一新用法 | 前端可能自行硬编码 14px | **v5 已修**：§12.1 在 `--text-mono-*` 之后加了一段注释，说明「依据标准用 `--text-small-size` + 默认字体族，不新增 token」及其理由 |
| **D11** | 正文里仍有 **17 处**「35 条 / 35 行」的旧产品数（§3.6、§7.19、§7.22、§13 C3/C4、文末走样点等），实际已是 **30 条** | 举例文字与事实不符（如「占位模式下 35 行表格变成一片强调色」）；不影响实现 | **v5 已修**：17 处全部替换为 30（并把两处「35 行 × 5 个表格 / 35 行 × 7 表」按实测改为「**59 行 × 7 个表格**」——59 = 30 条产品跨 7 个行业分组的总行数，23 条为多行业）。**变更记录（§14 / §15 / §16）里的历史对照一字未动。** 顺带更正「es 最长 54 字符」→ **38 字符**（实测最长产品名 en/es 均为 EDTA 的 38 字符）与「28 个产品里 20 白 8 非白」→ **30 个产品里 22 白 8 非白** |
| **D12** | **（v5 新发现）§6.3 的「详情」列 10% 放不下 `products.row_cta` 按钮** | 1024px 下该列内容宽 98 − 24 = **74px**，而次按钮（§7.1，padding `0 20px`）装 `View details`（12 字符 14px ≈ 92px）需约 **132px** → 按钮文字必然折 2 行或溢出 | **v6 处理**（本轮范围限定为 CAS 列）。两个候选：① 详情列 10% → 13%（与 CAS 同宽），产品名再让 3%；② 按钮改为「图标 + 文字」或允许 2 行并把 `min-height` 提到 48px。**设计侧倾向 ②**——按钮文案是内容侧的可控项，而产品名宽度已经为 CAS 让过两次 |

### 16.6 v4 未改动的内容（确认）

§1 设计方向、§2 五条原则、§3.1–§3.6 全部色值与对比度、§4.1–§4.4 字体阶梯、§5 间距与栅格、§6.1–§6.2 与 §6.4 断点与导航、§7.1–§7.6 与 §7.8–§7.19 与 §7.21–§7.23 全部组件、§8.1–§8.3 与 §8.5 线框、§9.1–§9.2 与 §9.4–§9.8 RTL、§10 无障碍、§11 图形与图标（除 §7.20.2 引用）、§12 全部 token、§13 开放问题、§14 / §15 变更记录——**全部保持不变**。**配色一个字节未改，组件尺寸一个像素未改。**

---

## 17. v5 变更记录

> v5 = 主理人授权五项（D6 / D7 / D8 / D10 / D11）+ 关闭 D9 误报。**只改了 §7.24（新增）、§7.13（补可点击 chip 变体）、§11.5 / §11.4（图标计数）、§6.3（CAS 列宽 + 单元格内边距）、§12.1（token 注释）、§8.4（chip 摘要指向 §7.24）、§7.7.7 / §16.1 / §16.5（D9 更正）、正文数字校对，并追加本节。配色、组件尺寸、间距刻度、栅格、断点一律未动。**

### 17.1 变更清单（按章节）

| 章节 | 变更类型 | 内容 |
|---|---|---|
| **§7.24** | **新增整节** | 所属行业 chip 组完整组件规范，五个小节：7.24.1 结构与无障碍（`<nav aria-label>` + `<ul>` + `aria-current="true"` + 不用 `aria-current="page"` 的理由）／7.24.2 视觉与状态（默认 / hover / active / focus-visible / 主行业 / visited 六态，全部带实测对比度）／7.24.3 布局与换行（720px 容器、列距 8px + **行距 20px**、44px 点击区用 `inset: -10px 0`）／7.24.4 RTL／7.24.5 CSS 全文 + 三条易错点 |
| §7.13 | 改写 | 新增「可点击 chip `chip--link`」变体行；把 v1–v4 的「chip 不可点击」改为「前六种变体不可点击，**唯一例外是 `chip--link`**，除 §7.24 外全站不得再出现可点击 chip」 |
| §11.5 | 改写 | C 段属性图标 ×7 → **×10**（新增 `formula` / `molecular_weight` / `standard`，各带图形描述与理由 + 共同规格）；小节标题的「共 32 个」按分项实数更正为「A–E 共 33 个图标 + F 品牌图形 3 个 + G 装饰图形 3 个」 |
| §11.4 | 改值 | 内联预算「属性图标 ×7 / 1.4KB」→「×10 / 2.0KB」 |
| **§6.3** | **改值 + 新增小节** | ① **补齐 v1–v4 缺失的「单元格内边距 `padding: 12px`」**（没有它列宽无法核算）；② CAS 列 10% → **13%**，产品名 33% → **30%**（HS 隐藏）／24% → **21%**（HS 显示）；③ 新增「CAS 列宽复核（v5，D8）」小节：实测数据表、为什么只换行不够、列宽取值推导、换行规则、CSS；④ 交叉点检查表 1024px 行按新数值重算 |
| §12.1 | 新增注释 | 在 `--text-mono-*` 之后加一段注释：依据标准用 `--text-small-size` + 默认字体族、不新增 token，附理由与「不要新增 `--text-mono-small`」的明确禁止 |
| §8.4 | 改一段 | 「所属行业 chip 组的线框级数值（待 v5 补 §7.24）」→「完整组件规范见 §7.24」+ 摘要（含列距 8px / 行距 20px 的区分） |
| §7.7.7 | 更正 | 「落地状态」段重写：三个键已落地（`dict.spec_col_*` 五语齐备、`dict.spec_item` 146 项、30 个 `product.<slug>` 就位），并加一条「v5 更正（设计侧误报）」说明 D9 |
| §16.1 / §16.5 | 更正 | §16.1 的 §7.7 行删除「site-spec 仍有三处引用旧键名」的判断；§16.5 的 D6 / D7 / D8 / D10 / D11 标为**已修**、D9 标为**误报已关闭**、新增 D12 |
| 正文 | 数字校对 | 17 处「35 条 / 35 行」→ 30；两处「35 行 × 5 个表格 / 35 行 × 7 表」→ **59 行 × 7 个表格**（实测：30 条产品跨 7 个行业分组共 59 行，23 条为多行业）；「es 最长 54 字符」→ **38 字符**；「28 个产品里 20 白 8 非白」→ **30 个产品里 22 白 8 非白**；§7.7 基线「28 条 / 6–16 行 / 28/28」→ **30 条 / 6–15 行 / 30/30**。**§14 / §15 / §16 变更记录里的历史对照一字未动。** |
| §17 | 新增 | 本节 |

### 17.2 §7.24 · 所属行业 chip 组（前端速查）

| 项 | 值 |
|---|---|
| 位置 | 详情页 H1 + 摘要之下、属性速览之上（site-spec §3.3 区块 2）。**只出现在产品详情页** |
| 结构 | `<nav aria-label="<nav.industries>">` → `<ul>` → `<li>` → `<a class="chip chip--link">` |
| 数量 | 1–3 个（`industries[]`）；主行业 `industries[0]` 在首位 |
| 默认态 | 底 `--color-surface`、字 `--color-brand`（**10.47:1**）、边框 1px `--color-border-strong`（配 surface **3.95:1**，满足 WCAG 1.4.11） |
| hover / focus-visible | 底 `--color-brand-tint`、边框 `--color-brand`、加下划线（`text-underline-offset: 3px`）；focus 另加 2px `--color-focus` 环、offset 2px |
| active | 底 `#DCE6F0` |
| 主行业 | 底 `--color-brand-tint` + 边框 `--color-brand`（**9.78:1**）+ `aria-current="true"`（**不是 `page`**）；底色与边框同时变化，不单靠颜色 |
| visited | **不区分** |
| 尺寸 | 高 24px、padding `0 10px`、`--text-label` 13px/600、圆角 `--radius-sm` 2px、`white-space: nowrap` |
| 容器宽度 | `--container-prose` **720px**（不撑满 1152px） |
| 间距 | `column-gap: 8px` / **`row-gap: 20px`** |
| 点击区 | `position: relative` + `::after { content: ""; position: absolute; inset: -10px 0; }` → **44px 高、不横向外扩** |
| 移动端 | 容器 288px；chip 不换行，长 chip 独占一行；3 个行业 = 3 行 = 112px |
| RTL | flex 自动翻转（主行业在右）；间距与方向无关；行业名**不写** `dir="ltr"` |

**三个最易做错的地方**：① 忘记 `position: relative`（`::after` 会跑位）；② 点击区写成 `inset: -10px`（四边都外扩，左右相邻 chip 的点击区会重叠 12px）；③ 用 `min-height: 44px` 撑点击区（会把 chip 视觉高度撑到 44px，破坏 24px 规格）。

**为什么主行业不用反白（底 `--color-brand` 字白）**：反白 chip 会与页面主 CTA 按钮（§7.1 primary）抢视觉重量，把辅助导航提到与「询价」同级。**为什么不用 `--color-accent`**：§3.6 与 v2 边界——强调色只用于「关键数字 / 强调下划线 / 当前态指示 / 强调 chip」四类位置，行业 chip 是导航不是强调。

### 17.3 §6.3 · CAS 列的最终方案（**调宽 + 换行，两者都要**）

**结论：只允许换行不够，必须同时调宽。** 理由：v1 的 10% 在 1024px 下是 98px，扣掉 24px 内边距只剩 **74px 内容宽**，15px 等宽约 9px/字符 → 只容 8 个字符；而单值 CAS 最长 10 字符（`14075-53-7`，90px）、多值 CAS 的最长不可断片段 11 字符（`(anhydrous)`，99px）。**在 10% 下这些数字会被从中间断开**（`10043-67-1` → `10043-6` / `7-1`），比溢出更糟——CAS 号断开会读成两个不同的号。

**实测数据（30 条）**

| 类型 | 条数 | 最长值 | 字符 | 最长不可断片段 |
|---|---|---|---|---|
| 单值 | 26 | `14075-53-7` | 10 | 10 字符 = 90px |
| 多值 | 4 | `7784-24-9 / 10043-67-1 (anhydrous)` | 34 | `(anhydrous)` 11 字符 = **99px** |

**最终数值**

| 项 | 值 |
|---|---|
| CAS 列宽 | **13%**（1024px 下 127px − 24px = **103px 内容宽 ≥ 99px ✅**，余量 4px；≥1280px 下 150px − 24px = 126px ✅） |
| 产品名（HS 隐藏，7 列） | 33% → **30%**（1024px 下 269px 内容宽，38 字符 334px 折 2 行 ✅） |
| 产品名（HS 显示，8 列） | 24% → **21%**（218px，38 字符折 2 行 ✅） |
| 单元格内边距 | **`padding: 12px`（四边）**——v1–v4 从未规定，本次补齐 |
| 单值 CAS（26/30） | `white-space: nowrap`，1 行 |
| 多值 CAS（4/30） | 在 ` / ` 之后与括号前空格处换行，**最多 3 行**；`overflow-wrap: normal`（**禁止 `break-word`**）、`word-break: keep-all`；构建期打 `cas--multi` class |
| 行高 | 单值 60px（不变）；多值 3 × 22.5 + 24 = **92px**（4 行受影响） |
| 3% 的来源 | **只从产品名出**。包装 15% 在 1024px 下已是 122px 内容宽（es 38 字符折 3 行），再压变 4 行；MOQ 9% 的 64px 刚够放 `[TBD]` chip（约 51px） |

**与 §4.5 的关系**：§4.5 写「多值最多 2 行」是**属性速览**的规则（列宽 258px、内容宽 234px、26 字符/行 → 34 字符折 2 行）；产品表列宽只有 103px（11 字符/行），34 字符必须折 **3 行**。**两处不冲突，是列宽不同导致行数不同**——产品表以 §6.3 为准。

### 17.4 D9 关闭确认（设计侧误报）

**D9 是设计侧的误报，已关闭，site-spec 无需任何改动。** 主理人逐行核实磁盘上的 `docs/site-spec.md`（23:07 更新）：

| 位置 | 实际内容 | 判定 |
|---|---|---|
| §5.5.5 | `~~products.spec_table.*~~` + 「**v3 已删除**」+「语言包中若仍存在该键 → 构建失败（V42）」 | ✅ 正确 |
| V38 | 现行判定为「语言包缺 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method` 任一」，**不再要求 `products.spec_table`** | ✅ 正确 |
| E10 / E15 | 「新增 `dict.spec_col_*`（v3：由 `products.spec_table` 移入 `dict`）」+「**不得创建 `products.spec_table`（V42 阻断）**」 | ✅ 正确 |

文档里剩下的 `products.spec_table` 字样**全部是变更记录里的历史对照**（带删除线或明确标注已删除），不参与判定。**设计侧读到的是 architect v3 更新之前的版本。** 本规范已在 §7.7.7、§16.1、§16.5 三处更正该误报。

**前端只需按 `dict.spec_col_*` 取键，不要创建 `products.spec_table`（V42 阻断）。**

### 17.5 v5 新发现的漂移（留 v6）

| # | 问题 | 影响 | 建议 |
|---|---|---|---|
| **D12** | §6.3 的「详情」列 10% 放不下 `products.row_cta` 按钮 | 1024px 下该列内容宽 98 − 24 = **74px**，次按钮（§7.1，padding `0 20px`）装 `View details`（12 字符 14px ≈ 92px）需约 **132px** → 文字必然折 2 行或溢出 | 两个候选：① 详情列 10% → 13%，产品名再让 3%；② 允许按钮 2 行并把 `min-height` 提到 48px。**设计侧倾向 ②**（产品名已为 CAS 让过一次）。本轮范围限定为 CAS 列，未改 |
| **D13** | CAS 列 13% 只有 **4px 余量**（103px vs 99px 需求） | 若内容侧新增更长的多值 CAS（带更长括号说明），列宽需重算 | 把「CAS 最长不可断片段 ≤ 11 字符」写进**构建期校验**（超出即 warning），而不是等页面溢出才发现。属构建侧，非设计决策 |
| **D14** | §7.20 的属性速览标签来源未写明 | site-spec §5.5.5 规定标签取 `products.attributes`（**10 键**，已含 `formula` / `molecular_weight` / `standard`），`product.<slug>.attributes` 可覆盖（实测现为 7 键）。§7.20 只写了标签样式，没写取哪个键 | v6 在 §7.20 补一行「标签来源：`product.<slug>.attributes.<key>` → 回退 `products.attributes.<key>`」 |

### 17.6 v5 未改动的内容（确认）

§1 设计方向、§2 五条原则、**§3.1–§3.6 全部色值与对比度（一个字节未改）**、§4.1–§4.4 字体阶梯、**§5 间距刻度与栅格（未改）**、§6.1–§6.2 与 §6.4 断点与导航（**断点数值未改**）、§7.1–§7.12 与 §7.14–§7.23 全部组件（**组件尺寸未改**，仅 §7.13 补一个变体行）、§8.1–§8.3 与 §8.5 线框、§9 RTL、§10 无障碍、§11.1–§11.3 图形母题与尺寸、§12.1 token 值（**只加注释，值未改**）、§13 开放问题、§14 / §15 / §16 变更记录（除 §16.1 / §16.5 的 D9 更正与状态标记）——**全部保持不变**。

---

## 18. v6 变更记录

> **授权范围（主理人 v6 指令）**：只改 **§6.3（详情列）** 与 **§7.20（属性标签来源）**，文末追加本节。**不改其他任何数值。**
> **实际改动范围**：§6.3、§7.20，外加 **§7.1 / §7.2 / §7.6 三处「按钮 → 文本链接」的一致性同步**（见 18.4）。这三处不改会与裁决直接矛盾（§7.6 仍写「行内 CTA = 次按钮 44px 高」、§7.1 仍写「44px 表格内」），前端照抄会做回按钮。**未改任何数值**（`--btn-h-md: 44px` 保留，卡片内仍在用；行高 60px 保留）。

### 18.1 变更清单（按章节）

| 章节 | 动作 | 内容 |
|---|---|---|
| **§6.3** | 改值 + 新增两节 | ① 详情列 **10% → 13%**，形态由「次按钮 44px」改为**文本链接**；② 产品名 **21% → 18%**（HS 显示）/ **30% → 27%**（HS 隐藏）；③ HS 条件渲染表按新数值重算（两态合计仍 100%）；④ 「为什么 9% 全给产品名」段的 21%/30% 同步为 18%/27%，并加 v6 提示；⑤ 新增 **「详情列：改为文本链接 + 列宽 13%（v6，D12 裁决）」**（含为什么不是列宽问题、文本链接完整规格表、CSS、窄屏卡片不变声明）；⑥ 新增 **「详情列字符数上限（v6，约束内容侧）」**（五语上限表 + 超限处理写死）；⑦ 新增 **「v6 详情列改文本链接的连带后果」**（HS 显示态 1024–1136px 产品名折 3 行）；⑧ CSS 块 `col-name` / `col-cta` / `data-hs="hidden"` 三处改值；⑨ 数据行 60px 的**理由**更正（数值未变）；⑩ 交叉点检查表 1024px 行按新数值重算 |
| **§7.20** | 新增 7.20.0 | 新增 **「属性标签的来源与回退链（v6 补齐，D14）」**：`product.<slug>.attributes.<key>` → `products.attributes.<key>`，含实测状态表（30/30 条都是 7 键、值与全局完全一致）与「不回退会渲染出裸键名」的警告 |
| §7.1 | 一致性同步 | 次按钮 44px 档位的用途「表格内」→ **「卡片内」**（v6 起表格行内不再用按钮）；`--btn-h-md` 用途注释同步。**数值 44px 未改。** |
| §7.2 | 一致性同步 | 新增「表格内的『详情』链接（v6）」段：与产品名链接的两处差异（默认带下划线 / 不加 hover 底色） |
| §7.6 | 一致性同步 | 「行内 CTA」一行拆为**桌面表格（文本链接）**与**窄屏卡片（次按钮 44px，全宽）**两行 |
| 文末 | 状态更新 | 决策区第 1 项（D12）标为**已裁决关闭**；第 2 项（D13）标为**已派给前端工程师** |

### 18.2 详情列的最终形态（前端速查）

| 项 | 值 |
|---|---|
| 列宽 | **13%**（1024px 下 127px − 24px 内边距 = **103px 内容宽**；≥1280px 下 150 − 24 = 126px） |
| 形态 | **文本链接**，无底色、无内边距、无 40/44px 高度 |
| 字号 / 字重 | `--text-small` **14px / 600**；**不指定 `font-family`**（继承 `html[lang]` 语言栈） |
| 色 | `--color-brand`；hover `--color-brand-strong`；visited 同默认 |
| 下划线 | 默认 1px + `text-underline-offset: 3px`；hover 2px |
| hover 底色 | **不加**（§7.2 的 `padding: 0 2px` + `--color-brand-tint` 规则不适用：吃 4px 宽度，且与行 hover 底叠两层） |
| 对齐 / 换行 | `text-align: center`；**`white-space: nowrap`**（超宽溢出也不折行） |
| 点击区 | 44×44px：`position: relative` + `::after { inset: -11px 0 }`（**只上下外扩**；11px 仍在 12px 内边距内，不越出单元格） |
| 焦点 | 全局规格 `outline: 2px solid var(--color-focus); outline-offset: 2px` |
| 窄屏卡片 | **不变**：次按钮 44px 高、宽度 100% |

### 18.3 五语 `products.row_cta` 字符数上限（约束内容侧）

**约束口径**：渲染宽度 ≤ **103px**（13% 列在 1024px 下的内容宽，**最窄表格态**；≥1280px 为 126px，更宽松）。每字符宽取各文种在 14px/600 下的**保守上限**（非理想值，为不同系统字体的字宽差异留余量）。

| 语言 | 每字符宽（保守） | **上限** | 现值 | 状态 |
|---|---|---|---|---|
| **en** | 0.55em = 7.7px | **≤ 13 字符** | `View details`（12） | ✅ 保守 92px（实际字形约 77px） |
| **es** | 0.55em = 7.7px | **≤ 13 字符** | `Ver detalle`（11） | ✅ 85px |
| **ar** | 0.50em = 7.0px | **≤ 14 字符** | `عرض التفاصيل`（12） | ✅ 84px |
| **ja** | 1.0em = 14px（全角） | **≤ 7 个全角字符** | `詳細を見る`（5） | ✅ 70px |
| **ko** | 音节 14px；空格 4.2px | **≤ 7 个全角当量** | `상세 보기`（4 音节 + 1 空格） | ✅ 60px |

**结论：五语现有标签全部通过，内容侧本轮无需缩短任何语言。**

**超限时的处理（写死）**：由**内容侧缩短该语言标签**（如 es `Ver detalle` → `Ver`、en `View details` → `Details`），**不得为装下长标签而改版式**——不改列宽、不改字号、不允许折行、不加 `text-overflow: ellipsis`（省略号会让访客不知道点进去是什么）。

### 18.4 §7.1 / §7.2 / §7.6 的三处一致性同步（**超出授权范围但必要，请主理人确认**）

裁决把详情列改为文本链接后，以下三处原文会与裁决**直接矛盾**，前端照抄会做回按钮：

| 位置 | 原文 | 已改为 |
|---|---|---|
| §7.6 补充项表 | 「行内 CTA \| 次按钮 44px 高，`products.row_cta` 文案，宽度 100%（表格列宽内）」 | 拆成两行：**桌面表格 = 文本链接** / **窄屏卡片 = 次按钮 44px 全宽** |
| §7.1 次按钮行 | 「高 48px（大）/ 44px（**表格内**）」 | 「高 48px（大）/ 44px（**卡片内**，v6 起表格行内不再用按钮）」 |
| §7.1 尺寸档位 | 「`--btn-h-md: 44px`（表格行内、卡片内、语言切换器项）」 | 「`--btn-h-md: 44px`（**卡片内** CTA、语言切换器项；v6 起表格行内不再使用按钮）」 |
| §7.2 链接节 | 只有「表格内的产品名链接」 | 新增「表格内的『详情』链接（v6）」，写明与产品名链接的两处差异 |

**这四处只改用途描述与新增说明，未改任何数值**（44px 档位保留，卡片内仍在用；行高 60px 保留；所有色值、间距、栅格、断点未动）。**若主理人认为不该动 §7.1 / §7.2 / §7.6，请回退这四处，但需同时接受「规范内部矛盾」的风险。**

### 18.5 v6 记录的连带后果（**未自行修改，留待 HS 回填后复核**）

产品名让出 3% 后，**HS 显示态（18%）**在 **1024–1136px** 区间内容宽只有 152–179px，38 字符产品名的最长不可断片段 `(Ethylenediaminetetraacetic`（16px/600 约 172px）会超出：

| 状态 | 1024px 产品名内容宽 | 结果 |
|---|---|---|
| **HS 隐藏（当前，27%）** | 264 − 24 = **240px** | ✅ 折 2 行，**当前 30 条 `hs_code` 全为 `[TBD]`，不触发** |
| HS 显示（18%）· ≥1137px | ≥ 196px | ✅ 折 2 行 |
| HS 显示（18%）· **1024–1136px** | **152–179px** | ⚠️ 折 3 行，且需 `overflow-wrap: break-word`（会从词中间断开） |

**本轮不改**（授权范围限定）。**HS 回填真实编码后必须重新复核**：① 详情列的 3% 从别处取（包装 15% 已折 3 行、MOQ 9% 的 64px 刚够放 `[TBD]` chip，都不能再压）；或 ② 接受产品名折 3 行 + 补 `overflow-wrap: break-word`。**在 HS 回填之前不要预先改版式。**

### 18.6 v6 未改动的内容（确认）

§1 设计方向、§2 五条原则、**§3.1–§3.6 全部色值与对比度（一个字节未改）**、**§4 字体阶梯（未改）**、**§5 间距刻度与栅格（未改）**、**§6.1 / §6.2 / §6.4 断点数值与导航（未改）**、§6.3 中**除详情列与产品名外的全部列宽**（CAS 13% / HS 9% / 外观 12% / 等级 11% / MOQ 9% / 包装 15% 未改，单元格内边距 12px 未改，**数据行最小高度 60px 未改**）、§7.3–§7.5 与 §7.7–§7.24 全部组件（**组件尺寸未改**）、§7.20.1 / §7.20.2（**未改**，只新增 7.20.0）、§8 五张线框、§9 RTL、§10 无障碍、§11 图形与图标、§12 设计 Token（**值未改**）、§13 开放问题、§14 / §15 / §16 / §17 变更记录（**历史对照一字未动**）——**全部保持不变**。

---

## 19. v7 变更记录

> **性质**：v7 **不是设计变更**，而是**主理人批准前端两处实现偏离后，把规范回写到与实现一致**。规范从「设计侧的意图」退到「已验证的实现」，这是正常收敛，不是妥协。
> **授权范围（主理人 v7 指令）**：只改 **§7.7.4 文本型限值行**、**§7.9 西语条款**，文末追加本节。**其余章节一律不动；不触碰 `src/` 与 `content/`。**
> **编号说明**：指令写的是「§17 v7 变更记录」，但 §17 已被 v5 占用、§18 是 v6，故 v7 顺延为 **§19**。

### 19.1 变更清单

| 章节 | 动作 | 内容 |
|---|---|---|
| **§7.7.4** | 拆行 | 「文本型限值」一行**拆成两条**：① **有本地化覆盖**（`product.<slug>.spec_value.<检验项目>` 存在且非空）→ **按页面方向排版，不加 `dir="ltr"` / 不加 `isolate`**，允许换行；② **无覆盖的原始限值**（英文原文）→ 维持 `dir="ltr"` + `unicode-bidi: isolate`，允许换行。两条都补了实测数据 |
| **§7.9** | 改写 + 新增条款 | ① 原句「这是本规范中唯一按语言区分的断点」改为「**本规范按语言区分的规则共两条**：这一条按语言区分的**断点**，加上下面一条按语言区分的**紧凑规则**」；② 新增 **「西语导航项的紧凑内边距（v7 正式条款 · 适用于 ≥1024px 全区间）」** 条款块：CSS、作用范围、与 1180px 断点的独立关系、禁止的写法、理由、复测要求、数值 |
| **§19** | 新增 | 本节 |

### 19.2 偏离 1 · §7.7.4 文本型限值的方向规则（实测数据）

| 分支 | 判定 | 方向处理 | 实测行数 |
|---|---|---|---|
| **有本地化覆盖** | `product.<slug>.spec_value.<item>` 存在且**非空字符串** | **按页面方向排版，不加 `dir="ltr"`、不加 `isolate`**；允许换行 | **40 行**（30 个产品，覆盖 9 类检验项目） |
| **无覆盖的原始限值** | 覆盖键不存在或为空字符串 | `dir="ltr"` + `unicode-bidi: isolate`；允许换行 | **1 行** |

**覆盖的 9 类检验项目与条数**（实测 `content/locales/*.json`，五语各 40 条、种类一致）：

| 检验项目 | 条数 |
|---|---|
| `appearance` | 30 |
| `solubility_in_water` | 2 |
| `viscosity_average_molecular_weight` | 2 |
| `acidity_or_alkalinity` | 1 |
| `basicity` | 1 |
| `degree_of_hydrolysis_pct` | 1 |
| `ionicity_pct` | 1 |
| `solubility_test` | 1 |
| `water_insoluble_matter` | 1 |
| **合计** | **40** |

**唯一落在「无覆盖」分支的行**：`eddha-fe-6` / `chelated_iron_fe_pct` / `6.0 ± 0.3`。

**数值型不受影响（实测确认）**：228 行数值型中**有覆盖的为 0 行**——40 条覆盖全部落在文本型行上，因此 §7.7.2 的 `data-value-type="numeric"` 判定与 `white-space: nowrap` / `text-align: end` 规则**完全不受本次改动影响**。

> **一条实现守卫（写给前端，本轮未改 §7.7.2）**：数值型 / 文本型判定**必须对「最终渲染值」做**（即覆盖优先：先取 `spec_value.<item>`，没有才取 `specs[].value`），**不能对 `specs[].value` 判定完再替换文本**。当前数据下两者结果相同（228 行数值型无一被覆盖），但将来若出现「原文是数值、覆盖是阿语散文」的行，按原文判定会拿到 `data-value-type="numeric"` → 被强制 `nowrap` + `end` 对齐，阿语散文会被压成一行并右对齐。**这属于构建侧实现约束，不是设计变更。**
>
> **该实现约束已由前端满足** —— `src/components/spec.mjs` 的 `specTable()` 对 `specDisplay()` 的返回值（即最终渲染值）判定 `data-value-type`；无需下发前端任务。（主理人 v7 核实：`const d = specDisplay(P, product, s);` 先取覆盖值、无覆盖才回退 `specs[].value`，随后 `const type = valueType(d.value, NUMERIC_VALUE_RE);` 对显示值判定。同函数用 `d.localized` 决定是否包 `<span class="bidi-ltr" dir="ltr">`，与 §7.7.4 v7 的两条分支一一对应。）

### 19.3 偏离 2 · §7.9 西语紧凑内边距的作用范围

| 项 | 规范（v7） | 实现（`src/styles/layout.css`） |
|---|---|---|
| 规则 | `html[lang="es"] .site-nav__link { padding-inline: 10px; font-size: 15px; }` | 同左 |
| 媒体查询包裹 | **无** | 无 |
| 作用范围 | **≥1024px 全区间**（不限于 1024–1279px） | 同左 |
| 实际可见生效区间 | **≥1180px**（es 的 `.site-nav` 在 1024–1179px 被 1180px 断点隐藏） | 同左 |
| 复测要求 | 真实品牌名替换占位符后，在 **1280 / 1440** 复测；不溢出可收回到 1024–1279px | — |

**理由**：`content/site.json` 的 `brand.name` 当前是占位符 `{{BRAND_NAME}}`（**实测 14 字符**），在 1280px 下会把品牌名挤到省略；真实品牌名长度未知，保留全宽度紧凑规则更安全。

**为什么必须写明「不要加回媒体查询包裹」**：若把紧凑规则限制在 `1024–1279px`，es 在 ≥1280px 会回到 14px padding / 16px 字号——这正是当前溢出的成因。**在真实品牌名落地并复测之前，不得收窄作用范围。**

### 19.4 v7 未改动的内容（确认）

**§1 设计方向、§2 五条原则、§3.1–§3.6 全部色值与对比度、§4 字体阶梯、§5 间距刻度与栅格、§6 全部断点与列宽、§7.1–§7.6 与 §7.8、§7.10–§7.24 全部组件（含全部组件尺寸）、§8 五张线框、§9 RTL、§10 无障碍、§11 图形与图标、§12 设计 Token（全部值）、§13 开放问题、§14 / §15 / §16 / §17 / §18 变更记录——全部一字未动。**

**配色、间距、组件尺寸、token 一律未动**（本轮唯一的数值变化是 §7.9 里西语导航项的 `padding-inline` 14px → 10px 与 `font-size` 16px → 15px，而这两个数值**本来就已经在前端实现里**，v7 只是把它们从「只在 1024–1279px 生效」改写为「≥1024px 全区间生效」——**数值本身不是新的**）。

**未触碰 `src/` 与 `content/`**（仅只读核对 `src/styles/layout.css:225`、`content/site.json`、`content/locales/*.json`、`content/products.json`）。

### 19.5 一处未改但值得记录的观察（不在授权范围，未动）

§13 的 **O8** 与 §12.2 的 `--bp-es-nav` 注释里仍写着「这是本规范唯一按语言区分的断点」。**这两处不需要改**：它们说的仍是「唯一按语言区分的**断点**」，而 v7 新增的是一条**紧凑规则**（不是断点），两句话在字面上依然成立。**若将来再增加按语言区分的断点，这两处才需要同步。**

---

## 20. v8 变更记录

> **性质**：v8 是**补一处规范缺口** —— `.trust-strip__label` 的 `max-width: 22ch` 此前只存在于 `src/styles/components.css`，**v1–v7 的 §7.17 只写了 label「最多 2 行」，没有规定 max-width**，因此它是一个前端自发、无人维护的魔法数。v8 把它写进规范并给出口径。
> **授权范围（主理人 v8 指令）**：**只补 §7.17 这一处**，追加本节。**其余章节一律不动；不改 CSS、不改语言包。**
> **编号说明**：§17 = v5、§18 = v6、§19 = v7，故 v8 顺延为 **§20**。

### 20.1 变更清单

| 章节 | 动作 | 内容 |
|---|---|---|
| **§7.17** | 表格新增 1 行 | 「每项结构」之后新增 **`label` 最大宽度**行：`max-width: 22ch`，并注明**这是行宽（measure）约束，不是「必须单行」约束** |
| **§7.17** | 新增子节 | 新增 **「`label` 的 `max-width: 22ch` 口径（v8 补齐）」**（7 条：① `22ch` 口径、② 各语言 `ch` 基准、③ 生效区间、④ 折行不破坏对齐、⑤ 实测基线、⑥ 不要放宽、⑦ value 侧邻接约束） |
| **§20** | 新增 | 本节 |

### 20.2 补进规范的三条口径（主理人指定）

**① `22ch` 的口径**

`ch` 是「0」字形（U+0030）的前进宽度，**不是平均字符宽**。14px 下 `system-ui` 的「0」≈ 0.55em ≈ 7.7px，拉丁小写平均 ≈ 0.46em ≈ 6.4px → **22ch ≈ 171px ≈ 26–27 个拉丁字符**。**按字符数估算会得出错误结论；判断折行必须按渲染宽度算。**

**② 各语言 `ch` 基准不同**

| 语言 | `ch` 取自 | 22ch ≈ | 字符容量 |
|---|---|---|---|
| en / es | `system-ui` 拉丁「0」≈ 0.55em | **171px** | ~26–27 拉丁字符 |
| ar | 栈首 Segoe UI / Geeza Pro 的「0」**仍是拉丁字形** | **171px** | ~25–27 阿拉伯字符 |
| **ja / ko** | CJK 字体**半角「0」≈ 0.5em** | **154px** | **仅 ~11 个全角字符** |

**ja/ko 的 22ch 只有拉丁约一半的字符容量。** 当前 ja/ko 标签最长 9–10 字符（126–130px < 154px）触发不到，**本轮不需要按 `html[lang]` 区分**；⚠️ **将来 ja/ko 标签变长会先折行**，届时才需区分（`14em` 或不设），**在此之前不要预先加语言覆盖**。

**③ 生效区间**

`22ch` **只在 ≥1024px 是绑定约束**（每列约 270px > 171px）；**640–1023px 时列宽约 130px 比 22ch 更窄，`max-width` 不起作用**，标签在那里本来就折得更多。

### 20.3 顺带写进规范的另外四条（同一子节内，不改任何数值）

- **④ 折行不破坏对齐**：`value` 固定 `min-height: 40px` 且单行 → 四个 value 顶对齐，label 首行同在 y = 48px；折行只让该列块变高。当前数据无折 3 行风险（最长 es 38 字符 ≈ 239px → 2 行）。
- **⑤ 实测基线**：信任条 4 项 × 5 语的字符数表（en 34/17/30/13、es 38/25/34/19、ar 30/20/25/10、ja 8/6/9/4、ko 13/7/11/5），并注明**这是字符数不是宽度**。**en/es/ar 的第 0、2 项今天就已折 2 行**，只有 ja/ko 四项全单行 —— **2 行是常态，不是异常**。
- **⑥ 不要放宽 `max-width`**：放宽到 28ch（≈216px）救不了已折 2 行的第 0、2 项（es 38/34 字符 ≈ 239/214px），只会把 es 从「3 单行 + 1 两行」变成「2 单行 + 2 两行」，**参差更明显**；且 `22ch` 的作用是限制行宽，放宽会削弱约束。**若将来确需放宽，先复核五语全部 4 项的渲染宽度。**
- **⑦ value 侧邻接约束**：`value` 折行会打破「四个 label 首行同 y」的对齐。当前 4 项 value 全为 `[TBD]` chip 不会折；**`site.facts` 回填后需复核 value 是否单行**（尤其 640–1023px 的 ~130px 列里 32px 字号装 `50,000 t` 可能折 2 行）。**与本条的 label 宽度约束互不冲突**（前端正在改 `.trust-strip__value` 的方向属性，本条只约束 label 宽度）。

### 20.4 v8 未改动的内容（确认）

**§1 设计方向、§2 五条原则、§3.1–§3.6 全部色值与对比度、§4 字体阶梯、§5 间距刻度与栅格、§6 全部断点与列宽、§7.1–§7.16 与 §7.18–§7.24 全部组件（含全部组件尺寸）、§8 五张线框、§9 RTL、§10 无障碍、§11 图形与图标、§12 全部 token 值、§13 开放问题、§14–§19 变更记录——全部一字未动。**

**§7.17 内的既有 9 行表格只新增 1 行，未改任何既有行的数值**（`value` 的 `min-height: 40px / 34px`、32px/700、14px、48/40/32px 间距、24px 移动间距均未改）。

**未改 CSS、未改语言包、未触碰 `src/` 与 `content/`**（仅只读核对 `src/styles/components.css`、`src/styles/tokens.css`、`src/styles/layout.css`、`content/locales/*.json`）。

### 20.5 与 v8 无关但已同步的两条（不需设计侧动作）

- **es 标签建议** `Plazo de entrega habitual (días)` → `Plazo de entrega (días)`（24 字符 ≈ 151px，单行）**已由主理人采纳，但等用户给 `lead_time` 的值**（单位天/周未定，文案无法定稿）；en 的降级备选 `Lead time (days)` 只在 1280px 实测溢出时用。**设计侧不跟进。**
- **value 折行提醒**已由主理人转给内容侧（回填 `export_countries` / `annual_capacity` 时一并复核 value 是否单行）。**设计侧不跟进。**

---

## 21. v9 变更记录

> **性质**：v9 是**把前端的实测结论回写进规范** + **补两处实现缺口**。设计侧上一轮给的判断框架被实测验证（第一行命中），因此**列宽一行未改**。
> **授权范围（主理人 v9 指令）**：① 同步 design-spec 的 1180 → 1200；② 作废 §7.9 v7 的一条复测条款；③ 补记两条实现缺口（只补注，不改实现）。追加本节。**不改 CSS / 语言包 / `src/` / `content/`。**
> **编号说明**：§17 = v5、§18 = v6、§19 = v7、§20 = v8，故 v9 顺延为 **§21**。

### 21.1 变更清单

| 章节 | 动作 | 内容 |
|---|---|---|
| **§7.9** | 改值 + 新增注 | es 桌面导航断点 **1180px → 1200px**，汉堡区间 **1024–1179 → 1024–1199**；新增「v9 上调 1180 → 1200 的依据（前端实测）」引用块（截断窗口 1180–1183、1184 余量 0、1200 余量 +15.4px、为何不取 1184、为何不抬到 1240） |
| **§7.9 v7 条款** | 改值 + 作废一条 | ① 条款标题「v7 正式条款」→「v7 正式条款 · v9 修订」；② 「与 1180px 断点的关系」行 → **1200px / 1024–1199 / ≥1200px**；③ 「理由」行由占位符 `{{BRAND_NAME}}`（14 字符）更新为真实品牌名 **`EDO`（3 字符）仍溢出**；④ **「复测要求」行作废**（原文加删除线），改为「已复测……紧凑规则必须全宽度保留，勿收窄作用范围」 |
| **§12.2** | 改值 + 新增注 | `--bp-es-nav: 1180px` → **1200px**；用法示例 `@media (min-width: 1180px)` → **1200px**；新增 ⚠️ 注：**`--bp-es-nav` 不是真正的 CSS 自定义属性，仅作说明**，真正生效值在 `src/styles/layout.css:215` |
| **§13 O8** | 改值 + 补实测 | 区间 1024–1179 → **1024–1199**、断点 1180 → **1200**；补前端实测（1180–1183 截断 35/39px、1184 余量 0、1200 余量 +15.4px） |
| **§6.3** | 新增注 | 「数据行最小高度 60px」下新增 ⚠️ 注：**`min-height` 不适用于 `display: table-row`，该约束在桌面表格态未生效**（描述性而非强制性）；写明「若要真正成立需改为 `td { height: var(--table-row-min-h) }`」，**本轮不改实现**；顺带记录实测行高归属（外观列接管，MOQ 不再是元凶） |
| **§21** | 新增 | 本节 |

**列宽一行未改** —— `col-moq` 保持 **9%**，8 列 / 7 列分配表与 v6 完全一致（设计侧上一轮提供的「10% / 12%」候选方案**作废**）。

### 21.2 前端实测验证了设计侧的判断框架

设计侧上一轮（未实测）推断「新文案下 MOQ 不再是行高元凶，外观列接管」，前端 09:57:38 重建后实测确认：

| 语言 | 1024px MOQ 最高行数（旧 → 新） | 1024px Appearance 最高行数 |
|---|---|---|
| en | 22/26 → **6/26** | **18/26** |
| es | 25/26 → **8/26** | **16/26** |
| ko | 23/26 → **6/26** | **17/26** |

设计侧推断的 es 行数也命中：估「1024 下 es 3 行且仍硬拆 1 处」，实测正是 3 行（`Un / contened / or 20GP`）；1440 下不拆（`Un / contenedor / 20GP`）。

**结论**：`col-moq` 保持 9% 不动。若将来要压行高，**靶子是外观列（12%），不是 MOQ（9%）**。

### 21.3 一条设计决策：表头硬拆**不动**（v9 裁决）

**实测**：1024px 下 `CANTIDAD`（es）拆成 `CANTIDA / D`、`APPEARANCE`（en）拆成 `APPEARANC / E`，两者都是 uppercase + `letter-spacing: 0.04em`，边缘超出 1–9px。

**裁决：不动。** 四条理由：

1. **1–9px 是字体度量边缘** —— `--font-latin` 在 macOS 取 SF、Windows 取 Segoe UI、Android 取 Roboto，字宽差异可达 ±10%。加宽 1% 在某些平台仍会拆，在另一些平台本来就不拆 —— 与设计侧上一轮判定「0.3px 的 `contenedor` 不值得改列宽」**同源**。
2. **再动一次列宽的代价大于收益** —— 意味着又一轮 5 语 × 2 视口 × 7 张表的回归，而 MOQ 刚刚定稿。
3. **表头是标签不是数据** —— `APPEARANC / E` 难看但读者能瞬间还原；与 CAS（`10043-67-1` 拆成两个号）、HS 码、标准号被拆**性质完全不同**，后者会读错。
4. **影响窗口很窄** —— 按 13px/600 + 0.04em 估算（**推断**）：`APPEARANCE` 只在 **1024–1034px**（11px 区间）拆，`CANTIDAD` 在 **1024–1123px**（100px 区间）拆。1440px 下两者都放得下。

**若将来要动，优先级顺序（从便宜到贵）**：

| 顺序 | 方案 | 代价 | 能否解决 |
|---|---|---|---|
| 1 | 表头 `th` 加 `hyphens: auto`（与已下发的 `.cell-small` 西语 hyphens **同源**） | 零成本，不改任何尺寸 | `CANTIDAD` → `CANTI-DAD` ✅；但 en 大写词的断词支持不一致，**不要为 `APPEARANCE` 单独做** |
| 2 | 表头 `letter-spacing` 0.04em → 0.02em | 改一个既有设计值 | `APPEARANCE` 需省 1.4px、此法省 2.6px ✅；`CANTIDAD` 需省 9px、此法只省 2.1px ❌ |
| 3 | 两列各加宽 1% | 又一轮列宽回归 | ✅ 但代价最高 |

**本轮三个方案都不做。**

### 21.4 补记的两处实现缺口（只补注，不改实现）

**① `--bp-es-nav` 不是真 token（§12.2 已补注）**

它只是 `tokens.css` 里的一段**注释**，全站无任何引用；真正生效的是 `src/styles/layout.css:215` 里硬编码的媒体查询。**所以改断点必须同时改 `layout.css`，只改注释不影响渲染** —— 这个断点目前没有单一事实来源。**本轮不重构成真 token**（交付前引入改动有回归风险）。前端已在 `layout.css:215` 旁加注释指向 §7.9，与 §12.2 的注形成双向标注。

**② `--table-row-min-h: 60px` 在桌面表格态不生效（§6.3 已补注）**

CSS 规范里 `min-height` **不适用于 `display: table-row`**，所以实现写的 `.product-table tbody tr { min-height: var(--table-row-min-h); }` 在桌面表格态**不生效**，行高完全由内容决定；只有在窄屏卡片态（`tr` 被改为 `display: block`）下才生效。

**不是 bug** —— 实测所有行的实际行高都 ≥60px（内容 + 24px 内边距已超过），视觉上与规范一致。**但规范里的「最小高度」在表格态并未被强制**，前端若依赖它做布局会落空。**若要真正成立**需改为 `.product-table tbody td { height: var(--table-row-min-h); }`（table-cell 的 `height` 被浏览器当作最小高度）。**本轮不改实现。**

### 21.5 v9 未改动的内容（确认）

**§1 设计方向、§2 五条原则、§3.1–§3.6 全部色值与对比度、§4 字体阶梯、§5 间距刻度与栅格、§6.1 / §6.2 / §6.4 断点与导航、§6.3 全部列宽与内边距（`col-moq` 9% 等 8 列 / 7 列分配表一行未改，行高 60px 未改）、§7.1–§7.8 与 §7.10–§7.24 全部组件（含全部组件尺寸）、§8 五张线框、§9 RTL、§10 无障碍、§11 图形与图标、§12.1 / §12.3 全部 token 值、§13 其余开放问题、§14–§20 变更记录——全部一字未动。**

**未改 CSS、未改语言包、未触碰 `src/` 与 `content/`**（仅只读核对）。

### 21.6 实测 vs 推断

**已实测（前端 09:57:38 重建 / 磁盘可核）**

- 1024px MOQ 最高行数：en 22/26 → **6/26**、es 25/26 → **8/26**、ko 23/26 → **6/26**
- 1024px Appearance 最高行数：en **18/26**、es **16/26**、ko **17/26**
- es MOQ 1024px 折 3 行且硬拆（`Un / contened / or 20GP`）；1440px 折 3 行不拆（`Un / contenedor / 20GP`）
- 西语导航截断窗口 **1180–1183（4px）**；1184 余量 0（39/39 完整）；1185–1199 余量 +0.4 → +14.4；1200 余量 **+15.4px**
- 放宽紧凑内边距回 14px / 16px → 余量 **−33.7px**、品牌名宽度变 **0**
- 品牌名已是真实的 **`EDO`（3 字符）**
- 表头硬拆：`CANTIDAD`（es，1024）→ `CANTIDA / D`；`APPEARANCE`（en，1024）→ `APPEARANC / E`
- `--bp-es-nav` 全站无实际引用（仅 `tokens.css` 注释）

**推断（未经浏览器验证）**

- 表头硬拆的影响窗口：`APPEARANCE` **1024–1034px**、`CANTIDAD` **1024–1123px**（按 13px/600 + 0.04em 估算）
- 方案 2（`letter-spacing` 0.04em → 0.02em）能省 2.6px（`APPEARANCE`）/ 2.1px（`CANTIDAD`）—— 后者不足以解决

---

## 这套规范的关键取舍

**用「信息密度换装饰」**：全站只有两个**有色相**的家族（深蓝 + 青绿）加四个语义色、零渐变、零阴影卡片、零插画，腾出的视觉预算全部给了三件事——表格可读性（行高 60px、8 列定宽、CAS/HS 等宽不换行）、文件区块的排版规格（与规格表同级，且能表达「这份文件还是参考模板」）、以及非母语读者的行宽与行高（720px / 1.7 / 阿语 1.9）。放弃的是「第一眼惊艳」，换来的是「采购和技术评估人能在 30 秒内找到 CAS、HS、等级、包装并判断这家是否专业」。深色模式、占位提示条、行业头图、图标装饰这四项被主动砍掉，因为它们在 B2B 采购场景里收益接近零，却各自带来一整套验收成本。**v2 换强调色后最大的收获不是颜色本身，而是把「强调色」与「语义色」的边界写死了**——这条边界比色值更重要：青绿只做强调，琥珀只做 warning 与 `[TBD]`，两者色相差 136°，谁也不会被误读成对方。**v3 的取舍是「把规格表从两列键值表升级为三列数据表，并让它占满 1152px」**：多出来的一列（检验方法）是采购判断「这个指标能不能自己复测」的依据，也是本站相对贸易商的差异化内容，代价是表格不再与 720px 正文同宽、窄屏必须整块降级；我们用「数值型右对齐 / 文本型左对齐」的构建期打标换掉了「所有限值一律右对齐」的整齐假象——228/269 行是数值、41 行是长句，一刀切的右对齐会让那 41 行左边缘参差，反而更难读。**v3 另一条取舍是「图形只表达几何，不表达颜色」**：28 个产品里 8 个不是白色，任何「画成白色晶体」的图形都会与这 8 个产品矛盾，而按 `appearance` 枚举上色会引入 23 种颜色、破坏两色系原则，并把装饰变成事实性表述——画错颜色比不画更糟。**v4 的取舍是「让表格的宽度跟着数据走，而不是跟着正文走」**：规格表从 720px 拉到 1152px、产品表在 HS 隐藏时把 9% 全给产品名，都是同一条原则——数据表的列宽由该列最长内容决定，正文的 720px 行宽只适用于段落。代价是详情页里「正文窄、表格宽」的宽度差会成为固定节奏（§8.4 已按此画线框），我们接受这个不一致，因为它换来的是「一行一个指标、扫一眼就能比对」。另一条 v4 取舍是**放弃 `variant` 分组行**：用户选择把变体拆成独立产品后，规格表回归最朴素的三列结构——少一个组件变体、少一套 `scope="rowgroup"` 的无障碍处理、少一处前端可能做走样的地方，这比「一张表里塞两种产品」更划算。**v5 的取舍是「列宽由最长不可断片段决定，而不是由平均长度决定」**：CAS 列从 10% 提到 13%，不是为了容纳 34 字符的多值 CAS（那靠换行解决），而是为了容纳其中最长的**不可断片段** `(anhydrous)`（11 字符 = 99px）——数字从中间断开会读成两个不同的号，这比溢出更糟。代价是产品名再让 3%（30%），而产品名恰好还有余量（38 字符在 269px 内容宽下仍只折 2 行）。另一条 v5 取舍是**把 44×44px 点击区的外扩方向写死**：只上下外扩、不横向外扩，行距因此从视觉偏好的 8px 变成功能必需的 20px——我们接受「换行时 chip 之间看起来松一点」，换取「点在两个 chip 边界处不会误触」。**v6 的取舍是「详情列去掉按钮 chrome，而不是继续加宽列」**：13% 的 103px 装不下 132px 的次按钮，再加宽要吃掉产品名 3% 而产品名已为 CAS 让过一次；去掉底色、内边距与 44px 高度后，同样的 103px 装 92px 的文字绰绰有余。代价有两个——① 该列的「可点击」信号从按钮降级为下划线（因此强制默认带下划线，与产品名链接的「默认无下划线」刻意不同）；② **同一个 `products.row_cta` 在桌面表格是文本链接、在窄屏卡片是按钮**，两套形态需要前端分别实现，我们接受这份复杂度，因为「表格里塞按钮」与「卡片里只给一行小字」各自都是更差的选择。

## 前端最容易做走样的 2 个点

1. **产品表在窄屏的卡片化（§6.3）**——最容易出的三个错：① 用 JS 或复制 DOM 做两套结构（HTML 体积超标、无 JS 时坏掉）；② `display: block` 后忘记补 `role="table"` / `role="row"` / `role="cell"`，读屏直接丢失表格语义；③ `data-label` 在前端硬编码而不是从 `products.table.*` 注入，导致五语标签不一致或与 `<th>` 文案不符。正确做法是同一份 `<table>` + CSS 变形 + 显式 role + 构建期注入 `data-label`。
2. **强调色与语义色的边界（§3.5 + §7.19，v2 新增风险点）**——换色后最容易出的两个错：① 顺手把 `[TBD]` 改成青绿（因为「都是待填/待确认」直觉上想统一），这会让占位模式下 30 行表格变成一片强调色，「唯一强调色」原则当场失效——`[TBD]` 必须走 `--color-warning` 族；② 把青绿用在深蓝 CTA 条或页脚上（配 `#123C63` 只有 2.07:1，比旧琥珀更差）。反过来，语义色（success / warning / danger / info）**一律不得**当关键数字色、导航指示条或按钮底色。检查方法：全局搜 `--color-accent` 的每一处使用，确认它只出现在「关键数字 / 强调下划线 / 当前态指示 / 强调 chip」四类位置。

> **v3 新增第 3 个走样点：规格表三列的窄屏变形（§7.7.3）**——最容易出的三个错：① 窄屏直接把「检验方法」列 `display: none`（那是采购判断依据，隐藏等于删信息）；② 忘了给方法单元格注入 `data-label`（块里只剩一行孤零零的 `GB/T 13079`，读者不知道它是什么）；③ 用运行时 JS 或 `:has()` 判断限值是数值还是文本（无 JS 时失效）——必须由构建期按 §7.7.2 的正则打 `data-value-type`。另外三条硬边界：`<sub>` 必须 `line-height: 0` + 相对位移（用 `vertical-align: sub` 会让 48px 行高漂移）；标准号必须 `dir="ltr"` + `isolate` + `nowrap`（否则 RTL 下 `GB/T 13079` 会被重排）；图形一律不得填充白色或任何产品色（§11.1 v3 硬规则）。
>
> **v4 新增第 4 个走样点：HS 条件渲染的列宽切换（§6.3）**——最容易出的三个错：① 用 `<col>` 的 HTML `width` 属性写列宽（HTML 属性无法按条件切换，HS 隐藏时 9% 会悬空）；② 用 `display: none` 隐藏 HS 列而不是整列不输出（`nth-child` 序号错位，且读屏仍会读出一个空列）；③ 窄屏卡片里忘了同步隐藏 HS 行（卡片会多出一行空标签）。正确做法：`<col>` 带语义 class（`col-name` / `col-cas` / …，不依赖序号）+ `<table data-hs="hidden">` + 外部 CSS 覆盖 `col.col-name { width: 33% }`。**另外两条 v4 边界**：属性速览的「依据标准」用 14px **非等宽**（等宽会折 4 行）、**不跨两列**（跨列留空洞，`dense` 补洞会违反 WCAG 1.3.2）；CAS 多值允许在 ` / ` 处换行（34 字符，10% 列宽放不下不换行）。
>
> **v5 新增第 5 个走样点：44×44px 点击区的外扩方向（§7.24.3）**——最容易出的三个错：① 忘记给 chip 加 `position: relative`（`::after` 会跑到最近的有定位的祖先上，点击区整体错位）；② 把点击区写成 `inset: -10px`（**四边都外扩 10px**，左右相邻 chip 的点击区会重叠 12px，点到两个 chip 的边界处会误触）；③ 用 `min-height: 44px` 撑点击区（会把 chip 的视觉高度从 24px 撑到 44px，破坏 §7.13 的 chip 规格）。正确做法：`position: relative` + `::after { inset: -10px 0 }`（**只上下外扩，不横向外扩**）+ `row-gap: 20px`（上下相邻 chip 的点击区各外扩 10px，行距必须 ≥ 20px 才不重叠）。**另外两条 v5 边界**：CAS 多值必须 `overflow-wrap: normal`（用 `break-word` 会把 `10043-67-1` 从中间断开，读成两个号）；产品表列宽必须连同「单元格内边距 12px」一起核算（v1–v4 漏了内边距，导致 10% 的 CAS 列实际只有 74px 内容宽）。
>
> **v6 新增第 6 个走样点：详情列「桌面文本链接 / 卡片按钮」的双形态（§6.3 + §7.6）**——v6 把详情列的 CTA 由次按钮改为文本链接后，**同一个 `products.row_cta` 在两种断点下有两种形态**，最容易出的四个错：① 窄屏卡片里也跟着改成文本链接（卡片有整行宽度，不需要压缩，改了反而丢失「这是主要动作」的信号）；② 桌面表格里仍按 §7.1 次按钮做（`padding: 0 20px` + 44px 高，132px > 103px 必然溢出）；③ 文本链接忘了 `white-space: nowrap`（会折成两行，视觉上像坏掉——这正是主理人否决候选②的理由）；④ 忘了 `::after { inset: -11px 0 }` 撑点击区（14px 文本链接的行盒只有 22.4px，低于 44px 下限）。**另外两条 v6 边界**：文本链接**不加** §7.2 的 `padding: 0 2px` + `--color-brand-tint` hover 底（会吃掉 4px 宽度，且与行 hover 的 `--color-surface` 叠成两层底）；五语标签超限时**由内容侧缩短**，不得改版式、不得加 `text-overflow: ellipsis`。
>
> v1 的第 2 个走样点「`is-tbd` + CSP `style-src 'self'`」**仍然有效**，只是被 v2 / v3 / v4 / v5 / v6 的新风险挤到了第 7 位：`is-tbd` class 只加在包裹 `[TBD]` 文本的 `<span>` 上（不要加在 `<td>` / `<dd>` 上），且 chip 与 SVG 的样式一律走外部 CSS / presentation attributes，不要用 `style=` 属性（会被 CSP 静默拦截）。详见 §7.19 与 §13 C1。

## 需要用户拍板的 1–2 个决策

> **v5：v4 的两个决策均已裁决关闭。** ① **HS 列不永久去掉，保留条件渲染机制**——机制已实现且零成本（当前 30 条 `hs_code` 全为 `[TBD]` → 整列不渲染），HS 编码对采购商核对清关有实际价值，回填后只需构建期切换 `data-hs`，不改设计；HS 列为**待回填项，不作为上线阻断**。② **「依据标准」折 3 行接受现状，不改内容**——`eddha-fe-6` 的值是源文档原文，压短会丢失欧盟法规引用这一关键信息，而法规引用正是采购商判断合规的依据。**属性速览折 3 行可以接受，不得为版面牺牲源数据。**
> v3 的两个决策亦已关闭：① 表头键名**已批准**为 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`，en 值用源文档 COA 原词 `Test item` / `Specification` / `Test method`（三个键已在五语语言包落地）；② 规格表里的 30 行 `appearance` **已裁决保留**（site-spec §5.4.7 亦明确「这不是重复，是采购方看规格表的习惯」）。
> v2 的两个决策：① `documents[]` schema 扩展 + `status` 字段**已获批准**（但用户已决定 SDS 与批次 COA 暂不上线，`documents[]` 在 30 条上全部为空，形态 A 本轮不渲染）；② O12（COA 内联 vs 仅下载）**已被 v3 收敛**——§7.7 的三列规格表就是「COA 四列减去 Typical result」，site-spec §5.4.6 又禁止把典型值写进 `specs[].value`，所以 COA 内联不再是「要不要做 4 列」的问题，而是「将来是否加第 4 列 `dict.spec_col_typical`」，留待 HTML 体积实测后再评估。

**截至 v6，本规范没有阻塞上线的待拍板项。** 以下两项均已处置：

1. ~~**「详情」列 10% 放不下 `products.row_cta` 按钮（§16.5 D12）**~~ **（v6 已裁决关闭）**——主理人否决了设计侧的两个候选（① 13% 仍装不下按钮：132px > 103px；② 表格行里两行按钮视觉上像坏掉，且行高会被撑到 60px+），**裁决为「详情列改为文本链接 + 列宽 10% → 13% + 产品名让 3%」**。已落地，见 §6.3「详情列：改为文本链接 + 列宽 13%（v6）」与 §18.2。**移动端卡片保持按钮形态不变。**
2. ~~**产品表 CAS 列 13% 只有 4px 余量**~~ **（v6 已派给前端工程师）**——主理人裁定「CAS 不可断片段 ≤ 11 字符」的构建期校验属构建侧，写进前端工程师的任务书，**不属于设计决策**。设计侧不再跟进。

**v6 新增一条待复核项（不阻塞上线）**：HS 回填真实编码后，需复核「HS 显示态（产品名 18%）在 1024–1136px 区间 38 字符产品名折 3 行」——见 §18.5。**当前 30 条 `hs_code` 全为 `[TBD]`，该状态不会触发。**

---

## v7 补充：营销型首页与选型指南（2026-12-24）

> 本轮是**内容与转化结构调整**，不新增色值、不新增组件体系、不改 §3.5 强调色边界，因此不重编既有条款号，仅追加本节记录。

1. **首页区块顺序改为 6 段**：`hero → stats → industries → products → value-props → cta`。`statsBar`（`.section--brand`）与 `valueProps` 沿用上一轮已落地的组件；`markets` 组件代码保留但首页不再调用，目标市场信息由内页与 `llms.txt` 承接。移除首页 `trustStrip` / `quality` / `process` / `markets` / `faq`，正文约 7,000 → 4,686 字符（约 33% 精简）。
2. **首屏双 CTA**：主按钮（询盘联系页）+ WhatsApp 直达 `.btn--whatsapp`（`background-color: var(--color-accent)`、`color: #FFFFFF`、hover 用 `--color-accent-strong`，`:visited` 显式锁白色）。这是**青绿强调色首次用于主行动按钮**——需确认与 §3.5 的边界：仅用于首屏 WhatsApp 这一个转化入口，语义色（success / warning / danger / info）仍一律不得作按钮底色，深蓝 CTA 条与页脚仍不得用青绿。
3. **`/guides/` 指南页样式**：`.guide-toc`（`--color-surface` + `--color-border` + `--radius-md`）、`.guide-article__title`（`var(--text-h3-size)`）、`.guide-article__intro` 与复用 `.point-list`；FAQ 沿用既有手风琴。全部引用现有 tokens，无硬编码色值、无 `style=` 属性，CSP `style-src 'self'` 校验通过。
4. **阿语 RTL 注意**：首页数字实力条已用 `<span class="bidi-ltr" dir="ltr">` 隔离数字；WhatsApp 按钮与指南页目录在 RTL 下走逻辑属性，不写 `margin-left/right`。

---

## v8 补充：真实 E-DO 品牌 logo（2026-12-24）

> **背景**：用户提供正式 logo（品牌蓝 `#0B9FE0` 系 + 青绿 `#4DB894` 系，含「E-DO」字样），替换此前占位的 M3 六边形单晶抽象标。本轮是**品牌资产替换**，不改 §3.5 强调色边界（青绿仍只做强调色；真实 logo 作为品牌 imagery 是独立例外，不属于按钮/关键数字用色）。

1. **三件套与色彩取舍**：
   - 页头：`/images/brand/logo.png` —— 480×443 彩色透明底 PNG，桌面 52×48px、移动端 44×40px，显示 2x/3x 屏清晰。
   - 页脚：`/images/brand/logo-white.png` —— 同尺寸纯白反白版。**为什么不用彩色版**：品牌蓝在页脚深蓝底 `#123C63` 上对比度不足，反白版保证辨识度。
   - 浏览器标签：`/favicon.png` —— 64×64 彩色透明底。
2. **图文不重复**：真实 logo 自带「E-DO」字样，故移除页头 `.brand__name` 与页脚 `.site-footer__brand-name` 文字品牌名；`.brand` 由 `flex-shrink: 1` 改为 `0`，logo 固定尺寸不被 flex 压缩（原「品牌名省略让位给导航」的机制随文字移除而失效，因为 logo 已是固定 52px）。无障碍依赖 `<a aria-label="EDO">` 与 `<img alt="EDO">`。
3. **og:image 构图**：由「深蓝底 + M3 单晶 + 位图字体品牌名」改为「白底 + 极淡 M1 晶格 + 居中 420px 真实彩色 logo + 底部 `BASIC CHEMICALS EXPORTER` 定位文案」。晶格单次 alpha 取 0.008（`drawLine` 对同一像素重复覆盖，累积后呈极淡底纹），避免与 logo 争视觉。所有 PNG 处理用 Node 内置 `zlib` 零依赖完成，不引入图像库。
4. **缓存一致性**：`/images/*` 沿用 `public, max-age=86400, must-revalidate`（不带哈希，短缓存保证换图 24 小时内可见）；`/favicon.png` 沿用 7 天缓存。CSP `img-src 'self' data:` 无需改动。

---

## v9 补充：第 8 个行业图标（2026-12-24）

- `INDUSTRY` 图标库由 ×7 扩为 **×8**，新增 `oilfield`：48×48 六边形底座（沿用 `HEX48`）+ 井架三角 `M18 32L24 16L30 32` + 横梁 `M20.5 26H27.5` + 入地钻杆 `M24 32V36` + 地层线 `M16 36H32`，描边 2、`currentColor`，与前 7 个图标同一几何语言、无新色值、无 `style=`。
- 行业卡片网格 `.grid--4`（4 列）由 7 张变 8 张，恰好两行铺满，无孤行；首页行业卡片与总览页均无需改布局。空态行业（当前 0 产品）按 §6 隐藏计数行，卡片高度与其余 7 张一致。

---

## v10 补充：创始人背书区块（2026-12-24）

- About 页在 `story` 与 `facts` 之间新增 `.about-founder` 区块，仅加一条 `border-block-start: 1px solid var(--color-border)` 与上方白底 story 区隔——**不引入新色值、不新增卡片底色、不加头像/装饰**，与「工业极简、信息密度换装饰」的取舍保持一致。
- 文案用 `.prose` 排版（720px 行宽、1.7 行高），与既有正文同规格，保证非母语读者的可读性；阿语 RTL 下边框走逻辑属性 `border-block-start`，无需额外规则。

---

## v11 补充：About 市场国家行（2026-12-24）

- `.market-list` 单项由「地区标题 + 说明」扩为「地区标题 + 国家行 + 说明」，新增 `.market__countries`：`font-size: var(--text-small-size)`、`font-weight: 600`、`color: var(--color-accent)`、`margin-block-start: var(--space-1)`，沿用既有令牌，无新色值、无 `style=`。
- 国家名以中性分隔符 ` · ` 连接，在 LTR 五语与阿语 RTL 下均自然排布，无需额外 bidi 规则（纯本地化文字，非技术字段）。
- 事实条 `.facts-grid__value` 保持大号强调数字样式，只承载 8 大区级短串；18 国清单下沉到 About 市场区块，避免长串撑破事实条栅格。

---

## v12 补充：首页数字条去标题与留白（2026-12-24）

- 按用户要求移除 `.stats-bar__title`（「EDO at a glance」），数字条直接紧贴首屏，减少一层次级标题与文字量。
- 以 `.stats-bar { padding-block: var(--space-9); }` 覆盖 `.section + .section` 的 `padding-block-start: 0`（两者特异性同为 0,2,0，前者在 `components.css` 中位于 `layout.css` 之后），保证去掉标题后深蓝底数字条上下留白对称。
- `.stats__list` 维持桌面 4 列、移动 2 列，4 项数字恰好铺满一行 / 两行，无孤项；数值均短（18 / ~20 / ~100 / 20000），不触碰 `--text-stat-size` 换行风险。

---

## v13 补充：首页全幅背景大图与行业场景卡（2026-12-24）

- **首屏 `.hero--visual`**：`position: relative; isolation: isolate; overflow: hidden; min-height: 560px`（移动 `min-height: 0`），`.hero__bg` 绝对定位铺满承载 `hero-bg.jpg`（`background-size: cover; background-position: center`）。原 `.hero__figure` 抽象晶格图在首页停用（资源仍保留供其它用途）。
- **照片功能遮罩**：`.hero--visual::before` 用 `linear-gradient(90deg, rgba(9,30,52,.90), rgba(9,30,52,.76) 50%, rgba(9,30,52,.86))`，左右两端均保持深色以兼顾 LTR 与阿语 RTL 的白字对比度；移动端整幅 `rgba(9,30,52,.90)`。此遮罩为功能性暗色底、非品牌配色，不加入 `rtl.css` 白名单、不引入新主题令牌。
- **深底按钮复用与扩展**：主 CTA 复用既有 `.btn--on-brand`（白底深蓝字），WhatsApp 沿用 `.btn--whatsapp`（青绿底白字），次 CTA 新增 `.btn--hero-ghost`（透明底 + `--color-on-brand-2` 边框 + 白字，hover 半透明白）。全零硬编码主题色值。
- **`.scene-card`**：16:9 场景图（`aspect-ratio: 16 / 9; object-fit: cover`）+ `--space-4` 内边距文字区，行业名 `--color-brand` 半粗、一句说明 `--text-small-size` / `--color-text-2`；悬停仅变边框色，与 `.card` 交互语言一致。8 张在 `.grid--4` 下两行铺满，无孤行。
- **图片资产规格**：原创统一风格「深蓝 + 青绿 + 白色粉末/晶体」工业极简摄影，右下角水印裁净；首屏 1536×880（372 KB），行业卡 1024×587（127–206 KB），9 张共 1.6 MB。 imagery 为行业场景示意，不冒充自有工厂/客户现场。

---

## v14 补充：页脚联系栏「图标 + 用途标签」（2026-12-24）

- 参考 CCC Ingredients 页脚「Contact Us」区块的层次，页脚联系栏由「平铺文本」升级为「图标 + 用途标签 + 值」三段式：每项左侧 16px 线性图标（`--color-on-brand-3`），右侧纵向堆叠「用途标签」（`--text-caption-size`、大写、`letter-spacing:0.04em`、`--color-on-brand-3`）与「值」（`--color-on-brand`，链接为 `--color-on-brand-2` hover `--color-on-brand`）。
- 图标集新增 `phone` / `mail` / `pin` / `clock` 四枚，与既有 UI 图标同 24×24、描边 1.5、`currentColor` 几何语言；WhatsApp 项复用社交 `whatsapp` 图标。
- 布局全逻辑属性（`gap` / `align-items: flex-start` / `flex-direction: column`），阿语 RTL 下自然翻转，无需新增 `rtl.css` 规则。
- 办公时间项在营业时间仍为 `[TBD]` 时整体不渲染，避免向客户暴露占位符；待用户提供真实营业时间后自动出现。

---

## v15 补充：WeChat 渠道（2026-12-24）

- 新增 `wechat` 社交图标（两个叠加对话气泡，24×24、描边 1.5、`currentColor`），与 `whatsapp` 同几何语言，不绘制品牌 logo 精确形状。
- 页脚与联系页均以「图标 + 用途标签 + 纯文本值」展示微信号 `edochem`；因微信无统一网页一键加好友协议，微信号不做超链接，仅作为纯文本让客户在微信内搜索添加，`dir="ltr"` 隔离。
- 保留 WhatsApp 一键直达（`wa.me` 深链），二者并列，客户可选择熟悉渠道；首页首屏「Chat on WhatsApp」按钮不变。

---

## v16 补充：页脚移除 WhatsApp 栏（2026-12-25）

- 按用户要求，页脚联系栏不再展示 WhatsApp 独立项，电话标签由「Phone & WhatsApp」简化为「Phone」；页脚联系项收敛为邮箱 / 电话 / 微信 / 地址（办公时间待真实文案）。
- 首页首屏「Chat on WhatsApp」直达按钮与联系页 WhatsApp 渠道不受影响，仅底部联系方式范围调整。

---

## v17 补充：首屏性能优化（2026-12-25）

- 场景图资产规格由 1024×587 / q78 调整为 880×504 / q70（8 张共 855 KB），首屏背景大图由 1536×880 / q82 调整为 1280×733 / q72（214 KB）；`.scene-card__img` 仍为 `aspect-ratio: 16/9; object-fit: cover`，视觉不变，HTML 显式宽高同步为 880×504。
- 页头/页脚真实 logo 源图由 480×443 缩至 208×192（显示尺寸不变 52×48，约 4x 屏余量），透明底保持，零视觉差异。
- 五语首页 `<head>` 新增 `<link rel="preload" as="image" href="/images/scenes/hero-bg.jpg">`，解决 CSS 背景图「晚发现」导致的 LCP 延迟；仅首页命中，遵循 CSP `img-src 'self'`。

---

## v18 补充：40 产品下的产品表 DOM 瘦身（2026-12-28）

- **背景**：产品数由 31 增至 40，按行业展开共 76 行；五语产品中心原始 HTML 均超过 80 KiB 红线，最大阿语页 97,761 B。优化目标是不减少产品、行业分组、字段或移动标签。
- **单一 CTA DOM**：每行原先同时输出 `.row-cta` 桌面链接与 `.row-cta--card` 移动按钮两条同地址、同文案 `<a>`；现只保留末列一条 `<a>`，桌面仍为下划线文字链接，`<1024px` 仍切换为整行描边按钮，44px 高度、focus-visible 和点击区外扩规则不变。
- **稳定列位置选择器**：首列产品名用 `td:first-child`，第二列 CAS 用 `td:nth-child(2)` 排除西语 hyphens，末列 CTA 用 `td:last-child`；普通数据单元格字号由 `.product-table td` 统一承载，CAS 字体移到既有 `.cas`。HS 列宽仍使用语义 `col` class，不恢复按序号写列宽。
- **无障碍不变**：`<table role="table">`、`<tr role="row">`、`<td role="cell">`、`<th role="columnheader">` 和构建期 `data-label` 全保留。五语逐行核验均为 7 个 cell、5 个移动标签、1 个产品名链接 + 1 个 CTA。
- **结果**：最大产品中心页由 97,761 B 降至 **79,701 B**；英文桌面表格与阿语 500px 移动卡片截图核验通过，视觉形态、RTL 与字段内容不变。

---

## v19 补充：七行业目录与 55 行产品中心（2026-12-28）

- **行业网格由 8 张变为 7 张**：删除食品添加剂场景卡后，首页与行业总览继续使用既有 `.grid--4`，桌面为 4+3、平板两列、移动单列；第 2 行左对齐，不为了凑满网格新增装饰卡或改变卡片宽高。7 个行业图标与场景图沿用现有几何语言和图像规格。
- **产品中心按行业展开由 76 行降为 55 行**：行业完整重置后，表格仍沿用 v18 的单一 CTA DOM、7 列桌面表格与移动卡片降级；字段、role、构建期 `data-label`、44px 点击区和 RTL 规则均不削弱。
- **体积结果**：五语产品中心分别为 en 56,226 / es 58,492 / ar 66,071 / ja 59,678 / ko 58,377 B，全部低于 80 KiB 红线；最大阿语页较 v18 的 79,701 B 进一步减少 13,630 B。本批没有新增 CSS，哈希继续为 `app.eff2c244.css`。
- **删除内容不做空壳视觉**：食品行业页、11 个下架产品详情页及其入口全部退出，不保留空行业卡、空表格或「敬请期待」占位；保留行业均按真实产品数渲染。

---

## v20 补充：首页四步规格确认流程与 8 行业场景卡（2026-12-28）

> **性质**：用户拍板把首页「Checked against your specification」区块（`inspectionBand`，配图 `quality-inspection.jpg` + 图文左右栏）**整体替换**为横向四步规格确认流程；同时**食品添加剂完整恢复**，首页行业场景卡由 7 张变 8 张。
> **范围**：只新增本节，**不改配色、不改全局断点、不改组件尺寸 token、不改 §3.5 强调色边界**。全部样式只引用现有令牌，**零硬编码色值**。
> **编号说明**：本系列「补充」段承接 v19；前文 §14–§21 是 v2–v9 变更记录，两套编号互不冲突。

### 1. 替换关系与首页区块节奏

| 项 | 原（v19） | 现（v20） |
|---|---|---|
| 第 3 个区块 | `inspectionBand(P)`：`section.section--tint.inspection-band`，664×480 配图 + 图文左右栏 | `specFlow(P)`：`section.section--surface.spec-flow`，横向四步卡片，**无图片** |
| 首页区块顺序 | `hero → statsBar → inspectionBand → industries → products → valueProps → cta`（7 段） | `hero → statsBar → specFlow → industries → products → valueProps → cta`（**仍 7 段，1:1 替换**） |
| 区块底色 | `--color-brand-tint`（浅青底） | **`--color-surface`**（与 `industries` 同底，两相邻区块靠留白与卡片描边分层，不叠第二种浅色） |
| 区块纵向内边距 | `.section.inspection-band { padding-block: var(--space-9); }`（48px） | **`.section.spec-flow { padding-block: var(--space-9); }`（48px，保持不变）** |
| 标题节奏 | `.section__head`（`h2` 32px/700 + `p` `--text-body` 16px `--color-text-2`，`margin-block-end: var(--space-7)` 32px） | **完全沿用 `.section__head`，不新增标题样式** |

**为什么必须写 `.section.spec-flow { padding-block: var(--space-9); }`**：`layout.css:17` 的 `.section + .section { padding-block-start: 0 }` 会让紧跟 `statsBar` 的 `spec-flow` 上内边距归零；而 `.section.spec-flow` 特异性 0,2,0 与 `.section + .section` 相同，只要写在 `layout.css` 之后即可覆盖，保证上下各 **48px**、与旧 band 的首页节奏一字不差（v12 对 `.stats-bar` 用了同一手法）。

### 2. 冻结 DOM 与类名（前端按此实现，严格一致）

```html
<section class="section section--surface spec-flow">
  <div class="container spec-flow__inner">
    <div class="section__head spec-flow__head"><h2>...</h2><p>...</p></div>
    <ol class="spec-flow__list">
      <li class="spec-flow__step">
        <span class="spec-flow__num" aria-hidden="true">01</span>
        <h3 class="spec-flow__title">...</h3>
        <p class="spec-flow__text">...</p>
      </li>
      <!-- ×4，编号 01–04 -->
    </ol>
    <p class="faq__more spec-flow__cta"><a ...>...</a></p>
  </div>
</section>
```

- **不得增删层级或改名**：`.spec-flow__inner` 是 `.container` 的附加类（不另起宽度）；`.spec-flow__head` 复用 `.section__head`；`.spec-flow__cta` 复用 `.faq__more`（`margin-block-start: var(--space-6)` 24px）与 `base.css` 的 `a` 默认链接样式。
- 文案由内容侧提供（四步标题、2 行内说明、区块标题与导语、CTA 文案），**本规范不代写文案**；**CTA 链接目标为联系页 `routes.navPath('contact', lang)`**（主理人裁决，v20 校正：旧 `inspectionBand` 指向质量页 `routes.navPath('quality', lang)`，但四步流程的实际文案为「Send your specification for a quote」等询盘语义，须导向询盘表单而非质量介绍页，否则转化路径断裂）。
- **文案长度建议（供内容侧，非硬限制）**：桌面卡片内宽 **222px**（1200px 容器 − 24×2 gutter = 1152px；4 列 − 3×24px gap = 270px/卡；再减 `--card-pad` 24×2 = 222px）。14px 下约 **32 拉丁字符/行**或 **15 个全角字符/行** → 说明文案控制在 **≤ 60 拉丁字符 / ≤ 28 个全角字符** 可稳落 2 行；标题建议 **≤ 28 拉丁字符 / ≤ 12 个全角字符**。**不做 `-webkit-line-clamp` 截断**（与 §7.7.5「禁止省略号截断」一致：规格确认步骤是采购判断依据，截断等于给错信息）。

### 3. 视觉规范（令牌全表 + 实测对比度）

**只用现有令牌，零硬编码色值、零 `style=` 属性**（CSP `style-src 'self'`，见 §13 C1）。

| 元素 | 令牌 | 数值 | 理由 |
|---|---|---|---|
| 区块底 | `--color-surface` | `#F4F6F8` | 与行业区块同底，克制的浅灰分层 |
| 卡片底 | `--color-bg` | `#FFFFFF` | 在 `--color-surface` 上形成白卡对比 |
| 卡片描边 | `--color-border` | `1px solid #D5DCE4` | 装饰性 1.28:1（对 surface），卡片内文字承担信息，符合 §7.5 与 §10 装饰性边框规则 |
| 卡片圆角 | `--radius-md` | `4px` | 与全站卡片一致 |
| 卡片内边距 | `--card-pad` | 24px / 20px / 16px（随断点） | 与 `.card` 同节奏，不新增尺寸 token |
| 卡片间距 | `--grid-gutter` | 24px / 20px / 16px | 与 `.grid` 同节奏 |
| **编号 01–04** | `--color-accent` + `--text-stat-*` | `#0F766E`；32px/1.1/700/-0.02em（移动 26px/1.15） | 全站唯一强调色，用于「关键序号」符合 §3.5 的强调色用途边界；`font-variant-numeric: tabular-nums` |
| 编号下边距 | `--space-3` | 12px | 编号与标题之间的呼吸 |
| 步骤标题 | `--text-h4-*` + `--color-text` | 19px/1.45/600（移动 18px）；`#0F1A24` | 用 `--color-text` 而非 `--color-brand`，把品牌蓝留给链接，避免卡片里出现两种强调色 |
| 标题下边距 | `--space-2` | 8px | 标题与说明的从属关系 |
| 步骤说明 | `--text-small-*` + `--color-text-2` | 14px/1.6（阿语 1.75）；`#465463` | 与卡片/表格的辅助文字同规格 |
| CTA 链接 | `--color-brand` + `base.css a` | 下划线 + offset 3px；hover `--color-brand-strong` + 2px 下划线 | 不新增链接组件，沿用 §7.2 |

**实测对比度（相对亮度公式，全部达标）**

| 前景 / 背景 | 对比度 | 判定 |
|---|---|---|
| `--color-accent` / `--color-bg`（编号 / 白卡） | **5.47:1** | ✅ ≥ 4.5:1 |
| `--color-accent` / `--color-surface`（若编号落在区块底） | **5.05:1** | ✅ ≥ 4.5:1 |
| `--color-text` / `--color-bg`（步骤标题） | **17.59:1** | ✅ |
| `--color-text-2` / `--color-bg`（步骤说明） | **7.75:1** | ✅ |
| `--color-text-2` / `--color-surface`（区块导语） | **7.16:1** | ✅ |
| `--color-brand` / `--color-surface`（CTA 链接） | **10.47:1** | ✅ |
| `--color-focus` / `--color-surface`（焦点环） | **10.47:1** | ✅ ≥ 3:1 |
| `--color-border` / `--color-bg` · `--color-surface`（卡片描边） | 1.38:1 · 1.28:1 | 装饰性，符合 §10 边界规则 |

**不使用箭头连接四步**：① 消除 RTL 下的箭头镜像判断与额外 SVG；② 四步是「并列的规格确认维度」而非严格线性流水线，隐含箭头会误导为必须按序执行；③ 与全站「工业极简、无装饰连接线」的取舍一致。

### 4. CSS 参考实现（前端照抄，零硬编码色值）

```css
/* ---------- 首页四步规格确认流程（v20） ---------- */
/* 特异性 0,2,0 覆盖 layout.css .section + .section 的 padding-block-start: 0 */
.section.spec-flow { padding-block: var(--space-9); }

.spec-flow__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--grid-gutter);
  grid-template-columns: minmax(0, 1fr);          /* ≤600px 单列 */
}

.spec-flow__step {
  min-width: 0;                                    /* 防止长词撑破 grid 轨道 */
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--card-pad);
}

.spec-flow__num {
  display: block;
  margin-block-end: var(--space-3);
  font-size: var(--text-stat-size);
  line-height: var(--text-stat-lh);
  font-weight: var(--text-stat-weight);
  letter-spacing: var(--text-stat-tracking);
  font-variant-numeric: tabular-nums;
  color: var(--color-accent);
}

.spec-flow__title {
  margin-block-end: var(--space-2);
  font-size: var(--text-h4-size);
  line-height: var(--text-h4-lh);
  font-weight: var(--text-h4-weight);
  color: var(--color-text);
}

.spec-flow__text {
  margin: 0;
  font-size: var(--text-small-size);
  line-height: var(--text-small-lh);
  color: var(--color-text-2);
}

/* CTA 沿用 .faq__more 的 margin-block-start 与 base.css 的 a 默认态，仅补 44px 点击区 */
.spec-flow__cta a {
  display: inline-block;
  position: relative;
}
.spec-flow__cta a::after {
  content: "";
  position: absolute;
  inset: -11px 0;                                  /* 14px/1.6 行盒 22.4px + 22px = 44.4px，只上下外扩 */
}
.spec-flow__cta a:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

@media (min-width: 601px) {
  .spec-flow__list { grid-template-columns: repeat(2, minmax(0, 1fr)); }  /* 2×2 */
}
@media (min-width: 1024px) {
  .spec-flow__list { grid-template-columns: repeat(4, minmax(0, 1fr)); }  /* 4 等宽横排 */
}
```

**卡片内文字顺序**：`编号 → 标题 → 说明` 由上至下，使用 `margin-block-end` / `margin-block-start`，**不写 `margin-top / margin-bottom`**。`<ol>` 网格默认 `align-items: stretch`，同一行四张卡片等高，即使某一行说明文字短于 2 行，卡片底边仍齐平。

> **逻辑属性口径**：全局 `h3` 已 `margin: 0`，故 `.spec-flow__title` 只写 `margin-block-end: var(--space-2)` 即可，不写物理方向 `margin: 0 0 ...`，严格遵守 §9.1「禁止物理方向属性」。

### 5. 响应式断点（组件专用，不新增全局断点）

全局断点仍是 **480 / 640 / 1024 / 1280**（§6.1）；四步流程按任务要求使用**一组组件专用断点**（只作用于 `.spec-flow__list`）：

| 视口 | 列数 | 排布 | 卡片内宽（估算） |
|---|---|---|---|
| **≥1024px** | **4** | 四等宽横向卡片（4×1） | 1200px 容器下 **222px**（1152 − 3×24 = 270px/卡，减 `--card-pad` 48px） |
| **601–1023px**（含指定的 900–1023px） | **2** | **2×2** | 900px 下 380px；601px 下 230px |
| **≤600px** | **1** | 单列（4 行） | 320px 下 256px（288 − 32） |

- **为什么是 601px 而不是全局 640px**：任务明确指定「≤600px 单列、900–1023px 2×2」；601–899px 继续 2×2 是自然延伸（601px 下卡片内宽 230px 仍容得下 2 行说明），不引入第三个断档。
- **零横向溢出（site-spec F16）**：`grid-template-columns: repeat(n, minmax(0, 1fr))` + `.spec-flow__step { min-width: 0 }` + 容器 `padding-inline: var(--page-gutter)`；**320px–1920px 无横向滚动**。
- 区块内边距沿用 `--space-9`（48px），不随断点变化；卡片内边距与间距随 `--card-pad` / `--grid-gutter` 自动降档（24/20/16px）。

### 6. 无障碍与 RTL 要点

**无障碍（§10 硬项）**

| 项 | 要求 |
|---|---|
| 语义顺序 | 用 `<ol>` 承载四步顺序（WCAG 1.3.2 有意义序列）；**禁止**改成 `<div>` 或用 `role="list"` 之外的伪列表。Safari VoiceOver 在 `list-style: none` 下会丢弃列表语义，**建议在 `<ol class="spec-flow__list">` 上补 `role="list"`**（只加属性，不改 DOM 结构） |
| 编号不重复朗读 | `.spec-flow__num` 带 `aria-hidden="true"`；步骤序由 `<ol>` 表达，读屏不会把「01」与列表序号读两遍 |
| 标题层级 | 区块 `<h2>` 在 `.section__head`，四步 `<h3>` 各自在其下，层级正确（§10.5） |
| 焦点可见 | CTA 链接 `:focus-visible` 用全局 2px `--color-focus` 环、offset 2px；**禁止** `outline: none` 或用 `box-shadow` 代替 outline（§10.2） |
| 点击区 | CTA 链接 14px/1.6 行盒只有 22.4px，必须用 `position: relative` + `::after { inset: -11px 0 }` 撑到 44.4px（**只上下外扩**，不横向外扩，与 §7.24 / §6.3 同一原则） |
| 对比度 | 见第 3 节实测表，全部 ≥4.5:1（装饰性描边除外） |
| 图片 | 本区块**无图片**；行业场景卡 `alt=""` 由相邻 `<h3>` 承载语义（§10.4） |
| 动效 | 本区块不加过渡/动画；`prefers-reduced-motion` 下无额外处理需求 |

**RTL（§9，阿拉伯语）**

- **不改 DOM、不加 `dir="rtl"` 覆盖**：`<ol>` 在 `html[lang="ar"]` 下自然从右向左排布，`01` 在最右、`04` 在最左，视觉阅读顺序与 DOM 顺序一致。
- **全部逻辑属性**：`margin-block-end`、`padding: var(--card-pad)`、`inset: -11px 0`；禁止 `margin-left/right`、`padding-left/right`、`left/right`。
- **禁止镜像技巧**：不写 `flex-direction: row-reverse`、不写 `direction: ltr` 于 `.spec-flow__list`、不画箭头 —— 本流程本来就没有方向性连接符，无需镜像。
- **纯两位数字 `01–04` 不需要 `dir="ltr"` 隔离**（与 §9.3 中 CAS、HS、标准号等含分隔符的技术串不同；bidi 算法不会反转纯数字内部顺序），**禁止** `unicode-bidi: bidi-override`。`tabular-nums` 保证五语数字对齐。
- 卡片内「编号 → 标题 → 说明」在 RTL 下自动表现为**右上编号、向右对齐的文字**，与阿语正文方向一致。

### 7. 8 张行业场景卡同步（v19 的 7 张 → v20 的 8 张）

- **食品添加剂完整恢复**：首页行业场景卡与行业总览回到 **8 张**，`.grid--4` 在桌面为 **4+4 两行铺满，无孤行**（v19 的 4+3 结束）。
- **布局零改动**：沿用既有 `.grid.grid--4`（`layout.css:63–75`）—— 桌面 ≥1024px **4 列（4+4）**、平板与中等屏 **640–1023px 2 列（2×4）**、移动 **<640px 单列**；卡片与栅格 CSS **一行不改**。
- **卡片形态不变**：`.scene-card` 16:9 场景图（`aspect-ratio: 16 / 9; object-fit: cover`）+ `--space-4` 内边距文字区，行业名 `--text-h4-size` / `--color-brand` 半粗、一句说明 `--text-small-size` / `--color-text-2`，悬停仅变边框色（v13 已定，v17 优化后不变）。
- **食品场景图规格**：`/images/scenes/food-additives.jpg`，**实测 880×503 / q70**（从 `e723437` 恢复的原图；v20 校正：此前按 880×504 记，实测高度少 1px），**容器与 HTML 声明仍按 880×504**（显式 `width="880" height="504"` 与其余 7 张一致；`.scene-card__img` 为 `aspect-ratio: 16/9; object-fit: cover`，1px 差异无可见影响，**不改二进制资产**），风格沿用「深蓝 + 青绿 + 白色粉末/晶体」工业极简摄影，右下角水印裁净，`alt=""` 由相邻 `<h3>` 承载语义； imagery 为行业场景示意，**不冒充自有工厂/客户现场**（§11.1 图形颜色约束同样成立：场景图表达行业氛围，不承诺具体产品外观）。
- **空态能力保留**：v19 的「空行业不做空壳视觉」规则仍作为能力保留；当前 8 个行业均按真实产品数渲染。

### 8. 旧 inspection-band 处置与未改动确认

- **旧样式可保留但首页不再引用**：`.section--tint`、`.section.inspection-band`、`.inspection-band__inner` / `__media` / `__img` / `__body` / `__points` 及 `inspectionBand(P)` 函数、`/images/scenes/quality-inspection.jpg` 资产均可留在代码库中（零回归风险），**但首页 `home.mjs` 不再调用 `inspectionBand`，不再输出 `quality-inspection.jpg`**。本次不做死代码清理。
- **`.section--tint` 不由 `spec-flow` 使用**：`spec-flow` 用的是 `.section--surface`（`--color-surface`），不复用旧 band 的 `--color-brand-tint` 浅青底。
- **未改动**：§3.1–§3.6 全部色值与对比度、§4 字体阶梯、§5 间距刻度与栅格、§6 全局断点、§7 其余全部组件尺寸、§8 线框、§9 RTL 基线、§10 无障碍基线、§11 图形母题、§12 全部既有 token 值、§13 开放问题、§14–§21 及 v7–v19 补充段 —— **全部保持不变**。**零新增 token、零硬编码色值、零新增全局断点。**

## v21 补充：采购转化视觉规范（2026-12-29，分支 `review/procurement-conversion`）

> **性质**：为首页 Hero 缩短、产品搜索/筛选、产品详情首屏、多等级规格表与 `Confirm on request`、RFQ 表单可选字段冻结视觉令牌、类名建议与响应式规则。保留 **46 产品、8 行业与全部现有 URL**，不改既有内容层级。
> **范围**：只追加本节，**v20 及之前历史正文一字不改**，不改 `tokens.css` 数值、**零新增 token、零硬编码色值、零新增全局断点**。所有新类名只是建议，前端可等价命名，但**尺寸、令牌、断点、无障碍硬项必须一致**。
> **编号说明**：本系列「补充」段承接 v20；前文 §14–§21 是 v2–v9 变更记录，两套编号互不冲突。

### 1. 统一基线：按钮尺寸与令牌引用

**全站按钮统一尺寸（v21 新增/改造的所有 CTA 一律执行）**

| 属性 | 值 | 令牌 |
|---|---|---|
| 最小高度 | **48px** | `var(--btn-h-lg)` |
| 水平内边距 | **24px** | `var(--space-6)` |
| 字号 / 字重 | **16px / 600** | `var(--text-body-size)` |
| 圆角 | **4px** | `var(--radius-md)` |
| 边框 | **1px solid** | 深蓝主按钮同 `--color-brand`；次按钮 `--color-border-strong`；深底反白按钮 `--color-on-brand` |
| 图标间距 | **8px** | `var(--space-2)` |
| 按钮组间距 | **12px** | `var(--space-3)` |
| 焦点环 | **2px `--color-focus` + offset 2px** | `.btn:focus-visible`（深底 CTA 条内改为 `--color-focus-on-brand`） |
| 禁用态 | 底 `--color-surface`、字 `--color-disabled-text`、边框 `--color-border` | `.btn[disabled]` / `[aria-disabled="true"]` |

- **只用 `.btn` 基类的 48px 档**（可加语义修饰类 `.btn--lg` 作显式标记，映射到 `--btn-h-lg`）；**`--btn-h-md: 44px` 不用于 v21 新增按钮**（仍供既有卡片内 CTA 与语言切换器使用）。
- **不设 `white-space: nowrap`**：长文案（如 `Request COA·SDS·TDS` 的阿语/西语译法）允许 2 行，`min-height: 48px` 保证不因换行变矮；移动端 `<480px` 按钮组纵向堆叠、按钮宽 100%（沿用 `.btn-group` 既有规则）。
- **色彩边界（§3.5 不变）**：主按钮 `--color-brand` 白字（11.34:1），次按钮白底深蓝字，WhatsApp 入口 `--color-accent` 白字（5.47:1）；**语义色 success/warning/danger/info 一律不得做按钮底色**；`--color-accent` 不得作为深蓝底上的文字色（2.07:1）。

**v21 引用的全部既有令牌（无新值）**

| 类别 | 令牌 |
|---|---|
| 背景与表面 | `--color-bg`、`--color-surface`、`--color-surface-2`、`--color-brand-tint` |
| 文字 | `--color-text`、`--color-text-2`、`--color-text-3`、`--color-on-brand`、`--color-on-brand-2`、`--color-on-brand-3`、`--color-disabled-text` |
| 品牌与强调 | `--color-brand`、`--color-brand-strong`、`--color-accent`、`--color-accent-strong`、`--color-focus` |
| 边框与语义 | `--color-border`、`--color-border-strong`、`--color-danger` |
| 字体 | `--text-h1-*`、`--text-h4-*`、`--text-lead-*`、`--text-body-*`、`--text-small-*`、`--text-label-*`、`--text-caption-*`、`--text-mono-*` |
| 间距与尺寸 | `--space-1`…`--space-9`、`--container-max`、`--container-prose`、`--grid-gutter`、`--page-gutter`、`--btn-h-lg`、`--input-h`、`--input-px`、`--input-border-w`、`--card-pad`、`--chip-h`、`--tap-min`、`--radius-md`、`--icon-md` |

### 2. 首页 Hero 缩短（桌面 360–420px / 移动 ~300px）

延续现有 `.hero--visual` 全幅背景 + 功能遮罩（`rgba(9,30,52,.90/.76/.86)`），新增 `.hero--compact` 修饰类，**不改遮罩、不改 `hero-bg.jpg`**。

| 元素 | 类名建议 | 样式数值（令牌） | 对比度 |
|---|---|---|---|
| 区块高度 | `.hero--compact` | ≥1024px `min-height: 380px`；≥1280px `min-height: 420px`；≤1023px `min-height: 300px`；≤639px `min-height: 300px` + `padding-block: var(--space-8)`（40px）；≥1024px `padding-block: var(--space-9)`（48px） | — |
| 品牌标语 eyebrow | `.hero__eyebrow` | `--text-label-size` 13px / 1.4 / 600 / 0.04em；`--color-on-brand-3`；`margin-block-end: var(--space-2)`（8px）；`text-transform: uppercase` 仅 en/es | **5.87:1**（对 `--color-brand`，对深色遮罩更高） |
| 标题 | `.hero__title` | `--text-h1-size` 44px / 1.15 / 700 / -0.02em（ar/ja/ko 40px，移动 32px）；`--color-on-brand`；`max-width: var(--container-prose)` | **11.34:1** |
| 副标题 | `.hero__sub` | `--text-lead-size` 18px / 1.7（移动 17px）；`--color-on-brand-2`；`margin-block-start: var(--space-4)`（16px） | **7.51:1** |
| 双主 CTA | `.hero__actions .btn` | `.btn--on-brand`（`Find Products`，白底深蓝字）+ `.btn--hero-ghost`（`Request a Quote`，透明底白字 + `--color-on-brand-2` 1px 描边）；**均 48px 高**，`margin-block-start: var(--space-6)`（24px），`gap: var(--space-3)`（12px） | 11.34:1 / ≥7.51:1 |
| WhatsApp 辅助入口 | `.hero__wa-link` | 文字链接 + 20px 线性图标（`--icon-md`），`--color-on-brand-2`，下划线 offset 3px，`margin-block-start: var(--space-3)`（12px）；`::after { inset: -11px 0 }` 撑 44px 点击区 | **7.51:1** |

- **`min-height` 是下限不是固定高度**：禁止 `height` 定死与 `overflow: hidden` 裁切；阿语 `--text-h1-lh: 1.35` 与日韩 40px 标题可能使区块自然超过 420px，这是允许的自然增高。
- **WhatsApp 不作第三枚 48px 按钮**：以「双主 CTA + 辅助文字入口」形成 2+1 层级，避免三个等重按钮抢夺视线；青绿仍只出现在辅助入口与 `.btn--whatsapp`（若保留）的既有边界内。
- 内容侧提供 eyebrow / 新 H1 / 双 CTA / WhatsApp 文案，本规范不代写；CTA 目标沿用现有路由（产品中心、联系页、WhatsApp 外链 `rel="noopener noreferrer"`）。

### 3. 首页紧凑产品搜索带与产品中心实时筛选栏

**3.1 首页紧凑产品搜索带（`.quick-search`）**

```html
<section class="section section--surface quick-search">
  <div class="container">
    <form class="quick-search__form" role="search" action="...">
      <div class="field quick-search__field quick-search__field--keyword">
        <label class="field__label" for="qs-keyword">...</label>
        <input class="field__control" id="qs-keyword" type="search" name="q">
      </div>
      <div class="field quick-search__field quick-search__field--industry">...</div>
      <div class="field quick-search__field quick-search__field--grade">...</div>
      <button class="btn btn--primary quick-search__submit" type="submit">...</button>
    </form>
  </div>
</section>
```

| 元素 | 样式数值（令牌） |
|---|---|
| 区块 | `background-color: var(--color-surface)`；`.section.quick-search { padding-block: var(--space-6); }`（24px，特异性 0,2,0 覆盖 `.section + .section` 的首侧归零，须写在 `layout.css` 之后） |
| 表单栅格 | ≥1024px `display: grid; grid-template-columns: 4fr 3fr 3fr 2fr; gap: var(--space-3)`（12px）；640–1023px `repeat(2, minmax(0, 1fr))`；≤639px `minmax(0, 1fr)` 单列 |
| 字段对齐 | `.quick-search__submit { align-self: end; min-width: 0; }`（与输入框底边齐平；桌面按钮宽约 180px，容纳 48px 高 + 24px 内边距） |
| 控件 | 复用 `.field` / `.field__label` / `.field__control`：`--input-h` 48px、`--input-px` 14px、1px `--color-border-strong`（4.27:1）；键盘标签由 `<label for>` 绑定，**禁止仅靠 placeholder 充当标签** |
| 提交按钮 | `.btn--primary` 48px，`--color-brand` 底白字 11.34:1；移动端宽 100% |

**3.2 产品中心实时搜索/筛选栏（`.filter-bar`）**

```html
<form class="filter-bar" role="search" aria-label="...">
  <div class="field filter-bar__search">...</div>
  <div class="field filter-bar__select">...</div>
  <div class="field filter-bar__select">...</div>
  <button type="button" class="btn btn--secondary filter-bar__reset">...</button>
  <p class="filter-bar__count" aria-live="polite">...</p>
</form>
```

- ≥1024px：`grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) auto; gap: var(--space-3); align-items: end;`；`.filter-bar__count { grid-column: 1 / -1; margin-block-start: var(--space-2); font-size: var(--text-small-size); color: var(--color-text-3); }`（14px / 5.62:1）。
- 640–1023px：`repeat(2, minmax(0, 1fr))`，count 仍跨全宽；≤639px：**单列堆叠**，`filter-bar__reset` 宽 100%。
- 实时筛选在 `input` / `change` 事件触发，**不重建表单 DOM、不抢焦点**；`aria-live="polite"` 只播报结果条数，不播报整张表。下拉框沿用 `.select-wrap` 与 `--color-brand` 箭头。

### 4. 产品详情首屏双栏与三按钮

```html
<section class="section product-hero">
  <div class="container product-hero__grid">
    <div class="product-hero__visual">
      <div class="product-hero__figure">/* 抽象示意 SVG（§11 母题 M1/M2/M3） */</div>
      <p class="product-hero__visual-note">/* 真实照片可索取 */</p>
    </div>
    <div class="product-hero__body">
      <h1 class="product-hero__title">...</h1>
      <dl class="product-hero__facts">/* CAS / Grade / Purity / MOQ / Packaging */</dl>
      <div class="btn-group product-hero__actions">/* 3 个 48px 按钮 */</div>
    </div>
  </div>
</section>
```

| 区域 | 样式数值（令牌） |
|---|---|
| 双栏栅格 | ≥1024px `grid-template-columns: 5fr 7fr; gap: var(--space-9)`（48px）；<1024px 单列、视觉区在上，`gap: var(--space-7)`（32px） |
| 左·视觉框 | `aspect-ratio: 4 / 3; background-color: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); display: grid; place-items: center;` |
| 左·抽象示意 | 仅用 §11 的 M1 晶格 / M2 颗粒 / M3 六边形母题，`--color-brand` / `--color-brand-tint` 描边与中性钢灰（`--stroke-icon` 1.5 / `--stroke-icon-industry` 2），**不填充白色晶体、不表达产品颜色、不暗示实拍** |
| 左·说明文字 | `.product-hero__visual-note`：`--text-caption-size` 12px / 1.5 / 500，`--color-text-3`（5.62:1 对白、`5.19:1` 对 surface），`margin-block-start: var(--space-2)`（8px）；文案表明「真实产品与包装照片可索取」，**禁止虚构实拍、禁止给抽象图加 `alt` 描述成实物照片**（抽象示意 `alt=""` + `aria-hidden="true"`，说明由 note 文本承载） |
| 右·标题 | `.product-hero__title` `--text-h1-size` 44px / 700（移动 32px，ar/ja/ko 40px），`--color-text` 17.59:1 |
| 右·事实列表 | `.product-hero__facts` ≥640px `repeat(2, minmax(0, 1fr))`、≤639px 单列，`gap: var(--space-4) var(--space-6)`；`<dt>` `--text-label` 13px/600 `--color-text-3`（5.62:1），`<dd>` `--text-body` 16px `--color-text`；CAS 与 HS/技术串整体 `dir="ltr"` + `unicode-bidi: isolate` + `--font-mono` 15px（§9.3）；`margin-block: var(--space-6)`（24px） |
| 右·三按钮 | `Request a Quote` → `.btn--primary`；`Request COA·SDS·TDS` → `.btn--secondary`；`Request a Sample` → `.btn--secondary`；**三者均为 48px 高、24px 水平内边距、16px/600**，`.btn-group` 间距 12px；均带产品上下文跳联系页；`<480px` 纵向堆叠、宽 100% |

- **事实项只展示已确认字段**：缺失/未确认值按 §7.20 回退链处理，不得填入虚构 CAS / Purity / 包装描述；`[TBD]` 仍按 warning 语义族展示，不得用 `--color-accent` 或 `--color-success`。

### 5. 多等级规格表与 `Confirm on request` 标记

- **等级切换（`.grade-tabs`）**：沿用 `.chip-row` + `.chip--link` 形态，`--chip-h` 24px、圆角 `--radius-md`、选中态底 `--color-brand` 字 `--color-on-brand`（11.34:1）；`::after { inset: -10px 0 }` 保证 44px 点击区（只上下外扩）。使用 `<button type="button" aria-pressed="true|false">`，**不引入半成品 `role="tablist"`**；切换只替换 `<tbody>` 行，不重建 `<table>` 与表头。
- **表格结构不变**：沿用 §7.7 三列 `.spec-table`（`col-item` 32% / `col-value` 34% / `col-method` 34%，`table-layout: fixed`，表头键 `dict.spec_col_item` / `dict.spec_col_value` / `dict.spec_col_method`），`<1024px` 走既有 table→card 降级，不新增横向滚动。
- **`Confirm on request` 样式（`.spec-table .is-on-request`）**：

| 属性 | 值 | 理由 |
|---|---|---|
| 文字色 | `--color-text-3` `#5A697A` | **5.62:1**（对 `--color-bg`）/ **5.19:1**（对 `--color-surface`），低调中性、达标可读 |
| 字号 / 字重 | `--text-small-size` 14px / 400 | 与限值列其余文本同级，不靠字号抢眼 |
| 背景 / 边框 / 图标 | **无**（透明底、无边框、无图标） | 与检测值同排但不伪装成「合格 / 通过」徽章 |
| 禁止色 | 不得用 `--color-success`、`--color-accent`、`--color-warning`、`--color-tbd-*` | 成功色冒充检测结论；`.is-tbd` 虚线是「内容缺失」语义，而 `Confirm on request` 是明确的商业确认状态 |
| 语义与构建标记 | `data-value-type="text"`；`aria-hidden` **不加**（读屏需朗读完整短语）；相邻 `method` 列留空时不填「—」以外的占位 | 与 §7.7.2 数值/文本分流一致，不参与数值比较 |

### 6. RFQ 表单可选字段与附件本地校验提示

**必填项全部保持不变**：字段顺序、名称、标签、`required` / `aria-required` 与校验规则不动；新增可选字段以独立分组**追加在必填字段之后**，不插队、不改提交按钮位置。

| 元素 | 类名建议 | 样式与布局 |
|---|---|---|
| 可选分组 | `.field-group` / `.field-group__title` / `.field-group__note` | `border-block-start: 1px solid var(--color-border); padding-block-start: var(--space-6); margin-block-end: var(--space-6);`；标题 `--text-h4-size` 19px/600 `--color-text`；说明 `--text-small-size` 14px `--color-text-3` |
| 可选字段 | `.inquiry-form .field` + `.field__opt` | Grade、Quantity、Destination Port、Incoterms、Packaging Preference 各占 1 格（≥640px 两列，≤639px 单列）；Packaging Preference 若文案可长则加 `.field--full`；标签右侧 `(optional)` 用 `--text-label` 13px `--color-text-3`（5.62:1） |
| 文件/样品勾选 | `.checkbox-group` + `.checkbox-label` | 复用既有 `.checkbox-label`（`min-height: var(--tap-min)` 44px、20px 复选框、`accent-color: var(--color-brand)`）；`.checkbox-group { grid-column: 1 / -1; display: grid; gap: var(--space-2); }` |
| 附件选择 | `.file-field` / `.file-field__control` / `.file-field__hint` / `.file-field__error` | `.file-field { grid-column: 1 / -1; }`；**原生 `<input type="file">`**，不造假按钮；`min-height: var(--input-h)` 48px、`padding-inline: var(--input-px)` 14px、1px solid `--color-border-strong`（4.27:1）、`--radius-md`；`.file-field__hint` 14px `--color-text-3`；错误态套用 `.field--invalid`（2px `--color-danger`）+ `.field__error` 14px `--color-danger`（6.54:1） |
| 本地校验提示 | `.file-field__error` / `.file-field__hint` | 位置在控件下方 6px，错误**追加在 hint 之后而不替换 hint**（§7.3）；`aria-describedby` 指向 hint + error，`aria-invalid="true"`；`role="alert"` 或 `aria-live="polite"` 播报；**格式白名单与体积上限由后端契约决定**，设计侧只冻结样式与位置，禁止在浏览器端静默放行或仅靠 `accept` 属性兜底 |

- **所有控件尺寸一致**：`--input-h` 48px、`--input-px` 14px、`--input-border-w` 1px；`:focus` 2px `--color-brand` 内环 + `:focus-visible` 2px `--color-focus` 外环 offset 2px；375px 视口下 `.inquiry-form` 与所有 `.field-group` 一律**单列**。

### 7. 375 / 768 / 1440 三断点规则与不溢出约束

全局断点仍是 **480 / 640 / 1024 / 1280**（§6.1），三个验收视口落点如下（不新增全局断点）：

| 组件 | **375px**（≤639px，移动） | **768px**（640–1023px，平板） | **1440px**（≥1280px，桌面） |
|---|---|---|---|
| 导航 | 汉堡按钮 + `.mobile-nav` 全屏下拉面板（`max-block-size: calc(100dvh - var(--header-h))`、`overflow-y: auto`） | 同左（桌面导航 1024px 才出现；西语 1200px 才出现） | 桌面横排 `.site-nav`（西语 ≥1200px）； Spanish 1024–1199px 仍走汉堡 |
| Hero | `min-height: 300px`；eyebrow + H1 32px + 双 CTA 纵向堆叠、宽 100% + WhatsApp 辅助入口 | `min-height: 300px`；H1 44px（ar/ja/ko 40px）；双 CTA 横排 + WhatsApp 入口 | `min-height: 420px`；H1 44px；双 CTA 横排 + WhatsApp 入口 |
| 首页搜索带 | 4 个字段单列堆叠，按钮宽 100% | 2×2 栅格，按钮底边对齐 | 4 列 `4fr 3fr 3fr 2fr` 横排，按钮底边对齐 |
| 产品中心筛选栏 | 单列堆叠，重置按钮宽 100% | 2 列栅格 | 4 列 `2fr 1fr 1fr auto` 横排 + 结果数跨行 |
| 详情首屏 | 单列（视觉区在上），事实列表单列，3 按钮纵向堆叠宽 100% | 单列（视觉区在上），事实列表 2 列，3 按钮横排 | 双栏 `5fr 7fr`，gap 48px；事实列表 2 列；3 按钮横排 |
| 规格表 | `<1024px` table→card 降级（同 DOM + `data-label`），等级 chip 换行 | 同左 | 三列表格 32/34/34，`table-layout: fixed` |
| RFQ 表单 | `.inquiry-form` 单列，可选字段单列，勾选/附件各跨全宽 | 2 列，勾选/附件 `.field--full` 跨行 | 2 列（`contact-layout` 7fr 5fr 内的表单区） |

**不溢出硬约束（site-spec F16）**

- 所有新栅格轨道用 `minmax(0, 1fr)` 或 `minmax(0, Nfr)`，每个 grid/flex 子项加 `min-width: 0`；长词依赖 `body { overflow-wrap: break-word }`，CAS / HS / 标准号仍按 §9.3 用 `dir="ltr"` + `isolate` 单独换行，**不对全表加 `white-space: nowrap`**。
- 禁止用 `overflow-x: auto` 掩盖表格溢出；表格窄屏降级与菜单折叠是唯一手段。
- 导航链接不设 `white-space: nowrap`；西语 1024–1199px 维持 §7.9 的 1200px 断点与紧凑内边距，不在此处重构。

### 8. 无障碍、焦点与对比度验收硬项

**实测对比度（相对亮度公式，全部达标）**

| 前景 / 背景 | 对比度 | 判定 |
|---|---|---|
| `--color-on-brand` / `--color-brand`（Hero 主标题、主按钮文字） | **11.34:1** | ✅ ≥ 4.5:1 |
| `--color-on-brand-2` / `--color-brand`（Hero 副标题、辅助入口） | **7.51:1** | ✅ |
| `--color-on-brand-3` / `--color-brand`（Hero eyebrow） | **5.87:1** | ✅ |
| `--color-text` / `--color-bg`（详情标题、事实值） | **17.59:1** | ✅ |
| `--color-text-3` / `--color-bg`（`Confirm on request`、可选标记、说明） | **5.62:1** | ✅ |
| `--color-text-3` / `--color-surface`（`Confirm on request` 在浅灰底） | **5.19:1** | ✅ |
| `--color-border-strong` / `--color-bg` · `--color-surface`（输入/次按钮/文件控件边界） | **4.27:1** · **3.95:1** | ✅ ≥ 3:1 |
| `--color-danger` / `--color-bg`（必填 `*`、错误文字） | **6.54:1** | ✅ |
| `--color-focus` / `--color-bg`（焦点环） | **11.34:1** | ✅ ≥ 3:1 |

**前端验收清单（硬项）**

1. 每个输入/下拉/文件控件有 `<label for>` 绑定；`placeholder` 不作标签；必填用 `required` + `aria-required`，`*` 仅视觉（§7.3）。
2. 所有交互元素键盘可达；`:focus-visible` 为 **2px 实线 outline + offset 2px**（`--color-focus`，深底反白 `--color-focus-on-brand`）；**禁止 `outline: none` 无替代、禁止用 `box-shadow` 代替 outline**。
3. 所有按钮/链接/复选框/等级 chip 的点击区 ≥ **44×44px**（chip 用 `::after { inset: -10px 0 }`，Hero WhatsApp 入口用 `::after { inset: -11px 0 }`，只上下外扩不横向外扩）。
4. 语义标签：Hero 用 `<section>` + `<h1>`；搜索/筛选用 `<form role="search">`；等级按钮 `<button aria-pressed>`；事实列表 `<dl>/<dt>/<dd>`；规格表 `<table>` + 既有 ARIA 角色；结果条数 `aria-live="polite"`；表单错误汇总 `role="alert"`。
5. 抽象示意 SVG `alt=""` + `aria-hidden="true"`；`product-hero__visual-note` 以普通文本说明「真实照片可索取」，**禁止给示意图写实物 `alt`**；不虚构实拍、不暗示工厂或客户现场。
6. 禁止 `style=` 属性与 `<style>` 元素（CSP `style-src 'self'`）；SVG 用 presentation attributes；禁止正数 `tabindex` 与非交互元素 `tabindex="0"`。
7. `prefers-reduced-motion: reduce` 下动效由全局 token 降级；筛选与等级切换不依赖动画传达状态。

### 9. RTL（阿拉伯语）要点

- **全部逻辑属性**：`margin-block-*`、`margin-inline-*`、`padding-inline-*`、`inset-inline-*`、`text-align: start/end`、`border-block-start`、`grid-column: 1 / -1`；禁止 `margin-left/right`、`padding-left/right`、`left/right`。
- **不改 DOM、不写 `dir="rtl"` 覆盖**：`.hero__wa-link`、`.quick-search__form`、`.filter-bar`、`.product-hero__grid`、`.grade-tabs`、`.inquiry-form` 在 `html[lang="ar"]` 下自动从右向左排布；`--text-h1-lh: 1.35`、`--text-body-lh: 1.9`、`--text-small-lh: 1.75` 继续生效。
- **禁止 `flex-direction: row-reverse` 与镜像箭头**：本轮组件无方向性连接符；若后续新增箭头图标，统一加 `.icon--directional` 走 `[dir="rtl"] .icon--directional { transform: scaleX(-1); }`（§9.4）。
- **技术字段隔离**：CAS、HS、Incoterms 代码、标准号、化学式整体 `<span class="bidi-ltr" dir="ltr">` + `unicode-bidi: isolate`；纯 `01–04` 编号与 `Confirm on request` 短语按页面方向排版，不额外隔离（§9.3）。
- 阿语 `text-transform: uppercase` 与 `letter-spacing` 一律归零（§4.4），hero eyebrow 的 0.04em 字距只对 en/es 生效。

### 10. 未改动确认

- **v20 及之前历史正文一字不改**；不做旧图名全局替换；不新增全局断点、不新增 token、不改既有 token 数值、零硬编码色值。
- 不改 46 产品 / 8 行业数据、不改现有 URL、不改 RFQ 必填字段与提交契约、不改 §3.5 强调色与语义色边界、不改 `hero-bg.jpg` 与 `.hero--visual::before` 遮罩。
- 本轮只冻结视觉规范；类名与实现由前端按本节数值落地，文案由内容侧提供，附件格式/体积上限以后端契约为准。
