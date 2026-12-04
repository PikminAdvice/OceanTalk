// 30 種海洋生物圖鑑（0 關解鎖前 5 種，之後每通關 2 關解鎖 1 種，第 50 關解鎖全部 30 種）
const AQUARIUM_SPECIES = [
  { id: "clownfish", name: "橘白小丑魚", unlockStage: 0, price: 20, yield: 2, layer: "mid", color: "#ff7a45", stripe: "#ffffff", shape: "fish" },
  { id: "bluetang", name: "藍倒吊", unlockStage: 0, price: 25, yield: 2, layer: "mid", color: "#2563eb", stripe: "#facc15", shape: "fish" },
  { id: "yellowtang", name: "黃三角倒吊", unlockStage: 0, price: 30, yield: 3, layer: "mid", color: "#eab308", stripe: "#fef08a", shape: "fish" },
  { id: "angelfish", name: "條紋神仙魚", unlockStage: 0, price: 35, yield: 3, layer: "mid", color: "#38bdf8", stripe: "#1e293b", shape: "angel" },
  { id: "puffer", name: "呆萌小河豚", unlockStage: 0, price: 40, yield: 3, layer: "mid", color: "#f59e0b", stripe: "#fef3c7", shape: "round" },

  { id: "seahorse", name: "粉紅小海馬", unlockStage: 2, price: 45, yield: 4, layer: "mid", color: "#f472b6", stripe: "#fbcfe8", shape: "round" },
  { id: "shrimp", name: "紅白清潔蝦", unlockStage: 4, price: 45, yield: 4, layer: "bottom", color: "#ef4444", stripe: "#ffffff", shape: "fish" },
  { id: "starfish", name: "活力橘海星", unlockStage: 6, price: 50, yield: 4, layer: "bottom", color: "#fb923c", stripe: "#fed7aa", shape: "round" },
  { id: "lionfish", name: "條紋獅子魚", unlockStage: 8, price: 60, yield: 5, layer: "mid", color: "#dc2626", stripe: "#fef2f2", shape: "angel" },
  { id: "octopus", name: "迷你小章魚", unlockStage: 10, price: 65, yield: 5, layer: "bottom", color: "#ec4899", stripe: "#fce7f3", shape: "round" },

  { id: "jellyfish", name: "櫻花水母", unlockStage: 12, price: 70, yield: 6, layer: "top", color: "#f9a8d4", stripe: "#fdf2f8", shape: "jelly" },
  { id: "turtle", name: "小綠海龜", unlockStage: 14, price: 80, yield: 6, layer: "mid", color: "#10b981", stripe: "#a7f3d0", shape: "turtle" },
  { id: "gardeneel", name: "斑點花園鰻", unlockStage: 16, price: 85, yield: 7, layer: "bottom", color: "#e2e8f0", stripe: "#334155", shape: "fish" },
  { id: "butterfly", name: "皇冠蝴蝶魚", unlockStage: 18, price: 90, yield: 7, layer: "mid", color: "#fde047", stripe: "#1e293b", shape: "angel" },
  { id: "blueray", name: "藍點小魟魚", unlockStage: 20, price: 100, yield: 8, layer: "bottom", color: "#0284c7", stripe: "#7dd3fc", shape: "ray" },

  { id: "parrotfish", name: "彩虹鸚哥魚", unlockStage: 22, price: 110, yield: 8, layer: "mid", color: "#14b8a6", stripe: "#f43f5e", shape: "fish" },
  { id: "hammerhead", name: "迷你鎚頭鯊", unlockStage: 24, price: 120, yield: 9, layer: "top", color: "#64748b", stripe: "#cbd5e1", shape: "shark" },
  { id: "pearlclam", name: "珍珠貝殼精靈", unlockStage: 26, price: 130, yield: 10, layer: "bottom", color: "#c084fc", stripe: "#f3e8ff", shape: "round" },
  { id: "lanternfish", name: "螢光燈籠魚", unlockStage: 28, price: 140, yield: 10, layer: "bottom", color: "#4f46e5", stripe: "#fef08a", shape: "round" },
  { id: "flyingfish", name: "銀白飛魚", unlockStage: 30, price: 150, yield: 11, layer: "top", color: "#38bdf8", stripe: "#ffffff", shape: "fish" },

  { id: "oarfish", name: "銀紅皇帶魚", unlockStage: 32, price: 165, yield: 12, layer: "mid", color: "#f1f5f9", stripe: "#ef4444", shape: "fish" },
  { id: "manatee", name: "溫柔小海牛", unlockStage: 34, price: 180, yield: 13, layer: "mid", color: "#94a3b8", stripe: "#e2e8f0", shape: "whale" },
  { id: "beluga", name: "微笑小白鯨", unlockStage: 36, price: 200, yield: 14, layer: "top", color: "#ffffff", stripe: "#bae6fd", shape: "whale" },
  { id: "bluewhale", name: "藍鯨寶寶", unlockStage: 38, price: 220, yield: 15, layer: "top", color: "#0369a1", stripe: "#bae6fd", shape: "whale" },
  { id: "narwhal", name: "獨角鯨王子", unlockStage: 40, price: 240, yield: 16, layer: "top", color: "#7dd3fc", stripe: "#fef08a", shape: "whale" },

  { id: "sunfish", name: "呆呆翻車魚", unlockStage: 42, price: 260, yield: 18, layer: "mid", color: "#cbd5e1", stripe: "#f8fafc", shape: "angel" },
  { id: "mantaray", name: "深海鬼蝠魟", unlockStage: 44, price: 280, yield: 19, layer: "bottom", color: "#1e293b", stripe: "#e2e8f0", shape: "ray" },
  { id: "orca", name: "虎鯨領航員", unlockStage: 46, price: 300, yield: 20, layer: "top", color: "#0f172a", stripe: "#ffffff", shape: "whale" },
  { id: "whaleshark", name: "星點大鯨鯊", unlockStage: 48, price: 330, yield: 22, layer: "top", color: "#0284c7", stripe: "#ffffff", shape: "whale" },
  { id: "seadragon", name: "夢幻海龍王", unlockStage: 50, price: 380, yield: 25, layer: "mid", color: "#f59e0b", stripe: "#34d399", shape: "angel" }
];

