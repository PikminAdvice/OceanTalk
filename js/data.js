// ==================== 語音包設定開關 ====================
const USE_PREGENERATED_AUDIO = false;

// ==================== 八位海洋 IP 角色設定 ====================
const CHARACTERS = {
  toby: {
    name: "Toby 托比",
    role: "綠色海龜・男聲引導員",
    gender: "male",
    voiceIndex: 0,
    img: "images/toby.png",
    bg: "#10b981",
    emoji: "🐢",
    pitch: 1.05,
    rate: 0.92,
    quotes: [
      "慢慢來，每天進步一點點就很棒囉！",
      "學習得如何呢？遇到不會的字就點點看！",
      "深呼吸，跟著我們一起開口說英文吧～"
    ]
  },
  milo: {
    name: "Milo 麥洛",
    role: "橘白小丑魚・女聲小夥伴",
    gender: "female",
    voiceIndex: 0,
    img: "images/milo.png",
    bg: "#ff7a45",
    emoji: "🐠",
    pitch: 1.18,
    rate: 0.98,
    quotes: [
      "最喜歡跟托比還有你一起玩了！",
      "今天也非常努力呢！給你一個大大的讚！",
      "哇！你已經收集到好多閃亮貝殼了吧？"
    ]
  },
  bella: {
    name: "Bella 貝拉",
    role: "白色白鯨・女聲發音老師",
    gender: "female",
    voiceIndex: 1,
    img: "images/bella.png",
    bg: "#38bdf8",
    emoji: "🐳",
    pitch: 1.12,
    rate: 0.94,
    quotes: [
      "試著開啟「純聽力模式」，用耳朵聽聽看喔！",
      "你的發音越來越像海洋小居民了呢～",
      "唱歌和說英文一樣，放輕鬆最自然！"
    ]
  },
  kai: {
    name: "Kai 凱",
    role: "黑白虎鯨・男聲領航員",
    gender: "male",
    voiceIndex: 1,
    img: "images/kai.png",
    bg: "#1e293b",
    emoji: "🐋",
    pitch: 0.94,
    rate: 0.96,
    quotes: [
      "準備好迎接下一座島嶼的對話挑戰了嗎？",
      "挑戰不同難度可以點亮三顆星星喔！",
      "帥氣！繼續保持這個冒險節奏！"
    ]
  },
  hugo: {
    name: "Hugo 雨果",
    role: "淺藍鯨鯊・男聲圖鑑館長",
    gender: "male",
    voiceIndex: 2,
    img: "images/hugo.png",
    bg: "#0284c7",
    emoji: "🦈",
    pitch: 0.88,
    rate: 0.93,
    quotes: [
      "有發現新單字嗎？快收進我的大百科裡！",
      "每多認識一個字，海洋世界就變得更清楚一點。",
      "別忘了常打開右上角的單字庫複習喔！"
    ]
  },
  ray: {
    name: "Ray 雷伊",
    role: "卡其魟魚・女聲海域嚮導",
    gender: "female",
    voiceIndex: 2,
    img: "images/ray.png",
    bg: "#d97706",
    emoji: "🪁",
    pitch: 1.04,
    rate: 0.96,
    quotes: [
      "抓緊囉！我們正朝著第 100 關前進！",
      "前方的尾數 5 關卡有好玩的特別小遊戲喔！",
      "海風吹得好舒服，今天學了哪一句呢？"
    ]
  },
  dash: {
    name: "Dash 達許",
    role: "藍色旗魚・男聲閃電教練",
    gender: "male",
    voiceIndex: 3,
    img: "images/dash.png",
    bg: "#2563eb",
    emoji: "🐟",
    pitch: 1.02,
    rate: 1.02,
    quotes: [
      "咻——！你的過關速度跟旗魚一樣快！",
      "賺到貝殼幣後，記得去水族箱領養新朋友！",
      "每天練一關，英文語感就會自動長出來！"
    ]
  },
  mimi: {
    name: "Mimi 咪咪",
    role: "粉米大王烏賊・女聲點子王",
    gender: "female",
    voiceIndex: 3,
    img: "images/mimi.png",
    bg: "#ec4899",
    emoji: "🦑",
    pitch: 1.15,
    rate: 0.98,
    quotes: [
      "答對越多關，閃亮貝殼幣就會越多喔！",
      "好期待看到你解鎖第 10 關的皇冠里程碑！",
      "學英文就像畫畫一樣，充滿有趣的色彩！"
    ]
  }
};

