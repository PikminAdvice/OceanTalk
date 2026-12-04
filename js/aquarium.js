// ==================== 水族箱與賣場資料狀態 ====================
const aqState = {
  ownedFish: JSON.parse(localStorage.getItem("ocean_aq_fish") || "[]"),
  ownedDecors: JSON.parse(localStorage.getItem("ocean_aq_decors") || "[]"),
  activeDecors: JSON.parse(localStorage.getItem("ocean_aq_active_decors") || "[]"),
  foodCount: Number(localStorage.getItem("ocean_aq_food") || 3),
  selectedFishUid: null,
  shopTab: "fish",
  animId: null
};

const HARVEST_INTERVAL_MS = 10 * 60 * 1000;

function saveAqState() {
  localStorage.setItem("ocean_aq_fish", JSON.stringify(aqState.ownedFish));
  localStorage.setItem("ocean_aq_decors", JSON.stringify(aqState.ownedDecors));
  localStorage.setItem("ocean_aq_active_decors", JSON.stringify(aqState.activeDecors));
  localStorage.setItem("ocean_aq_food", String(aqState.foodCount));
}

function bindAquariumNav() {
  const navMap = document.getElementById("nav-btn-map");
  const navAq = document.getElementById("nav-btn-aquarium");
  const navShop = document.getElementById("nav-btn-shop");

  if (navMap) {
    navMap.addEventListener("click", () => {
      SoundFX.playClick();
      window.speechSynthesis.cancel();
      enterLevelMap(1, false);
    });
  }
  if (navAq) {
    navAq.addEventListener("click", () => {
      SoundFX.playClick();
      window.speechSynthesis.cancel();
      showView("aquarium");
    });
  }
  if (navShop) {
    navShop.addEventListener("click", () => {
      SoundFX.playClick();
      window.speechSynthesis.cancel();
      showView("shop");
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bindAquariumNav);
} else {
  bindAquariumNav();
}

function calcFishPendingShells(fishObj) {
  const sp = AQUARIUM_SPECIES.find((s) => s.id === fishObj.speciesId);
  if (!sp) return 0;
  const elapsed = Date.now() - (fishObj.lastHarvest || Date.now());
  const cycles = Math.min(6, Math.floor(elapsed / HARVEST_INTERVAL_MS));
  if (cycles <= 0) return 0;
  const growthBonus = 1 + (fishObj.feedCount || 0) * 0.2;
  return Math.max(1, Math.round(sp.yield * growthBonus * cycles));
}

function renderAquariumView() {
  stopAquariumLoop();
  const container = document.getElementById("view-aquarium");
  if (!container) return;

  if (!aqState.selectedFishUid && aqState.ownedFish.length > 0) {
    aqState.selectedFishUid = aqState.ownedFish[0].uid;
  }

  const totalPending = aqState.ownedFish.reduce((sum, f) => sum + calcFishPendingShells(f), 0);

  container.innerHTML = `
    <div class="aq-toolbar">
      <div class="aq-stats">
        <span class="food-badge">🍤 魚飼料：<strong id="aq-food-count">${aqState.foodCount}</strong> 份</span>
        <span style="font-size:0.84rem; font-weight:800; color:#0b4f6c;">🐠 魚群：${aqState.ownedFish.length} 隻</span>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button id="btn-harvest-all" class="btn-aq-action" ${totalPending === 0 ? "disabled style='opacity:0.5;'" : ""}>
          ✨ 一鍵收成 (+${totalPending} 🐚)
        </button>
        <button id="btn-sim-time" class="btn-aq-action secondary" title="測試用：讓時間快轉 10 分鐘產生收成">
          ⏩ 模擬過 10 分鐘
        </button>
      </div>
    </div>

    <div class="aquarium-tank" id="aquarium-tank">
      <div class="tank-light-rays"></div>
      <div id="tank-decors-layer"></div>
      <div id="tank-fish-layer"></div>
      <div class="tank-sand-floor"></div>
    </div>

    <div id="fish-inspector-area"></div>
  `;

  const decorLayer = document.getElementById("tank-decors-layer");
  decorLayer.innerHTML = aqState.activeDecors
    .map((dId) => {
      const d = AQUARIUM_DECORS.find((item) => item.id === dId);
      if (!d) return "";
      return `<div class="tank-decor-item" style="left:${d.leftPct}%;">${d.emoji}</div>`;
    })
    .join("");

  const fishLayer = document.getElementById("tank-fish-layer");
  if (aqState.ownedFish.length === 0) {
    fishLayer.innerHTML = `
      <div style="position:absolute; inset:0; display:flex; flex-direction:column; justify-content:center; align-items:center; color:#ffffff; text-align:center; padding:20px; z-index:10;">
        <div style="font-size:3rem; margin-bottom:8px;">🐠</div>
        <h3 style="margin-bottom:6px;">水族箱目前空空的喔！</h3>
        <p style="font-size:0.9rem; margin-bottom:14px;">快用過關賺到的閃亮貝殼幣，去「🏪 賣場」領養你的第一隻小魚吧！</p>
        <button class="btn-save-vault" style="max-width:200px;" onclick="showView('shop')">前往海洋賣場 🏪</button>
      </div>
    `;
  } else {
    fishLayer.innerHTML = aqState.ownedFish
      .map((f) => {
        const sp = AQUARIUM_SPECIES.find((s) => s.id === f.speciesId);
        if (!sp) return "";
        const scale = 1 + (f.feedCount || 0) * 0.1;
        const pending = calcFishPendingShells(f);
        const isSelected = f.uid === aqState.selectedFishUid;

        return `
          <div
            class="tank-fish ${isSelected ? "selected-fish" : ""}"
            id="tank-fish-${f.uid}"
            data-uid="${f.uid}"
            style="left:${f.x}%; top:${f.y}%;"
          >
            ${pending > 0 ? `<div class="harvest-bubble" data-harvest="${f.uid}">🐚 +${pending}</div>` : ""}
            <div class="fish-body-wrap" style="transform: scaleX(${f.vx >= 0 ? 1 : -1}) scale(${scale});">
              <div class="fish-svg-box">${createSpeciesSVG(sp)}</div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  fishLayer.querySelectorAll(".tank-fish").forEach((elFish) => {
    elFish.addEventListener("click", () => {
      const uid = elFish.dataset.uid;
      const fishObj = aqState.ownedFish.find((f) => f.uid === uid);
      if (!fishObj) return;

      const pending = calcFishPendingShells(fishObj);
      if (pending > 0) {
        fishObj.lastHarvest = Date.now();
        saveAqState();
        addShells(pending);
        SoundFX.playSuccess();
      } else {
        SoundFX.playClick();
      }

      aqState.selectedFishUid = uid;
      renderAquariumView();
    });
  });

  document.getElementById("btn-harvest-all").addEventListener("click", () => {
    let collected = 0;
    const now = Date.now();
    aqState.ownedFish.forEach((f) => {
      const p = calcFishPendingShells(f);
      if (p > 0) {
        collected += p;
        f.lastHarvest = now;
      }
    });
    if (collected > 0) {
      saveAqState();
      addShells(collected);
      SoundFX.playFanfare();
      renderAquariumView();
    }
  });

  document.getElementById("btn-sim-time").addEventListener("click", () => {
    SoundFX.playClick();
    aqState.ownedFish.forEach((f) => {
      f.lastHarvest = (f.lastHarvest || Date.now()) - HARVEST_INTERVAL_MS;
    });
    saveAqState();
    renderAquariumView();
  });

  renderFishInspector();
  startAquariumLoop();
}

function renderFishInspector() {
  const area = document.getElementById("fish-inspector-area");
  if (!area) return;
  const fishObj = aqState.ownedFish.find((f) => f.uid === aqState.selectedFishUid);
  if (!fishObj) {
    area.innerHTML = "";
    return;
  }

  const sp = AQUARIUM_SPECIES.find((s) => s.id === fishObj.speciesId);
  const feeds = fishObj.feedCount || 0;
  const isMax = feeds >= 5;
  const sizePct = Math.round((1 + feeds * 0.1) * 100);

  area.innerHTML = `
    <div class="fish-inspector-card">
      <div class="fish-insp-info">
        <h4>${sp.name} ${isMax ? "👑 MAX 成長上限" : `(餵食進度 ${feeds} / 5 次)`}</h4>
        <p>目前體型：<strong>${sizePct}%</strong> ｜ 每 10 分鐘產出 <strong>${Math.round(sp.yield * (1 + feeds * 0.2))} 🐚</strong></p>
      </div>
      <button id="btn-feed-selected" class="btn-feed-fish" ${isMax ? "disabled" : ""}>
        ${isMax ? "🌟 已長到最大囉！" : "🍤 餵食長大 (+10% 體型)"}
      </button>
    </div>
  `;

  const feedBtn = document.getElementById("btn-feed-selected");
  if (feedBtn && !isMax) {
    feedBtn.addEventListener("click", () => {
      if (aqState.foodCount <= 0) {
        showOceanModal({
          emoji: "🍤",
          title: "魚飼料用完囉！",
          message: "前往「🏪 海洋賣場」用貝殼幣補充美味海洋飼料，就能繼續讓小魚長大喔！",
          btnText: "前往賣場買飼料",
          onConfirm: () => {
            aqState.shopTab = "food";
            showView("shop");
          }
        });
        return;
      }

      aqState.foodCount--;
      fishObj.feedCount = feeds + 1;
      saveAqState();
      SoundFX.playSuccess();
      renderAquariumView();
    });
  }
}

function startAquariumLoop() {
  stopAquariumLoop();
  const step = () => {
    aqState.ownedFish.forEach((f) => {
      f.x += f.vx;
      if (f.x > 86) {
        f.x = 86;
        f.vx = -Math.abs(f.vx);
      } else if (f.x < 6) {
        f.x = 6;
        f.vx = Math.abs(f.vx);
      }

      const dom = document.getElementById(`tank-fish-${f.uid}`);
      if (dom) {
        dom.style.left = `${f.x}%`;
        const bodyWrap = dom.querySelector(".fish-body-wrap");
        const scale = 1 + (f.feedCount || 0) * 0.1;
        if (bodyWrap) {
          bodyWrap.style.transform = `scaleX(${f.vx >= 0 ? 1 : -1}) scale(${scale})`;
        }
      }
    });
    aqState.animId = requestAnimationFrame(step);
  };
  aqState.animId = requestAnimationFrame(step);
}

function stopAquariumLoop() {
  if (aqState.animId) {
    cancelAnimationFrame(aqState.animId);
    aqState.animId = null;
  }
}

function renderShopView() {
  const container = document.getElementById("view-shop");
  if (!container) return;

  const clearedStages = getCompletedStageCount();
  const unlockedCount = AQUARIUM_SPECIES.filter((s) => clearedStages >= s.unlockStage).length;

  container.innerHTML = `
    <div class="aq-toolbar">
      <div>
        <strong style="color:#0b4f6c; font-size:1.05rem;">🏪 珊瑚灣海洋賣場</strong>
        <p style="font-size:0.82rem; color:#64748b;">目前已通關 <strong>${clearedStages}</strong> 關，解鎖 <strong>${unlockedCount} / 30</strong> 種海洋生物！</p>
      </div>
      <span class="food-badge">🍤 持有飼料：${aqState.foodCount} 份</span>
    </div>

    <div class="shop-tabs">
      <button class="shop-tab-btn ${aqState.shopTab === "fish" ? "active" : ""}" data-tab="fish">🐠 海洋魚種 (30)</button>
      <button class="shop-tab-btn ${aqState.shopTab === "decor" ? "active" : ""}" data-tab="decor">🪸 水族箱飾品</button>
      <button class="shop-tab-btn ${aqState.shopTab === "food" ? "active" : ""}" data-tab="food">🍤 魚飼料補給</button>
    </div>

    <div id="shop-items-area" class="shop-grid"></div>
  `;

  container.querySelectorAll(".shop-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      SoundFX.playClick();
      aqState.shopTab = btn.dataset.tab;
      renderShopView();
    });
  });

  const grid = document.getElementById("shop-items-area");

  if (aqState.shopTab === "fish") {
    grid.innerHTML = AQUARIUM_SPECIES.map((sp) => {
      const isUnlocked = clearedStages >= sp.unlockStage;
      const ownedCount = aqState.ownedFish.filter((f) => f.speciesId === sp.id).length;

      return `
        <div class="shop-item-card ${isUnlocked ? "" : "locked-card"}">
          <div class="shop-item-icon">${isUnlocked ? createSpeciesSVG(sp) : "🔒"}</div>
          <div>
            <div class="shop-item-title">${isUnlocked ? sp.name : "神秘海洋生物"}</div>
            <div class="shop-item-meta">
              ${isUnlocked ? `每10分產出 ${sp.yield} 🐚 ｜ 已養 ${ownedCount} 隻` : `通關第 ${sp.unlockStage} 關解鎖`}
            </div>
          </div>
          <button
            class="btn-buy-item ${isUnlocked ? "" : "locked-btn"}"
            data-buy-fish="${sp.id}"
            ${isUnlocked ? "" : "disabled"}
          >
            ${isUnlocked ? `領養 (${sp.price} 🐚)` : `🔒 第 ${sp.unlockStage} 關解鎖`}
          </button>
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-buy-fish]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sp = AQUARIUM_SPECIES.find((s) => s.id === btn.dataset.buyFish);
        if (!sp) return;
        if (state.shells < sp.price) {
          showOceanModal({
            emoji: "🐚",
            title: "貝殼幣還差一點點喔！",
            message: `領養「${sp.name}」需要 ${sp.price} 枚貝殼幣，快去挑戰英語關卡收集貝殼吧！`,
            btnText: "我知道了"
          });
          return;
        }

        addShells(-sp.price);
        SoundFX.playSuccess();
        const yMap = { top: 16 + Math.random() * 14, mid: 36 + Math.random() * 22, bottom: 64 + Math.random() * 12 };
        const newFish = {
          uid: "f_" + Date.now() + "_" + Math.floor(Math.random() * 999),
          speciesId: sp.id,
          feedCount: 0,
          lastHarvest: Date.now(),
          x: 15 + Math.random() * 65,
          y: yMap[sp.layer] || 45,
          vx: (Math.random() > 0.5 ? 1 : -1) * (0.04 + Math.random() * 0.04)
        };
        aqState.ownedFish.push(newFish);
        aqState.selectedFishUid = newFish.uid;
        saveAqState();
        renderShopView();
      });
    });
  } else if (aqState.shopTab === "decor") {
    grid.innerHTML = AQUARIUM_DECORS.map((d) => {
      const isOwned = aqState.ownedDecors.includes(d.id);
      const isPlaced = aqState.activeDecors.includes(d.id);
      return `
        <div class="shop-item-card">
          <div class="shop-item-icon">${d.emoji}</div>
          <div>
            <div class="shop-item-title">${d.name}</div>
            <div class="shop-item-meta">${isOwned ? (isPlaced ? "✅ 已擺放在水族箱" : "📦 已收納在倉庫") : "海底佈置飾品"}</div>
          </div>
          <button class="btn-buy-item ${isOwned ? "owned" : ""}" data-decor-id="${d.id}">
            ${isOwned ? (isPlaced ? "點擊收起" : "點擊擺放") : `購買 (${d.price} 🐚)`}
          </button>
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-decor-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = AQUARIUM_DECORS.find((item) => item.id === btn.dataset.decorId);
        if (!d) return;
        const isOwned = aqState.ownedDecors.includes(d.id);

        if (!isOwned) {
          if (state.shells < d.price) {
            showOceanModal({
              emoji: "🐚",
              title: "貝殼幣不足喔！",
              message: `購買「${d.name}」需要 ${d.price} 枚貝殼幣。`,
              btnText: "我知道了"
            });
            return;
          }
          addShells(-d.price);
          aqState.ownedDecors.push(d.id);
          aqState.activeDecors.push(d.id);
          SoundFX.playSuccess();
        } else {
          SoundFX.playClick();
          const idx = aqState.activeDecors.indexOf(d.id);
          if (idx >= 0) aqState.activeDecors.splice(idx, 1);
          else aqState.activeDecors.push(d.id);
        }
        saveAqState();
        renderShopView();
      });
    });
  } else {
    const packs = [
      { id: "pack1", name: "小包海洋飼料 (5 份)", amount: 5, price: 5, desc: "可餵食小魚 5 次，每次體型 +10%" },
      { id: "pack2", name: "超值飼料桶 (15 份)", amount: 15, price: 12, desc: "一次養大好幾隻魚最划算！" }
    ];
    grid.innerHTML = packs
      .map(
        (p) => `
        <div class="shop-item-card">
          <div class="shop-item-icon">🍤</div>
          <div>
            <div class="shop-item-title">${p.name}</div>
            <div class="shop-item-meta">${p.desc}</div>
          </div>
          <button class="btn-buy-item" data-pack-amt="${p.amount}" data-pack-price="${p.price}">
            購買 (${p.price} 🐚)
          </button>
        </div>
      `
      )
      .join("");

    grid.querySelectorAll("[data-pack-amt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const amt = Number(btn.dataset.packAmt);
        const price = Number(btn.dataset.packPrice);
        if (state.shells < price) {
          showOceanModal({
            emoji: "🐚",
            title: "貝殼幣不足喔！",
            message: `購買飼料需要 ${price} 枚貝殼幣。`,
            btnText: "我知道了"
          });
          return;
        }
        addShells(-price);
        aqState.foodCount += amt;
        saveAqState();
        SoundFX.playSuccess();
        renderShopView();
      });
    });
  }
}
