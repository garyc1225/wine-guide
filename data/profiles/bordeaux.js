export default {
  grapes: { en: "Blends of Cabernet Sauvignon, Merlot and Cabernet Franc, with small amounts of Petit Verdot and Malbec.", zh: "卡本內蘇維濃、梅洛與卡本內弗朗的混釀，少量小維多與馬爾貝克。" },
  villages: [
    { name: "Margaux", note: { en: "Left Bank: perfumed and elegant.", zh: "左岸：芬芳優雅。" } },
    { name: "Saint-Julien", note: { en: "Left Bank: the balanced classic.", zh: "左岸：平衡的經典。" } },
    { name: "Pauillac", note: { en: "Left Bank: powerful; blackcurrant, cedar, pencil shavings.", zh: "左岸：強勁；黑醋栗、雪松、鉛筆屑。" } },
    { name: "Saint-Estèphe", note: { en: "Left Bank: firm and earthy.", zh: "左岸：堅實、土壤感。" } },
    { name: "Pessac-Léognan", note: { en: "Graves: smoky, gravelly, earthy.", zh: "格拉夫：煙燻、礫石、土壤感。" } },
    { name: "Saint-Émilion · Pomerol", note: { en: "Right Bank: Merlot-led, plush; Pomerol is opulent with truffle notes.", zh: "右岸：以梅洛為主、柔潤；Pomerol 豐潤帶松露氣息。" } },
  ],
  climate: { en: "Maritime, moderated by the Atlantic and the Gironde estuary; vintages vary with rain and warmth.", zh: "海洋性氣候，受大西洋與吉倫特河口調節；年份隨雨量與溫度而異。" },
  soil: { en: "Left Bank gravel (warm, free-draining: Cabernet) vs Right Bank clay and limestone, with some gravel (cool: Merlot).", zh: "左岸礫石（溫暖排水佳：適合卡本內）對右岸黏土與石灰岩，部分為礫石（涼爽：適合梅洛）。" },
  labelTerms: [
    { term: "1855 Classification", meaning: { en: "61 red-wine châteaux ranked First to Fifth Growth (Premier to Cinquième Cru); all Médoc except Haut-Brion (Graves). Almost unchanged since 1855 (Mouton promoted to First in 1973).", zh: "61 家紅酒酒莊分為一級至五級（Premier 至 Cinquième Cru）；除格拉夫的 Haut-Brion 外皆位於梅多克。1855 年至今幾乎未變（Mouton 於 1973 年升為一級）。" } },
    { term: "Saint-Émilion Grand Cru Classé", meaning: { en: "Saint-Émilion only (Pomerol is unclassified). Tiers: Premier Grand Cru Classé (A, B) and Grand Cru Classé; revised about every 10 years (latest 2022). Note: plain 'Saint-Émilion Grand Cru' is an appellation, not a classification.", zh: "僅限 Saint-Émilion（Pomerol 沒有分級）。分為 Premier Grand Cru Classé（A、B）與 Grand Cru Classé；約每 10 年修訂（最近為 2022 年）。注意：只寫「Saint-Émilion Grand Cru」是產區名稱，不是分級。" } },
    { term: "Cru Bourgeois", meaning: { en: "Médoc châteaux outside 1855, in three tiers (Cru Bourgeois, Supérieur, Exceptionnel), reassessed every 5 years; often good value.", zh: "1855 分級以外的梅多克酒莊，分三級（Cru Bourgeois、Supérieur、Exceptionnel），每 5 年重新評定；常具 CP 值。" } },
    { term: "Second wine", meaning: { en: "A château's second label, from younger vines or other lots.", zh: "酒莊的副牌酒，來自較年輕葡萄藤或其他批次。" } },
  ],
  drinkingWindow: { en: "Everyday Bordeaux 2–8 years; classified growths 10–30+.", zh: "日常波爾多 2–8 年；列級酒莊 10–30 年以上。" },
  blind: {
    cues: [
      { en: "Deep ruby with blackcurrant, cedar and graphite.", zh: "深寶石紅，帶黑醋栗、雪松與石墨。" },
      { en: "Firm, fine tannin, medium-plus acidity, moderate alcohol.", zh: "單寧堅實細緻、中高酸度、酒精適中。" },
      { en: "Vanilla and toast from new oak when young.", zh: "年輕時有新橡木桶帶來的香草莢與烘烤味。" },
    ],
    confusedWith: [{ en: "Bolgheri / Tuscan Cabernet blends", zh: "波格利／托斯卡尼卡本內混釀" }, { en: "Napa Cabernet (riper, lower acidity)", zh: "納帕卡本內（更熟、酸度較低）" }],
  },
  food: [
    { en: "Roast leg or rack of lamb", zh: "烤羊腿或羊排" },
    { en: "Steak", zh: "牛排" },
    { en: "Duck confit", zh: "油封鴨" },
    { en: "Hard cheeses such as Comté", zh: "硬質乳酪如康堤" },
  ],
  ordering: {
    tier: "$–$$$$",
    value: [
      { en: "Cru Bourgeois from good vintages", zh: "好年份的 Cru Bourgeois" },
      { en: "Second wines of classified châteaux", zh: "列級酒莊的副牌酒" },
      { en: "Côtes de Bordeaux (Castillon, Francs) and Bordeaux Supérieur", zh: "波爾多丘（Castillon、Francs）與 Bordeaux Supérieur" },
    ],
    producers: ["Château Léoville Barton", "Château Lynch-Bages", "Château Pichon Baron", "Château Montrose", "Château Figeac", "Vieux Château Certan"],
  },
  serving: {
    temp: { en: "16–18 °C", zh: "16–18 °C" },
    decant: { en: "1–2 hours when young; gently for sediment when old.", zh: "年輕時醒酒 1–2 小時；老酒輕柔換瓶以去除沉澱。" },
    glass: { en: "Tall Bordeaux glass.", zh: "高身波爾多杯。" },
  },
  notes: [
    { en: "Left Bank is Cabernet-led: blackcurrant, cedar, graphite and firmer tannin.", zh: "左岸以卡本內為主：黑醋栗、雪松、石墨，單寧較堅實。" },
    { en: "Right Bank is Merlot-led: black plum, rounder texture, truffle with age.", zh: "右岸以梅洛為主：黑李子、口感較圓潤，陳年後帶松露。" },
  ],
};
