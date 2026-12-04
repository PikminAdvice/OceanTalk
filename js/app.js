// ==================== 系統狀態管理 ====================
const state = {
  isPro: localStorage.getItem("ocean_is_pro") === "true",
  selectedLevel: Number(localStorage.getItem("ocean_selected_level") || 0),
  stageStars: JSON.parse(localStorage.getItem("ocean_stage_stars") || "{}"),
  shells: Number(localStorage.getItem("ocean_shells") || 0),
  bgmVolume: localStorage.getItem("ocean_bgm_vol") !== null ? Number(localStorage.getItem("ocean_bgm_vol")) : 0.8,
  bgmMuted: localStorage.getItem("ocean_bgm_muted") === "true",
  currentStageNum: 1,
  difficulty: "normal",
  stepMode: true,
  blindMode: false,
  visibleLineCount: 1,
  savedWords: JSON.parse(localStorage.getItem("ocean_vault_words") || "[]"),
  dictCache: JSON.parse(localStorage.getItem("ocean_dict_cache") || "{}"),
  activeWord: null,
  currentScene: "select",
  voices: { male: [], female: [], zh: null }
};

// ==================== 四場景專屬音樂與 Web Audio API 音效引擎 ====================
const SoundFX = {
  ctx: null,
  bgmTimer: null,
  activeScene: null,
  stepIndex: 0,

  scenes: {
    select: {
      tempo: 420,
      wave: "sine",
      vol: 0.042,
      notes: [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33, 698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 493.88]
    },
    map: {
      tempo: 520,
      wave: "triangle",
      vol: 0.036,
      notes: [392.0, 493.88, 587.33, 783.99, 739.99, 587.33, 493.88, 523.25, 659.25, 783.99, 659.25, 587.33, 493.88, 440.0, 587.33, 493.88]
    },
    stage: {
      tempo: 780,
      wave: "sine",
      vol: 0.011,
      notes: [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 329.63, 392.0, 493.88, 587.33, 523.25, 493.88, 440.0, 392.0]
    },
    vault: {
      tempo: 480,
      wave: "sine",
      vol: 0.038,
      notes: [440.0, 523.25, 659.25, 783.99, 698.46, 659.25, 587.33, 493.88, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 415.3]
    }
  },

  initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  },

  playClick() {
    this.initCtx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  },

  playBoing() {
    this.initCtx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.25);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  },

  playSuccess() {
    this.initCtx();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const now = this.ctx.currentTime + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    });
  },

  playWrong() {
    this.initCtx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.linearRampToValueAtTime(160, now + 0.18);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  },

  playFanfare() {
    this.initCtx();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const now = this.ctx.currentTime + idx * 0.11;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  },

  getEffectiveMultiplier(sceneName) {
    if (state.bgmMuted || state.bgmVolume <= 0) return 0;
    const sceneFactor = sceneName === "stage" ? 0.5 : 1.0;
    return state.bgmVolume * sceneFactor;
  },

  updateVolumeRealtime() {
    const mult = this.getEffectiveMultiplier(this.activeScene);
    if (this.activeScene) {
      const audioEl = document.getElementById(`bgm-${this.activeScene}`);
      if (audioEl) {
        audioEl.volume = Math.min(1, 0.32 * mult);
        audioEl.muted = mult === 0;
      }
    }
  },

  playSceneBGM(sceneName) {
    this.activeScene = sceneName;
    this.stopBGM();
    const mult = this.getEffectiveMultiplier(sceneName);
    if (mult === 0) return;

    this.initCtx();
    const audioEl = document.getElementById(`bgm-${sceneName}`);
    if (audioEl) {
      audioEl.volume = Math.min(1, 0.32 * mult);
      audioEl.muted = false;
      audioEl.play().catch(() => {
        this.startSynthSceneLoop(sceneName);
      });
    } else {
      this.startSynthSceneLoop(sceneName);
    }
  },

  startSynthSceneLoop(sceneName) {
    const cfg = this.scenes[sceneName] || this.scenes.map;
    this.stepIndex = 0;

    this.bgmTimer = setInterval(() => {
      const mult = this.getEffectiveMultiplier(sceneName);
      if (mult === 0 || !this.ctx || document.hidden) return;

      const now = this.ctx.currentTime;
      const freq = cfg.notes[this.stepIndex % cfg.notes.length];
      this.stepIndex++;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = cfg.wave;
      osc.frequency.setValueAtTime(freq, now);

      const peakVol = cfg.vol * (mult / 0.8);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakVol, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + (cfg.tempo / 1000) * 1.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + (cfg.tempo / 1000) * 1.45);
    }, cfg.tempo);
  },

  stopBGM() {
    ["select", "map", "stage", "vault"].forEach((s) => {
      const a = document.getElementById(`bgm-${s}`);
      if (a) a.pause();
    });
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
};

// ==================== DOM 元素快取 ====================
const el = {
  topBar: document.getElementById("top-bar"),
  headerLevelTitle: document.getElementById("header-level-title"),
  headerLevelSub: document.getElementById("header-level-sub"),
  shellCount: document.getElementById("shell-count"),
  btnToggleBgm: document.getElementById("btn-toggle-bgm"),
  bgmVolumeSlider: document.getElementById("bgm-volume-slider"),
  togglePro: document.getElementById("toggle-pro"),
  proStatusText: document.getElementById("pro-status-text"),
  adBanner: document.getElementById("ad-banner"),
  viewLevelSelect: document.getElementById("view-level-select"),
  viewMap: document.getElementById("view-map"),
  viewStage: document.getElementById("view-stage"),
  viewAquarium: document.getElementById("view-aquarium"),
  viewShop: document.getElementById("view-shop"),
  windingMapWrapper: document.getElementById("winding-map-wrapper"),
  mapSvgPath: document.getElementById("map-svg-path"),
  mapCharactersLayer: document.getElementById("map-characters-layer"),
  mapNodesLayer: document.getElementById("map-nodes-layer"),
  vaultCount: document.getElementById("vault-count"),
  drawerVaultCount: document.getElementById("drawer-vault-count"),
  vaultList: document.getElementById("vault-list")
};

let currentUnlockedStage = 1;
let alertCallback = null;
let lastClickedSentence = null;
let pendingStageForDiffModal = 1;

// ==================== 初始化 ====================
function init() {
  migrateOldProgress();
  cleanOldDictionaryCache();
  initVoiceEngine();
  renderSwimmingFishBackground();
  bindEvents();
  el.togglePro.checked = state.isPro;
  updateProUI();
  updateShellUI();
  updateBgmUI();
  updateVaultBadge();

  if (state.selectedLevel === 1 && getCompletedStageCount() < 100) {
    enterLevelMap(1, false);
  } else {
    showView("level-select");
  }
}

function migrateOldProgress() {
  const oldCompleted = JSON.parse(localStorage.getItem("ocean_completed_l1") || "[]");
  let changed = false;
  oldCompleted.forEach((num) => {
    const key = String(num);
    if (!state.stageStars[key] || state.stageStars[key].length === 0) {
      state.stageStars[key] = ["normal"];
      changed = true;
    }
  });
  if (changed) {
    localStorage.setItem("ocean_stage_stars", JSON.stringify(state.stageStars));
  }
}

function getCompletedStageCount() {
  return Object.keys(state.stageStars).filter((k) => state.stageStars[k] && state.stageStars[k].length > 0).length;
}

function getTotalStarCount() {
  return Object.values(state.stageStars).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
}

function cleanOldDictionaryCache() {
  let changed = false;
  Object.keys(state.dictCache).forEach((k) => {
    const item = state.dictCache[k];
    if (!item || item.phonetic === "/word/" || (item.exEn && item.exEn.startsWith('We learned the word "'))) {
      delete state.dictCache[k];
      changed = true;
    }
  });
  if (changed) {
    localStorage.setItem("ocean_dict_cache", JSON.stringify(state.dictCache));
  }
}

