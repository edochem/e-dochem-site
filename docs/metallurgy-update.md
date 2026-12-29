# 黄金提炼与冶金分类更新（待审阅，2026-12-29）
本增量以 7bde2b3 为基线。与旧规格卡描述冲突的行业、目录及页面统计以本增量和磁盘 JSON 为准；历史批次记录仍保留。
- 行业 8 个不变，order 2 改为 gold-refining-metallurgy（icon metallurgy）；五语名称、首页、行业列表、产品表、页脚、About 行业说明、SEO、Organization 同步。
- 产品 46 → 49；黄金提炼与冶金行业 9 条（PAM 为阴/阳离子两个既有产品）。旧食品行业移除但原产品全部保留其他既有行业和产品 URL，不把食品级规格当冶金级。
- 新增 gold-leaching-agent、sodium-carbonate、magnesium-oxide。浸出剂仅为询价入口，配方、CAS、化学式、分子量与安全分类尚未确定；不得声称无氰、无毒或回收率。三款新增产品的实测规格、MOQ、包装、保质期、供货文件待供应商确认。页面以五语“报价时确认”展示，未知技术数据不写入 Product 结构化数据。
- 已有活性炭、硼砂、碳酸钾、阴/阳离子 PAM、PAC 仅添加应用及归属，原规格、产品页及其他行业不变，需确认矿用等级。
- 旧五语 food-additives URL 拟 301 至各自行业总览（上线后核验）；新路径 /industries/gold-refining-metallurgy/。
- 场景图暂用已有工业场景示意，不是金矿真实照片。WorkBuddy 已有新的视觉任务时，保留其专用场景图并调整 assets 映射。
- 正式 npm run build：331 HTML / 330 sitemap，202 条警告（基线 195）；五语各 9 条产品链接及询价参数通过静态检查；RFQ 实际送达、EdgeOne 预览及真机视觉未验证。
