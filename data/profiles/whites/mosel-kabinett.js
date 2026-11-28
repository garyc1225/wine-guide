export default {
  grapes: { en: "100% Riesling.", zh: "100% 麗絲玲。" },
  villages: [
    { name: "Bernkastel", note: { en: "Home of the famous Doctor vineyard; the heart of the Middle Mosel.", zh: "知名 Doctor 葡萄園所在地；中摩塞爾的核心。" } },
    { name: "Wehlen", note: { en: "The Sonnenuhr (sundial) slope: fine, floral, peach and slate.", zh: "Sonnenuhr（日晷）坡地：細緻、花香、桃子與板岩味。" } },
    { name: "Graach", note: { en: "Himmelreich and Domprobst, next to Wehlen; a little firmer.", zh: "Himmelreich 與 Domprobst，緊鄰 Wehlen；稍微更結實。" } },
    { name: "Piesport", note: { en: "The Goldtröpfchen amphitheatre: riper, juicier fruit.", zh: "Goldtröpfchen 圓形劇場般的坡地：果味更熟、更多汁。" } },
    { name: "Saar · Ruwer", note: { en: "Cooler side valleys: even leaner and more piercing.", zh: "更涼爽的支流河谷：更瘦、更銳利。" } },
  ],
  climate: { en: "Cool and northerly; the best sites are steep south-facing slopes over the river, helped by heat stored in the slate and reflected off the water.", zh: "涼爽、緯度偏北；最好的葡萄園都在河畔朝南的陡坡上，板岩儲存熱能、河面反射陽光也有幫助。" },
  soil: { en: "Steep blue and grey Devonian slate; red slate and sandstone around Ürzig and Erden.", zh: "陡峭的藍色與灰色泥盆紀板岩；Ürzig 與 Erden 一帶有紅色板岩與砂岩。" },
  labelTerms: [
    { term: "Kabinett → Spätlese → Auslese → Beerenauslese → Trockenbeerenauslese", meaning: { en: "The Prädikat ladder measures ripeness (must weight) at harvest, not sweetness in the glass. BA and TBA are rare, usually botrytised and very sweet.", zh: "Prädikat 等級衡量的是採收時的成熟度（葡萄汁糖度），而不是喝起來的甜度。BA 與 TBA 稀少、通常受貴腐影響且非常甜。" } },
    { term: "Eiswein", meaning: { en: "Ice wine: grapes picked frozen on the vine and pressed while still frozen; must weight at least that of Beerenauslese.", zh: "冰酒：葡萄在藤上結凍時採收，趁仍結凍時壓榨；葡萄汁糖度至少達 Beerenauslese 的標準。" } },
    { term: "Village + -er + vineyard", meaning: { en: "e.g. Wehlener Sonnenuhr = the Sonnenuhr vineyard in Wehlen.", zh: "例如 Wehlener Sonnenuhr＝Wehlen 村的 Sonnenuhr 葡萄園。" } },
    { term: "Trocken / feinherb", meaning: { en: "Dry / off-dry. A Kabinett without either word is usually lightly sweet.", zh: "不甜／微甜。沒有標這兩個字的 Kabinett 通常帶微甜。" } },
  ],
  drinkingWindow: { en: "Delicious on release; good Kabinett ages 10–20 years, the sweetness receding and petrol and honey appearing.", zh: "上市即可享用；好的 Kabinett 可陳放 10–20 年，甜感會退去，出現汽油與蜂蜜香。" },
  blind: {
    cues: [
      { en: "Very pale, sometimes slightly spritzy", zh: "顏色極淡，有時帶些微氣泡感" },
      { en: "Low alcohol, typically 7–9%; light as a feather", zh: "酒精度低，通常 7–9%；輕盈如羽毛" },
      { en: "Sweet-tart: green apple, peach, lime and wet slate, with acidity that cuts the sugar", zh: "酸甜交織：青蘋果、桃子、萊姆與濕板岩，酸度把甜味切得乾淨" },
    ],
    confusedWith: ["riesling-gg", "austrian-riesling"],
  },
  food: [
    { en: "Spicy food: Thai, Sichuan, Korean fried chicken", zh: "辛辣料理：泰式、川菜、韓式炸雞" },
    { en: "Pork belly, ham and charcuterie", zh: "五花肉、火腿與冷切肉盤" },
    { en: "Smoked trout or salmon", zh: "煙燻鱒魚或鮭魚" },
    { en: "On its own as an aperitif", zh: "單喝當開胃酒" },
  ],
  ordering: {
    tier: "$–$$",
    value: [
      { en: "Kabinett is the cheapest way into a top estate", zh: "Kabinett 是喝到頂尖酒莊最便宜的方式" },
      { en: "Saar and Ruwer estates are often cheaper than the big Middle Mosel names", zh: "Saar 與 Ruwer 的酒莊常比中摩塞爾的大名號便宜" },
      { en: "A 10-year-old Kabinett on a list is often a bargain", zh: "酒單上 10 年左右的 Kabinett 常物超所值" },
    ],
    producers: ["Joh. Jos. Prüm", "Egon Müller", "Dr. Loosen", "Selbach-Oster", "Willi Schaefer", "Fritz Haag", "Zilliken"],
  },
  serving: {
    temp: { en: "7–9 °C", zh: "7–9 °C" },
    decant: { en: "Not needed; a young Prüm can show a sulphur whiff that blows off in the glass", zh: "不需要；年輕的 Prüm 可能帶些硫味，在杯中晃一晃就會散去" },
    glass: { en: "Riesling or standard white wine glass", zh: "麗絲玲杯或一般白酒杯" },
  },
  notes: [
    { en: "Low alcohol comes from stopping fermentation early: the sugar that is not turned into alcohol stays in the wine as sweetness.", zh: "酒精度低是因為提早停止發酵：沒有轉化成酒精的糖分，留在酒裡成為甜味。" },
  ],
};
