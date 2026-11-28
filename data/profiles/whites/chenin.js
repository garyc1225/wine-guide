export default {
  grapes: { en: "100% Chenin Blanc, from bone-dry to sweet and sparkling.", zh: "100% 白梢楠，從極不甜、甜酒到氣泡酒都有。" },
  villages: [
    { name: "Vouvray", note: { en: "Touraine, on tuffeau limestone and clay-flint: sec, demi-sec, moelleux and pétillant (lightly sparkling), plus fully sparkling.", zh: "都蘭（Touraine），土壤為 tuffeau 石灰岩與黏土燧石：有 sec、demi-sec、moelleux 與 pétillant（微氣泡），也有完全氣泡酒。" } },
    { name: "Montlouis-sur-Loire", note: { en: "Across the river from Vouvray: similar styles, often better value.", zh: "與 Vouvray 隔河相望：風格相近，常更划算。" } },
    { name: "Savennières", note: { en: "Anjou, on schist: bone-dry, intense and austere when young. Within it lies Coulée de Serrant, a single-estate (monopole) appellation.", zh: "安茹（Anjou），片岩土壤：極不甜、濃烈，年輕時嚴肅內斂。區內有 Coulée de Serrant，屬單一酒莊獨占的產區。" } },
    { name: "Coteaux du Layon · Bonnezeaux · Quarts de Chaume", note: { en: "Anjou's sweet wines, often from botrytised grapes.", zh: "安茹的甜酒，常用貴腐葡萄釀成。" } },
    { name: "Saumur", note: { en: "Dry Chenin on limestone; good value.", zh: "石灰岩上的不甜白梢楠；CP 值高。" } },
  ],
  climate: { en: "Cool, at the northern limit for ripening Chenin; Anjou is a little milder and more maritime than Touraine. Vintage decides how sweet the wines are.", zh: "涼爽，白梢楠成熟的北界；安茹比都蘭稍溫和、更受海洋影響。年份決定酒的甜度。" },
  soil: { en: "Tuffeau (soft chalky limestone) and clay-flint in Vouvray and Montlouis; schist and volcanic rock in Savennières.", zh: "Vouvray 與 Montlouis 為 tuffeau（鬆軟的白堊質石灰岩）與黏土燧石；Savennières 為片岩與火山岩。" },
  labelTerms: [
    { term: "Sec", meaning: { en: "Dry.", zh: "不甜。" } },
    { term: "Demi-sec", meaning: { en: "Off-dry: noticeably sweet, balanced by acidity.", zh: "微甜：明顯有甜味，由酸度平衡。" } },
    { term: "Moelleux / liquoreux", meaning: { en: "Sweet; liquoreux is the richest.", zh: "甜；liquoreux 最濃甜。" } },
    { term: "Pétillant / mousseux", meaning: { en: "Lightly sparkling / fully sparkling Vouvray or Montlouis.", zh: "微氣泡／完全氣泡的 Vouvray 或 Montlouis。" } },
  ],
  drinkingWindow: { en: "Very long-lived. Dry 3–15 years; Savennières often needs 5–10 to open; moelleux for decades. Honey, quince and lanolin come with age.", zh: "非常耐陳。不甜款 3–15 年；Savennières 常需 5–10 年才開；moelleux 可陳放數十年。陳年後出現蜂蜜、榲桲與羊毛脂氣息。" },
  blind: {
    cues: [
      { en: "High acidity even when sweet", zh: "即使是甜酒，酸度依然很高" },
      { en: "Quince, baked apple, chamomile", zh: "榲桲、烤蘋果、洋甘菊" },
      { en: "Waxy, lanolin texture; a hint of honey even in dry wines", zh: "蠟質、羊毛脂般的口感；不甜款也常帶一絲蜂蜜味" },
    ],
    confusedWith: ["austrian-riesling", { en: "Dry Riesling", zh: "不甜麗絲玲" }],
  },
  food: [
    { en: "Pork with apples; rillettes", zh: "蘋果燉豬肉；法式肉醬（rillettes）" },
    { en: "Chicken or freshwater fish in cream sauce", zh: "奶油醬雞肉或淡水魚" },
    { en: "Demi-sec with spicy Thai or Sichuan dishes", zh: "Demi-sec 搭泰式或川味辣菜" },
    { en: "Moelleux with tarte Tatin or blue cheese", zh: "Moelleux 搭反烤蘋果塔或藍紋乳酪" },
  ],
  ordering: {
    tier: "$–$$$",
    value: [
      { en: "Montlouis-sur-Loire instead of Vouvray", zh: "以 Montlouis-sur-Loire 取代 Vouvray" },
      { en: "Saumur blanc and Anjou blanc", zh: "Saumur 白酒與 Anjou 白酒" },
      { en: "If the label gives no sweetness level, ask: plain \"Vouvray\" can be dry or off-dry", zh: "酒標沒寫甜度就問一下：只寫「Vouvray」的可能是不甜也可能是微甜" },
    ],
    producers: ["Domaine Huet", "Domaine du Clos Naudin (Philippe Foreau)", "François Chidaine", "Nicolas Joly", "Domaine des Baumard"],
  },
  serving: {
    temp: { en: "Dry 10–12 °C; sweet 8–10 °C", zh: "不甜款 10–12 °C；甜款 8–10 °C" },
    decant: { en: "Young Savennières benefits from an hour or more; others not needed", zh: "年輕的 Savennières 醒一小時以上更好；其他不需要" },
    glass: { en: "White wine glass; a medium bowl for aged and sweet wines", zh: "白酒杯；陳年款與甜酒用中等杯肚" },
  },
  notes: [
    { en: "Sweetness depends on the label, from sec to moelleux, so the radar's sweetness of 3 is a mid-point, not a description of every bottle.", zh: "甜度依酒標而定，從 sec 到 moelleux 都有，因此雷達圖的甜度 3 只是中間值，不代表每一瓶。" },
  ],
};
