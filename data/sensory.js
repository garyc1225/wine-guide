// "How the dimensions work": what each radar axis does, how they interact, and balance.
// Written from standard wine-education frameworks (WSET systematic approach; Oxford Companion to Wine).
export const sensory = {
  axes: {
    reds: {
      tannin: {
        what: { en: "The drying, gripping feel on your gums and tongue.", zh: "牙齦與舌面上乾澀、抓口的感覺。" },
        from: { en: "Grape skins, seeds and stems, plus new oak barrels.", zh: "來自葡萄皮、籽與梗，以及新橡木桶。" },
        does: { en: "Gives structure and helps a red age; it softens over time and loves fat and protein, which is why tannic reds suit steak.", zh: "賦予結構、幫助紅酒陳年；會隨時間柔化，與油脂和蛋白質特別合拍，這也是單寧重的紅酒適合牛排的原因。" },
      },
      acidity: {
        what: { en: "The mouth-watering freshness you feel along the sides of your tongue.", zh: "舌頭兩側讓你口水直流的清爽感。" },
        from: { en: "The grape itself; cool climates and early picking keep more of it.", zh: "來自葡萄本身；涼爽氣候與較早採收能保留較多酸度。" },
        does: { en: "Brings freshness, length and ageing potential, and makes a wine food-friendly; it also makes tannin feel firmer.", zh: "帶來清新、餘韻與陳年潛力，也讓酒更好搭餐；同時會讓單寧感覺更緊實。" },
      },
      body: {
        what: { en: "The sense of weight and fullness in the mouth, like skim milk versus whole milk.", zh: "酒在口中的重量與飽滿感，就像脫脂牛奶和全脂牛奶的差別。" },
        from: { en: "Mostly alcohol (from riper grapes), plus extract and glycerol.", zh: "主要來自酒精（葡萄越熟、酒精越高），以及萃取物與甘油。" },
        does: { en: "Sets how big the wine feels; it is not the same as fruit intensity, so a light wine can still taste vivid.", zh: "決定酒感覺有多「大」；它不等於果味強度，所以輕盈的酒也可以很鮮明。" },
      },
      ripeness: {
        what: { en: "Where the fruit sits on the scale from tart red fruit to dark fruit to jammy or dried fruit.", zh: "果味落在哪個位置：從微酸的紅色水果、到黑色水果、再到果醬或果乾。" },
        from: { en: "Climate, sunshine and harvest timing: warmer sites and later picking mean riper fruit.", zh: "取決於氣候、日照與採收時機：產區越溫暖、採收越晚，果實越成熟。" },
        does: { en: "Moves the fruit character from fresh to rich, and usually raises alcohol, lowers acidity and makes tannin feel softer.", zh: "讓果味從清新走向濃郁，通常也會提高酒精、降低酸度，並讓單寧感覺較柔和。" },
      },
      floral: {
        what: { en: "Flower notes in the aroma, such as rose, violet or peony.", zh: "香氣中的花香，例如玫瑰、紫羅蘭或牡丹。" },
        from: { en: "Mainly the grape: Nebbiolo's rose, Pinot Noir's perfume, Syrah's violets.", zh: "主要來自葡萄品種：Nebbiolo 的玫瑰、Pinot Noir 的香水感、Syrah 的紫羅蘭。" },
        does: { en: "Gives lift and perfume, and usually reads as elegance rather than power.", zh: "帶來輕盈上揚的香氣與香水感，通常給人優雅而非強勁的印象。" },
      },
      earth: {
        what: { en: "Savoury, non-fruit notes such as forest floor, mushroom, leather, game or wet stone.", zh: "非果味的鹹鮮調性，例如森林地表、蘑菇、皮革、野味或濕石頭。" },
        from: { en: "The grape, bottle age, and sometimes site or winemaking choices.", zh: "來自葡萄品種、瓶中陳年，有時也來自產地或釀酒方式。" },
        does: { en: "Adds complexity and savouriness, and pulls the wine toward food.", zh: "增加複雜度與鹹鮮感，讓酒更適合搭餐。" },
      },
      finesse: {
        what: { en: "How fine and silky the tannin and structure feel, from coarse and rustic to polished.", zh: "單寧與結構的質地有多細緻絲滑，從粗獷土氣到細膩光滑。" },
        from: { en: "Ripe tannin, gentle extraction in the winery, and site.", zh: "來自成熟的單寧、酒廠中溫和的萃取，以及產地條件。" },
        does: { en: "Lets a wine carry plenty of tannin and still feel graceful; it is a key sign of quality.", zh: "讓酒即使單寧不少，仍感覺優雅；這是品質的重要指標。" },
      },
      spice: {
        what: { en: "Peppery or sweet-spice notes such as black pepper, clove, cinnamon or vanilla.", zh: "胡椒或甜香料的香氣，例如黑胡椒、丁香、肉桂或香草。" },
        from: { en: "The grape (Syrah's black pepper is the compound rotundone), oak (sweet spice) and age.", zh: "來自葡萄（Syrah 的黑胡椒香來自 rotundone 這種化合物）、橡木桶（甜香料）以及陳年。" },
        does: { en: "Adds complexity and savoury depth alongside the fruit.", zh: "在果味之外增加複雜度與鹹鮮的層次。" },
      },
    },
    whites: {
      acidity: {
        what: { en: "The crisp, mouth-watering freshness along the sides of your tongue.", zh: "舌頭兩側清脆、讓人口水直流的清爽感。" },
        from: { en: "The grape itself; cool climates and early picking keep more of it.", zh: "來自葡萄本身；涼爽氣候與較早採收能保留較多酸度。" },
        does: { en: "Keeps a white fresh, long and age-worthy, and balances any sugar.", zh: "讓白酒保持清新、餘韻悠長並具陳年潛力，也能平衡甜度。" },
      },
      body: {
        what: { en: "The sense of weight and fullness in the mouth, from light and watery to rich and oily.", zh: "酒在口中的重量與飽滿感，從清淡如水到圓潤油滑。" },
        from: { en: "Alcohol, extract and glycerol, plus lees ageing and residual sugar.", zh: "來自酒精、萃取物與甘油，再加上酒渣陳年與殘糖。" },
        does: { en: "Sets how big the wine feels and what food it can stand up to; it is not the same as aromatic or fruit intensity.", zh: "決定酒感覺有多「大」、能搭配多濃重的菜；它不等於香氣或果味強度。" },
      },
      sweetness: {
        what: { en: "How much sugar you taste, from bone dry to lusciously sweet.", zh: "嚐得到多少甜味，從完全不甜到濃郁甜美。" },
        from: { en: "Grape sugar left unfermented when fermentation stops early; noble rot (botrytis) can concentrate it first.", zh: "發酵提早停止後留下的殘糖；貴腐黴（botrytis）可事先讓葡萄的糖分更濃縮。" },
        does: { en: "Adds richness and weight, but needs acidity to stay balanced rather than cloying.", zh: "增加豐潤感與重量，但需要酸度撐住才不會甜膩。" },
      },
      aromatic: {
        what: { en: "How loud the aroma is in the glass, from neutral to intensely perfumed.", zh: "杯中香氣有多強烈，從中性到濃郁芬芳。" },
        from: { en: "Mainly the grape: terpenes in Riesling, Viognier and Muscat; thiols and methoxypyrazines in Sauvignon Blanc.", zh: "主要來自葡萄品種：Riesling、Viognier 與 Muscat 的萜烯類（terpenes）；Sauvignon Blanc 的硫醇（thiols）與甲氧基吡嗪（methoxypyrazines）。" },
        does: { en: "Defines a wine's first impression; aromatic whites are usually made without much oak so the grape shows.", zh: "決定酒的第一印象；芳香型白酒通常少用橡木桶，好讓品種特色展現出來。" },
      },
      ripeness: {
        what: { en: "Where the fruit sits on the scale from citrus and green apple to stone fruit to tropical.", zh: "果味落在哪個位置：從柑橘、青蘋果，到核果，再到熱帶水果。" },
        from: { en: "Climate and harvest timing: warmer sites and later picking mean riper fruit.", zh: "取決於氣候與採收時機：產區越溫暖、採收越晚，果實越成熟。" },
        does: { en: "Moves the fruit from lean to lush, and usually raises alcohol and weight while lowering acidity.", zh: "讓果味從清瘦走向豐腴，通常也會提高酒精與重量，同時降低酸度。" },
      },
      oak: {
        what: { en: "Toast, vanilla, nutty or creamy notes and a rounder texture.", zh: "烘烤、香草、堅果或奶油般的香氣，以及更圓潤的口感。" },
        from: { en: "Fermenting or ageing in barrels (new oak gives the most flavour) and stirring the lees.", zh: "來自在橡木桶中發酵或陳年（新桶風味最明顯），以及攪桶（攪動酒渣）。" },
        does: { en: "Adds texture, toast and spice; used heavily, it can mask the fruit and the site.", zh: "增加質地、烘烤與香料風味；用得太重則會蓋過果味與產地特色。" },
      },
      mineral: {
        what: { en: "A stony, flinty or saline impression, often felt as a salty, mouth-watering tang; its cause is debated.", zh: "一種石頭、燧石或鹹味的品飲印象，常感覺像帶鹹味、讓人生津的鮮爽感；其成因仍有爭議。" },
        from: { en: "Linked to high acidity, reductive winemaking (the flinty note) and site; soil minerals in wine are far too scarce to taste directly.", zh: "與高酸度、還原式釀造（燧石味的來源）及產地有關；酒中來自土壤的礦物質含量極低，無法直接嚐到。" },
        does: { en: "Gives a lean, precise, savoury feel that comes across as freshness; as a rule of thumb, such wines suit seafood.", zh: "帶來清瘦、精準、鹹鮮的感覺，給人清新的印象；經驗上，這類酒很適合搭配海鮮。" },
      },
      oxidative: {
        what: { en: "Nutty, bruised-apple, curry-spice or sherry-like notes.", zh: "堅果、碰傷蘋果、咖哩香料或類似雪莉酒的調性。" },
        from: { en: "Ageing in barrels left untopped, usually under a yeast veil (voile, like sherry's flor) that adds nutty aldehydes; long bottle age adds some too.", zh: "來自不添桶的桶中陳年，通常在酵母膜（voile，類似雪莉酒的 flor）下熟成，產生堅果般的醛類香氣；長時間瓶中陳年也會帶來一些。" },
        does: { en: "Trades fresh fruit for savoury, nutty complexity, and makes the wine robust with food.", zh: "以鹹鮮、堅果般的複雜度取代新鮮果味，讓酒搭餐時更有份量。" },
      },
    },
  },
  interactions: [
    {
      id: "acid-tannin",
      text: { en: "Acidity makes tannin feel firmer and harsher, which is why a young Barolo, high in both, can feel so severe.", zh: "酸度會讓單寧感覺更緊、更澀，這就是為什麼酸度與單寧都高的年輕 Barolo 喝起來那麼嚴峻。" },
      examples: [{ guide: "reds", id: "barolo" }],
    },
    {
      id: "fruit-softens-tannin",
      text: { en: "Ripe fruit, alcohol and glycerol soften how tannin feels, so a warm-climate Southern Rhône red feels plush despite real tannin.", zh: "成熟果味、酒精與甘油會柔化單寧的感受，所以溫暖產區的 Southern Rhône 紅酒雖然單寧不少，喝起來仍很豐潤。" },
      examples: [{ guide: "reds", id: "south-rhone" }],
    },
    {
      id: "sugar-needs-acid",
      text: { en: "Sweetness needs acidity, or the wine tastes cloying: Mosel Kabinett's high acidity makes it taste less sweet than it is, and Sauternes avoids cloying because acidity balances its rich sugar.", zh: "甜度需要酸度支撐，否則會甜膩：Mosel Kabinett 的高酸讓它嚐起來沒有實際含糖量那麼甜，而 Sauternes 也靠酸度平衡濃郁的糖分，才不顯甜膩。" },
      examples: [{ guide: "whites", id: "mosel-kabinett" }, { guide: "whites", id: "sauternes" }],
    },
    {
      id: "body-not-fruit",
      text: { en: "Body comes mainly from alcohol and extract, not fruit intensity: a Mosel Kabinett is intensely flavoured yet very light, because its alcohol is low.", zh: "酒體主要來自酒精與萃取物，而不是果味強度：Mosel Kabinett 風味濃烈卻非常輕盈，因為它的酒精度很低。" },
      examples: [{ guide: "whites", id: "mosel-kabinett" }],
    },
    {
      id: "oak",
      text: { en: "Oak adds texture, sweet spice and a little tannin; in Côte de Beaune Chardonnay and Pessac-Léognan blanc it frames the fruit, but too much masks it.", zh: "橡木桶增加質地、甜香料與些許單寧；在 Côte de Beaune 的 Chardonnay 與 Pessac-Léognan 白酒中，它能襯托果味，但用太多就會蓋過果味。" },
      examples: [{ guide: "whites", id: "cote-de-beaune" }, { guide: "whites", id: "pessac" }],
    },
    {
      id: "alcohol-heat",
      text: { en: "High alcohol without enough acidity tastes hot and heavy; Condrieu is rich and low in acid, so it is usually best drunk young, while its perfume is at its peak.", zh: "酒精高而酸度不足時，喝起來會灼熱、沉重；Condrieu 豐厚且酸度低，所以通常最好趁年輕、香氣正盛時飲用。" },
      examples: [{ guide: "whites", id: "condrieu" }],
    },
    {
      id: "perfume-complexity",
      text: { en: "Perfume reads as elegance, while earth and spice read as complexity: compare red Burgundy's floral lift with Northern Rhône Syrah's pepper and smoked meat.", zh: "花香給人優雅的印象，泥土與辛香料則帶來複雜度：比較紅 Burgundy 輕盈的花香，與 Northern Rhône Syrah 的胡椒和煙燻肉味。" },
      examples: [{ guide: "reds", id: "burgundy" }, { guide: "reds", id: "north-rhone" }],
    },
    {
      id: "age",
      text: { en: "Age turns fresh fruit into earth, leather, mushroom and nuts, and softens tannin: think of an aged Barolo, or the nutty depth Vin Jaune gains from years under its yeast veil.", zh: "陳年會把新鮮果味轉化為泥土、皮革、蘑菇與堅果，並柔化單寧：想想陳年的 Barolo，或 Vin Jaune 在酵母膜下多年熟成所得的堅果深度。" },
      examples: [{ guide: "reds", id: "barolo" }, { guide: "whites", id: "jura-voile" }],
    },
  ],
  balance: {
    en: "Tasters judge quality by balance, length, intensity and complexity. Balance comes first: structure (acidity, tannin, alcohol, sweetness) should sit in harmony with the fruit, with no part sticking out. The derived traits above are simple ways of reading that balance from the scores.",
    zh: "品飲者以平衡、餘韻長度、強度與複雜度來判斷品質。平衡最優先：結構（酸度、單寧、酒精、甜度）應與果味和諧共處，沒有任何一部分突兀。上方的衍生特質，就是從分數中解讀這種平衡的簡單方式。",
  },
};
