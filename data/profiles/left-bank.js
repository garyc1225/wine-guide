export default {
  grapes: { en: "Cabernet Sauvignon-led blends with Merlot, plus smaller amounts of Cabernet Franc and Petit Verdot (occasionally Malbec).", zh: "以卡本內蘇維濃為主，搭配梅洛，另有少量卡本內弗朗與小維多（偶爾有馬爾貝克）的混釀。" },
  villages: [
    { name: "Margaux", note: { en: "Médoc: perfumed and elegant.", zh: "梅多克：芬芳優雅。" } },
    { name: "Saint-Julien", note: { en: "Médoc: the balanced classic.", zh: "梅多克：平衡的經典。" } },
    { name: "Pauillac", note: { en: "Médoc: powerful; blackcurrant, cedar, pencil shavings. Home to three of the five First Growths.", zh: "梅多克：強勁；黑醋栗、雪松、鉛筆屑。五家一級酒莊中有三家在此。" } },
    { name: "Saint-Estèphe", note: { en: "Médoc: firm and earthy; more clay, so often more Merlot.", zh: "梅多克：堅實、土壤感；黏土較多，梅洛比例常較高。" } },
    { name: "Pessac-Léognan", note: { en: "Graves, just south of the city of Bordeaux: smoky, gravelly, earthy. Home of Haut-Brion.", zh: "格拉夫，緊鄰波爾多市南邊：煙燻、礫石、土壤感。Haut-Brion 所在地。" } },
    { name: "Haut-Médoc · Moulis · Listrac", note: { en: "The wider Médoc around the famous communes; where much of the value is.", zh: "名村周邊的梅多克產區；高 CP 值酒款多出自這裡。" } },
  ],
  climate: { en: "Maritime, moderated by the Atlantic and the Gironde estuary, with pine forest to the west sheltering the vines; vintages vary with rain and warmth.", zh: "海洋性氣候，受大西洋與吉倫特河口調節，西側的松林為葡萄園擋風；年份隨雨量與溫度而異。" },
  soil: { en: "Deep gravel over clay and limestone: warm and free-draining, which lets late-ripening Cabernet Sauvignon mature. The best gravel mounds lie close to the estuary.", zh: "深厚的礫石層，下方為黏土與石灰岩：溫暖、排水佳，讓晚熟的卡本內蘇維濃得以成熟。最好的礫石丘靠近河口。" },
  labelTerms: [
    { term: "1855 Classification", meaning: { en: "61 red-wine châteaux ranked First to Fifth Growth (Premier to Cinquième Cru); all Médoc except Haut-Brion (Graves). Almost unchanged since 1855 (Mouton promoted to First in 1973).", zh: "61 家紅酒酒莊分為一級至五級（Premier 至 Cinquième Cru）；除格拉夫的 Haut-Brion 外皆位於梅多克。1855 年至今幾乎未變（Mouton 於 1973 年升為一級）。" } },
    { term: "Cru Classé de Graves", meaning: { en: "The Graves classification (1953, completed in 1959): 16 châteaux, all in Pessac-Léognan, in a single tier with no ranking.", zh: "格拉夫分級（1953 年制定，1959 年定案）：16 家酒莊，全部位於 Pessac-Léognan，只有單一等級、不分高低。" } },
    { term: "Cru Bourgeois", meaning: { en: "Médoc châteaux outside 1855, in three tiers (Cru Bourgeois, Supérieur, Exceptionnel), reassessed every 5 years; often good value.", zh: "1855 分級以外的梅多克酒莊，分三級（Cru Bourgeois、Supérieur、Exceptionnel），每 5 年重新評定；常具 CP 值。" } },
    { term: "Second wine", meaning: { en: "A château's second label, from younger vines or other lots; the estate's style at a lower price, ready sooner.", zh: "酒莊的副牌酒，來自較年輕葡萄藤或其他批次；以較低價格呈現酒莊風格，也較早適飲。" } },
  ],
  drinkingWindow: { en: "Cru Bourgeois and Haut-Médoc 5–12 years; classified growths 10–30+.", zh: "Cru Bourgeois 與 Haut-Médoc 5–12 年；列級酒莊 10–30 年以上。" },
  blind: {
    cues: [
      { en: "Deep ruby with blackcurrant, cedar and graphite.", zh: "深寶石紅，帶黑醋栗、雪松與石墨。" },
      { en: "Firm, fine tannin, medium-plus acidity, moderate alcohol.", zh: "單寧堅實細緻、中高酸度、酒精適中。" },
      { en: "Vanilla and toast from new oak when young.", zh: "年輕時有新橡木桶帶來的香草莢與烘烤味。" },
    ],
    confusedWith: ["right-bank", { en: "Bolgheri / Tuscan Cabernet blends", zh: "波格利／托斯卡尼卡本內混釀" }, { en: "Napa Cabernet (riper, lower acidity)", zh: "納帕卡本內（更熟、酸度較低）" }],
  },
  food: [
    { en: "Roast leg or rack of lamb", zh: "烤羊腿或羊排" },
    { en: "Steak", zh: "牛排" },
    { en: "Duck confit", zh: "油封鴨" },
    { en: "Hard cheeses such as Comté", zh: "硬質乳酪如康堤" },
  ],
  ordering: {
    tier: "$$–$$$$",
    value: [
      { en: "Cru Bourgeois from good vintages", zh: "好年份的 Cru Bourgeois" },
      { en: "Second wines of classified châteaux", zh: "列級酒莊的副牌酒" },
      { en: "Haut-Médoc, Moulis and Listrac rather than the four famous communes", zh: "選 Haut-Médoc、Moulis 與 Listrac，而非四大名村" },
    ],
    producers: ["Château Léoville Barton", "Château Lynch-Bages", "Château Pichon Baron", "Château Montrose", "Château Palmer", "Domaine de Chevalier"],
  },
  serving: {
    temp: { en: "16–18 °C", zh: "16–18 °C" },
    decant: { en: "1–2 hours when young; gently for sediment when old.", zh: "年輕時醒酒 1–2 小時；老酒輕柔換瓶以去除沉澱。" },
    glass: { en: "Tall Bordeaux glass.", zh: "高身波爾多杯。" },
  },
  notes: [
    { en: "Cabernet-led: blackcurrant, cedar, graphite and firmer tannin than the Right Bank.", zh: "以卡本內為主：黑醋栗、雪松、石墨，單寧比右岸堅實。" },
    { en: "\"Left Bank\" means the west side of the Garonne and the Gironde estuary: the Médoc north of the city of Bordeaux, Graves to its south.", zh: "「左岸」指加隆河與吉倫特河口的西側：波爾多市以北的梅多克，以及以南的格拉夫。" },
  ],
};
