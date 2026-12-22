# chem-export-site

B2B 基础化工出口企业官网 —— **零依赖静态生成**（Node 22 内置模块，无第三方框架 / 预处理器 / 图标库）。

- 规范来源：`docs/site-spec.md`（结构 / 数据 / 校验 / 接口契约）、`docs/design-spec.md`（视觉 / 组件 / RTL / 图形）
- 内容来源：`content/site.json`、`content/industries.json`、`content/products.json`、`content/locales/{en,es,ar,ja,ko}.json`
- 产物：`dist/`（226 个 HTML + sitemap.xml + robots.txt + 单文件 CSS/JS + SVG/PNG 资源）

## 怎么跑

```bash
npm run build          # 校验 + 渲染 + 渲染后自检 → dist/
npm run build:preview  # 预览构建 → dist-preview/（不影响 dist/）
npm run build:clean    # 先清空产物目录再构建（需要删除权限）
npm run check          # 只跑构建期校验，不写产物
npm run check:typical  # 「典型值不得录入」全量比对 → reports/typical-value-check.txt
npm run serve          # 本地预览 http://127.0.0.1:4173/（可用 -- --port 4173 --dir dist）
```

`package.json` 的 `dependencies` / `devDependencies` 必须保持为空。

构建产物目录默认**就地覆盖写**；本次构建未写出的陈旧文件会被**移出**到系统临时目录
（不删除数据，也不需要批量删除权限），保证 `dist/` 恒等于本次构建的产物。
`--keep-stale` 可保留陈旧文件，`--clean` 为整目录清空重建。

## 构建做了什么

1. **载入** `content/` 全部 JSON（解析失败报文件 + 行列号）。
2. **构建期校验**（site-spec §5.8）：V01–V43 阻断 + W01–W16 警告，全部收集后统一输出。
3. **资源**：合并 `src/styles/*.css` → `app.<hash8>.css`；`src/scripts/app.js` → `app.<hash8>.js`；
   拷贝 `src/assets/**` 静态资源；生成 1200×630 的 og:image PNG（手写 PNG 编码器）。
4. **渲染**：5 语 × 45 页 + 根 404 = 226 页；每页含 canonical、hreflang（5 语 + x-default，含自引用）、JSON-LD。
5. **渲染后自检**：CSP（`style=` / `<style>` 命中必须为 0）、V35 残留令牌、V41 残留上下标、V27 占位残留。
6. **报告**：`reports/tbd-report.txt`、`build-summary.txt`、`link-map.txt`、`warnings.txt`、`csp-headers.txt`。

## 怎么改

| 想改什么 | 改哪里 |
|---|---|
| 文案 / 翻译 | `content/locales/<lang>.json`（内容侧负责） |
| 产品 / 行业数据 | `content/products.json`、`content/industries.json`（内容侧负责） |
| 品牌 / 导航 / 表单 / SEO | `content/site.json` |
| 页面结构与区块顺序 | `src/build/pages/*.mjs` |
| 可复用区块（页头 / 页脚 / 产品表 / 规格表 / 表单） | `src/components/*.mjs` |
| 样式 | `src/styles/`（`tokens.css` 是唯一样式来源，禁止在组件里写硬编码色值） |
| 交互（导航 / 语言切换 / 表单） | `src/scripts/app.js` |
| 图形 | 内联图标在 `src/build/icons.mjs`；独立 SVG 源文件在 `src/assets/` |

### 硬约束（改代码时不要破坏）

- **CSP** `style-src 'self'; script-src 'self'`：输出 HTML 不得出现 `style="..."` 与 `<style>`；
  SVG 只用表现属性；列宽用外部 CSS 语义类（`col.col-hs` 等），不用 `<col width>`。
- **RTL**：只用逻辑属性；六个非翻译技术字段（`cas` / `hs_code` / `formula` / `molecular_weight` /
  `standard` / `specs[].method`）必须 `dir="ltr"` + `unicode-bidi: isolate`；标准号单独包裹。
- **化学式**：Unicode 上下标在构建期转 `<sub>` / `<sup>`（V40 / V41 守卫）。
- **产品表**：桌面表格与窄屏卡片是**同一份 `<table>` DOM + CSS 变形**，不复制 DOM、不用 JS；
  变形后必须显式写 `role="table|row|cell|columnheader"`；`data-label` 构建期注入。
- **HS 列**：全部产品 `hs_code` 为 `[TBD]` 时整列不输出（`<col>` / `<th>` / `<td>` 都不输出）。
- **规格限值**：`product.<slug>.spec_value[item] ?? specs[].value` **逐项**回退；
  `data-value-type` 只按 design-spec §7.7.2 的正则判定，与 `spec_value` 是否存在无关。
- **占位标记**：`is-tbd` 只加在包裹 `[TBD]` 文本的 `<span>` 上，不加在 `<td>` / `<dd>` 父容器。

## 怎么加页面

1. 在 `src/build/pages/` 新建渲染函数，返回 `{ body, jsonLd }`。
2. 在 `src/build.mjs` 的 `FIXED` 列表里登记（routeKey / seoKey / navKey / schemaKey / breadcrumbs）。
3. 在 `content/locales/*.json` 补 `seo.<page-key>`（V12 会校验 page-key 齐全）。
4. `npm run build` —— 任何缺键 / 令牌未解析 / CSP 违规都会阻断并指出文件与行号。

## 已知事项

- `content/site.json` 的 `seo.canonical_base` 与 `form.endpoint` 仍是占位符（`{{WEBSITE}}` / `{{FORM_ENDPOINT}}`），
  上线前必须替换；`reports/csp-headers.txt` 会给出替换后应写入 `deploy/headers` 的 CSP。
- `reports/typical-value-check.txt` 由 `tools/typical-value-check.mjs` 生成，属独立于构建的人工核对辅助工具
  （E09：构建不得读取 `content/source/`）；构建通过不等于典型值合规。
