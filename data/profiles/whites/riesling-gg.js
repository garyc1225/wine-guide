export default {
  grapes: { en: "100% Riesling, fermented dry.", zh: "100% 麗絲玲，發酵至不甜。" },
  villages: [
    { name: "Rheingau", note: { en: "South-facing slope along the Rhine; classic, firm, long-lived.", zh: "沿萊茵河朝南的坡地；古典、結實、耐久。" } },
    { name: "Pfalz", note: { en: "One of Germany's warmest regions: riper, fuller, more generous.", zh: "德國最溫暖的主要產區之一：較熟、較飽滿、較大方。" } },
    { name: "Nahe", note: { en: "A patchwork of volcanic, slate and sandstone soils; fine and precise.", zh: "火山岩、板岩與砂岩交錯的土壤；細緻精準。" } },
    { name: "Rheinhessen", note: { en: "Limestone sites around Westhofen and red slate at Nierstein (the Roter Hang); home of some of Germany's most sought-after dry Rieslings.", zh: "Westhofen 一帶的石灰岩地塊與 Nierstein 的紅色板岩（Roter Hang）；出產德國最受追捧的幾款不甜麗絲玲。" } },
    { name: "Mosel", note: { en: "Dry Riesling on slate: leaner and more mineral than its southern cousins.", zh: "板岩上的不甜麗絲玲：比南方產區更瘦、更具礦物感。" } },
  ],
  climate: { en: "Cool continental; warmer vintages have made fully ripe dry Riesling easier than a generation ago.", zh: "涼爽大陸型氣候；近年年份較暖，比上一代更容易釀出完全成熟的不甜麗絲玲。" },
  soil: { en: "Varied: slate in the Mosel and parts of the Rheingau, limestone in Rheinhessen and Pfalz, volcanic rock in the Nahe and Pfalz.", zh: "多樣：Mosel 與部分 Rheingau 為板岩，Rheinhessen 與 Pfalz 有石灰岩，Nahe 與 Pfalz 有火山岩。" },
  labelTerms: [
    { term: "VDP: Gutswein → Ortswein → Erste Lage → Grosse Lage", meaning: { en: "The VDP growers' association pyramid: estate wine, village wine, premier cru, grand cru. Look for the eagle on the capsule.", zh: "VDP 酒莊聯盟的金字塔分級：酒莊級、村莊級、一級園、特級園。認明瓶口封套上的老鷹標誌。" } },
    { term: "GG = Grosses Gewächs", meaning: { en: "A dry wine from a Grosse Lage vineyard; \"GG\" is on the label and often embossed on the bottle.", zh: "來自 Grosse Lage 特級園的不甜酒；酒標上有「GG」，瓶身也常有「GG」浮雕。" } },
    { term: "Trocken / feinherb", meaning: { en: "Trocken = dry. Feinherb = off-dry, not legally defined.", zh: "Trocken＝不甜。Feinherb＝微甜，無法規定義。" } },
  ],
  drinkingWindow: { en: "Ortswein 2–8 years; GG best from about year 5, lasting 15–20+.", zh: "村莊級 2–8 年；GG 約第 5 年起最佳，可陳放 15–20 年以上。" },
  blind: {
    cues: [
      { en: "Pale lemon, dry, high acidity", zh: "淡檸檬黃，不甜，酸度高" },
      { en: "Lime, white peach, smoke and wet stone; more body than Kabinett", zh: "萊姆、白桃、煙燻與濕石；酒體比 Kabinett 厚實" },
      { en: "12.5–13.5% alcohol; a hint of petrol with age", zh: "酒精約 12.5–13.5%；陳年後微帶汽油香" },
    ],
    confusedWith: ["austrian-riesling", "chablis"],
  },
  food: [
    { en: "Schnitzel and roast pork", zh: "炸肉排與烤豬肉" },
    { en: "Crab, lobster and grilled fish", zh: "螃蟹、龍蝦與烤魚" },
    { en: "White asparagus with hollandaise", zh: "白蘆筍佐荷蘭醬" },
    { en: "Lightly spiced Asian dishes, sushi", zh: "微辣的亞洲料理、壽司" },
  ],
  ordering: {
    tier: "$$–$$$$",
    value: [
      { en: "Ortswein or Erste Lage from a GG producer: same hands, half the price", zh: "GG 酒莊的村莊級或一級園：同樣的釀酒師，一半的價格" },
      { en: "Nahe and Rheinhessen often cost less than famous Pfalz or Rheingau names", zh: "Nahe 與 Rheinhessen 常比知名的 Pfalz 或 Rheingau 酒莊便宜" },
    ],
    producers: ["Keller", "Wittmann", "Dönnhoff", "Emrich-Schönleber", "Dr. Bürklin-Wolf", "Robert Weil", "Kühling-Gillot"],
  },
  serving: {
    temp: { en: "9–11 °C", zh: "9–11 °C" },
    decant: { en: "Young GG benefits from 30–60 minutes", zh: "年輕的 GG 醒 30–60 分鐘更好" },
    glass: { en: "Riesling or medium white wine glass", zh: "麗絲玲杯或中型白酒杯" },
  },
  notes: [
    { en: "If the label says neither trocken nor GG, a German Riesling may well be sweet; ask before you order.", zh: "如果酒標上既沒有 trocken 也沒有 GG，這瓶德國麗絲玲很可能是甜的；點酒前先問清楚。" },
  ],
};
