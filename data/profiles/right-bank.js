export default {
  grapes: { en: "Merlot-led blends with Cabernet Franc; some estates add a little Cabernet Sauvignon.", zh: "以梅洛為主，搭配卡本內弗朗的混釀；部分酒莊加入少量卡本內蘇維濃。" },
  villages: [
    { name: "Saint-Émilion", note: { en: "Limestone plateau and slopes around the town: Merlot with Cabernet Franc; fresh, structured and long-lived.", zh: "小鎮周圍的石灰岩台地與斜坡：梅洛搭配卡本內弗朗；清新、有結構、耐陳。" } },
    { name: "Pomerol", note: { en: "A small plateau of clay and gravel, almost all Merlot: opulent, with truffle notes as it ages.", zh: "黏土與礫石的小台地，幾乎全是梅洛：豐潤，陳年後帶松露氣息。" } },
    { name: "Lalande-de-Pomerol · Saint-Émilion satellites", note: { en: "Neighbours to the north (Montagne, Lussac, Puisseguin, Saint-Georges): a similar style at lower prices.", zh: "北邊的鄰近產區（Montagne、Lussac、Puisseguin、Saint-Georges）：風格相近，價格較低。" } },
    { name: "Fronsac · Canon-Fronsac", note: { en: "West of Libourne: firm, Merlot-led wines; good value.", zh: "利布恩以西：以梅洛為主、較堅實的酒；CP 值高。" } },
    { name: "Castillon · Francs (Côtes de Bordeaux)", note: { en: "East of Saint-Émilion on similar clay and limestone; good value.", zh: "Saint-Émilion 以東，同樣是黏土與石灰岩；CP 值高。" } },
  ],
  climate: { en: "Maritime, but further inland than the Médoc: slightly warmer summers, and spring frost is a real risk.", zh: "海洋性氣候，但比梅多克更內陸：夏季略暖，春霜是實際的風險。" },
  soil: { en: "Clay and limestone: cool, water-holding soils that suit early-ripening Merlot. Saint-Émilion's plateau and slopes are limestone; Pomerol is clay and gravel, with blue clay at Petrus. Gravel where the two meet (Figeac, Cheval Blanc) favours the Cabernets.", zh: "黏土與石灰岩：涼爽、保水的土壤，適合早熟的梅洛。Saint-Émilion 的台地與斜坡為石灰岩；Pomerol 為黏土與礫石，Petrus 有著名的藍黏土。兩地交界的礫石地（Figeac、Cheval Blanc）則適合卡本內品種。" },
  labelTerms: [
    { term: "Saint-Émilion Grand Cru Classé", meaning: { en: "The Saint-Émilion classification: first drawn up in 1955 and revised about every 10 years (latest 2022). Two tiers: Premier Grand Cru Classé (the very top marked \"A\") and Grand Cru Classé. Cheval Blanc, Ausone and Angélus withdrew before 2022, so absence from the list does not always mean lesser quality.", zh: "Saint-Émilion 分級：1955 年首次制定，約每 10 年修訂（最近為 2022 年）。分兩級：Premier Grand Cru Classé（最頂尖者標示「A」）與 Grand Cru Classé。Cheval Blanc、Ausone 與 Angélus 在 2022 年之前退出，因此不在名單上未必代表品質較低。" } },
    { term: "Saint-Émilion Grand Cru", meaning: { en: "An appellation, not a classification: slightly stricter rules than plain Saint-Émilion, used by hundreds of châteaux. Don't mistake it for Grand Cru Classé.", zh: "是產區名稱，不是分級：規範比一般 Saint-Émilion 略嚴，數百家酒莊都能使用。別與 Grand Cru Classé 混淆。" } },
    { term: "Pomerol", meaning: { en: "Has no classification at all; reputation and price do the ranking (Petrus, Le Pin, Lafleur).", zh: "完全沒有分級；由名聲與價格決定高下（Petrus、Le Pin、Lafleur）。" } },
  ],
  drinkingWindow: { en: "Satellites and Côtes de Bordeaux 3–8 years; good Saint-Émilion and Pomerol 8–25+.", zh: "衛星產區與波爾多丘 3–8 年；優質 Saint-Émilion 與 Pomerol 8–25 年以上。" },
  blind: {
    cues: [
      { en: "Deep ruby with black plum and black cherry; rounder and softer than the Left Bank.", zh: "深寶石紅，帶黑李子與黑櫻桃；比左岸圓潤柔和。" },
      { en: "Supple, velvety tannin, medium acidity, often fuller alcohol.", zh: "單寧柔順如絲絨、酸度中等，酒精感常較飽滿。" },
      { en: "Truffle and cocoa with age; vanilla and toast from new oak when young.", zh: "陳年後帶松露與可可；年輕時有新橡木桶帶來的香草莢與烘烤味。" },
    ],
    confusedWith: ["left-bank", { en: "New World Merlot (riper, sweeter fruit, lower acidity)", zh: "新世界梅洛（更熟、果味更甜、酸度較低）" }],
  },
  food: [
    { en: "Duck breast or roast duck", zh: "鴨胸或烤鴨" },
    { en: "Rib steak with shallots (entrecôte à la bordelaise)", zh: "紅蔥頭肋眼牛排（波爾多式）" },
    { en: "Roast chicken or veal with mushrooms or truffle", zh: "烤雞或小牛肉佐蘑菇或松露" },
    { en: "Semi-hard cheeses", zh: "半硬質乳酪" },
  ],
  ordering: {
    tier: "$–$$$$",
    value: [
      { en: "Lalande-de-Pomerol and the Saint-Émilion satellites", zh: "Lalande-de-Pomerol 與 Saint-Émilion 衛星產區" },
      { en: "Fronsac and Canon-Fronsac", zh: "Fronsac 與 Canon-Fronsac" },
      { en: "Castillon and Francs Côtes de Bordeaux", zh: "波爾多丘的 Castillon 與 Francs" },
    ],
    producers: ["Château Figeac", "Château Canon", "Château Troplong Mondot", "Vieux Château Certan", "Château La Conseillante", "Château L'Évangile"],
  },
  serving: {
    temp: { en: "16–18 °C", zh: "16–18 °C" },
    decant: { en: "About 1 hour when young; gently for sediment when old.", zh: "年輕時醒酒約 1 小時；老酒輕柔換瓶以去除沉澱。" },
    glass: { en: "Tall Bordeaux glass.", zh: "高身波爾多杯。" },
  },
  notes: [
    { en: "Merlot-led: black plum, a rounder texture, truffle with age; usually approachable sooner than a Left Bank wine of the same level.", zh: "以梅洛為主：黑李子、口感較圓潤，陳年後帶松露；通常比同等級的左岸酒更早適飲。" },
    { en: "\"Right Bank\" means the right (north) bank of the Dordogne, around the town of Libourne.", zh: "「右岸」指多爾多涅河的右岸（北岸），以利布恩鎮為中心。" },
  ],
};
