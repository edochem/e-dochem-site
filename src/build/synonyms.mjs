// synonyms.mjs — 产品搜索同义词表（49 个 slug 全覆盖）
//
// 用途：产品中心与首页搜索带的即时筛选 / URL ?q= 匹配。
// 每个键对应 content/products.json 的一个 slug；同义词只包含该产品的英文名、
// 通用缩写、常见别名与化学式/分子式写法，**不编造 CAS**（CAS 在运行时从
// products.json 的 p.cas 追加，本地化名从当前语言包追加）。
// 匹配采用「全部关键词分词逐个命中」策略，避免同义词表本身产生误匹配。

export const SYNONYMS = {
  'calcium-formate': ['calcium formate', 'calcium methanoate', 'Ca(HCOO)2', 'E238'],
  'potassium-formate': ['potassium formate', 'potassium methanoate', 'KHCOO', 'HCOOK'],
  'sodium-formate': ['sodium formate', 'sodium methanoate', 'HCOONa'],
  'potassium-tetraoxalate-dihydrate': ['potassium tetraoxalate', 'potassium hydrogen oxalate', 'KH3(C2O4)2'],
  'polyacrylamide-anionic': ['anionic PAM', 'APAM', 'anionic polyacrylamide', 'PAM'],
  'polyacrylamide-cationic': ['cationic PAM', 'CPAM', 'cationic polyacrylamide', 'PAM'],
  'polyaluminium-chloride': ['PAC', 'poly aluminum chloride', 'polyaluminum chloride', 'aluminum chlorohydrate'],
  'potassium-fluoroborate': ['KBF4', 'potassium tetrafluoroborate', 'potassium borofluoride'],
  'synthetic-cryolite': ['Na3AlF6', 'sodium hexafluoroaluminate', 'cryolite'],
  'potassium-fluoroaluminate': ['KAlF4', 'potassium tetrafluoroaluminate', 'PAF'],
  'manganese-sulphate-monohydrate': ['manganese sulfate monohydrate', 'MnSO4.H2O', 'manganous sulfate'],
  'potassium-carbonate': ['K2CO3', 'carbonate of potash', 'potash carbonate'],
  'calcium-chloride-dihydrate': ['CaCl2.2H2O', 'calcium chloride 74%', 'Type IV'],
  'calcium-chloride-anhydrous': ['CaCl2', 'calcium chloride 94%', 'Type I'],
  'citric-acid-chelated-iron': ['iron citrate chelate', 'Fe citrate', 'chelated iron'],
  'aluminium-sulphate': ['aluminum sulfate', 'Al2(SO4)3', 'alum sulfate'],
  'potash-alum': ['alum', 'potassium alum', 'KAl(SO4)2.12H2O'],
  'ammonium-chloride': ['NH4Cl', 'sal ammoniac', 'ammonia chloride'],
  'activated-carbon-coconut-shell': ['coconut shell activated carbon', 'coconut carbon', 'activated charcoal'],
  'sodium-molybdate': ['Na2MoO4', 'sodium molybdate dihydrate'],
  'sodium-diformate': ['NaDF', 'sodium hydrogen diformate'],
  'potassium-diformate': ['KDF', 'potassium hydrogen diformate'],
  'calcium-propionate': ['calcium propanoate', 'Ca(C2H5COO)2', 'E282'],
  'formic-acid': ['methanoic acid', 'HCOOH', 'formic acid 85%'],
  'ferrous-sulphate-monohydrate': ['ferrous sulfate monohydrate', 'FeSO4.H2O', 'iron(II) sulfate monohydrate'],
  'zinc-sulphate-monohydrate': ['zinc sulfate monohydrate', 'ZnSO4.H2O'],
  'dicalcium-phosphate': ['DCP', 'CaHPO4', 'calcium phosphate dibasic'],
  'calcium-carbonate': ['CaCO3', 'GCC', 'ground calcium carbonate'],
  'potassium-sorbate': ['E202', 'sorbic acid potassium salt'],
  'sodium-acetate-trihydrate': ['CH3COONa.3H2O', 'sodium acetate 3 hydrate'],
  'oxalic-acid-dihydrate': ['(COOH)2.2H2O', 'oxalic acid 2 hydrate'],
  'glacial-acetic-acid': ['acetic acid glacial', 'CH3COOH', 'ethanoic acid'],
  'ferric-chloride-anhydrous': ['FeCl3', 'iron(III) chloride', 'ferric chloride'],
  'monopotassium-phosphate': ['MKP', 'KH2PO4', 'potassium dihydrogen phosphate'],
  'magnesium-sulphate-heptahydrate': ['MgSO4.7H2O', 'Epsom salt', 'magnesium sulfate heptahydrate'],
  'copper-sulphate-pentahydrate': ['CuSO4.5H2O', 'cupric sulfate pentahydrate', 'blue vitriol'],
  'potassium-humate': ['K-humate', 'humic acid potassium salt'],
  'sodium-humate': ['Na-humate', 'humic acid sodium salt'],
  'borax-decahydrate': ['Na2B4O7.10H2O', 'sodium tetraborate decahydrate', 'borax 10 hydrate'],
  'sodium-chloride': ['NaCl', 'refined salt'],
  'magnesium-chloride-hexahydrate': ['MgCl2.6H2O', 'bischofite'],
  'potassium-chloride': ['KCl', 'potash', 'muriate of potash', 'MOP'],
  'sodium-hexametaphosphate': ['SHMP', 'Na6P6O18', 'sodium metaphosphate'],
  'citric-acid-monohydrate': ['C6H8O7.H2O', 'citric acid 1 hydrate'],
  'trisodium-citrate-dihydrate': ['TSC', 'Na3C6H5O7.2H2O', 'trisodium citrate 2 hydrate'],
  'sodium-bicarbonate': ['NaHCO3', 'bicarbonate of soda', 'sodium hydrogencarbonate'],
  'gold-leaching-agent': ['gold leaching agent', 'gold lixiviant', 'gold extraction reagent'],
  'sodium-carbonate': ['soda ash', 'Na2CO3'],
  'magnesium-oxide': ['magnesia', 'MgO'],
};

/**
 * 构造一行产品的可检索文本（小写、空白归一化）。
 * 来源仅限真实数据：slug、当前语言产品名、CAS、英文同义词；
 * 绝不写入未确认的 CAS 或虚拟别名。
 */
export function searchKeywords(product, i18n) {
  const extra = SYNONYMS[product.slug] || [];
  const name = i18n.t(`product.${product.slug}.name`);
  return [product.slug, name, product.cas, ...extra]
    .filter((v) => typeof v === 'string' && v !== '' && v !== '[TBD]')
    .join(' ')
    .toLowerCase()
    .replace(/\s+/g, ' ');
}