// 8 種海底飾品佈置
const AQUARIUM_DECORS = [
  { id: "coral_pink", name: "粉紅珊瑚叢", emoji: "🪸", price: 30, leftPct: 14 },
  { id: "seaweed", name: "翠綠海草林", emoji: "🌿", price: 35, leftPct: 86 },
  { id: "rock_star", name: "海星礁石", emoji: "🪨", price: 45, leftPct: 28 },
  { id: "anemone", name: "海葵小窩", emoji: "🌺", price: 60, leftPct: 72 },
  { id: "chest", name: "沉船尋寶箱", emoji: "🧰", price: 85, leftPct: 50 },
  { id: "pearl_shell", name: "珍珠大貝殼", emoji: "🦪", price: 110, leftPct: 39 },
  { id: "anchor", name: "古老船錨", emoji: "⚓", price: 130, leftPct: 62 },
  { id: "castle", name: "亞特蘭提斯城堡", emoji: "🏰", price: 180, leftPct: 50 }
];

function createSpeciesSVG(sp) {
  const c = sp.color;
  const s = sp.stripe;
  if (sp.shape === "jelly") {
    return `<svg viewBox="0 0 80 60" width="62" height="46">
      <path d="M20,30 C20,10 60,10 60,30 Z" fill="${c}" stroke="#fff" stroke-width="2"/>
      <path d="M28,30 Q25,45 30,54 M40,30 Q43,45 38,54 M52,30 Q49,45 54,54" stroke="${s}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="34" cy="23" r="2.5" fill="#1e293b"/><circle cx="46" cy="23" r="2.5" fill="#1e293b"/>
    </svg>`;
  }
  if (sp.shape === "turtle") {
    return `<svg viewBox="0 0 80 60" width="66" height="48">
      <ellipse cx="40" cy="32" rx="22" ry="15" fill="${c}" stroke="#fff" stroke-width="2"/>
      <circle cx="65" cy="30" r="7" fill="${s}"/>
      <circle cx="67" cy="28" r="2" fill="#1e293b"/>
      <path d="M30,44 L22,54 L36,46 Z M50,44 L56,54 L44,46 Z" fill="${s}"/>
    </svg>`;
  }
  if (sp.shape === "ray") {
    return `<svg viewBox="0 0 90 60" width="72" height="46">
      <path d="M5,30 L28,28 Q48,8 75,30 Q48,52 28,32 Z" fill="${c}" stroke="#fff" stroke-width="2"/>
      <circle cx="62" cy="27" r="2.5" fill="#1e293b"/>
      <circle cx="46" cy="26" r="3" fill="${s}"/><circle cx="46" cy="34" r="3" fill="${s}"/>
    </svg>`;
  }
  if (sp.shape === "whale" || sp.shape === "shark") {
    return `<svg viewBox="0 0 90 60" width="74" height="48">
      <path d="M16,30 L4,18 L8,30 L4,42 Z" fill="${c}"/>
      <path d="M14,30 Q35,10 76,26 Q82,34 72,40 Q35,48 14,30 Z" fill="${c}" stroke="#fff" stroke-width="2"/>
      <path d="M38,16 L46,6 L52,17 Z" fill="${c}"/>
      <circle cx="66" cy="27" r="2.8" fill="#fff"/><circle cx="67" cy="27" r="1.5" fill="#1e293b"/>
      <circle cx="45" cy="28" r="2.2" fill="${s}"/><circle cx="53" cy="31" r="2.2" fill="${s}"/>
    </svg>`;
  }
  const ry = sp.shape === "round" ? 18 : sp.shape === "angel" ? 20 : 14;
  return `<svg viewBox="0 0 80 60" width="64" height="46">
    <polygon points="18,30 4,16 8,30 4,44" fill="${c}"/>
    <ellipse cx="44" cy="30" rx="24" ry="${ry}" fill="${c}" stroke="#fff" stroke-width="2"/>
    <rect x="38" y="${30 - ry + 2}" width="6" height="${(ry - 2) * 2}" rx="3" fill="${s}"/>
    <circle cx="57" cy="26" r="3.2" fill="#fff"/><circle cx="58" cy="26" r="1.7" fill="#1e293b"/>
  </svg>`;
}
