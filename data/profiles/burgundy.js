export default {
  link: { href: "#/burgundy", label: { en: "Go deeper: Burgundy villages →", zh: "深入了解：勃根地村莊 →" } },
  grapes: { en: "Pinot Noir, almost always on its own.", zh: "黑皮諾，幾乎都是單一品種。" },
  villages: [
    { name: "Gevrey-Chambertin", note: { en: "Côte de Nuits: the most powerful and structured.", zh: "夜丘：最強勁、結構最紮實。" } },
    { name: "Chambolle-Musigny", note: { en: "Silky and perfumed; the most graceful.", zh: "絲滑芬芳；最優雅。" } },
    { name: "Vosne-Romanée", note: { en: "Opulent, spiced, velvety; home of the most famous Grands Crus.", zh: "豐潤、帶香料、天鵝絨質地；最知名特級園所在地。" } },
    { name: "Nuits-Saint-Georges", note: { en: "Firm, earthy, darker-fruited.", zh: "堅實、土壤感、果味偏深。" } },
    { name: "Volnay · Pommard", note: { en: "Côte de Beaune: Volnay is delicate and floral; Pommard is sturdier.", zh: "伯恩丘：Volnay 細緻花香；Pommard 更厚實。" } },
    { name: "Côte Chalonnaise", note: { en: "Mercurey, Givry: lighter and good value.", zh: "Mercurey、Givry：較輕盈、CP 值高。" } },
  ],
  climate: { en: "Cool continental with big vintage-to-vintage variation; frost and hail are frequent risks.", zh: "涼爽大陸型氣候，年份差異大；常有霜害與冰雹風險。" },
  soil: { en: "Limestone and marl on an east-facing slope; the mid-slope sites are the most prized.", zh: "面東坡地上的石灰岩與泥灰岩；中坡段最珍貴。" },
  labelTerms: [
    { term: "Bourgogne", meaning: { en: "Regional level; grapes from anywhere in Burgundy.", zh: "地區級；葡萄可來自勃根地任何地方。" } },
    { term: "Village (e.g. Volnay)", meaning: { en: "From one named village.", zh: "來自單一命名村莊。" } },
    { term: "Premier Cru", meaning: { en: "Village name + 1er Cru + vineyard (climat), e.g. Chambolle-Musigny 1er Cru Les Amoureuses.", zh: "村名＋一級園＋葡萄園名（climat），如 Chambolle-Musigny 1er Cru Les Amoureuses。" } },
    { term: "Grand Cru", meaning: { en: "Vineyard name alone, e.g. Chambertin, Musigny, Richebourg.", zh: "只標葡萄園名，如 Chambertin、Musigny、Richebourg。" } },
    { term: "Domaine vs négociant", meaning: { en: "Domaine = grows its own grapes; négociant = buys grapes or wine (many négociants also own vineyards).", zh: "Domaine＝自有葡萄園；négociant＝收購葡萄或酒（許多酒商也擁有葡萄園）。" } },
  ],
  drinkingWindow: { en: "Village wines 3–10 years; Premiers Crus 6–15; Grands Crus 10–30.", zh: "村莊級 3–10 年；一級園 6–15 年；特級園 10–30 年。" },
  blind: {
    cues: [
      { en: "Pale ruby, see-through, with high acidity and low-to-moderate, silky tannin.", zh: "淺寶石紅、透光，高酸、單寧低至中等且絲滑。" },
      { en: "Red berries and cherry; mushroom and forest floor with age.", zh: "紅莓與櫻桃；陳年後出現蘑菇與森林地表氣息。" },
    ],
    confusedWith: ["barbaresco", { en: "New World Pinot Noir (riper, more oak)", zh: "新世界黑皮諾（更熟、橡木更明顯）" }],
  },
  food: [
    { en: "Roast chicken or duck", zh: "烤雞或鴨" },
    { en: "Coq au vin and beef bourguignon", zh: "紅酒燉雞與勃根地紅酒燉牛肉" },
    { en: "Mushroom dishes", zh: "蘑菇料理" },
    { en: "Salmon or tuna", zh: "鮭魚或鮪魚" },
  ],
  ordering: {
    tier: "$$–$$$$",
    value: [
      { en: "Bourgogne Rouge from a top domaine", zh: "頂級酒莊的 Bourgogne Rouge" },
      { en: "Côte Chalonnaise: Mercurey, Givry", zh: "夏隆內丘：Mercurey、Givry" },
      { en: "Marsannay and the Hautes-Côtes", zh: "Marsannay 與上丘（Hautes-Côtes）" },
    ],
    producers: ["Joseph Drouhin", "Louis Jadot", "Faiveley", "Hudelot-Noëllat", "Armand Rousseau", "Domaine de la Romanée-Conti"],
  },
  serving: {
    temp: { en: "14–16 °C, slightly cooler than other reds", zh: "14–16 °C，比其他紅酒稍涼" },
    decant: { en: "Usually not needed; 30 minutes for a young Grand Cru.", zh: "通常不需要；年輕特級園可醒 30 分鐘。" },
    glass: { en: "Wide Burgundy bowl to gather aromas.", zh: "寬大的勃根地杯以聚集香氣。" },
  },
};