// ==================== 本地離線備援字典 ====================
const FALLBACK_DICTIONARY = {
  supermarket: { phonetic: "/ˈsuːpərˌmɑːrkɪt/", pos: "n.", meaning: "超級市場", exEn: "We buy fresh fruit at the supermarket.", exZh: "我們在超級市場買新鮮水果。" },
  fresh: { phonetic: "/freʃ/", pos: "adj.", meaning: "新鮮的、剛採收的", exEn: "Is this fish fresh today?", exZh: "這條魚今天新鮮嗎？" },
  onion: { phonetic: "/ˈʌnjən/", pos: "n.", meaning: "洋蔥", exEn: "We need an onion for the soup.", exZh: "我們煮湯需要一顆洋蔥。" },
  subway: { phonetic: "/ˈsʌbweɪ/", pos: "n.", meaning: "捷運、地鐵", exEn: "Taking the subway is fast and clean.", exZh: "搭捷運又快又乾淨。" },
  giraffe: { phonetic: "/dʒəˈræf/", pos: "n.", meaning: "長頸鹿", exEn: "A giraffe has a very long neck.", exZh: "長頸鹿有非常長的脖子。" },
  camera: { phonetic: "/ˈkæmərə/", pos: "n.", meaning: "照相機", exEn: "Smile at the camera!", exZh: "對著相機笑一個！" },
  playground: { phonetic: "/ˈpleɪɡraʊnd/", pos: "n.", meaning: "遊樂場、操場", exEn: "The kids are playing at the playground.", exZh: "孩子們正在遊樂場玩耍。" },
  sandwich: { phonetic: "/ˈsænwɪtʃ/", pos: "n.", meaning: "三明治", exEn: "Let's make an egg sandwich.", exZh: "我們來做蛋三明治吧。" },
  typhoon: { phonetic: "/taɪˈfuːn/", pos: "n.", meaning: "颱風", exEn: "Stay safely indoors during a typhoon.", exZh: "颱風期間要安全地待在室內。" },
  pancake: { phonetic: "/ˈpænkeɪk/", pos: "n.", meaning: "鬆餅、美式煎餅", exEn: "I love pancakes with honey and banana.", exZh: "我喜歡加蜂蜜和香蕉的鬆餅。" },
  honey: { phonetic: "/ˈhʌni/", pos: "n.", meaning: "蜂蜜", exEn: "Bees make sweet golden honey.", exZh: "蜜蜂釀造香甜的金黃蜂蜜。" },
  banana: { phonetic: "/bəˈnænə/", pos: "n.", meaning: "香蕉", exEn: "Monkeys love eating yellow bananas.", exZh: "猴子喜歡吃黃香蕉。" },
  sushi: { phonetic: "/ˈsuːʃi/", pos: "n.", meaning: "壽司", exEn: "Salmon sushi is my favorite!", exZh: "鮭魚壽司是我的最愛！" },
  chopsticks: { phonetic: "/ˈtʃɑːpstɪks/", pos: "n.", meaning: "筷子", exEn: "Can you pass me a pair of chopsticks?", exZh: "你可以遞給我一雙筷子嗎？" },
  pudding: { phonetic: "/ˈpʊdɪŋ/", pos: "n.", meaning: "布丁", exEn: "Sweet pudding is a yummy dessert.", exZh: "甜甜的布丁是美味的甜點。" },
  aquarium: { phonetic: "/əˈkweriəm/", pos: "n.", meaning: "水族館", exEn: "We saw jellyfish at the aquarium.", exZh: "我們在水族館看到水母。" },
  jellyfish: { phonetic: "/ˈdʒelifɪʃ/", pos: "n.", meaning: "水母", exEn: "Those jellyfish glow in the dark.", exZh: "那些水母在黑暗中會發光。" },
  flashlight: { phonetic: "/ˈflæʃlaɪt/", pos: "n.", meaning: "手電筒", exEn: "Turn on your flashlight in the dark.", exZh: "在黑暗中打開你的手電筒。" },
  museum: { phonetic: "/mjuˈziːəm/", pos: "n.", meaning: "博物館", exEn: "Let's visit the science museum.", exZh: "我們去參觀科學博物館吧。" },
  astronaut: { phonetic: "/ˈæstrənɔːt/", pos: "n.", meaning: "太空人", exEn: "An astronaut flies to the moon.", exZh: "太空人飛向月球。" },
  dinosaur: { phonetic: "/ˈdaɪnəsɔːr/", pos: "n.", meaning: "恐龍", exEn: "Look at that giant dinosaur skeleton!", exZh: "你看那具巨大的恐龍骨架！" },
  telescope: { phonetic: "/ˈtelɪskoʊp/", pos: "n.", meaning: "望遠鏡", exEn: "We can see stars through a telescope.", exZh: "我們可以透過望遠鏡看星星。" },
  campfire: { phonetic: "/ˈkæmpfaɪər/", pos: "n.", meaning: "營火", exEn: "Let's sit around the warm campfire.", exZh: "我們圍坐在溫暖的營火旁吧。" },
  blanket: { phonetic: "/ˈblæŋkɪt/", pos: "n.", meaning: "毛毯、毯子", exEn: "Wrap this warm blanket around you.", exZh: "把這條溫暖的毛毯披在身上。" }
};