// ==================== 4 男 4 女自然語音引擎 ====================
function initVoiceEngine() {
  const loadVoices = () => {
    if (!("speechSynthesis" in window)) return;
    const allVoices = window.speechSynthesis.getVoices();
    if (!allVoices.length) return;

    const enVoices = allVoices.filter((v) => v.lang.startsWith("en"));
    const maleKeywords = ["Daniel", "Alex", "Aaron", "Arthur", "David", "Mark", "Guy", "Christopher", "Fred", "Reed", "Eddy", "Male"];
    const femaleKeywords = ["Samantha", "Nicky", "Karen", "Tessa", "Victoria", "Moira", "Zira", "Jenny", "Aria", "Shelley", "Flo", "Female"];
    const blocked = ["Albert", "Bad News", "Bahh", "Bells", "Boing", "Bubbles", "Cellos", "Good News", "Jester", "Organ", "Trinoids", "Whisper", "Zarvox"];
    const cleanEn = enVoices.filter((v) => !blocked.some((b) => v.name.includes(b)));

    const males = cleanEn.filter((v) => maleKeywords.some((k) => v.name.includes(k)));
    const females = cleanEn.filter((v) => femaleKeywords.some((k) => v.name.includes(k)));

    state.voices.male = males.length ? males : cleanEn;
    state.voices.female = females.length ? females : cleanEn;
    state.voices.zh =
      allVoices.find((v) => v.lang === "zh-TW" && (v.name.includes("Meijia") || v.name.includes("Google"))) ||
      allVoices.find((v) => v.lang.includes("zh-TW")) ||
      allVoices.find((v) => v.lang.includes("zh"));
  };

  loadVoices();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

window.speakCharacterEnglish = function (text, charKey, speedMultiplier = 1.0, mp3Path = null) {
  if (USE_PREGENERATED_AUDIO && mp3Path) {
    const audio = new Audio(mp3Path);
    audio.playbackRate = speedMultiplier;
    audio.play().catch(() => {});
    return;
  }

  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();

  const charInfo = CHARACTERS[charKey] || CHARACTERS.kai;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";

  const pool = charInfo.gender === "male" ? state.voices.male : state.voices.female;
  if (pool && pool.length > 0) {
    utter.voice = pool[charInfo.voiceIndex % pool.length];
  }

  utter.pitch = charInfo.pitch;
  utter.rate = charInfo.rate * speedMultiplier;
  window.speechSynthesis.speak(utter);
};

window.speakChinese = function (text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "zh-TW";
  if (state.voices.zh) utter.voice = state.voices.zh;
  utter.rate = 0.95;
  utter.pitch = 1.05;
  window.speechSynthesis.speak(utter);
};

// ==================== 自訂海洋繪本風彈跳視窗 ====================
function showOceanModal({ emoji = "🌊", title = "提示", message = "", rewardText = "", btnText = "太棒了！", onConfirm = null }) {
  document.getElementById("ocean-alert-emoji").textContent = emoji;
  document.getElementById("ocean-alert-title").textContent = title;
  document.getElementById("ocean-alert-msg").textContent = message;

  const rewardBox = document.getElementById("ocean-alert-reward");
  if (rewardText) {
    rewardBox.textContent = rewardText;
    rewardBox.classList.remove("hidden");
  } else {
    rewardBox.classList.add("hidden");
  }

  const okBtn = document.getElementById("btn-ocean-alert-ok");
  okBtn.textContent = btnText;
  alertCallback = onConfirm;

  document.getElementById("ocean-alert-modal").classList.remove("hidden");
}

// ==================== 事件綁定 ====================
function bindEvents() {
  document.body.addEventListener(
    "click",
    () => {
      if (!state.bgmMuted && state.bgmVolume > 0 && !SoundFX.bgmTimer) {
        SoundFX.playSceneBGM(state.currentScene);
      }
    },
    { once: true }
  );

  document.getElementById("btn-ocean-alert-ok").addEventListener("click", () => {
    SoundFX.playClick();
    closeModal("ocean-alert-modal");
    if (typeof alertCallback === "function") {
      const cb = alertCallback;
      alertCallback = null;
      cb();
    }
  });

  el.btnToggleBgm.addEventListener("click", () => {
    state.bgmMuted = !state.bgmMuted;
    localStorage.setItem("ocean_bgm_muted", String(state.bgmMuted));
    updateBgmUI();
    if (!state.bgmMuted && state.bgmVolume > 0) {
      SoundFX.playClick();
      SoundFX.playSceneBGM(state.currentScene);
    } else {
      SoundFX.stopBGM();
    }
  });

  el.bgmVolumeSlider.addEventListener("input", (e) => {
    const val = Number(e.target.value) / 100;
    state.bgmVolume = val;
    if (val > 0 && state.bgmMuted) {
      state.bgmMuted = false;
      localStorage.setItem("ocean_bgm_muted", "false");
    }
    localStorage.setItem("ocean_bgm_vol", String(val));
    updateBgmUI();
    SoundFX.updateVolumeRealtime();
    if (val > 0 && !SoundFX.bgmTimer) {
      SoundFX.playSceneBGM(state.currentScene);
    }
  });

  document.querySelectorAll(".level-card").forEach((card) => {
    card.addEventListener("click", () => {
      SoundFX.playClick();
      const lv = Number(card.dataset.level);
      if (lv === 4 && !state.isPro) {
        openProModal("Level 4 · 海溝 Trench", "此難度為 VIP 會員專屬深度對話課程喔！");
        return;
      }
      if (lv !== 1) {
        showOceanModal({
          emoji: "🐠",
          title: `Level ${lv} 海域籌備中`,
          message: `海洋夥伴們正在建造 Level ${lv} 的海底城市！請先點選「Level 1 · 淺灘 Shallows」暢玩第 1～10 關完整內容。`,
          btnText: "我知道了"
        });
        return;
      }
      localStorage.setItem("ocean_selected_level", "1");
      state.selectedLevel = 1;
      enterLevelMap(1, true);
    });
  });

  document.getElementById("btn-close-diff-modal").addEventListener("click", () => {
    SoundFX.playClick();
    closeModal("difficulty-modal");
  });

  document.querySelectorAll(".diff-option-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      SoundFX.playClick();
      const chosenDiff = btn.dataset.diff;
      closeModal("difficulty-modal");
      openStageWithDifficulty(pendingStageForDiffModal, chosenDiff);
    });
  });

  document.getElementById("btn-change-level").addEventListener("click", () => {
    SoundFX.playClick();
    window.speechSynthesis.cancel();
    showView("level-select");
  });

  document.getElementById("btn-back-map").addEventListener("click", () => {
    SoundFX.playClick();
    if (state.selectedLevel === 1) enterLevelMap(1, false);
  });

  document.getElementById("btn-return-map").addEventListener("click", () => {
    SoundFX.playClick();
    window.speechSynthesis.cancel();
    enterLevelMap(1, false);
  });

  document.getElementById("btn-map-top").addEventListener("click", () => {
    SoundFX.playClick();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.getElementById("btn-map-current").addEventListener("click", () => {
    SoundFX.playClick();
    const targetNode = document.getElementById(`map-node-${currentUnlockedStage}`);
    if (targetNode) {
      targetNode.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  el.togglePro.addEventListener("change", (e) => {
    SoundFX.playClick();
    state.isPro = e.target.checked;
    localStorage.setItem("ocean_is_pro", String(state.isPro));
    updateProUI();
  });

  document.getElementById("btn-ad-upgrade").addEventListener("click", () => {
    SoundFX.playClick();
    openProModal("升級 Ocean Talk! VIP", "移除全站所有廣告橫幅，並解鎖 Level 4 與 AI 即時時事對話！");
  });

  document.getElementById("btn-demo-unlock").addEventListener("click", () => {
    SoundFX.playFanfare();
    el.togglePro.checked = true;
    state.isPro = true;
    localStorage.setItem("ocean_is_pro", "true");
    updateProUI();
    closeModal("pro-modal");
  });

  document.getElementById("btn-play-all").addEventListener("click", () => {
    SoundFX.playClick();
    playFullDialogue();
  });

  document.getElementById("btn-toggle-blind").addEventListener("click", () => {
    SoundFX.playClick();
    state.blindMode = !state.blindMode;
    const btn = document.getElementById("btn-toggle-blind");
    btn.textContent = state.blindMode ? "🙈 純聽力模式：開（點氣泡可偷看）" : "🙈 純聽力模式：關";
    btn.classList.toggle("active", state.blindMode);
    document.getElementById("dialogue-stage").classList.toggle("blind-active", state.blindMode);
  });

  document.getElementById("btn-toggle-view-mode").addEventListener("click", () => {
    SoundFX.playClick();
    state.stepMode = !state.stepMode;
    const stageData = LEVEL1_STAGES[state.currentStageNum];
    const total = stageData.versions[state.difficulty].length;
    state.visibleLineCount = state.stepMode ? Math.min(state.visibleLineCount, total) : total;
    renderDialogueStage();
  });

  document.getElementById("btn-next-line").addEventListener("click", () => {
    SoundFX.playClick();
    const stageData = LEVEL1_STAGES[state.currentStageNum];
    const lines = stageData.versions[state.difficulty];
    if (state.visibleLineCount < lines.length) {
      state.visibleLineCount++;
      renderDialogueStage();
      const newLine = lines[state.visibleLineCount - 1];
      const mp3 = `audio/tts/${state.currentStageNum}_${state.difficulty}_${state.visibleLineCount - 1}.mp3`;
      speakCharacterEnglish(newLine.en, newLine.char, 1.0, mp3);
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  });

  document.getElementById("btn-complete-lesson").addEventListener("click", () => {
    handleStageClearReward(state.currentStageNum, state.difficulty, () => {
      enterLevelMap(1, true);
    });
  });

  document.getElementById("btn-close-word-modal").addEventListener("click", () => {
    SoundFX.playClick();
    closeModal("word-modal");
  });
  document.getElementById("btn-speak-word").addEventListener("click", () => {
    if (!state.activeWord) return;
    if (state.activeWord.audioUrl) {
      new Audio(state.activeWord.audioUrl).play().catch(() => speakCharacterEnglish(state.activeWord.word, "bella", 0.95));
    } else {
      speakCharacterEnglish(state.activeWord.word, "bella", 0.95);
    }
  });
  document.getElementById("btn-speak-slow").addEventListener("click", () => {
    if (state.activeWord) speakCharacterEnglish(state.activeWord.word, "bella", 0.62);
  });
  document.getElementById("btn-speak-example").addEventListener("click", () => {
    if (state.activeWord) speakCharacterEnglish(state.activeWord.exEn, "bella", 0.95);
  });
  document.getElementById("btn-speak-example-zh").addEventListener("click", () => {
    if (state.activeWord) speakChinese(state.activeWord.exZh);
  });
  document.getElementById("btn-save-word").addEventListener("click", () => {
    SoundFX.playSuccess();
    toggleSaveWord();
  });

  document.getElementById("btn-open-vault").addEventListener("click", () => {
    SoundFX.playClick();
    openVaultDrawer();
    SoundFX.playSceneBGM("vault");
  });
  document.getElementById("btn-close-vault").addEventListener("click", () => {
    SoundFX.playClick();
    closeModal("vault-drawer");
    SoundFX.playSceneBGM(state.currentScene);
  });
  document.getElementById("btn-close-pro-modal").addEventListener("click", () => {
    SoundFX.playClick();
    closeModal("pro-modal");
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        backdrop.classList.add("hidden");
        if (backdrop.id === "vault-drawer") {
          SoundFX.playSceneBGM(state.currentScene);
        }
      }
    });
  });
}

// ==================== 貝殼幣結算與星星點亮邏輯 ====================
function handleStageClearReward(stageNum, diff, onAfterModal) {
  const key = String(stageNum);
  const clearedList = state.stageStars[key] || [];
  const isFirstTimeThisDiff = !clearedList.includes(diff);

  const baseRewardMap = { easier: 10, normal: 15, harder: 20 };
  const diffTitleMap = { easier: "簡易", normal: "中等", harder: "進階" };

  let earned = 0;
  let bonusAdded = false;

  if (isFirstTimeThisDiff) {
    earned = baseRewardMap[diff] || 10;
    clearedList.push(diff);
    state.stageStars[key] = clearedList;
    localStorage.setItem("ocean_stage_stars", JSON.stringify(state.stageStars));

    if (clearedList.length === 3) {
      earned += 5;
      bonusAdded = true;
    }
  } else {
    earned = 1;
  }

  addShells(earned);
  SoundFX.playFanfare();

  let msg = isFirstTimeThisDiff
    ? `你成功點亮了第 ${stageNum} 關的「★ ${diffTitleMap[diff]}」星星！`
    : `已完成「★ ${diffTitleMap[diff]}」溫故知新練習！`;

  if (bonusAdded) {
    msg += "\n🌟 達成三難度全制霸，額外獲得 +5 枚全通關獎勵！";
  }

  showOceanModal({
    emoji: bonusAdded ? "👑" : "🎉",
    title: bonusAdded ? `第 ${stageNum} 關三星全制霸！` : `恭喜完成「${diffTitleMap[diff]}」挑戰！`,
    message: msg,
    rewardText: `+${earned} 🐚 閃亮貝殼幣`,
    btnText: "回到海底地圖 🌊",
    onConfirm: onAfterModal
  });
}

// ==================== UI 更新與場景切換 ====================
function showView(viewName) {
  el.viewLevelSelect.classList.toggle("hidden", viewName !== "level-select");
  el.viewMap.classList.toggle("hidden", viewName !== "map");
  el.viewStage.classList.toggle("hidden", viewName !== "stage");
  if (el.viewAquarium) el.viewAquarium.classList.toggle("hidden", viewName !== "aquarium");
  if (el.viewShop) el.viewShop.classList.toggle("hidden", viewName !== "shop");

  const navMap = document.getElementById("nav-btn-map");
  const navAq = document.getElementById("nav-btn-aquarium");
  const navShop = document.getElementById("nav-btn-shop");
  if (navMap) navMap.classList.toggle("active", viewName === "map" || viewName === "stage");
  if (navAq) navAq.classList.toggle("active", viewName === "aquarium");
  if (navShop) navShop.classList.toggle("active", viewName === "shop");

  if (typeof stopAquariumLoop === "function" && viewName !== "aquarium") stopAquariumLoop();
  if (viewName === "aquarium" && typeof renderAquariumView === "function") renderAquariumView();
  if (viewName === "shop" && typeof renderShopView === "function") renderShopView();

  const sceneMap = { "level-select": "select", map: "map", stage: "stage", aquarium: "map", shop: "vault" };
  state.currentScene = sceneMap[viewName] || "select";
  SoundFX.playSceneBGM(state.currentScene);

  if (viewName === "level-select") {
    el.topBar.classList.add("hidden");
    el.adBanner.classList.add("hidden");
  } else {
    el.topBar.classList.remove("hidden");
    updateProUI();
  }
}

function updateProUI() {
  if (state.isPro) {
    el.proStatusText.textContent = "VIP";
    el.proStatusText.classList.add("is-vip");
    el.adBanner.classList.add("hidden");
  } else {
    el.proStatusText.textContent = "免費";
    el.proStatusText.classList.remove("is-vip");
    if (!el.viewLevelSelect.classList.contains("hidden")) {
      el.adBanner.classList.add("hidden");
    } else {
      el.adBanner.classList.remove("hidden");
    }
  }
}

function addShells(amount) {
  state.shells = Math.max(0, state.shells + amount);
  localStorage.setItem("ocean_shells", String(state.shells));
  updateShellUI();
}

function updateShellUI() {
  el.shellCount.textContent = state.shells;
}

function updateBgmUI() {
  el.bgmVolumeSlider.value = state.bgmMuted ? 0 : Math.round(state.bgmVolume * 100);
  if (state.bgmMuted || state.bgmVolume === 0) {
    el.btnToggleBgm.textContent = "🔇";
  } else if (state.bgmVolume < 0.45) {
    el.btnToggleBgm.textContent = "🔉";
  } else {
    el.btnToggleBgm.textContent = "🔊";
  }
}

// ==================== 背景游動魚群剪影 ====================
function renderSwimmingFishBackground() {
  const container = document.getElementById("fish-silhouettes-bg");
  if (!container) return;

  const fishPaths = [
    `<svg viewBox="0 0 120 50" width="95" height="40"><path d="M10,25 Q35,5 75,20 L105,8 L95,25 L105,42 L75,30 Q35,45 10,25 Z"/></svg>`,
    `<svg viewBox="0 0 120 70" width="110" height="64"><ellipse cx="60" cy="35" rx="32" ry="22"/><circle cx="22" cy="35" r="9"/><path d="M45,15 L32,4 L55,14 Z M45,55 L32,66 L55,56 Z M78,18 L92,10 L82,24 Z M78,52 L92,60 L82,46 Z"/></svg>`,
    `<svg viewBox="0 0 140 70" width="120" height="60"><path d="M15,35 Q55,5 95,35 Q115,35 135,35 Q115,38 95,38 Q55,65 15,35 Z"/></svg>`
  ];

  let html = "";
  for (let i = 0; i < 8; i++) {
    const dir = i % 2 === 0 ? "dir-right" : "dir-left";
    const topPct = 10 + i * 11;
    const duration = 22 + (i % 4) * 7;
    const delay = i * 3.2;
    const svg = fishPaths[i % fishPaths.length];
    html += `<div class="bg-fish-swim ${dir}" style="top:${topPct}%; animation-duration:${duration}s; animation-delay:-${delay}s;">${svg}</div>`;
  }
  container.innerHTML = html;
}

// ==================== 100 關蜿蜒海底地圖 ====================
function enterLevelMap(levelNum, autoScrollToCurrent) {
  el.headerLevelTitle.textContent = `Level ${levelNum}`;
  el.headerLevelSub.textContent = "淺灘 Shallows（100 關大冒險）";
  showView("map");
  renderWindingMap(autoScrollToCurrent);
}

function renderWindingMap(autoScrollToCurrent) {
  const clearedStagesCount = getCompletedStageCount();
  const totalStarsCount = getTotalStarCount();
  const pct = Math.round((clearedStagesCount / 100) * 100);

  document.getElementById("map-completion-pct").textContent = `${pct}%`;
  document.getElementById("map-completion-count").textContent = clearedStagesCount;
  document.getElementById("map-total-stars").textContent = totalStarsCount;
  document.getElementById("map-completion-bar").style.width = `${pct}%`;

  const totalNodes = 100;
  const stepY = 142;
  const startY = 95;
  const totalHeight = startY + totalNodes * stepY + 130;

  el.windingMapWrapper.style.height = `${totalHeight}px`;

  const coords = [];
  for (let i = 1; i <= totalNodes; i++) {
    const angle = (i - 1) * 0.72;
    const xPercent = 50 + Math.sin(angle) * 26;
    const yPx = startY + (i - 1) * stepY;
    coords.push({ num: i, x: xPercent, y: yPx });
  }

  let pathD = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const midY = (curr.y + next.y) / 2;
    pathD += ` C ${curr.x} ${midY}, ${next.x} ${midY}, ${next.x} ${next.y}`;
  }
  el.mapSvgPath.setAttribute("viewBox", `0 0 100 ${totalHeight}`);
  el.mapSvgPath.innerHTML = `
    <path d="${pathD}" fill="none" stroke="rgba(255,255,255,0.78)" stroke-width="1.35" stroke-dasharray="2.2 2.4" stroke-linecap="round" />
  `;

  const maxImplemented = 10;
  currentUnlockedStage = 1;
  for (let i = 1; i <= maxImplemented; i++) {
    const stars = state.stageStars[String(i)] || [];
    if (stars.length > 0) {
      currentUnlockedStage = Math.min(i + 1, maxImplemented);
    } else {
      currentUnlockedStage = i;
      break;
    }
  }

  const bezierCheckSvg = `
    <svg class="bezier-check-svg" viewBox="0 0 36 36" aria-label="已完成">
      <path d="M8.5 18.5 C11.5 21.5, 13.5 24, 15.2 25.5 C19 20, 23.5 14, 28.5 9.5" />
    </svg>
  `;

  el.mapNodesLayer.innerHTML = coords
    .map((pt) => {
      const stageInfo = LEVEL1_STAGES[pt.num];
      const starsArr = state.stageStars[String(pt.num)] || [];
      const starCount = starsArr.length;
      const isCompleted = starCount > 0;
      const isGame = stageInfo && stageInfo.type === "game";
      const isUnlocked = pt.num <= maxImplemented && (isCompleted || pt.num <= currentUnlockedStage);

      let tickClass = "";
      if (pt.num % 10 === 0) tickClass = "tick-10";
      else if (pt.num % 5 === 0) tickClass = "tick-5";

      let statusClass = "locked";
      let displayIcon = pt.num;

      if (isCompleted) {
        statusClass = "completed";
        displayIcon = bezierCheckSvg;
      } else if (pt.num === currentUnlockedStage) {
        statusClass = isGame ? "current game-node" : "current";
        displayIcon = isGame ? (pt.num % 10 === 0 ? "👑" : "🎮") : pt.num;
      } else if (isUnlocked) {
        statusClass = isGame ? "game-node" : "completed";
        displayIcon = isGame ? (pt.num % 10 === 0 ? "👑" : "🎮") : pt.num;
      } else if (pt.num % 10 === 0) {
        displayIcon = `👑${pt.num}`;
      } else if (pt.num % 5 === 0) {
        displayIcon = `🎮${pt.num}`;
      }

      const starsHtml = [1, 2, 3]
        .map((s) => `<span class="node-star ${s <= starCount ? "lit" : ""}">${s <= starCount ? "★" : "☆"}</span>`)
        .join("");

      const tagHtml = stageInfo ? `<span class="node-label-tag">${stageInfo.shortTitle}</span>` : "";

      return `
        <button
          class="map-node ${tickClass} ${statusClass}"
          id="map-node-${pt.num}"
          style="left: ${pt.x}%; top: ${pt.y}px;"
          data-num="${pt.num}"
        >
          ${displayIcon}
          <div class="node-bottom-meta">
            <div class="node-stars-row">${starsHtml}</div>
            ${tagHtml}
          </div>
        </button>
      `;
    })
    .join("");

  el.mapNodesLayer.querySelectorAll(".map-node").forEach((btn) => {
    btn.addEventListener("click", () => {
      SoundFX.playClick();
      const num = Number(btn.dataset.num);
      if (num > maxImplemented) {
        showOceanModal({
          emoji: "🐚",
          title: `第 ${num} 關正在海底施工中`,
          message: "目前開放第 1～10 關完整體驗，接下來我們會繼續把第 11～100 關的豐富主題補齊喔！",
          btnText: "先玩前面關卡"
        });
        return;
      }
      openDifficultyModal(num);
    });
  });

  const charKeys = Object.keys(CHARACTERS);
  let charsHtml = "";
  for (let i = 1; i < coords.length; i += 3) {
    const pt = coords[i];
    const charKey = charKeys[Math.floor(i / 3) % charKeys.length];
    const charInfo = CHARACTERS[charKey];
    const fallbackSvg = createFallbackAvatar(charInfo);
    const charX = pt.x > 50 ? 19 : 81;
    const delay = (i % 5) * 0.4;
    const randomQuote = charInfo.quotes[i % charInfo.quotes.length];

    charsHtml += `
      <div
        class="map-ip-char"
        data-char="${charKey}"
        style="left: ${charX}%; top: ${pt.y + 12}px; animation-delay: ${delay}s;"
      >
        <div class="char-speech-bubble">${randomQuote}</div>
        <img src="${charInfo.img}" alt="${charInfo.name}" onerror="this.onerror=null; this.src='${fallbackSvg}';" />
        <span class="map-ip-name">${charInfo.name.split(" ")[0]}</span>
      </div>
    `;
  }
  el.mapCharactersLayer.innerHTML = charsHtml;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
        } else {
          entry.target.classList.remove("in-view");
        }
      });
    },
    { threshold: 0.45 }
  );

  el.mapCharactersLayer.querySelectorAll(".map-ip-char").forEach((charEl) => {
    observer.observe(charEl);
    charEl.addEventListener("click", () => {
      SoundFX.playBoing();
      const key = charEl.dataset.char;
      const info = CHARACTERS[key];
      const bubble = charEl.querySelector(".char-speech-bubble");
      const nextQuote = info.quotes[Math.floor(Math.random() * info.quotes.length)];
      bubble.textContent = nextQuote;

      charEl.classList.remove("bounce-active");
      void charEl.offsetWidth;
      charEl.classList.add("bounce-active", "in-view");
    });
  });

  if (autoScrollToCurrent) {
    setTimeout(() => {
      const targetNode = document.getElementById(`map-node-${currentUnlockedStage}`);
      if (targetNode) {
        targetNode.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 150);
  }
}

// ==================== 開啟難易度選擇彈跳視窗 ====================
function openDifficultyModal(stageNum) {
  pendingStageForDiffModal = stageNum;
  const stageData = LEVEL1_STAGES[stageNum];
  const clearedList = state.stageStars[String(stageNum)] || [];

  document.getElementById("diff-modal-stage-tag").textContent = `第 ${stageNum} 關 · ${stageData.chapter}`;
  document.getElementById("diff-modal-title").textContent = stageData.title;

  const configs = [
    { key: "easier", firstReward: "+10 🐚" },
    { key: "normal", firstReward: "+15 🐚" },
    { key: "harder", firstReward: "+20 🐚" }
  ];

  configs.forEach((cfg) => {
    const isCleared = clearedList.includes(cfg.key);
    const btn = document.querySelector(`.diff-option-btn[data-diff="${cfg.key}"]`);
    const starEl = document.getElementById(`star-sym-${cfg.key}`);
    const rewardEl = document.getElementById(`reward-tag-${cfg.key}`);

    btn.classList.toggle("cleared", isCleared);
    starEl.textContent = isCleared ? "★" : "☆";
    rewardEl.textContent = isCleared ? "已通關 (重玩 +1 🐚)" : cfg.firstReward;
  });

  document.getElementById("difficulty-modal").classList.remove("hidden");
}

function updateDuoProgress(current, total, labelText) {
  const pct = Math.min(100, Math.max(6, Math.round((current / total) * 100)));
  document.getElementById("duo-progress-fill").style.width = `${pct}%`;
  document.getElementById("stage-progress-text").textContent = labelText || `${current} / ${total}`;
}

function openStageWithDifficulty(stageNum, diff) {
  state.currentStageNum = stageNum;
  state.difficulty = diff;
  state.stepMode = true;
  state.visibleLineCount = 1;

  const stageData = LEVEL1_STAGES[stageNum];
  const isCleared = (state.stageStars[String(stageNum)] || []).includes(diff);
  const diffLabelMap = { easier: "簡易", normal: "中等", harder: "進階" };

  document.getElementById("lesson-chapter-tag").textContent = stageData.chapter;
  document.getElementById("lesson-current-diff-badge").textContent = `${isCleared ? "★" : "☆"} ${diffLabelMap[diff]}難度`;
  document.getElementById("lesson-title").textContent = stageData.title;
  document.getElementById("lesson-desc").textContent = stageData.desc;

  showView("stage");
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (stageData.type === "game") {
    document.getElementById("dialogue-tools").classList.add("hidden");
    document.getElementById("dialogue-container").classList.add("hidden");
    document.getElementById("game-container").classList.remove("hidden");
    updateDuoProgress(1, 3, "回合 1 / 3");
    startMiniGameStage(stageData, diff);
  } else {
    document.getElementById("dialogue-tools").classList.remove("hidden");
    document.getElementById("dialogue-container").classList.remove("hidden");
    document.getElementById("game-container").classList.add("hidden");
    renderDialogueStage();
    const firstLine = stageData.versions[state.difficulty][0];
    const mp3 = `audio/tts/${stageNum}_${state.difficulty}_0.mp3`;
    setTimeout(() => speakCharacterEnglish(firstLine.en, firstLine.char, 1.0, mp3), 250);
  }
}

function renderDialogueStage() {
  const stageData = LEVEL1_STAGES[state.currentStageNum];
  const lines = stageData.versions[state.difficulty];
  const totalLines = lines.length;

  const toggleBtn = document.getElementById("btn-toggle-view-mode");
  const stepControls = document.getElementById("step-controls");
  const currentCount = state.stepMode ? state.visibleLineCount : totalLines;
  const displayLines = lines.slice(0, currentCount);

  updateDuoProgress(currentCount, totalLines, `${currentCount} / ${totalLines}`);

  if (state.stepMode) {
    toggleBtn.textContent = `📜 切換：展開全部 ${totalLines} 句`;
    stepControls.classList.remove("hidden");
    document.getElementById("step-counter-label").textContent = `進度：${state.visibleLineCount} / ${totalLines} 句`;
    const isFinished = state.visibleLineCount >= totalLines;
    document.getElementById("btn-next-line").classList.toggle("hidden", isFinished);
    document.getElementById("btn-complete-lesson").classList.toggle("hidden", !isFinished);
  } else {
    toggleBtn.textContent = "🎯 切換：逐句推進模式";
    stepControls.classList.remove("hidden");
    document.getElementById("step-counter-label").textContent = `全文共 ${totalLines} 句`;
    document.getElementById("btn-next-line").classList.add("hidden");
    document.getElementById("btn-complete-lesson").classList.remove("hidden");
  }

  const stageEl = document.getElementById("dialogue-stage");
  stageEl.classList.toggle("blind-active", state.blindMode);

  stageEl.innerHTML = displayLines
    .map((line, idx) => {
      const charInfo = CHARACTERS[line.char];
      const fallbackSvg = createFallbackAvatar(charInfo);
      const interactiveEn = tokenizeSentence(line.en, stageData.vocabHighlights);
      const safeEn = line.en.replace(/'/g, "\'");
      const safeZh = line.zh.replace(/'/g, "\'");
      const mp3Path = `audio/tts/${state.currentStageNum}_${state.difficulty}_${idx}.mp3`;

      return `
        <div class="dialogue-row ${line.side}">
          <div class="avatar-box">
            <img class="avatar-img" src="${charInfo.img}" alt="${charInfo.name}" onerror="this.onerror=null; this.src='${fallbackSvg}';" />
            <span class="avatar-name">${charInfo.name.split(" ")[0]}</span>
          </div>
          <div class="bubble-card" data-line-idx="${idx}" onclick="if(state.blindMode) this.classList.toggle('revealed')">
            <div class="bubble-top">
              <span class="role-tag">${charInfo.name}</span>
              <div class="bubble-controls" onclick="event.stopPropagation()">
                <button class="btn-icon-sm" onclick="speakCharacterEnglish('${safeEn}', '${line.char}', 1.0, '${mp3Path}')">🔊 英文</button>
                <button class="btn-icon-sm" onclick="speakCharacterEnglish('${safeEn}', '${line.char}', 0.72, '${mp3Path}')">🐢 慢速</button>
                <button class="btn-icon-sm zh-btn" onclick="speakChinese('${safeZh}')">🗣️ 聽中文</button>
              </div>
            </div>
            <div class="sentence-en">${interactiveEn}</div>
            <div class="sentence-zh">
              <span>${line.zh}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  stageEl.querySelectorAll(".word-token").forEach((span) => {
    span.addEventListener("click", (e) => {
      const bubble = span.closest(".bubble-card");
      if (state.blindMode && !bubble.classList.contains("revealed")) return;
      e.stopPropagation();
      const lineIdx = Number(bubble.dataset.lineIdx);
      lastClickedSentence = lines[lineIdx] || null;
      openWordModal(span.dataset.word);
    });
  });
}

function playFullDialogue() {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const stageData = LEVEL1_STAGES[state.currentStageNum];
  const lines = stageData.versions[state.difficulty];
  const targetLines = state.stepMode ? lines.slice(0, state.visibleLineCount) : lines;

  targetLines.forEach((line) => {
    const charInfo = CHARACTERS[line.char];
    const utter = new SpeechSynthesisUtterance(line.en);
    utter.lang = "en-US";
    const pool = charInfo.gender === "male" ? state.voices.male : state.voices.female;
    if (pool && pool.length > 0) {
      utter.voice = pool[charInfo.voiceIndex % pool.length];
    }
    utter.pitch = charInfo.pitch;
    utter.rate = charInfo.rate;
    window.speechSynthesis.speak(utter);
  });
}

// ==================== 特殊遊戲關 ====================
function startMiniGameStage(stageData, diff) {
  const countMap = {
    easier: { match: 4, spell: 2, echo: 2 },
    normal: { match: 5, spell: 3, echo: 3 },
    harder: { match: 6, spell: 4, echo: 3 }
  };
  const cfg = countMap[diff] || countMap.normal;

  const pool = [...stageData.gameWordPool].sort(() => Math.random() - 0.5);
  const matchWords = pool.slice(0, cfg.match);
  const spellWords = pool.slice(cfg.match, cfg.match + cfg.spell);
  const echoSource = stageData.echoSentences || [
    { char: "bella", en: "Let's practice speaking English together!", zh: "我們一起練習說英文吧！" }
  ];
  const echoList = echoSource.slice(0, cfg.echo);

  renderMatchingRound(matchWords, () => {
    updateDuoProgress(2, 3, "回合 2 / 3");
    renderSpellingRound(spellWords, 0, () => {
      updateDuoProgress(3, 3, "回合 3 / 3");
      renderConchEchoRound(echoList, 0);
    });
  });
}

function renderMatchingRound(words, onComplete) {
  const gameEl = document.getElementById("game-container");
  const leftCards = [...words].sort(() => Math.random() - 0.5);
  const rightCards = [...words].sort(() => Math.random() - 0.5);

  let selectedEn = null;
  let selectedZh = null;
  let matchedCount = 0;

  gameEl.innerHTML = `
    <div class="game-header-bar">
      <span class="game-badge">回合 1 / 3：聲波字卡配對</span>
      <span style="font-size:0.84rem;font-weight:700;color:#64748b;">點左右兩邊卡片都能聽發音配對喔！</span>
    </div>
    <div class="match-grid">
      <div class="match-col" id="match-col-en">
        ${leftCards.map((w) => `<button class="match-card" data-word="${w}">🔊 ${w}</button>`).join("")}
      </div>
      <div class="match-col" id="match-col-zh">
        ${rightCards
          .map((w) => {
            const info = state.dictCache[w] || FALLBACK_DICTIONARY[w];
            const zhText = info ? info.meaning.split("、")[0] : w;
            return `<button class="match-card" data-word="${w}" data-zh="${zhText}">🗣️ ${zhText}</button>`;
          })
          .join("")}
      </div>
    </div>
  `;

  const checkMatch = () => {
    if (!selectedEn || !selectedZh) return;
    if (selectedEn.dataset.word === selectedZh.dataset.word) {
      SoundFX.playSuccess();
      selectedEn.classList.remove("selected");
      selectedZh.classList.remove("selected");
      selectedEn.classList.add("matched");
      selectedZh.classList.add("matched");
      matchedCount++;
      selectedEn = null;
      selectedZh = null;
      if (matchedCount === words.length) {
        setTimeout(onComplete, 600);
      }
    } else {
      SoundFX.playWrong();
      const a = selectedEn;
      const b = selectedZh;
      a.classList.add("wrong");
      b.classList.add("wrong");
      selectedEn = null;
      selectedZh = null;
      setTimeout(() => {
        a.classList.remove("selected", "wrong");
        b.classList.remove("selected", "wrong");
      }, 450);
    }
  };

  gameEl.querySelectorAll("#match-col-en .match-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      speakCharacterEnglish(btn.dataset.word, "bella", 0.95);
      gameEl.querySelectorAll("#match-col-en .match-card").forEach((c) => c.classList.remove("selected"));
      btn.classList.add("selected");
      selectedEn = btn;
      checkMatch();
    });
  });

  gameEl.querySelectorAll("#match-col-zh .match-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      speakChinese(btn.dataset.zh);
      gameEl.querySelectorAll("#match-col-zh .match-card").forEach((c) => c.classList.remove("selected"));
      btn.classList.add("selected");
      selectedZh = btn;
      checkMatch();
    });
  });
}

function renderSpellingRound(words, index, onComplete) {
  const gameEl = document.getElementById("game-container");
  if (index >= words.length) {
    onComplete();
    return;
  }

  const targetWord = words[index];
  const info = state.dictCache[targetWord] || FALLBACK_DICTIONARY[targetWord] || { meaning: targetWord };
  const letters = targetWord.split("");
  const scrambled = [...letters].sort(() => Math.random() - 0.5);

  let currentGuess = [];
  let wrongAttempts = 0;

  const checkAttemptResult = () => {
    if (currentGuess.length === letters.length) {
      const attempt = currentGuess.map((g) => g.char).join("");
      if (attempt === targetWord) {
        SoundFX.playSuccess();
        speakCharacterEnglish("Great job! " + targetWord, "bella", 1.0);
        setTimeout(() => renderSpellingRound(words, index + 1, onComplete), 850);
      } else {
        wrongAttempts++;
        SoundFX.playWrong();
        setTimeout(() => {
          currentGuess = currentGuess.filter((g) => g.isHint);
          renderBoard();
        }, 500);
      }
    }
  };

  const renderBoard = () => {
    const showHintBtn = wrongAttempts >= 3;

    gameEl.innerHTML = `
      <div class="game-header-bar">
        <span class="game-badge">回合 2 / 3：貝殼拼字工坊 (${index + 1}/${words.length})</span>
        <button class="btn-icon-sm" id="btn-spell-listen">🔊 再聽一次發音</button>
      </div>
      <div class="spelling-box">
        <p style="color:#64748b; font-weight:700;">聽發音並看中文提示，點擊下方字母泡泡拼出單字：</p>
        <div class="spelling-clue">「${info.meaning}」</div>
        <div class="spelling-slots">
          ${letters
            .map((_, i) => {
              const item = currentGuess[i];
              return `<div class="spell-slot ${item && item.isHint ? "hinted" : ""}">${item ? item.char : ""}</div>`;
            })
            .join("")}
        </div>
        <div class="letter-pool">
          ${scrambled
            .map((ch, idx) => {
              const used = currentGuess.some((g) => g.idx === idx);
              return `<button class="letter-bubble" data-idx="${idx}" data-ch="${ch}" ${used ? "disabled" : ""}>${ch}</button>`;
            })
            .join("")}
        </div>
        <div style="margin-top:18px; display:flex; justify-content:center; flex-wrap:wrap; gap:10px;">
          <button class="btn-icon-sm" id="btn-spell-clear">🔄 重新拼字</button>
          ${
            showHintBtn
              ? `<button class="btn-hint-shell" id="btn-spell-hint">💡 提示一個字母 (-1 🐚)</button>`
              : ""
          }
        </div>
      </div>
    `;

    document.getElementById("btn-spell-listen").addEventListener("click", () => {
      speakCharacterEnglish(targetWord, "bella", 0.88);
    });

    document.getElementById("btn-spell-clear").addEventListener("click", () => {
      SoundFX.playClick();
      currentGuess = currentGuess.filter((g) => g.isHint);
      renderBoard();
    });

    const hintBtn = document.getElementById("btn-spell-hint");
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        if (state.shells < 1) {
          showOceanModal({
            emoji: "🐚",
            title: "閃亮貝殼幣不足喔！",
            message: "目前貝殼幣數量為 0，無法兌換字母提示。完成對話關卡就能累積貝殼幣囉！",
            btnText: "我知道了"
          });
          return;
        }

        currentGuess = currentGuess.filter((g) => g.isHint);
        const nextPos = currentGuess.length;
        if (nextPos < letters.length) {
          const neededChar = letters[nextPos];
          const poolIdx = scrambled.findIndex((ch, idx) => ch === neededChar && !currentGuess.some((g) => g.idx === idx));
          if (poolIdx !== -1) {
            addShells(-1);
            SoundFX.playSuccess();
            currentGuess.push({ idx: poolIdx, char: neededChar, isHint: true });
            renderBoard();
            checkAttemptResult();
          }
        }
      });
    }

    gameEl.querySelectorAll(".letter-bubble").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        currentGuess.push({ idx: Number(btn.dataset.idx), char: btn.dataset.ch, isHint: false });
        renderBoard();
        checkAttemptResult();
      });
    });
  };

  renderBoard();
  speakCharacterEnglish(targetWord, "bella", 0.88);
}

function renderConchEchoRound(echoList, index) {
  const gameEl = document.getElementById("game-container");
  if (index >= echoList.length) {
    handleStageClearReward(state.currentStageNum, state.difficulty, () => {
      enterLevelMap(1, true);
    });
    return;
  }

  const item = echoList[index];
  const charInfo = CHARACTERS[item.char] || CHARACTERS.bella;
  const safeEn = item.en.replace(/'/g, "\'");
  const safeZh = item.zh.replace(/'/g, "\'");

  gameEl.innerHTML = `
    <div class="game-header-bar">
      <span class="game-badge">回合 3 / 3：🐚 海螺迴聲 (${index + 1}/${echoList.length})</span>
      <span style="font-size:0.84rem;font-weight:700;color:#64748b;">對著魔法海螺唸唸看，聽聽自己的回音！</span>
    </div>
    <div class="conch-box">
      <div class="conch-prompt-card">
        <div style="font-size:0.8rem;font-weight:800;color:#0ea5e9;margin-bottom:6px;">${charInfo.emoji} ${charInfo.name} 示範說：</div>
        <div class="conch-en">${item.en}</div>
        <div class="conch-zh">${item.zh}</div>
        <div style="margin-top:12px; display:flex; justify-content:center; gap:8px;">
          <button class="btn-icon-sm" onclick="speakCharacterEnglish('${safeEn}', '${item.char}', 0.95)">🔊 聽英文示範</button>
          <button class="btn-icon-sm zh-btn" onclick="speakChinese('${safeZh}')">🗣️ 聽中文</button>
        </div>
      </div>

      <button id="btn-conch-rec" class="btn-conch-record" title="點擊開始錄音">🐚</button>
      <p id="conch-status-text" style="margin-top:10px; font-weight:800; color:#be185d;">點擊魔法海螺開始說話，再點一次聽回音！</p>

      <div style="margin-top:20px;">
        <button id="btn-conch-next" class="btn-next-line">完成這句，下一題 ➔</button>
      </div>
    </div>
  `;

  speakCharacterEnglish(item.en, item.char, 0.95);

  let recorder = null;
  const recBtn = document.getElementById("btn-conch-rec");
  const statusTxt = document.getElementById("conch-status-text");

  recBtn.addEventListener("click", async () => {
    if (recorder && recorder.state === "recording") {
      recorder.stop();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusTxt.textContent = "目前瀏覽器未開啟麥克風權限，可直接按下方按鈕前進喔！";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      recorder = new MediaRecorder(stream);
      recBtn.classList.add("recording");
      statusTxt.textContent = "🔴 魔法海螺收音中... 唸完請再點一下海螺！";

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        recBtn.classList.remove("recording");
        stream.getTracks().forEach((t) => t.stop());
        statusTxt.textContent = "✨ 正在播放海螺迴聲...";
        const blob = new Blob(chunks, { type: "audio/webm" });
        const audio = new Audio(URL.createObjectURL(blob));
        audio.onended = () => {
          statusTxt.textContent = "👏 唸得真好聽！可以再試一次，或按下方繼續！";
        };
        audio.play();
      };
      recorder.start();
    } catch (e) {
      statusTxt.textContent = "請允許麥克風權限就能玩海螺迴聲囉！";
    }
  });

  document.getElementById("btn-conch-next").addEventListener("click", () => {
    SoundFX.playSuccess();
    renderConchEchoRound(echoList, index + 1);
  });
}

// ==================== 線上辭典 API ＋ 詞形還原 ＋ 原句備援 ====================
function tokenizeSentence(sentence, highlights = []) {
  return sentence
    .split(/(\s+)/)
    .map((part) => {
      const match = part.match(/^([A-Za-z'-]+)([^A-Za-z'-]*)$/);
      if (!match) return part;
      const cleanWord = match[1];
      const punctuation = match[2];
      const lower = cleanWord.toLowerCase();
      const isHighlight = highlights.includes(lower);
      return `<span class="word-token ${isHighlight ? "vocab-highlight" : ""}" data-word="${cleanWord}">${cleanWord}</span>${punctuation}`;
    })
    .join("");
}

function getRootCandidates(word) {
  const list = [word];
  if (word.endsWith("ies") && word.length > 4) list.push(word.slice(0, -3) + "y");
  if (word.endsWith("es") && word.length > 3) list.push(word.slice(0, -2));
  if (word.endsWith("s") && word.length > 2) list.push(word.slice(0, -1));
  if (word.endsWith("ing") && word.length > 4) {
    list.push(word.slice(0, -3));
    list.push(word.slice(0, -3) + "e");
  }
  if (word.endsWith("ed") && word.length > 3) {
    list.push(word.slice(0, -2));
    list.push(word.slice(0, -1));
  }
  return [...new Set(list)];
}

async function translateToTraditionalChinese(text) {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-TW&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();
    return data[0].map((item) => item[0]).join("");
  } catch (e) {
    return "";
  }
}

async function fetchDatamuseInfo(word) {
  try {
    const res = await fetch(`https://api.datamuse.com/words?sp=${encodeURIComponent(word)}&md=dp&max=1`);
    const arr = await res.json();
    if (!arr || !arr.length) return null;
    const item = arr[0];
    let ipa = "";
    let pos = "";
    if (Array.isArray(item.tags)) {
      const ipaTag = item.tags.find((t) => t.startsWith("ipa_pron:"));
      if (ipaTag) ipa = `/${ipaTag.replace("ipa_pron:", "")}/`;
    }
    if (Array.isArray(item.defs) && item.defs.length) {
      const parts = item.defs[0].split("\t");
      pos = parts[0] || "";
    }
    return { ipa, pos };
  } catch (e) {
    return null;
  }
}

async function openWordModal(rawWord) {
  SoundFX.playClick();
  const cleanKey = rawWord.toLowerCase().replace(/^'+|'+$/g, "");

  document.getElementById("dict-word").textContent = rawWord;
  document.getElementById("dict-phonetic").textContent = "查詢音標中...";
  document.getElementById("dict-pos").textContent = "...";
  document.getElementById("dict-source-badge").textContent = "🌐 連線辭典中";
  document.getElementById("dict-meaning").textContent = "正在搜尋繁體中文解釋...";
  document.getElementById("dict-example-label").textContent = "生活例句";
  document.getElementById("dict-example-en").textContent = "正在載入道地例句...";
  document.getElementById("dict-example-zh").textContent = "";
  document.getElementById("word-modal").classList.remove("hidden");

  if (state.dictCache[cleanKey]) {
    applyWordModalData(rawWord, cleanKey, state.dictCache[cleanKey], "⚡ 已快取辭典");
    return;
  }

  const candidates = getRootCandidates(cleanKey);
  let foundEntry = null;

  for (const candidate of candidates) {
    try {
      const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(candidate)}`);
      if (!dictRes.ok) continue;
      const dictData = await dictRes.json();

      let phonetic = "";
      let audioUrl = "";
      let pos = "";
      let engDef = "";
      let realExample = "";

      for (const entryObj of dictData) {
        if (!phonetic && entryObj.phonetic) phonetic = entryObj.phonetic;
        if (Array.isArray(entryObj.phonetics)) {
          for (const p of entryObj.phonetics) {
            if (!phonetic && p.text) phonetic = p.text;
            if (!audioUrl && p.audio) audioUrl = p.audio;
          }
        }
        if (Array.isArray(entryObj.meanings)) {
          for (const m of entryObj.meanings) {
            if (!pos && m.partOfSpeech) pos = m.partOfSpeech;
            if (Array.isArray(m.definitions)) {
              for (const d of m.definitions) {
                if (!engDef && d.definition) engDef = d.definition;
                if (!realExample && d.example) realExample = d.example;
              }
            }
          }
        }
      }

      foundEntry = { phonetic, audioUrl, pos, engDef, realExample };
      break;
    } catch (e) {}
  }

  let dmInfo = null;
  if (!foundEntry || !foundEntry.phonetic) {
    dmInfo = await fetchDatamuseInfo(cleanKey);
  }

  const finalPhonetic = (foundEntry && foundEntry.phonetic) || (dmInfo && dmInfo.ipa) || "";
  const finalPos = (foundEntry && foundEntry.pos) || (dmInfo && dmInfo.pos) || "word";

  let exEn = foundEntry && foundEntry.realExample ? foundEntry.realExample : "";
  let exZh = "";
  let isLessonContext = false;

  if (!exEn && lastClickedSentence) {
    exEn = lastClickedSentence.en;
    exZh = lastClickedSentence.zh;
    isLessonContext = true;
  }

  const [zhWord, zhTranslatedEx] = await Promise.all([
    translateToTraditionalChinese(cleanKey),
    exEn && !exZh ? translateToTraditionalChinese(exEn) : Promise.resolve(exZh)
  ]);

  const resultEntry = {
    phonetic: finalPhonetic || "/-/",
    pos: finalPos,
    meaning: zhWord || (foundEntry && foundEntry.engDef) || cleanKey,
    exEn: exEn || (lastClickedSentence ? lastClickedSentence.en : ""),
    exZh: zhTranslatedEx || (lastClickedSentence ? lastClickedSentence.zh : ""),
    audioUrl: (foundEntry && foundEntry.audioUrl) || "",
    isLessonContext
  };

  state.dictCache[cleanKey] = resultEntry;
  localStorage.setItem("ocean_dict_cache", JSON.stringify(state.dictCache));

  applyWordModalData(rawWord, cleanKey, resultEntry, "🌐 線上辭典");
}

function applyWordModalData(rawWord, cleanKey, entry, sourceLabel) {
  state.activeWord = { word: rawWord, key: cleanKey, ...entry };

  document.getElementById("dict-word").textContent = rawWord;
  document.getElementById("dict-phonetic").textContent = entry.phonetic;
  document.getElementById("dict-pos").textContent = entry.pos;
  document.getElementById("dict-source-badge").textContent = sourceLabel;
  document.getElementById("dict-meaning").textContent = entry.meaning;
  document.getElementById("dict-example-label").textContent = entry.isLessonContext ? "本課原句例句" : "辭典生活例句";
  document.getElementById("dict-example-en").textContent = entry.exEn;
  document.getElementById("dict-example-zh").textContent = entry.exZh;

  updateSaveButtonUI();

  if (entry.audioUrl) {
    new Audio(entry.audioUrl).play().catch(() => speakCharacterEnglish(rawWord, "bella", 0.95));
  } else {
    speakCharacterEnglish(rawWord, "bella", 0.95);
  }
}

// ==================== 雨果單字庫 ====================
function toggleSaveWord() {
  if (!state.activeWord) return;
  const existsIdx = state.savedWords.findIndex((w) => w.key === state.activeWord.key);
  if (existsIdx >= 0) {
    state.savedWords.splice(existsIdx, 1);
  } else {
    state.savedWords.unshift(state.activeWord);
  }
  localStorage.setItem("ocean_vault_words", JSON.stringify(state.savedWords));
  updateVaultBadge();
  updateSaveButtonUI();
}

function updateSaveButtonUI() {
  const btn = document.getElementById("btn-save-word");
  const isSaved = state.savedWords.some((w) => w.key === state.activeWord.key);
  if (isSaved) {
    btn.textContent = "✅ 已收錄至雨果單字庫（點擊移除）";
    btn.classList.add("saved");
  } else {
    btn.textContent = "⭐ 收藏至雨果單字庫";
    btn.classList.remove("saved");
  }
}

function updateVaultBadge() {
  el.vaultCount.textContent = state.savedWords.length;
  el.drawerVaultCount.textContent = state.savedWords.length;
}

function openVaultDrawer() {
  updateVaultBadge();
  if (state.savedWords.length === 0) {
    el.vaultList.innerHTML = `
      <div class="empty-vault">
        🦈 雨果的防水大百科目前還是空的喔！<br/>
        點擊對話中的任何英文單字並按下「收藏」，就能存到這裡隨時複習。
      </div>
    `;
  } else {
    el.vaultList.innerHTML = state.savedWords
      .map(
        (item, idx) => `
        <div class="vault-item">
          <div class="vault-item-main">
            <h4>${item.word} <small style="color:#0ea5e9;font-weight:700;">${item.phonetic}</small></h4>
            <span>${item.meaning}</span>
          </div>
          <div class="vault-item-actions">
            <button class="btn-icon-sm" onclick="speakCharacterEnglish('${item.word.replace(/'/g, "\'")}', 'bella', 0.92)">🔊</button>
            <button class="btn-icon-sm zh-btn" onclick="speakChinese('${item.meaning.replace(/'/g, "\'")}')">🗣️ 中</button>
            <button class="btn-icon-sm" onclick="removeVaultWord(${idx})">🗑️</button>
          </div>
        </div>
      `
      )
      .join("");
  }
  document.getElementById("vault-drawer").classList.remove("hidden");
}

window.removeVaultWord = function (idx) {
  SoundFX.playClick();
  state.savedWords.splice(idx, 1);
  localStorage.setItem("ocean_vault_words", JSON.stringify(state.savedWords));
  openVaultDrawer();
};

function createFallbackAvatar(charInfo) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill="${charInfo.bg}" />
    <text x="50" y="64" font-size="48" text-anchor="middle">${charInfo.emoji}</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function openProModal(title, desc) {
  document.getElementById("pro-modal-title").textContent = title;
  document.getElementById("pro-modal-desc").textContent = desc;
  document.getElementById("pro-modal").classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

// 啟動系統
init();
