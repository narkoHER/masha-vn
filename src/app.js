import { sound } from "./audio.js?v=5.9";
import { FxEngine } from "./fx.js?v=5.7";
import {
  ITEMS_CATALOG,
  CLUES_CATALOG,
  QUEENS_SPREAD_CARDS,
  MASHA_WORK_PHONE_CHATS,
  SANDBOX_ROOMS,
  countExploredSandboxGoals,
  getHotspotSequence,
  buildPostPhoneUnlockSequence
} from "../scripts/sandbox/penthouse_free_roam.js?v=5.9";
import { buildFullStoryScript } from "../scripts/story/index.js?v=5.9";

// Условная подгрузка полифилла Popover API строго по современному стандарту
let popoverReadyPromise = Promise.resolve();
if (typeof HTMLElement !== "undefined" && !Object.hasOwn(HTMLElement.prototype, "popover")) {
  popoverReadyPromise = import("https://esm.sh/@oddbird/popover-polyfill@0.6.1").catch(() => {});
}

const SAVE_KEY = "masha_vn_v2_save";
const PREFS_KEY = "masha_vn_v2_prefs";
const MASHA_PIN_CODE = "1408";

const SCRIPT = buildFullStoryScript();

// Кэш резолвинга иллюстраций (.webp / .png / .jpg) и live dev-версии для мгновенного сброса кэша
const assetCache = new Map();
const devAssetVersions = new Map();
const devNavHistory = [];
let bgApplySeq = 0;
let spriteApplySeq = 0;
let spritesApplySeq = 0;
let propApplySeq = 0;
let lastRenderRole = "";
let lastPortraitMood = "";
let lastAvatarPath = "";
let lastAvatarHiddenByGdd = false;
let lastSpritePosClass = "";
let lastSpritePosExplicit = undefined;
let lastSpeaker = "";
let lastLineText = "";

function normalizeDevGameRel(rawPath) {
  if (!rawPath) return "";
  let clean = String(rawPath).split("?")[0].trim();
  if (clean.startsWith("./")) clean = clean.slice(2);
  if (clean.startsWith("assets/")) clean = clean.slice("assets/".length);
  return clean;
}

function isStoryCgBg(bgPath) {
  return normalizeDevGameRel(bgPath).startsWith("story/");
}

const ASSET_BUILD_VERSION = "5.9";

const BLOCK_AUDIO_DEFAULTS = {
  Intro_1: { music: "rain_departure", ambience: "rain" },
  Intro_1_katya_alpha: { music: "rain_departure", ambience: "rain" },
  Intro_1_katya_vanilla: { music: "rain_departure", ambience: "rain" },
  Intro_1_after_katya: { music: "rain_departure", ambience: "rain" },
  Intro_2: { music: "moscow_dusk", ambience: "car" },
  Intro_2_fantasy_a: { music: "moscow_dusk", ambience: "car" },
  Intro_2_fantasy_b: { music: "moscow_dusk", ambience: "car" },
  Intro_2_arrive: { music: "moscow_dusk", ambience: "car" },
  Intro_3: { music: "masha_cafe_warm", ambience: "rain" },
  Intro_3_trap_pass: { music: "masha_cafe_warm", ambience: "rain" },
  Intro_3_trap_slip: { music: "masha_cafe_warm", ambience: "rain" },
  Intro_3_hug: { music: "masha_cafe_warm", ambience: "cafe" },
  Intro_3_cafe_hub: { music: "masha_cafe_warm", ambience: "cafe" },
  Intro_3_topic_veronika: { music: "masha_cafe_warm", ambience: "cafe" },
  Intro_3_topic_father: { music: "masha_cafe_warm", ambience: "cafe" },
  Intro_3_topic_job: { music: "masha_cafe_warm", ambience: "cafe" },
  Intro_3_depart: { music: "masha_cafe_warm", ambience: "cafe" },
  Intro_4: { music: "porsche_night", ambience: "rain" },
  Intro_5: { music: null, ambience: "penthouse" },
  Intro_5_sleep: { music: "masha_velvet_night", ambience: "penthouse" },
  Intro_5_awake: { music: "masha_cards_lounge", ambience: "penthouse" },
  Intro_5_cards_win: { music: "masha_cards_lounge", ambience: "penthouse" },
  Intro_5_cards_miss: { music: "masha_cards_lounge", ambience: "penthouse" },
  Intro_5_sofa_choice: { music: "masha_cards_lounge", ambience: "penthouse" },
  Intro_5_alpha: { music: "masha_cards_lounge", ambience: "penthouse" },
  Intro_5_vanilla: { music: "masha_cards_lounge", ambience: "penthouse" },
  Intro_5_end: { music: null, ambience: "penthouse" },
  Intro_6: { music: "morning_penthouse", ambience: "morning" },
  Intro_6_shower_look: { music: null, ambience: "morning" },
  Intro_6_shower_leave: { music: null, ambience: "morning" },
  Intro_6_high_loyalty: { music: "morning_penthouse", ambience: "morning" },
  Intro_6_low_loyalty: { music: null, ambience: "morning" },
  Intro_6_kitchen_finale: { music: "noir_conspiracy", ambience: "morning" },
  Ch2_1: { music: "morning_penthouse", ambience: "morning" },
  Ch2_1_alpha: { music: "morning_penthouse", ambience: "morning" },
  Ch2_1_vanilla: { music: "morning_penthouse", ambience: "morning" },
  Ch2_1_call: { music: "morning_penthouse", ambience: "morning" },
  Ch2_2: { music: "lenka_shark", ambience: "morning" },
  Ch2_2_press: { music: "lenka_shark", ambience: "morning" },
  Ch2_2_defend: { music: "lenka_shark", ambience: "morning" },
  Ch2_3: { music: "lenka_shark", ambience: "morning" },
  Ch2_4: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_boobs_offer: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_touch_chest: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_lift_top: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_lap_bulge_route: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_straddle_climax: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_dom_throat: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_dom_lap: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_ride_climax: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_ass_grab: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_ride_close: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_yielded: { music: "lenka_seduction", ambience: "morning" },
  Ch2_4_resisted: { music: "lenka_seduction", ambience: "morning" },
  Ch2_5_caught: { music: "drama_heartbreak", ambience: "morning" },
  Ch2_5_defend_alpha: { music: "drama_heartbreak", ambience: "morning" },
  Ch2_5_defend_vanilla: { music: "drama_heartbreak", ambience: "morning" },
  Ch2_6_high_trust: { music: "drama_heartbreak", ambience: "morning" },
  Ch2_6_low_trust: { music: "drama_heartbreak", ambience: "morning" },
  Ch2_6_exit: { music: "drama_heartbreak", ambience: "morning" },
  Ch3_1: { music: "moscow_dusk", ambience: "city" },
  Ch3_2: { music: "katya_park_sun", ambience: "park" },
  Ch3_2_alpha: { music: "katya_park_sun", ambience: "park" },
  Ch3_2_vanilla: { music: "katya_park_sun", ambience: "park" },
  Ch3_2_birthday: { music: "katya_park_sun", ambience: "park" },
  Ch3_2_flowers: { music: "katya_park_sun", ambience: "park" },
  Ch3_2_bold_date: { music: "katya_park_sun", ambience: "park" },
  Ch3_3: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_hands_alpha: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_hands_vanilla: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_bakery: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_wipe_lip: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_napkin: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_bun_drop: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_restroom_peek: { music: "masha_velvet_night", ambience: "park" },
  Ch3_3_restroom_tact: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_restroom_exit: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_exit_peeked: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_exit_tact: { music: "katya_park_sun", ambience: "park" },
  Ch3_3_to_pond: { music: null, ambience: "park" },
  Ch3_4: { music: "noir_conspiracy", ambience: "park" },
  Ch3_5: { music: "katya_park_sun", ambience: "city" },
  Ch4_1: { music: "masha_cafe_warm", ambience: "penthouse" },
  Ch4_1_probe: { music: "masha_cafe_warm", ambience: "penthouse" },
  Ch4_1_accept: { music: "masha_cafe_warm", ambience: "penthouse" },
  Ch4_1_guest_room: { music: "masha_cafe_warm", ambience: "penthouse" },
  Ch4_2: { music: "insomnia_pulse", ambience: "penthouse" },
  Ch4_2_fantasy_katya: { music: "katya_dream", ambience: "penthouse" },
  Ch4_2_fantasy_masha: { music: "masha_velvet_night", ambience: "penthouse" },
  Ch4_2_fantasy_lenka: { music: "lenka_seduction", ambience: "penthouse" },
  Ch4_2_finale: { music: "title_main", ambience: "penthouse" }
};

function getBlockAudioDefaults(blockId) {
  return BLOCK_AUDIO_DEFAULTS[blockId] || { music: null, ambience: "penthouse" };
}

function withDevVersion(rawPath) {
  if (!rawPath) return rawPath;
  const rel = normalizeDevGameRel(rawPath);
  const ver = devAssetVersions.get(rel);
  const base = String(rawPath).split("?")[0];
  return ver ? `${base}?dv=${ver}` : `${base}?v=${ASSET_BUILD_VERSION}`;
}

const UNKNOWN_CONTACT_AVATAR_URI =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">' +
      '<defs><radialGradient id="g" cx="35%" cy="30%" r="75%">' +
      '<stop offset="0%" stop-color="#252c40"/><stop offset="100%" stop-color="#111520"/>' +
      "</radialGradient></defs>" +
      '<rect width="128" height="128" fill="url(#g)"/>' +
      '<circle cx="64" cy="48" r="22" fill="#303952" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>' +
      '<path d="M22 122 C24 88 42 76 64 76 C86 76 104 88 106 122 Z" fill="#303952" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>' +
      '<path d="M53 41 C53 33 58 28 65 28 C72 28 76.5 32.5 76.5 38.5 C76.5 44.5 71 47.5 67 51 C64.5 53 64 55.5 64 58.5" fill="none" stroke="#f5f2eb" stroke-width="6.5" stroke-linecap="round"/>' +
      '<circle cx="64" cy="69" r="4" fill="#f5f2eb"/>' +
      "</svg>"
  ).replace(/[()]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

function isCharacterMet(charId) {
  if (charId === "masha") return Boolean(state?.flags?.masha_met);
  if (charId === "lenka") return Boolean(state?.flags?.lenka_met);
  return true;
}

function emitDevUpdate() {
  window.dispatchEvent(new CustomEvent("masha:dev-update"));
}

function pushDevHistorySnapshot() {
  if (!state.started || state.mode !== "story" || !state.blockId) return;
  const curStep = SCRIPT[state.blockId]?.[state.stepIndex];
  if (curStep && (curStep.goto || typeof curStep.branchByState === "function")) return;
  const prev = devNavHistory[devNavHistory.length - 1];
  if (prev && prev.blockId === state.blockId && prev.stepIndex === state.stepIndex) return;
  devNavHistory.push({
    mode: state.mode,
    blockId: state.blockId,
    stepIndex: state.stepIndex
  });
  if (devNavHistory.length > 160) devNavHistory.shift();
}

// Состояние сессии и UI
let prefs = loadPrefs();
let state = createInitialState("Артём");
let fxEngine = null;

let ephemeralQueue = [];
let activeChoices = null;
let lastSpokenContext = "";

let typingTimer = null;
let isTyping = false;
let fullTargetText = "";

let mcPhoneActiveTab = "scales";
let mcActiveChatId = null;
let mcExpandedClueId = null;
let mashaActiveChatId = null;
let pinBuffer = "";
let pendingPostPhoneSequence = false;
let resetConfirmArmed = false;

let toastSeq = 0;
const deferredToasts = [];

// ==================== TELEGRAM MINI APP SAFE-AREA & CLOUD SYNC ====================
const tg = window.Telegram?.WebApp || null;
let tgBackButtonBound = false;

function syncTelegramBackButton() {
  if (!tg?.BackButton) return;
  try {
    if (isAnyModalDialogOpen()) {
      tg.BackButton.show();
    } else {
      tg.BackButton.hide();
    }
  } catch {}
}

function initTelegramMiniApp() {
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
    tg.disableVerticalSwipes?.();
    tg.setHeaderColor?.("#090a0f");
    tg.setBackgroundColor?.("#090a0f");
    syncTelegramSafeAreas();
    tg.onEvent?.("safeAreaChanged", syncTelegramSafeAreas);
    tg.onEvent?.("contentSafeAreaChanged", syncTelegramSafeAreas);
    tg.onEvent?.("viewportChanged", syncTelegramSafeAreas);
    if (!tgBackButtonBound && tg.BackButton?.onClick) {
      tgBackButtonBound = true;
      tg.BackButton.onClick(() => {
        const openDialogs = Array.from(document.querySelectorAll("dialog[open]"));
        const topDialog = openDialogs[openDialogs.length - 1];
        if (topDialog) {
          sound.play("tap");
          closeModalDialog(topDialog);
        }
      });
    }
    syncTelegramBackButton();
  } catch {}
}

function syncTelegramSafeAreas() {
  if (!tg) return;
  const root = document.documentElement;
  const sa = tg.safeAreaInset || {};
  const csa = tg.contentSafeAreaInset || {};
  if (typeof sa.top === "number") root.style.setProperty("--tg-safe-area-inset-top", `${sa.top}px`);
  if (typeof sa.bottom === "number") root.style.setProperty("--tg-safe-area-inset-bottom", `${sa.bottom}px`);
  if (typeof csa.top === "number") root.style.setProperty("--tg-content-safe-area-inset-top", `${csa.top}px`);
  if (typeof csa.bottom === "number") {
    root.style.setProperty("--tg-content-safe-area-inset-bottom", `${csa.bottom}px`);
  }
}

function haptic(type = "light") {
  try {
    if (!tg?.HapticFeedback) return;
    if (type === "success" || type === "warning" || type === "error") {
      tg.HapticFeedback.notificationOccurred(type);
    } else {
      tg.HapticFeedback.impactOccurred(type);
    }
  } catch {}
}

// ==================== НАЧАЛЬНЫЙ GAMESTATE V2 И СОХРАНЕНИЯ ====================
function clampUnitVol(val, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const hasAudioV2 = Boolean(parsed.audioEngineV2);
      const next = {
        muted: hasAudioV2 && typeof parsed.muted === "boolean" ? parsed.muted : false,
        textSpeed: parsed.textSpeed === "instant" ? "instant" : "smooth",
        motionPaused: Boolean(parsed.motionPaused),
        musicVol: clampUnitVol(parsed.musicVol, 0.8),
        ambienceVol: clampUnitVol(parsed.ambienceVol, 0.75),
        sfxVol: clampUnitVol(parsed.sfxVol, 0.85),
        audioEngineV2: true
      };
      if (!hasAudioV2) {
        try {
          localStorage.setItem(PREFS_KEY, JSON.stringify(next));
        } catch {}
      }
      return next;
    }
  } catch {}
  return {
    muted: false,
    textSpeed: "smooth",
    motionPaused: false,
    musicVol: 0.8,
    ambienceVol: 0.75,
    sfxVol: 0.85,
    audioEngineV2: true
  };
}

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {}
}

function createInitialState(playerName = "Артём") {
  const cleanName = (playerName || "Артём").trim().slice(0, 20) || "Артём";
  return {
    version: 2,
    started: false,
    prologueCompleted: false,
    mode: "story", // "story" | "sandbox" | "epilogue"
    blockId: "Intro_1",
    stepIndex: 0,
    location: "ПРОХОДНАЯ ИНТЕРНАТА • 08:45",
    lastBg: "./assets/locations/orphanage/signboard_gates.webp",
    lastCam: "zoom-slow",
    lastFxShader: "rain_exterior",
    lastAmbience: "rain",
    lastAmbienceVolume: 1.0,
    lastMusic: "rain_departure",
    lastMusicVolume: 1.0,
    lastMusicFilter: "none",
    lastSprite: null,
    lastSprites: null,
    lastVideo: null,
    lastVideoMode: "loop",
    lastVideoEndBg: null,
    cardGameActive: false,
    player: {
      name: cleanName,
      alpha: 0,
      vanilla: 0,
      vector: 0
    },
    masha: {
      stars: 0,
      loyalty: 0
    },
    risk: 0,
    relations: {
      katya: 0
    },
    tutorialsSeen: {
      scales: false
    },
    phoneUnread: false,
    items: ["orphanage_referral", "father_watch"],
    clues: [],
    roomProps: {
      living_table_clue: { taken: false },
      kitchen_calla_clue: { taken: false },
      bathroom_lace_dilemma: { taken: false },
      bedroom_swing_photo: { taken: false },
      bedroom_masha_phone: { taken: false }
    },
    sandbox: {
      currentRoom: "living",
      worldTime: "rain_evening"
    },
    flags: {
      katya_warm_start: false,
      intro2_fantasy: null,
      kinship_proven: false,
      cafeTopics: {},
      touched_lace: false,
      saw_lake_photo_date: false,
      masha_phone_unlocked: false,
      masha_chats_read: {},
      intro5_branch: null,
      morning_high_loyalty: false,
      masha_met: false,
      lenka_met: false,
      ch4_fantasy_girl: null
    },
    mcChats: {
      katya: {
        id: "katya",
        title: "Катя (Интернат)",
        subtitle: "Учебный корпус • личный контакт",
        messages: [
          {
            dir: "in",
            time: "вчера, 23:14",
            text: "Соколов, только попробуй завтра уехать в город по-английски! У меня для тебя кое-что есть на память."
          }
        ]
      },
      masha: {
        id: "masha",
        title: "Маша (Старый номер)",
        subtitle: "Записан со слов соседки тёти Вали",
        messages: []
      }
    },
    backlog: [],
    toastHistory: []
  };
}

function saveGame() {
  if (!state.started) return;
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(SAVE_KEY, serialized);
    tg?.CloudStorage?.setItem?.(SAVE_KEY, serialized, () => {});
  } catch {}
  refreshTitleButtons();
}

function loadSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version === 2 && parsed.started) {
      return hydrateState(parsed);
    }
  } catch {}
  return null;
}

function hydrateState(saved) {
  const base = createInitialState(saved?.player?.name || "Артём");
  const flags = { ...base.flags, ...(saved.flags || {}) };
  if (saved?.flags?.masha_met === undefined) {
    flags.masha_met =
      saved?.mode === "sandbox" ||
      (Boolean(saved?.blockId) && !/^Intro_[12](?:_|$)/.test(String(saved.blockId)));
  }
  const blockAudio = getBlockAudioDefaults(saved?.blockId);
  const lastMusic =
    saved?.lastMusic !== undefined
      ? saved.lastMusic
      : saved?.mode === "sandbox"
        ? "penthouse_mystery"
        : blockAudio.music;
  const lastAmbience =
    saved?.lastAmbience !== undefined
      ? saved.lastAmbience
      : saved?.mode === "sandbox"
        ? "penthouse"
        : blockAudio.ambience;
  return {
    ...base,
    ...saved,
    lastMusic,
    lastAmbience,
    player: { ...base.player, ...(saved.player || {}) },
    masha: { ...base.masha, ...(saved.masha || {}) },
    relations: { ...base.relations, ...(saved.relations || {}) },
    tutorialsSeen: { ...base.tutorialsSeen, ...(saved.tutorialsSeen || {}) },
    roomProps: { ...base.roomProps, ...(saved.roomProps || {}) },
    sandbox: { ...base.sandbox, ...(saved.sandbox || {}) },
    flags,
    mcChats: saved.mcChats || base.mcChats,
    backlog: Array.isArray(saved.backlog) ? saved.backlog.slice(-45) : [],
    toastHistory: Array.isArray(saved.toastHistory) ? saved.toastHistory.slice(-35) : []
  };
}

function clearSavedGame() {
  try {
    localStorage.removeItem(SAVE_KEY);
    tg?.CloudStorage?.removeItem?.(SAVE_KEY, () => {});
  } catch {}
}

// ==================== СКЛОНЕНИЯ И УМЕНЬШИТЕЛЬНЫЕ ИМЕНА ГЕРОЯ ====================
const CUSTOM_NAME_DIMINUTIVES = {
  артём: { dim: "Тёма", dimK: "Тёмка", accShort: "Тёму" },
  артем: { dim: "Тёма", dimK: "Тёмка", accShort: "Тёму" },
  илья: { dim: "Илья", dimK: "Илюха", accShort: "Илью" },
  александр: { dim: "Саша", dimK: "Сашка", accShort: "Сашу" },
  саша: { dim: "Саша", dimK: "Сашка", accShort: "Сашу" },
  максим: { dim: "Макс", dimK: "Макс", accShort: "Макса" },
  дмитрий: { dim: "Дима", dimK: "Димка", accShort: "Диму" },
  дима: { dim: "Дима", dimK: "Димка", accShort: "Диму" },
  алексей: { dim: "Лёша", dimK: "Лёшка", accShort: "Лёшу" },
  сергей: { dim: "Серёжа", dimK: "Серёжка", accShort: "Серёжу" },
  андрей: { dim: "Андрей", dimK: "Андрюха", accShort: "Андрея" },
  никита: { dim: "Никита", dimK: "Никитка", accShort: "Никиту" },
  егор: { dim: "Егор", dimK: "Егорка", accShort: "Егора" },
  иван: { dim: "Ваня", dimK: "Ванька", accShort: "Ваню" },
  даниил: { dim: "Даня", dimK: "Данька", accShort: "Даню" },
  данил: { dim: "Даня", dimK: "Данька", accShort: "Даню" },
  роман: { dim: "Рома", dimK: "Ромка", accShort: "Рому" },
  кирилл: { dim: "Кирилл", dimK: "Кирюха", accShort: "Кирилла" },
  павел: { dim: "Паша", dimK: "Пашка", accShort: "Пашу" },
  михаил: { dim: "Миша", dimK: "Мишка", accShort: "Мишу" },
  владимир: { dim: "Вова", dimK: "Вовка", accShort: "Вову" },
  денис: { dim: "Денис", dimK: "Дэн", accShort: "Дениса" },
  антон: { dim: "Антон", dimK: "Тоха", accShort: "Антона" },
  евгений: { dim: "Женя", dimK: "Женька", accShort: "Женю" }
};

function formatText(str) {
  if (!str) return "";
  const name = state.player?.name || "Артём";
  const lower = name.toLowerCase();
  const entry = CUSTOM_NAME_DIMINUTIVES[lower];
  const dim = entry ? entry.dim : name;
  const dimK = entry ? entry.dimK : name;
  const accShort = entry ? entry.accShort : name;
  const introSelf = dimK.toLowerCase() !== lower ? `${name}. ${dimK}` : name;

  const forms = {
    mc: name,
    mc_gen: name,
    mc_dat: name,
    mc_acc: name,
    mc_ins: name,
    mc_dim: dim,
    mc_dim_k: dimK,
    mc_acc_short: accShort,
    mc_intro_self: introSelf
  };

  return str.replace(/\{(mc(?:_[a-z_]+)?)\}/g, (_, key) => forms[key] || name);
}

// ==================== ПОДГРУЗКА АССЕТОВ (.webp / .png / .jpg) ====================
function probeImage(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false);
      return;
    }
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

async function resolveAssetUrl(requestedPath) {
  if (!requestedPath) return null;
  if (assetCache.has(requestedPath)) {
    const cached = assetCache.get(requestedPath);
    return cached ? withDevVersion(cached) : null;
  }

  const candidates = [requestedPath];
  if (requestedPath.endsWith(".webp")) {
    candidates.push(requestedPath.replace(/\.webp$/, ".png"));
    candidates.push(requestedPath.replace(/\.webp$/, ".jpg"));
  }

  for (const candidate of candidates) {
    // eslint-disable-next-line no-await-in-loop
    const ok = await probeImage(withDevVersion(candidate));
    if (ok) {
      assetCache.set(requestedPath, candidate);
      return withDevVersion(candidate);
    }
  }

  assetCache.set(requestedPath, null);
  return null;
}

function initOptionalV2Assets() {}

// ==================== DOM ССЫЛКИ ====================
const dom = {
  appRoot: document.getElementById("appRoot"),
  titleScreen: document.getElementById("titleScreen"),
  titleCoverVideo: document.getElementById("titleCoverVideo"),
  gameScreen: document.getElementById("gameScreen"),

  titleSoundBtn: document.getElementById("titleSoundBtn"),
  gameSoundBtn: document.getElementById("gameSoundBtn"),
  btnContinue: document.getElementById("btnContinue"),
  continueMeta: document.getElementById("continueMeta"),
  titleSecondaryRow: document.getElementById("titleSecondaryRow"),
  btnOpenEpisodes: document.getElementById("btnOpenEpisodes"),
  btnNewGame: document.getElementById("btnNewGame"),

  hudLocationBadge: document.getElementById("hudLocationBadge"),
  btnMcPhone: document.getElementById("btnMcPhone"),
  phoneUnreadDot: document.getElementById("phoneUnreadDot"),
  btnMenu: document.getElementById("btnMenu"),

  stageViewport: document.getElementById("stageViewport"),
  stageBgBack: document.getElementById("stageBgBack"),
  stageBg: document.getElementById("stageBg"),
  stageVideo: document.getElementById("stageVideo"),
  stagePlaceholder: document.getElementById("stagePlaceholder"),
  stagePlaceholderLabel: document.getElementById("stagePlaceholderLabel"),
  roomPropsLayer: document.getElementById("roomPropsLayer"),
  stageSprite: document.getElementById("stageSprite"),
  stageSpriteLeft: document.getElementById("stageSpriteLeft"),
  stageSpriteRight: document.getElementById("stageSpriteRight"),
  fxCanvas: document.getElementById("fxCanvas"),

  propCardOverlay: document.getElementById("propCardOverlay"),
  propCardImg: document.getElementById("propCardImg"),

  incomingMsgOverlay: document.getElementById("incomingMsgOverlay"),
  incomingMsgMeta: document.getElementById("incomingMsgMeta"),
  incomingMsgSender: document.getElementById("incomingMsgSender"),
  incomingMsgBody: document.getElementById("incomingMsgBody"),

  hotspotLayer: document.getElementById("hotspotLayer"),
  queensSpreadOverlay: document.getElementById("queensSpreadOverlay"),
  queensSpreadKicker: document.getElementById("queensSpreadKicker"),
  queensSpreadTitle: document.getElementById("queensSpreadTitle"),
  queensSpreadHint: document.getElementById("queensSpreadHint"),
  queensCardsBoard: document.getElementById("queensCardsBoard"),
  btnQueensAction: document.getElementById("btnQueensAction"),
  cleanFrameHint: document.getElementById("cleanFrameHint"),

  epilogueBar: document.getElementById("epilogueBar"),
  btnReopenEnding: document.getElementById("btnReopenEnding"),
  btnEpilogueSandbox: document.getElementById("btnEpilogueSandbox"),
  btnEpilogueRestart: document.getElementById("btnEpilogueRestart"),

  vnBottomPanel: document.getElementById("vnBottomPanel"),
  choiceWrap: document.getElementById("choiceWrap"),
  choiceContextQuote: document.getElementById("choiceContextQuote"),
  choicePanel: document.getElementById("choicePanel"),

  dialogueBox: document.getElementById("dialogueBox"),
  speakerRow: document.getElementById("speakerRow"),
  speakerAvatarWrap: document.getElementById("speakerAvatarWrap"),
  speakerAvatarSprite: document.getElementById("speakerAvatarSprite"),
  speakerAvatarFallback: document.getElementById("speakerAvatarFallback"),
  speakerAccentBar: document.getElementById("speakerAccentBar"),
  speakerName: document.getElementById("speakerName"),
  btnDialogueHistory: document.getElementById("btnDialogueHistory"),
  btnDialogueClean: document.getElementById("btnDialogueClean"),
  dialogueText: document.getElementById("dialogueText"),

  roomNav: document.getElementById("roomNav"),
  sandboxProgressPill: document.getElementById("sandboxProgressPill"),
  roomTabs: document.getElementById("roomTabs"),

  // Модальные окна и нижние шторки
  nameDialog: document.getElementById("nameDialog"),
  nameForm: document.getElementById("nameForm"),
  playerNameInput: document.getElementById("playerNameInput"),

  episodesDialog: document.getElementById("episodesDialog"),

  mcPhoneDialog: document.getElementById("mcPhoneDialog"),
  mcPhoneClock: document.getElementById("mcPhoneClock"),
  mcPhoneBody: document.getElementById("mcPhoneBody"),

  mashaPhoneDialog: document.getElementById("mashaPhoneDialog"),
  mashaLockScreen: document.getElementById("mashaLockScreen"),
  mashaPinDots: document.getElementById("mashaPinDots"),
  mashaPinHint: document.getElementById("mashaPinHint"),
  mashaPinPad: document.getElementById("mashaPinPad"),
  mashaUnlockedScreen: document.getElementById("mashaUnlockedScreen"),
  btnMashaChatBack: document.getElementById("btnMashaChatBack"),
  mashaHeaderTitle: document.getElementById("mashaHeaderTitle"),
  mashaMessengerBody: document.getElementById("mashaMessengerBody"),

  confirmSleepDialog: document.getElementById("confirmSleepDialog"),
  confirmSleepSummary: document.getElementById("confirmSleepSummary"),
  btnConfirmSleepNow: document.getElementById("btnConfirmSleepNow"),

  systemMenuDialog: document.getElementById("systemMenuDialog"),
  menuHistoryPane: document.getElementById("menuHistoryPane"),
  menuSettingsPane: document.getElementById("menuSettingsPane"),
  backlogList: document.getElementById("backlogList"),
  btnMenuSoundToggle: document.getElementById("btnMenuSoundToggle"),
  audioMixerGroup: document.getElementById("audioMixerGroup"),
  sliderMusicVol: document.getElementById("sliderMusicVol"),
  valMusicVol: document.getElementById("valMusicVol"),
  sliderAmbienceVol: document.getElementById("sliderAmbienceVol"),
  valAmbienceVol: document.getElementById("valAmbienceVol"),
  sliderSfxVol: document.getElementById("sliderSfxVol"),
  valSfxVol: document.getElementById("valSfxVol"),
  btnTextSpeedToggle: document.getElementById("btnTextSpeedToggle"),
  btnMenuMotionToggle: document.getElementById("btnMenuMotionToggle"),
  btnMenuEpisodes: document.getElementById("btnMenuEpisodes"),
  btnReturnTitle: document.getElementById("btnReturnTitle"),
  btnResetProgressMenu: document.getElementById("btnResetProgressMenu"),

  endingDialog: document.getElementById("endingDialog"),
  endingSummaryBody: document.getElementById("endingSummaryBody"),
  btnEndingOpenPhone: document.getElementById("btnEndingOpenPhone"),
  btnEndingReplaySandbox: document.getElementById("btnEndingReplaySandbox"),
  btnEndingRestart: document.getElementById("btnEndingRestart"),

  toastRegion: document.getElementById("toastRegion"),
  srAnnouncer: document.getElementById("srAnnouncer")
};

// ==================== TOP-LAYER EXIT FALLBACK + MODAL DIALOG HELPERS ====================
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

async function closeTopLayer(element, closeFn) {
  if (!element) return;
  if (!supportsTopLayerExit()) {
    if (element.hasAttribute("data-closing")) return;
    element.setAttribute("data-closing", "");
    const animations = element.getAnimations?.({ subtree: true }) || [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 2000))
      ]);
    }
    if (!element.hasAttribute("data-closing")) return;
    element.removeAttribute("data-closing");
  }
  closeFn();
}

function isAnyModalDialogOpen() {
  return Boolean(document.querySelector("dialog[open]"));
}

function openModalDialog(dialogEl) {
  if (!dialogEl || dialogEl.open) return;
  dialogEl.removeAttribute("data-closing");
  dialogEl.showModal();
  syncTelegramBackButton();
}

function closeModalDialog(dialogEl) {
  if (!dialogEl || !dialogEl.open) return;
  closeTopLayer(dialogEl, () => {
    if (dialogEl.open) dialogEl.close();
  });
}

function setupDialogs() {
  const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;
  const allDialogs = document.querySelectorAll("dialog.vn-dialog");
  const isOutsideDialog = (e, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  allDialogs.forEach((dialog) => {
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeModalDialog(dialog);
    });

    // Fallback light-dismiss для браузеров без нативной поддержки closedby="any"
    if (!supportsClosedBy && dialog.getAttribute("closedby") === "any") {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (event) => {
        pressedOutside = isOutsideDialog(event, dialog);
      });
      dialog.addEventListener("pointerup", (event) => {
        if (pressedOutside && isOutsideDialog(event, dialog)) {
          closeModalDialog(dialog);
        }
        pressedOutside = false;
      });
    }

    dialog.addEventListener("close", () => {
      resetConfirmArmed = false;
      if (dom.btnResetProgressMenu) {
        dom.btnResetProgressMenu.textContent = "Сбросить сохранение и начать с нуля";
      }

      if (dialog === dom.mashaPhoneDialog && pendingPostPhoneSequence) {
        pendingPostPhoneSequence = false;
        renderSandboxRoom(state.sandbox.currentRoom);
        startEphemeralSequence(buildPostPhoneUnlockSequence());
      }

      syncTelegramBackButton();

      if (!isAnyModalDialogOpen()) {
        setTimeout(flushDeferredToasts, 140);
      }
    });
  });

  document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-close-dialog");
      const targetDialog = document.getElementById(targetId);
      sound.play("tap");
      closeModalDialog(targetDialog);
    });
  });
}

// ==================== POPOVER="MANUAL" TOAST SYSTEM ====================
function announceForScreenReader(text) {
  if (!text) return;
  if (typeof document.ariaNotify === "function") {
    try {
      document.ariaNotify(text, { interrupt: "none" });
      return;
    } catch {}
  }
  if (dom.srAnnouncer) {
    dom.srAnnouncer.textContent = "";
    requestAnimationFrame(() => {
      dom.srAnnouncer.textContent = text;
    });
  }
}

function logToastHistory(message) {
  const timeMatch = (state.location || "").match(/\d{2}:\d{2}/);
  const stamp = timeMatch ? timeMatch[0] : "Сцена";
  state.toastHistory.unshift({ text: message, time: stamp });
  if (state.toastHistory.length > 35) {
    state.toastHistory.length = 35;
  }
}

function enqueueToast(message, tone = "gold") {
  if (!message) return;
  logToastHistory(message);

  // Подавляем показ тостов в фоне, пока открыт модальный <dialog>
  if (isAnyModalDialogOpen()) {
    deferredToasts.push({ message, tone });
    return;
  }

  renderPopoverToast(message, tone);
}

function flushDeferredToasts() {
  if (isAnyModalDialogOpen() || deferredToasts.length === 0) return;
  const batch = deferredToasts.splice(0, deferredToasts.length);
  batch.forEach((item, idx) => {
    setTimeout(() => {
      if (isAnyModalDialogOpen()) {
        deferredToasts.push(item);
      } else {
        renderPopoverToast(item.message, item.tone);
      }
    }, idx * 240);
  });
}

function layoutActiveToasts() {
  if (!dom.toastRegion) return;
  const active = dom.toastRegion.querySelectorAll(".vn-toast[popover]:not([data-closing])");
  active.forEach((el, idx) => {
    el.style.setProperty("--toast-idx", String(idx));
  });
}

async function renderPopoverToast(message) {
  if (!dom.toastRegion) return;
  await popoverReadyPromise;

  // Ограничиваем одновременно до 3 компактных тостов
  const active = dom.toastRegion.querySelectorAll(".vn-toast:not([data-closing])");
  if (active.length >= 3) {
    dismissToastElement(active[0]);
  }

  toastSeq += 1;
  const toastId = `vnToastItem_${toastSeq}`;

  const toastEl = document.createElement("div");
  toastEl.id = toastId;
  toastEl.className = "vn-toast";
  toastEl.setAttribute("role", "status");

  const labelSpan = document.createElement("span");
  labelSpan.className = "vn-toast-label";

  const dotSpan = document.createElement("span");
  dotSpan.className = "vn-toast-dot";
  dotSpan.setAttribute("aria-hidden", "true");

  const textSpan = document.createElement("span");
  textSpan.textContent = message;

  labelSpan.append(dotSpan, textSpan);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "vn-toast-close";
  closeBtn.setAttribute("aria-label", "Скрыть уведомление");
  closeBtn.innerHTML = `
    <svg class="icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  `;

  toastEl.append(labelSpan, closeBtn);
  dom.toastRegion.appendChild(toastEl);

  let usedPopover = false;
  if (typeof toastEl.showPopover === "function") {
    try {
      toastEl.setAttribute("popover", "manual");
      closeBtn.setAttribute("popovertarget", toastId);
      closeBtn.setAttribute("popovertargetaction", "hide");
      toastEl.showPopover();
      usedPopover = true;
    } catch {
      toastEl.removeAttribute("popover");
      closeBtn.removeAttribute("popovertarget");
      closeBtn.removeAttribute("popovertargetaction");
    }
  }

  if (usedPopover) {
    layoutActiveToasts();
  } else {
    toastEl.classList.add("is-fallback-toast");
    requestAnimationFrame(() => {
      toastEl.classList.add("is-open");
    });
  }

  announceForScreenReader(message);

  let timerId = null;
  const startTimer = () => {
    clearTimeout(timerId);
    timerId = setTimeout(() => dismissToastElement(toastEl), 3400);
  };
  const pauseTimer = () => clearTimeout(timerId);

  toastEl.addEventListener("pointerenter", pauseTimer);
  toastEl.addEventListener("pointerleave", startTimer);
  toastEl.addEventListener("focusin", pauseTimer);
  toastEl.addEventListener("focusout", startTimer);

  closeBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    clearTimeout(timerId);
    dismissToastElement(toastEl);
  });

  startTimer();
}

function restoreFocusFromToast(toastEl) {
  if (!toastEl?.contains(document.activeElement)) return;
  const remainingCloseBtns = Array.from(
    dom.toastRegion?.querySelectorAll(".vn-toast:not([data-closing]) .vn-toast-close") || []
  ).filter((btn) => !toastEl.contains(btn));
  if (remainingCloseBtns.length > 0) {
    remainingCloseBtns[remainingCloseBtns.length - 1].focus({ preventScroll: true });
    return;
  }
  if (dom.dialogueBox && !dom.dialogueBox.hidden) {
    dom.dialogueBox.focus({ preventScroll: true });
  } else {
    dom.btnMcPhone?.focus({ preventScroll: true });
  }
}

function dismissToastElement(toastEl) {
  if (!toastEl || !toastEl.isConnected || toastEl.hasAttribute("data-closing")) return;
  restoreFocusFromToast(toastEl);

  if (toastEl.hasAttribute("popover") && typeof toastEl.hidePopover === "function") {
    closeTopLayer(toastEl, () => {
      try {
        if (toastEl.matches(":popover-open")) {
          toastEl.hidePopover();
        }
      } catch {}
      toastEl.remove();
      layoutActiveToasts();
    });
    layoutActiveToasts();
    return;
  }

  toastEl.setAttribute("data-closing", "");
  toastEl.classList.remove("is-open");
  setTimeout(() => {
    toastEl.remove();
  }, 220);
}

// ==================== SCRIPT API (ДЛЯ STORY.JS И SANDBOX.JS) ====================
function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function setPhoneUnread(flag) {
  state.phoneUnread = Boolean(flag);
  dom.phoneUnreadDot.hidden = !state.phoneUnread;
}

const scriptApi = {
  addItem(itemId) {
    if (!itemId || !ITEMS_CATALOG[itemId]) return;
    if (!state.items.includes(itemId)) {
      state.items.push(itemId);
      setPhoneUnread(true);
    }
  },

  addClue(clueId, opts = {}) {
    if (!clueId || !CLUES_CATALOG[clueId]) return;
    if (!state.clues.includes(clueId)) {
      state.clues.push(clueId);
      setPhoneUnread(true);
      if (!opts.silent) {
        sound.play("notify");
        enqueueToast(`Зацепка: ${CLUES_CATALOG[clueId].title}`);
      }
    }
  },

  markPropTaken(propKey) {
    if (!propKey) return;
    state.roomProps[propKey] = { taken: true };
    const marker = dom.roomPropsLayer.querySelector(`[data-prop-key="${propKey}"]`);
    if (marker) {
      marker.classList.add("is-taken");
    }
  },

  changeStats(deltas = {}, toastMessages = [], opts = {}) {
    if (typeof deltas.alpha === "number") {
      state.player.alpha = Math.max(0, state.player.alpha + deltas.alpha);
    }
    if (typeof deltas.vanilla === "number") {
      state.player.vanilla = Math.max(0, state.player.vanilla + deltas.vanilla);
    }
    state.player.vector = clamp(state.player.alpha - state.player.vanilla, -10, 10);

    if (typeof deltas.loyalty === "number") {
      state.masha.loyalty = clamp(state.masha.loyalty + deltas.loyalty, -5, 12);
    }
    if (typeof deltas.risk === "number") {
      state.risk = clamp(state.risk + deltas.risk, 0, 15);
    }
    if (typeof deltas.katya === "number") {
      state.relations.katya = clamp(state.relations.katya + deltas.katya, 0, 10);
    }

    setPhoneUnread(true);

    // Короткий ненавязчивый тост при первом изменении статов вместо тяжёлого окна обучения
    if (!state.tutorialsSeen.scales || (opts.triggerOnboarding && !state.tutorialsSeen.scales)) {
      state.tutorialsSeen.scales = true;
      enqueueToast("Выбор влияет на характер и отношения • См. смартфон");
    }

    toastMessages.forEach((msg) => enqueueToast(msg));
  },

  toast(message, tone = "gold") {
    enqueueToast(message, tone);
  },

  music(trackId, opts = {}) {
    state.lastMusic = trackId || null;
    state.lastMusicVolume = typeof opts?.volume === "number" ? opts.volume : 1.0;
    state.lastMusicFilter = opts?.filter || "none";
    sound.setMusic(trackId, opts);
  },

  stopMusic(fadeOut = 2.0) {
    state.lastMusic = null;
    state.lastMusicVolume = 1.0;
    state.lastMusicFilter = "none";
    sound.stopMusic(fadeOut);
  },

  duckMusic(level = 0.35, delay = 1.5) {
    state.lastMusicVolume = level;
    sound.setMusicDuck(level, delay);
  },

  ambience(presetId, opts = {}) {
    state.lastAmbience = presetId || null;
    state.lastAmbienceVolume = typeof opts?.volume === "number" ? opts.volume : 1.0;
    sound.setAmbience(presetId, opts);
  },

  fx(sfxName) {
    if (sfxName) sound.play(sfxName);
  },

  pushMcMessage(contactId, messageObj) {
    if (!state.mcChats[contactId]) return;
    state.mcChats[contactId].messages.push(messageObj);
    setPhoneUnread(true);
  }
};

// ==================== ЗВУК И КНОПКИ АУДИО (3-КАНАЛЬНЫЙ МИКШЕР AMNESIA) ====================
function syncSoundUi() {
  const isUnmuted = !sound.muted;
  const pressedVal = isUnmuted ? "true" : "false";
  const label = isUnmuted ? "Выключить звук" : "Включить звук";

  [dom.titleSoundBtn, dom.gameSoundBtn].forEach((btn) => {
    if (!btn) return;
    btn.setAttribute("aria-pressed", pressedVal);
    btn.setAttribute("aria-label", label);
  });

  if (dom.btnMenuSoundToggle) {
    dom.btnMenuSoundToggle.textContent = isUnmuted ? "Включён" : "Выключен";
  }

  dom.audioMixerGroup?.classList.toggle("is-muted", !isUnmuted);

  const mPct = Math.round((prefs.musicVol ?? 0.8) * 100);
  const aPct = Math.round((prefs.ambienceVol ?? 0.75) * 100);
  const sPct = Math.round((prefs.sfxVol ?? 0.85) * 100);

  if (dom.sliderMusicVol) dom.sliderMusicVol.value = String(mPct);
  if (dom.valMusicVol) dom.valMusicVol.textContent = `${mPct}%`;
  if (dom.sliderAmbienceVol) dom.sliderAmbienceVol.value = String(aPct);
  if (dom.valAmbienceVol) dom.valAmbienceVol.textContent = `${aPct}%`;
  if (dom.sliderSfxVol) dom.sliderSfxVol.value = String(sPct);
  if (dom.valSfxVol) dom.valSfxVol.textContent = `${sPct}%`;
}

function resumeCurrentScreenAudio() {
  if (!dom.gameScreen?.classList.contains("active")) {
    sound.stopAmbience(1.0);
    sound.setMusic("title_main", { fadeIn: 2.2, fadeOut: 1.5, volume: 0.9 });
    return;
  }

  if (state.mode === "epilogue" || state.prologueCompleted) {
    sound.stopAmbience(1.0);
    sound.setMusic("title_main", { fadeIn: 2.5, fadeOut: 2.0, volume: 0.85 });
    return;
  }

  if (state.lastMusic) {
    sound.setMusic(state.lastMusic, {
      fadeIn: 2.0,
      fadeOut: 1.5,
      volume: state.lastMusicVolume ?? 1.0,
      filter: state.lastMusicFilter || "none"
    });
  }
  if (state.lastAmbience) {
    sound.setAmbience(state.lastAmbience, {
      fadeIn: 1.2,
      fadeOut: 1.0,
      volume: state.lastAmbienceVolume ?? 1.0
    });
  }
}

function bindSoundUnlock() {
  const onFirstGesture = (e) => {
    if (e?.target?.closest?.("#titleSoundBtn, #gameSoundBtn, #btnMenuSoundToggle")) return;
    sound.unlock();
    if (!sound.muted && !sound.currentMusic) {
      resumeCurrentScreenAudio();
    }
    if (sound.unlocked && (!sound.ctx || sound.ctx.state === "running")) {
      document.removeEventListener("pointerdown", onFirstGesture, true);
      document.removeEventListener("touchend", onFirstGesture, true);
      document.removeEventListener("click", onFirstGesture, true);
      document.removeEventListener("keydown", onFirstGesture, true);
    }
  };
  document.addEventListener("pointerdown", onFirstGesture, { capture: true, passive: true });
  document.addEventListener("touchend", onFirstGesture, { capture: true, passive: true });
  document.addEventListener("click", onFirstGesture, { capture: true, passive: true });
  document.addEventListener("keydown", onFirstGesture, { capture: true, passive: true });
}

function toggleGlobalSound(e) {
  e?.stopPropagation?.();
  const nowMuted = sound.toggleMute();
  prefs.muted = nowMuted;
  savePrefs();
  syncSoundUi();

  if (!nowMuted) {
    if (!sound.currentMusic && !sound.currentAmbience) {
      resumeCurrentScreenAudio();
    }
    sound.play("tap");
  }
  haptic("light");
}

// ==================== УПРАВЛЕНИЕ АНИМАЦИЕЙ СЦЕН И РЕЖИМОМ «ЧИСТЫЙ КАДР» ====================
function isMotionDisabled() {
  return Boolean(
    prefs.motionPaused || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
  );
}

function syncMotionUi() {
  const paused = Boolean(prefs.motionPaused);
  dom.appRoot?.classList.toggle("motion-paused", paused);

  if (dom.btnMenuMotionToggle) {
    dom.btnMenuMotionToggle.textContent = paused ? "На паузе" : "Активна";
  }

  fxEngine?.setPaused(paused);
  syncTitleVideoPlayback();
  syncStageVideoPlayback();
}

/**
 * Syncs title background loop video with active screen and motion settings.
 */
function syncTitleVideoPlayback() {
  const vid = dom.titleCoverVideo;
  if (!vid) return;

  const shouldPlay =
    Boolean(dom.titleScreen?.classList.contains("active")) &&
    !isMotionDisabled() &&
    !vid.closest(".title-media-wrap")?.classList.contains("video-fallback");

  if (!shouldPlay) {
    try {
      vid.pause();
    } catch {}
    vid.classList.remove("is-ready");
    return;
  }

  vid.muted = true;
  vid.loop = true;
  vid.playsInline = true;
  if (vid.readyState >= 2) {
    vid.classList.add("is-ready");
  }
  vid.play().catch(() => {});
}

/**
 * Wires title background video reveal, error fallback, and strict WebView autoplay unlock.
 */
function setupTitleCoverVideo() {
  const vid = dom.titleCoverVideo;
  if (!vid) return;

  const revealIfAllowed = () => {
    if (dom.titleScreen?.classList.contains("active") && !isMotionDisabled()) {
      vid.classList.add("is-ready");
    }
  };

  vid.addEventListener("loadeddata", revealIfAllowed);
  vid.addEventListener("playing", revealIfAllowed);
  vid.addEventListener("error", () => {
    vid.classList.remove("is-ready");
    vid.closest(".title-media-wrap")?.classList.add("video-fallback");
  });

  // Strict mobile WebViews may block unmuted/initial autoplay before first gesture.
  dom.titleScreen?.addEventListener(
    "pointerdown",
    () => {
      if (dom.titleScreen?.classList.contains("active") && !isMotionDisabled() && vid.paused) {
        vid.muted = true;
        vid.play().catch(() => {});
      }
    },
    { passive: true }
  );
}

function toggleMotionPaused() {
  prefs.motionPaused = !prefs.motionPaused;
  savePrefs();
  sound.play("tap");
  haptic("light");
  syncMotionUi();
}

function setCleanFrame(active) {
  dom.appRoot?.classList.toggle("clean-frame", active);
  if (dom.btnDialogueClean) {
    dom.btnDialogueClean.setAttribute("aria-pressed", active ? "true" : "false");
  }
  if (dom.cleanFrameHint) {
    dom.cleanFrameHint.hidden = !active;
  }
}

// ==================== ВИЗУАЛЬНАЯ СЦЕНА (ФОН, ВИДЕО KLING 2.5, КАМЕРА, СПРАЙТ) ====================
let currentDisplayedBgUrl = "";
let currentDisplayedBgPath = "";
let currentDisplayedVideoUrl = "";
let currentRequestedBgPath = "";
let activeBgTransition = { seq: 0, promise: Promise.resolve(), resolve: () => {} };

function isSameLocationVariant(prevBgPath, nextBgPath) {
  if (!prevBgPath || !nextBgPath) return false;
  if (isStoryCgBg(prevBgPath) || isStoryCgBg(nextBgPath)) return false;
  const prevRel = normalizeDevGameRel(prevBgPath);
  const nextRel = normalizeDevGameRel(nextBgPath);
  if (prevRel === nextRel) return true;
  return (
    prevRel.includes("locations/malaya_bronnaya/cafe_booth") &&
    nextRel.includes("locations/malaya_bronnaya/cafe_booth")
  );
}

function preloadAndDecodeUrl(url, timeoutMs = 650) {
  if (!url) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, timeoutMs);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(done);
      } else {
        done();
      }
    };
    img.onerror = done;
    img.src = url;
    if (img.complete) {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(done);
      } else {
        done();
      }
    }
  });
}

function waitForElementOpacityTransition(el, fallbackMs = 420) {
  if (!el) return Promise.resolve();
  const cs = getComputedStyle(el);
  const durStr = String(cs.transitionDuration || "0s").split(",")[0].trim();
  const durMs = durStr.endsWith("ms") ? parseFloat(durStr) : (parseFloat(durStr) || 0) * 1000;
  if (!durMs || durMs <= 0) {
    return Promise.resolve();
  }
  const maxWait = Math.max(80, Math.min(fallbackMs, Math.ceil(durMs) + 45));
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      el.removeEventListener("transitionend", onEnd);
      el.removeEventListener("transitioncancel", onEnd);
      resolve();
    };
    const onEnd = (e) => {
      if (e.target === el && e.propertyName === "opacity") {
        done();
      }
    };
    el.addEventListener("transitionend", onEnd);
    el.addEventListener("transitioncancel", onEnd);
    const timer = setTimeout(done, maxWait);
    if (typeof el.getAnimations === "function") {
      requestAnimationFrame(() => {
        if (settled) return;
        const opacityAnims = el.getAnimations().filter((a) => a.transitionProperty === "opacity");
        if (opacityAnims.length > 0) {
          Promise.allSettled(opacityAnims.map((a) => a.finished)).finally(done);
        }
      });
    }
  });
}

function revealSpriteEl(imgEl, resolvedUrl, wasHidden, onLoaded) {
  if (!imgEl || !resolvedUrl) return;
  imgEl.onload = onLoaded || null;
  if (wasHidden) {
    imgEl.classList.add("is-entering");
    imgEl.src = resolvedUrl;
    imgEl.hidden = false;
    void imgEl.offsetWidth;
    requestAnimationFrame(() => {
      if (!imgEl.hidden) imgEl.classList.remove("is-entering");
    });
  } else {
    imgEl.classList.remove("is-entering");
    imgEl.src = resolvedUrl;
    imgEl.hidden = false;
  }
}

function stopStageVideoDom() {
  if (!dom.stageVideo) return;
  try {
    dom.stageVideo.pause();
  } catch {}
  dom.stageVideo.classList.remove("is-ready", "is-oneshot");
  dom.stageVideo.hidden = true;
  dom.stageVideo.removeAttribute("src");
  currentDisplayedVideoUrl = "";
}

function syncStageVideoPlayback() {
  if (!dom.stageVideo) return;
  const rawVideo = state.lastVideo;
  if (!rawVideo || !dom.gameScreen.classList.contains("active") || state.mode !== "story") {
    stopStageVideoDom();
    return;
  }

  if (isMotionDisabled()) {
    try {
      dom.stageVideo.pause();
    } catch {}
    dom.stageVideo.classList.remove("is-ready");
    dom.stageVideo.hidden = true;
    if (state.lastVideoEndBg && currentRequestedBgPath !== state.lastVideoEndBg) {
      applyStageBackground(state.lastVideoEndBg, state.lastCam || "none", { preserveStateBg: true });
    }
    return;
  }

  if (state.lastVideoEndBg && state.lastBg && currentRequestedBgPath !== state.lastBg) {
    applyStageBackground(state.lastBg, state.lastCam || "none");
  }

  const activeVideo = withDevVersion(rawVideo);
  const isOnce = state.lastVideoMode === "once";
  dom.stageVideo.classList.toggle("is-oneshot", isOnce);
  dom.stageVideo.preload = "auto";

  const posterUrl = withDevVersion(state.lastBg) || currentDisplayedBgUrl;
  if (posterUrl) {
    dom.stageVideo.poster = posterUrl;
  }

  const isNewVideo = currentDisplayedVideoUrl !== activeVideo;
  if (isNewVideo) {
    try {
      dom.stageVideo.pause();
    } catch {}
    dom.stageVideo.classList.remove("is-ready");
    dom.stageVideo.src = activeVideo;
    currentDisplayedVideoUrl = activeVideo;
    dom.stageVideo.load();
    try {
      dom.stageVideo.currentTime = 0;
    } catch {}
    dom.stageVideo.addEventListener(
      "loadedmetadata",
      () => {
        if (currentDisplayedVideoUrl === activeVideo && dom.stageVideo.currentTime > 0.04) {
          try {
            dom.stageVideo.currentTime = 0;
          } catch {}
        }
      },
      { once: true }
    );
  }

  dom.stageVideo.loop = !isOnce;
  dom.stageVideo.muted = true;
  dom.stageVideo.defaultMuted = true;
  dom.stageVideo.hidden = false;

  let revealed = false;
  const markReady = () => {
    if (revealed) return;
    if (!isMotionDisabled() && currentDisplayedVideoUrl === activeVideo && dom.stageVideo.readyState >= 2) {
      revealed = true;
      const wasReady = dom.stageVideo.classList.contains("is-ready");
      dom.stageVideo.classList.add("is-ready");
      if (!wasReady) emitDevUpdate();
    }
  };
  if (dom.stageVideo.readyState >= 2 && (!isNewVideo || dom.stageVideo.currentTime <= 0.04)) {
    markReady();
  } else {
    dom.stageVideo.addEventListener("loadeddata", markReady, { once: true });
    dom.stageVideo.addEventListener("playing", markReady, { once: true });
  }
  // Для one-shot сцен (объятия, переворот телефона и т.д.) не перезапускаем с нуля, если ролик уже застыл на финальном кадре
  if (!isOnce || isNewVideo || !dom.stageVideo.ended) {
    dom.stageVideo.play?.().catch(() => {});
  }
}

function applyStageVideo(videoPath, videoMode = "loop") {
  state.lastVideo = videoPath || null;
  state.lastVideoMode = videoMode || "loop";
  syncStageVideoPlayback();
}

async function applyStageBackground(bgPath, camMode = "none", opts = {}) {
  if (!bgPath) return;
  const reqSeq = ++bgApplySeq;
  currentRequestedBgPath = bgPath;
  if (!opts.preserveStateBg) {
    state.lastBg = bgPath;
  }
  state.lastCam = camMode || "none";
  const cgCheckBg = opts.preserveStateBg ? state.lastBg || bgPath : bgPath;
  const prevRel = normalizeDevGameRel(currentDisplayedBgPath);
  const nextRel = normalizeDevGameRel(bgPath);
  const isRealBgChange = Boolean(currentDisplayedBgUrl) && Boolean(nextRel) && prevRel !== nextRel;
  const needsSpriteGate = isRealBgChange && !isSameLocationVariant(currentDisplayedBgPath, bgPath);

  const prevResolve = activeBgTransition.resolve;
  if (isStoryCgBg(cgCheckBg)) {
    if (state.lastSprite || !dom.stageSprite.hidden) {
      applyStageSprite(null);
    }
    if (state.lastSprites || !dom.stageSpriteLeft?.hidden || !dom.stageSpriteRight?.hidden) {
      applyStageSprites(null);
    }
  } else if (needsSpriteGate) {
    // Прячем старый спрайт сразу при смене фона/CG, не сбрасывая целевое состояние следующего шага
    clearSingleSpriteDom();
    clearDualSpritesDom();
  }

  if (needsSpriteGate || !currentDisplayedBgUrl) {
    let resolveTransition;
    const promise = new Promise((r) => {
      resolveTransition = r;
    });
    activeBgTransition = { seq: reqSeq, promise, resolve: resolveTransition };
  }
  prevResolve();

  try {
    const resolved = await resolveAssetUrl(bgPath);
    if (reqSeq !== bgApplySeq) return;
    if (!resolved) {
      dom.stagePlaceholder.hidden = false;
      dom.stagePlaceholderLabel.textContent = state.location || "Москва";
      return;
    }

    await preloadAndDecodeUrl(resolved);
    if (reqSeq !== bgApplySeq) return;

    dom.stagePlaceholder.hidden = true;

    const camClasses = ["cam-zoom-slow", "cam-pan-up-reveal", "cam-sepia", "cam-dim"];
    const nextCamClass =
      camMode === "zoom-slow"
        ? "cam-zoom-slow"
        : camMode === "pan-up-reveal"
          ? "cam-pan-up-reveal"
          : camMode === "sepia"
            ? "cam-sepia"
            : camMode === "dim"
              ? "cam-dim"
              : "";

    if (currentDisplayedBgUrl && currentDisplayedBgUrl !== resolved) {
      dom.stageBgBack.src = currentDisplayedBgUrl;
      dom.stageBg.classList.add("is-fading-in");
      void dom.stageBg.offsetWidth;
      dom.stageBg.onload = () => {
        if (reqSeq === bgApplySeq) emitDevUpdate();
      };
      dom.stageBg.src = resolved;
      dom.stageBg.classList.remove(...camClasses);
      if (nextCamClass) dom.stageBg.classList.add(nextCamClass);

      await new Promise((r) => requestAnimationFrame(r));
      if (reqSeq !== bgApplySeq) return;
      dom.stageBg.classList.remove("is-fading-in");

      await waitForElementOpacityTransition(dom.stageBg, 440);
      if (reqSeq !== bgApplySeq) return;

      dom.stageBgBack.src = resolved;
      currentDisplayedBgUrl = resolved;
      currentDisplayedBgPath = bgPath;
      emitDevUpdate();
    } else {
      dom.stageBg.onload = () => {
        if (reqSeq === bgApplySeq) emitDevUpdate();
      };
      dom.stageBg.src = resolved;
      dom.stageBgBack.src = resolved;
      dom.stageBg.classList.remove(...camClasses, "is-fading-in");
      if (nextCamClass) dom.stageBg.classList.add(nextCamClass);
      currentDisplayedBgUrl = resolved;
      currentDisplayedBgPath = bgPath;
      emitDevUpdate();
    }
  } finally {
    if (activeBgTransition.seq === reqSeq) {
      activeBgTransition.resolve();
    }
  }
}

const SPRITE_POS_CLASSES = [
  "pos-sidewalk-right",
  "pos-awning-right",
  "pos-booth-seated",
  "pos-living-floor",
  "pos-bedroom-closet",
  "pos-kitchen-counter",
  "pos-park-path",
  "pos-katya-full",
  "pos-katya-bakery"
];

function inferSpritePosClass(bgPath, explicitPos) {
  if (explicitPos) return `pos-${explicitPos}`;
  const bg = String(bgPath || state.lastBg || "");
  const sp = String(state.lastSprite || "");
  if (sp.includes("sprites/katya/park_")) {
    if (bg.includes("bakery_stall")) return "pos-katya-bakery";
    return "pos-katya-full";
  }
  if (bg.includes("cafe_booth") || bg.includes("cafe_window_rain") || bg.includes("cafe_malaya")) return "pos-booth-seated";
  if (bg.includes("street_rain") || bg.includes("malaya_bronnaya_ext")) return "pos-awning-right";
  if (bg.includes("bus_stop_pov_katya")) return "pos-park-path";
  if (bg.includes("gates_rain") || bg.includes("orphanage_gates")) return "pos-sidewalk-right";
  if (bg.includes("penthouse/kitchen")) return "pos-kitchen-counter";
  if (bg.includes("penthouse/bedroom") || bg.includes("guest_bedroom") || bg.includes("apt_bedroom")) return "pos-bedroom-closet";
  if (bg.includes("penthouse/livingroom") || bg.includes("apt_living")) return "pos-living-floor";
  if (bg.includes("gorky_park")) return "pos-park-path";
  return "";
}

function syncSpritePlacement(explicitPos) {
  dom.stageSprite.classList.remove(...SPRITE_POS_CLASSES);
  const cls = inferSpritePosClass(state.lastBg, explicitPos);
  lastSpritePosClass = cls || "";
  if (cls) dom.stageSprite.classList.add(cls);
}

const DUAL_FOCUS_CLASSES = ["is-active", "is-dimmed", "is-neutral", "is-flipped"];

function clearSingleSpriteDom() {
  lastSpritePosClass = "";
  lastSpritePosExplicit = undefined;
  if (!dom.stageSprite) return;
  dom.stageSprite.onload = null;
  dom.stageSprite.hidden = true;
  dom.stageSprite.removeAttribute("src");
  dom.stageSprite.classList.remove("is-entering", ...SPRITE_POS_CLASSES);
}

function clearDualSpriteSide(imgEl) {
  if (!imgEl) return;
  imgEl.onload = null;
  imgEl.hidden = true;
  imgEl.removeAttribute("src");
  imgEl.classList.remove("is-entering", ...DUAL_FOCUS_CLASSES);
}

function clearDualSpritesDom() {
  clearDualSpriteSide(dom.stageSpriteLeft);
  clearDualSpriteSide(dom.stageSpriteRight);
}

function normalizeSpritesSpec(spec) {
  if (!spec || (!spec.left && !spec.right)) return null;
  return {
    left: spec.left || null,
    right: spec.right || null,
    leftFlip: Boolean(spec.leftFlip),
    rightFlip: Boolean(spec.rightFlip),
    active: spec.active === "left" || spec.active === "right" || spec.active === "both" ? spec.active : null
  };
}

function inferDualActive(spec, stepRole) {
  if (spec?.active === "left" || spec?.active === "right" || spec?.active === "both") {
    return spec.active;
  }
  if (stepRole === "lenka") return "left";
  if (stepRole === "masha") return "right";
  return "both";
}

function syncDualSideClasses(imgEl, focusCls, isFlipped) {
  if (!imgEl) return;
  imgEl.classList.remove(...DUAL_FOCUS_CLASSES);
  if (focusCls) imgEl.classList.add(focusCls);
  if (isFlipped) imgEl.classList.add("is-flipped");
}

function syncDualSpritesFocus(spec, stepRole) {
  if (!spec) return;
  const activeSide = inferDualActive(spec, stepRole);
  const leftFocus = activeSide === "both" ? "is-neutral" : activeSide === "left" ? "is-active" : "is-dimmed";
  const rightFocus = activeSide === "both" ? "is-neutral" : activeSide === "right" ? "is-active" : "is-dimmed";
  syncDualSideClasses(dom.stageSpriteLeft, leftFocus, Boolean(spec.leftFlip));
  syncDualSideClasses(dom.stageSpriteRight, rightFocus, Boolean(spec.rightFlip));
}

async function applyStageSprites(spec, stepRole) {
  const reqSeq = ++spritesApplySeq;
  const blockedByCg = isStoryCgBg(state.lastBg);
  const normalized = blockedByCg ? null : normalizeSpritesSpec(spec);

  if (!normalized) {
    state.lastSprites = null;
    clearDualSpritesDom();
    emitDevUpdate();
    return;
  }

  // Прячем одиночный спрайт без сброса state.lastSprites, чтобы слоты были взаимоисключающими
  ++spriteApplySeq;
  state.lastSprite = null;
  clearSingleSpriteDom();

  state.lastSprites = normalized;

  const [resolvedLeft, resolvedRight] = await Promise.all([
    normalized.left ? resolveAssetUrl(normalized.left) : Promise.resolve(null),
    normalized.right ? resolveAssetUrl(normalized.right) : Promise.resolve(null)
  ]);

  if (reqSeq !== spritesApplySeq || isStoryCgBg(state.lastBg) || !state.lastSprites) {
    return;
  }

  const gate = activeBgTransition;
  await Promise.all([
    resolvedLeft ? preloadAndDecodeUrl(resolvedLeft) : Promise.resolve(),
    resolvedRight ? preloadAndDecodeUrl(resolvedRight) : Promise.resolve(),
    gate.promise
  ]);
  if (gate !== activeBgTransition) {
    await activeBgTransition.promise;
  }

  if (reqSeq !== spritesApplySeq || isStoryCgBg(state.lastBg) || !state.lastSprites) {
    return;
  }

  const applySide = (imgEl, resolvedUrl) => {
    if (!imgEl) return;
    if (!resolvedUrl) {
      clearDualSpriteSide(imgEl);
      return;
    }
    const wasHidden = imgEl.hidden || !imgEl.getAttribute("src");
    revealSpriteEl(imgEl, resolvedUrl, wasHidden, () => {
      if (reqSeq === spritesApplySeq) emitDevUpdate();
    });
  };

  applySide(dom.stageSpriteLeft, resolvedLeft);
  applySide(dom.stageSpriteRight, resolvedRight);
  syncDualSpritesFocus(state.lastSprites, stepRole);
  emitDevUpdate();
}

async function applyStageSprite(spritePath, explicitPos) {
  const reqSeq = ++spriteApplySeq;
  const blockedByCg = isStoryCgBg(state.lastBg);
  const effectiveSprite = !spritePath || blockedByCg ? null : spritePath;
  state.lastSprite = effectiveSprite;
  lastSpritePosExplicit = effectiveSprite ? explicitPos : undefined;
  if (!effectiveSprite) {
    clearSingleSpriteDom();
    emitDevUpdate();
    return;
  }
  ++spritesApplySeq;
  state.lastSprites = null;
  clearDualSpritesDom();

  const resolved = await resolveAssetUrl(effectiveSprite);
  if (reqSeq !== spriteApplySeq || state.lastSprite !== effectiveSprite || isStoryCgBg(state.lastBg)) {
    return;
  }
  if (!resolved) {
    clearSingleSpriteDom();
    emitDevUpdate();
    return;
  }

  const gate = activeBgTransition;
  await Promise.all([preloadAndDecodeUrl(resolved), gate.promise]);
  if (gate !== activeBgTransition) {
    await activeBgTransition.promise;
  }

  if (reqSeq !== spriteApplySeq || state.lastSprite !== effectiveSprite || isStoryCgBg(state.lastBg)) {
    return;
  }

  syncSpritePlacement(explicitPos);
  const wasHidden = dom.stageSprite.hidden || !dom.stageSprite.getAttribute("src");
  revealSpriteEl(dom.stageSprite, resolved, wasHidden, () => {
    if (reqSeq === spriteApplySeq) emitDevUpdate();
  });
  emitDevUpdate();
}

async function applyPropOverlay(propPath) {
  const reqSeq = ++propApplySeq;
  if (!propPath) {
    dom.propCardOverlay.hidden = true;
    dom.propCardImg.removeAttribute("src");
    return;
  }
  const resolved = await resolveAssetUrl(propPath);
  if (reqSeq !== propApplySeq) return;
  if (!resolved) {
    dom.propCardOverlay.hidden = true;
    dom.propCardImg.removeAttribute("src");
    return;
  }
  dom.propCardImg.src = resolved;
  dom.propCardOverlay.hidden = false;
}

function applyIncomingCard(cardData) {
  if (!cardData) {
    dom.incomingMsgOverlay.hidden = true;
    return;
  }
  dom.incomingMsgSender.textContent = formatText(cardData.sender || "");
  dom.incomingMsgMeta.textContent = formatText(cardData.meta || "");
  dom.incomingMsgBody.textContent = formatText(cardData.text || "");
  const attachmentsEl = dom.incomingMsgOverlay.querySelector(".incoming-msg-attachments");
  if (attachmentsEl) {
    attachmentsEl.hidden = cardData.showAttachments === false || cardData.attachments === false;
  }
  dom.incomingMsgOverlay.hidden = false;
}

function applyPortraitAvatar(role, mood, speakerText = "") {
  lastRenderRole = role || "";
  lastPortraitMood = mood || "";
  const isHero = role === "mc" || role === "mct";
  const isRemoteVoice = /(телефон|домофон|из-за|из ванной)/i.test(String(speakerText || ""));

  // Показываем портрет-эмоцию только для Артёма (от 1-го лица) и голосов по телефону/домофону/за дверью
  if (!isHero && !isRemoteVoice) {
    lastAvatarPath = "";
    lastAvatarHiddenByGdd = true;
    dom.speakerAvatarWrap.hidden = true;
    if (dom.speakerAccentBar) dom.speakerAccentBar.hidden = false;
    return;
  }

  lastAvatarHiddenByGdd = false;
  dom.speakerAvatarWrap.hidden = false;
  if (dom.speakerAccentBar) dom.speakerAccentBar.hidden = true;
  const spriteEl = dom.speakerAvatarSprite;
  const monoEl = dom.speakerAvatarFallback;
  monoEl.hidden = true;
  spriteEl.hidden = false;

  if (role === "masha") {
    lastAvatarPath = isCharacterMet("masha") ? "./assets/characters/masha/masha_avatar.webp" : "";
    const avatarSrc = lastAvatarPath ? withDevVersion(lastAvatarPath) : UNKNOWN_CONTACT_AVATAR_URI;
    spriteEl.style.backgroundImage = `url("${avatarSrc}")`;
    spriteEl.style.backgroundSize = "cover";
    spriteEl.style.backgroundPosition = "center";
    return;
  }

  if (mood === "katya_glow" || (role === "katya" && state.flags?.katya_makeover_stage >= 1)) {
    lastAvatarPath = "./assets/characters/katya/katya_glow_avatar.webp";
    spriteEl.style.backgroundImage = `url("${withDevVersion(lastAvatarPath)}")`;
    spriteEl.style.backgroundSize = "cover";
    spriteEl.style.backgroundPosition = "center";
    return;
  }

  if (mood === "katya" || role === "katya") {
    lastAvatarPath = "./assets/characters/katya/katya_avatar.webp";
    spriteEl.style.backgroundImage = `url("${withDevVersion(lastAvatarPath)}")`;
    spriteEl.style.backgroundSize = "cover";
    spriteEl.style.backgroundPosition = "center";
    return;
  }

  if (mood === "lenka" || role === "lenka") {
    lastAvatarPath = isCharacterMet("lenka") ? "./assets/characters/lenka/lenka_avatar.webp" : "";
    const avatarSrc = lastAvatarPath ? withDevVersion(lastAvatarPath) : UNKNOWN_CONTACT_AVATAR_URI;
    spriteEl.style.backgroundImage = `url("${avatarSrc}")`;
    spriteEl.style.backgroundSize = "cover";
    spriteEl.style.backgroundPosition = "center";
    return;
  }

  // Каноничный 2x2 лист эмоций ГГ (Артём: calm, shy, tense, warm)
  lastAvatarPath = "./assets/characters/mc/artyom_sheet.webp";
  spriteEl.style.backgroundImage = `url("${withDevVersion(lastAvatarPath)}")`;
  spriteEl.style.backgroundSize = "200% 200%";
  const mcPosMap = {
    calm: "0% 0%",
    shy: "100% 0%",
    tense: "0% 100%",
    warm: "100% 100%"
  };
  spriteEl.style.backgroundPosition = mcPosMap[mood] || "0% 0%";
}

// ==================== ПЕЧАТЬ ТЕКСТА И БЭКЛОГ ====================
function stopTyping(completeImmediately = false) {
  if (typingTimer) {
    clearInterval(typingTimer);
    typingTimer = null;
  }
  if (completeImmediately && isTyping) {
    dom.dialogueText.textContent = fullTargetText;
  }
  isTyping = false;
}

function renderDialogueLine(step) {
  activeChoices = null;
  if (dom.choiceWrap) dom.choiceWrap.hidden = true;

  const role = step.role || "mct";
  const speakerText = step.speaker ? formatText(step.speaker) : formatText("{mc}");
  const bodyText = formatText(step.text || "");

  lastSpeaker = speakerText;
  lastLineText = bodyText;
  lastSpokenContext = speakerText ? `${speakerText}: «${bodyText}»` : bodyText;

  dom.dialogueBox.dataset.role = role;
  dom.speakerName.textContent = speakerText;
  dom.speakerRow.hidden = false;

  applyPortraitAvatar(role, step.portraitMood, speakerText);

  // Сохраняем реплику в историю (без дублирования подряд при перезагрузке)
  const lastEntry = state.backlog[state.backlog.length - 1];
  if (bodyText && (!lastEntry || lastEntry.text !== bodyText)) {
    state.backlog.push({
      speaker: role === "mct" ? `${speakerText} (мысли)` : speakerText,
      text: bodyText
    });
    if (state.backlog.length > 45) state.backlog.shift();
  }

  dom.choiceWrap.hidden = true;
  dom.dialogueBox.hidden = false;
  dom.vnBottomPanel.hidden = false;

  stopTyping(false);
  fullTargetText = bodyText;

  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (prefs.textSpeed === "instant" || reduceMotion || bodyText.length === 0) {
    dom.dialogueText.textContent = bodyText;
    isTyping = false;
    return;
  }

  isTyping = true;
  dom.dialogueText.textContent = "";
  let cursor = 0;
  const stepChars = bodyText.length > 180 ? 3 : 2;

  typingTimer = setInterval(() => {
    cursor += stepChars;
    if (cursor >= bodyText.length) {
      dom.dialogueText.textContent = bodyText;
      stopTyping(false);
    } else {
      dom.dialogueText.textContent = bodyText.slice(0, cursor);
    }
  }, 16);
}

// ==================== ВЫВОД КНОПОК ВЫБОРА (СТРОГО БЕЗ СПОЙЛЕРОВ СТАТОВ) ====================
function renderChoicePanel(choices) {
  activeChoices = choices;
  stopTyping(true);
  sound.setChoiceDuck(true);

  dom.choicePanel.innerHTML = "";
  if (lastSpokenContext) {
    dom.choiceContextQuote.textContent = lastSpokenContext;
    dom.choiceContextQuote.hidden = false;
  } else {
    dom.choiceContextQuote.hidden = true;
  }

  choices.forEach((choice) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.textContent = formatText(choice.text);
    btn.addEventListener("click", () => handleChoicePick(choice));
    dom.choicePanel.appendChild(btn);
  });

  dom.dialogueBox.hidden = true;
  dom.choiceWrap.hidden = false;
  dom.vnBottomPanel.hidden = false;
}

function handleChoicePick(choice) {
  if (!choice) return;
  activeChoices = null;
  dom.choiceWrap.hidden = true;

  sound.setChoiceDuck(false);
  sound.play("choice");
  haptic("light");

  if (!state.flags) state.flags = {};
  if (typeof choice.onPick === "function") {
    choice.onPick(state, scriptApi);
  }

  if (Array.isArray(choice.next) && choice.next.length > 0) {
    ephemeralQueue.unshift(...choice.next);
    advanceEphemeralStep();
    saveGame();
  } else if (choice.goto) {
    jumpToStoryBlock(choice.goto);
  } else if (ephemeralQueue.length > 0) {
    advanceEphemeralStep();
  } else {
    state.stepIndex += 1;
    runCurrentStoryStep();
  }

  if (!activeChoices && !dom.dialogueBox.hidden) {
    dom.dialogueBox.focus?.({ preventScroll: true });
  }
}

// ==================== ИСПОЛНЕНИЕ ШАГОВ СЦЕНАРИЯ ====================
function isIndoorSceneContext(loc = "", bg = "") {
  const l = String(loc).toUpperCase();
  const b = String(bg).toLowerCase();
  if (
    b.includes("porsche_") ||
    b.includes("trolleybus") ||
    b.includes("bus_stop") ||
    l.includes("САДОВОЕ")
  ) {
    return false;
  }
  if (
    l.includes("КОФЕЙНЯ") ||
    l.includes("ПРЕСНЯ") ||
    l.includes("ПЕНТХАУС") ||
    l.includes("ГОСТИНАЯ") ||
    l.includes("КУХНЯ") ||
    l.includes("ВАННАЯ") ||
    l.includes("СПАЛЬНЯ") ||
    l.includes("КОРИДОР") ||
    l.includes("ПРИХОЖАЯ") ||
    l.includes("ВОСПОМИНАНИЕ") ||
    l.includes("МОСКВА • 01:42") ||
    l.includes("МОСКВА • 07:30") ||
    l.includes("РАССВЕТ НАД ПРЕСНЕЙ")
  ) {
    return true;
  }
  return (
    b.includes("/penthouse/") ||
    b.includes("cafe_booth") ||
    b.includes("father_watch_table") ||
    b.includes("secret_call") ||
    b.includes("/intro_5/") ||
    b.includes("/intro_6/") ||
    b.includes("/ch4/") ||
    b.includes("/ch1_dream_reserve/")
  );
}

function applyStepPresentation(step) {
  if (step.location) {
    state.location = step.location;
    dom.hudLocationBadge.textContent = step.location;
  }

  const prevBg = state.lastBg;
  if (Object.prototype.hasOwnProperty.call(step, "videoEndBg")) {
    state.lastVideoEndBg = step.videoEndBg || null;
  } else if (step.bg || Object.prototype.hasOwnProperty.call(step, "video")) {
    state.lastVideoEndBg = null;
  }

  if (step.bg) {
    state.lastBg = step.bg;
    const displayBg = isMotionDisabled() && state.lastVideoEndBg ? state.lastVideoEndBg : step.bg;
    applyStageBackground(displayBg, step.cam || "none", { preserveStateBg: displayBg !== step.bg });
  }

  if (Object.prototype.hasOwnProperty.call(step, "video")) {
    applyStageVideo(step.video, step.videoMode || "loop");
  } else if (step.bg) {
    applyStageVideo(null, "loop");
  }

  const activeBg = step.bg || state.lastBg;
  const hasExplicitSprites = Object.prototype.hasOwnProperty.call(step, "sprites");
  const hasExplicitSprite = Object.prototype.hasOwnProperty.call(step, "sprite");
  if (isStoryCgBg(activeBg)) {
    applyStageSprite(null);
    applyStageSprites(null);
  } else if (hasExplicitSprites) {
    applyStageSprites(step.sprites, step.role);
  } else if (hasExplicitSprite) {
    applyStageSprite(step.sprite, step.spritePos);
    if (!step.sprite) applyStageSprites(null);
  } else if (step.bg && step.bg !== prevBg) {
    applyStageSprite(null);
    applyStageSprites(null);
  } else if (state.lastSprites) {
    syncDualSpritesFocus(state.lastSprites, step.role);
  } else if (step.bg && state.lastSprite && !dom.stageSprite.hidden) {
    syncSpritePlacement(step.spritePos);
  }

  if (Object.prototype.hasOwnProperty.call(step, "prop")) {
    applyPropOverlay(step.prop);
  } else {
    applyPropOverlay(null);
  }

  if (Object.prototype.hasOwnProperty.call(step, "incomingCard")) {
    applyIncomingCard(step.incomingCard);
  }

  if (step.fxShader) {
    state.lastFxShader = step.fxShader;
    fxEngine?.setMode(step.fxShader);
  }

  if (Object.prototype.hasOwnProperty.call(step, "music")) {
    if (step.music === null) {
      state.lastMusic = null;
      state.lastMusicVolume = typeof step.musicVolume === "number" ? step.musicVolume : 1.0;
      state.lastMusicFilter = "none";
      sound.stopMusic(step.musicFadeOut ?? 2.5);
    } else if (step.music) {
      const targetVol = typeof step.musicVolume === "number" ? step.musicVolume : 1.0;
      const targetFilter = step.musicFilter || "none";
      state.lastMusic = step.music;
      state.lastMusicVolume = targetVol;
      state.lastMusicFilter = targetFilter;
      sound.setMusic(step.music, {
        fadeIn: step.musicFadeIn ?? 3.0,
        fadeOut: step.musicFadeOut ?? 2.0,
        volume: targetVol,
        volDelay: step.musicVolDelay ?? 1.5,
        filter: targetFilter
      });
    }
  } else {
    if (typeof step.musicVolume === "number") {
      state.lastMusicVolume = step.musicVolume;
      sound.setMusicDuck(step.musicVolume, step.musicVolDelay ?? 1.5);
    }
    if (step.musicFilter) {
      state.lastMusicFilter = step.musicFilter;
      sound.setMusicFilter(step.musicFilter, step.musicFilterDelay ?? 0.8);
    }
  }

  if (Object.prototype.hasOwnProperty.call(step, "ambience")) {
    if (step.ambience === null) {
      state.lastAmbience = null;
      state.lastAmbienceVolume = 1.0;
      sound.stopAmbience(step.ambienceFadeOut ?? 1.0);
    } else if (step.ambience) {
      const targetAmbVol = typeof step.ambienceVolume === "number" ? step.ambienceVolume : 1.0;
      state.lastAmbience = step.ambience;
      state.lastAmbienceVolume = targetAmbVol;
      sound.setAmbience(step.ambience, {
        fadeIn: step.ambienceFadeIn ?? 1.0,
        fadeOut: step.ambienceFadeOut ?? 1.0,
        volume: targetAmbVol
      });
    }
  } else if (typeof step.ambienceVolume === "number" && state.lastAmbience) {
    state.lastAmbienceVolume = step.ambienceVolume;
    sound.setAmbience(state.lastAmbience, {
      fadeIn: step.ambienceFadeIn ?? 0.8,
      fadeOut: step.ambienceFadeOut ?? 0.8,
      volume: step.ambienceVolume
    });
  }

  // Строгая защита: при входе в любое помещение автоматически выключаем уличный дождь (шейдер и звук)
  if (isIndoorSceneContext(state.location, state.lastBg)) {
    if (state.lastFxShader === "rain_exterior" || state.lastFxShader === "trolleybus_glass") {
      state.lastFxShader = "none";
      fxEngine?.setMode("none");
    }
    if (state.lastAmbience === "rain" || state.lastAmbience === "trolleybus" || state.lastAmbience === "car") {
      const nextIndoorAmbience = String(state.location).toUpperCase().includes("КОФЕЙНЯ")
        ? "cafe"
        : "penthouse";
      state.lastAmbience = nextIndoorAmbience;
      state.lastAmbienceVolume = 1.0;
      sound.setAmbience(nextIndoorAmbience, { fadeIn: 1.0, fadeOut: 1.0, volume: 1.0 });
    }
  }

  if (step.fx) {
    sound.play(step.fx);
  }

  if (step.joltGlass) {
    fxEngine?.triggerJolt();
  }

  if (step.shake) {
    dom.stageViewport.classList.remove("fx-shake");
    void dom.stageViewport.offsetWidth;
    dom.stageViewport.classList.add("fx-shake");
    haptic("medium");
  }

  if (typeof step.effect === "function") {
    step.effect(state, scriptApi);
  }
}

function jumpToStoryBlock(blockId, opts = {}) {
  if (!SCRIPT[blockId]) return;
  if (!opts.skipHistory) pushDevHistorySnapshot();
  activeChoices = null;
  sound.setChoiceDuck(false);
  if (dom.choiceWrap) dom.choiceWrap.hidden = true;
  state.mode = "story";
  state.blockId = blockId;
  state.stepIndex = 0;
  runCurrentStoryStep();
}

function jumpToStoryStep(blockId, targetStepIndex = 0, opts = {}) {
  const block = SCRIPT[blockId];
  if (!block || block.length === 0) return;
  if (!opts.skipHistory) pushDevHistorySnapshot();
  activeChoices = null;
  sound.setChoiceDuck(false);
  if (dom.choiceWrap) dom.choiceWrap.hidden = true;
  if (!dom.gameScreen.classList.contains("active")) showScreen("game");
  state.started = true;
  state.prologueCompleted = false;
  state.mode = "story";
  state.blockId = blockId;

  applyPropOverlay(null);
  applyIncomingCard(null);

  const clamped = clamp(Number(targetStepIndex) || 0, 0, block.length - 1);
  const blockAudioDefaults = getBlockAudioDefaults(blockId);
  let visBg = state.lastBg;
  let visCam = "none";
  let visLoc = state.location;
  let visSprite = null;
  let visSpritePos = undefined;
  let visSprites = null;
  let visVideo = null;
  let visVideoMode = "loop";
  let visVideoEndBg = null;
  let visFx = null;
  let visMusic = blockAudioDefaults.music ?? state.lastMusic ?? null;
  let visMusicVol = 1.0;
  let visMusicFilter = "none";
  let visAmbience = blockAudioDefaults.ambience ?? state.lastAmbience ?? null;
  let visAmbienceVol = 1.0;

  for (let i = 0; i <= clamped; i += 1) {
    const s = block[i];
    if (!s || s.goto || s.branchByState) break;
    if (s.location) visLoc = s.location;
    if (s.bg) {
      const prevVisBg = visBg;
      visBg = s.bg;
      visCam = s.cam || "none";
      if (!state.flags) state.flags = {};
      if (String(s.bg).includes("masha_reveal.webp")) {
        state.flags.masha_met = true;
      }
      if (String(s.bg).includes("lenka_intercom.webp") || String(s.bg).includes("01_lenka_entrance.webp")) {
        state.flags.lenka_met = true;
      }
      if (!Object.prototype.hasOwnProperty.call(s, "video")) {
        visVideo = null;
      }
      if (!Object.prototype.hasOwnProperty.call(s, "videoEndBg")) {
        visVideoEndBg = null;
      }
      if (isStoryCgBg(visBg) || (visBg !== prevVisBg && !Object.prototype.hasOwnProperty.call(s, "sprite"))) {
        visSprite = null;
        visSpritePos = undefined;
      }
      if (isStoryCgBg(visBg) || (visBg !== prevVisBg && !Object.prototype.hasOwnProperty.call(s, "sprites"))) {
        visSprites = null;
      }
    }
    if (Object.prototype.hasOwnProperty.call(s, "video")) {
      visVideo = s.video;
      visVideoMode = s.videoMode || "loop";
      if (!Object.prototype.hasOwnProperty.call(s, "videoEndBg")) {
        visVideoEndBg = null;
      }
    }
    if (Object.prototype.hasOwnProperty.call(s, "videoEndBg")) {
      visVideoEndBg = s.videoEndBg || null;
    }
    if (Object.prototype.hasOwnProperty.call(s, "sprites")) {
      visSprites = isStoryCgBg(visBg) ? null : normalizeSpritesSpec(s.sprites);
      if (visSprites) {
        visSprite = null;
        visSpritePos = undefined;
      }
    }
    if (Object.prototype.hasOwnProperty.call(s, "sprite")) {
      if (!Object.prototype.hasOwnProperty.call(s, "sprites") || !s.sprites) {
        visSprite = isStoryCgBg(visBg) ? null : s.sprite;
        visSpritePos = visSprite ? s.spritePos : undefined;
        visSprites = null;
      }
    }
    if (s.fxShader) visFx = s.fxShader;

    if (i < clamped) {
      if (Object.prototype.hasOwnProperty.call(s, "music")) {
        if (s.music === null) {
          visMusic = null;
          visMusicVol = typeof s.musicVolume === "number" ? s.musicVolume : 1.0;
          visMusicFilter = "none";
        } else if (s.music) {
          visMusic = s.music;
          visMusicVol = typeof s.musicVolume === "number" ? s.musicVolume : 1.0;
          visMusicFilter = s.musicFilter || "none";
        }
      } else {
        if (typeof s.musicVolume === "number") visMusicVol = s.musicVolume;
        if (s.musicFilter) visMusicFilter = s.musicFilter;
      }

      if (Object.prototype.hasOwnProperty.call(s, "ambience")) {
        if (s.ambience === null) {
          visAmbience = null;
          visAmbienceVol = 1.0;
        } else if (s.ambience) {
          visAmbience = s.ambience;
          visAmbienceVol = typeof s.ambienceVolume === "number" ? s.ambienceVolume : 1.0;
        }
      } else if (typeof s.ambienceVolume === "number" && visAmbience) {
        visAmbienceVol = s.ambienceVolume;
      }
    }
  }

  if (isStoryCgBg(visBg)) {
    visSprite = null;
    visSpritePos = undefined;
    visSprites = null;
  }

  state.location = visLoc;
  dom.hudLocationBadge.textContent = visLoc || "МОСКВА";
  state.lastVideoEndBg = visVideoEndBg;
  if (visBg) {
    state.lastBg = visBg;
    const displayBg = isMotionDisabled() && visVideoEndBg ? visVideoEndBg : visBg;
    applyStageBackground(displayBg, visCam, { preserveStateBg: displayBg !== visBg });
  }
  applyStageVideo(visVideo, visVideoMode);
  if (visSprites) {
    applyStageSprites(visSprites, block[clamped]?.role);
  } else {
    applyStageSprites(null);
    applyStageSprite(visSprite, visSpritePos);
  }
  if (visFx) {
    state.lastFxShader = visFx;
    fxEngine?.setMode(visFx);
  }

  const clampedStep = block[clamped] || {};
  if (!Object.prototype.hasOwnProperty.call(clampedStep, "music")) {
    state.lastMusic = visMusic;
    state.lastMusicVolume = visMusicVol;
    state.lastMusicFilter = visMusicFilter;
    if (visMusic) {
      sound.setMusic(visMusic, {
        fadeIn: 1.5,
        fadeOut: 1.0,
        volume: visMusicVol,
        volDelay: 0.4,
        filter: visMusicFilter
      });
    } else {
      sound.stopMusic(0.8);
    }
  }
  if (!Object.prototype.hasOwnProperty.call(clampedStep, "ambience")) {
    if (
      isIndoorSceneContext(visLoc, visBg) &&
      (visAmbience === "rain" || visAmbience === "trolleybus" || visAmbience === "car")
    ) {
      visAmbience = String(visLoc).toUpperCase().includes("КОФЕЙНЯ") ? "cafe" : "penthouse";
      visAmbienceVol = 1.0;
    }
    state.lastAmbience = visAmbience;
    state.lastAmbienceVolume = visAmbienceVol;
    if (visAmbience) {
      sound.setAmbience(visAmbience, { fadeIn: 1.0, fadeOut: 0.8, volume: visAmbienceVol });
    } else {
      sound.stopAmbience(0.8);
    }
  }

  state.stepIndex = clamped;
  runCurrentStoryStep();
}

function preloadUpcomingStoryAssets(blockId, stepIndex) {
  const block = SCRIPT[blockId];
  if (!Array.isArray(block)) return;
  const candidates = [];
  for (let offset = 1; offset <= 2; offset += 1) {
    const nextStep = block[stepIndex + offset];
    if (!nextStep) continue;
    if (nextStep.goto && SCRIPT[nextStep.goto]?.[0]) {
      candidates.push(SCRIPT[nextStep.goto][0]);
    } else {
      candidates.push(nextStep);
    }
  }
  const curChoices = block[stepIndex]?.choices;
  if (Array.isArray(curChoices)) {
    curChoices.forEach((ch) => {
      if (ch?.goto && SCRIPT[ch.goto]?.[0]) candidates.push(SCRIPT[ch.goto][0]);
    });
  }
  for (const s of candidates) {
    if (!s) continue;
    if (s.bg) void resolveAssetUrl(s.bg);
    if (s.videoEndBg) void resolveAssetUrl(s.videoEndBg);
    if (s.sprite) void resolveAssetUrl(s.sprite);
    if (s.sprites?.left) void resolveAssetUrl(s.sprites.left);
    if (s.sprites?.right) void resolveAssetUrl(s.sprites.right);
    if (s.music) sound.preloadMusic(s.music);
  }
}

function runCurrentStoryStep() {
  const block = SCRIPT[state.blockId];
  if (!block || state.stepIndex >= block.length) {
    return;
  }

  const step = block[state.stepIndex];

  if (step.goto) {
    jumpToStoryBlock(step.goto);
    return;
  }

  if (typeof step.branchByState === "function") {
    const targetBlock = step.branchByState(state);
    jumpToStoryBlock(targetBlock);
    return;
  }

  if (step.enterSandbox) {
    enterPenthouseSandbox("living");
    return;
  }

  if (step.startQueensCardGame) {
    launchQueensCardGame();
    return;
  }

  if (step.finishPrologue || step.finishSeasonAct1) {
    completePrologueFinale();
    return;
  }

  state.cardGameActive = false;
  if (dom.queensSpreadOverlay) dom.queensSpreadOverlay.hidden = true;
  if (dom.roomNav) dom.roomNav.hidden = true;
  if (dom.hotspotLayer) dom.hotspotLayer.hidden = true;
  if (dom.roomPropsLayer) dom.roomPropsLayer.hidden = true;
  if (dom.epilogueBar) dom.epilogueBar.hidden = true;
  dom.gameScreen.classList.remove("is-inspecting-spot");

  applyStepPresentation(step);
  preloadUpcomingStoryAssets(state.blockId, state.stepIndex);

  if (step.choices || typeof step.dynamicChoices === "function") {
    const resolvedChoices =
      typeof step.dynamicChoices === "function" ? step.dynamicChoices(state) : step.choices;
    renderChoicePanel(resolvedChoices || []);
    saveGame();
    emitDevUpdate();
    return;
  }

  renderDialogueLine(step);
  saveGame();
  emitDevUpdate();
}

function startEphemeralSequence(steps) {
  if (!Array.isArray(steps) || steps.length === 0) return;
  ephemeralQueue = [...steps];
  dom.gameScreen.classList.add("is-inspecting-spot");
  advanceEphemeralStep();
}

function advanceEphemeralStep() {
  if (ephemeralQueue.length === 0) {
    applyPropOverlay(null);
    dom.gameScreen.classList.remove("is-inspecting-spot");
    if (state.mode === "sandbox") {
      dom.vnBottomPanel.hidden = true;
      renderSandboxRoom(state.sandbox.currentRoom);
    }
    saveGame();
    return;
  }

  const step = ephemeralQueue.shift();
  applyStepPresentation(step);

  if (step.choices) {
    renderChoicePanel(step.choices);
    return;
  }

  renderDialogueLine(step);
}

function handleAdvanceAction() {
  if (dom.appRoot.classList.contains("clean-frame")) {
    setCleanFrame(false);
    return;
  }

  if (activeChoices || state.cardGameActive) return;

  if (isTyping) {
    stopTyping(true);
    return;
  }

  if (state.mode === "epilogue") return;

  if (ephemeralQueue.length > 0 || dom.gameScreen.classList.contains("is-inspecting-spot")) {
    sound.play("tap");
    advanceEphemeralStep();
    return;
  }

  if (state.mode === "story") {
    sound.play("tap");
    pushDevHistorySnapshot();
    state.stepIndex += 1;
    runCurrentStoryStep();
  }
}

// ==================== ПЕСОЧНИЦА INTRO_4 (4 КОМНАТЫ + ИСЧЕЗАЮЩИЕ ПРЕДМЕТЫ) ====================
function enterPenthouseSandbox(roomId = "living") {
  state.mode = "sandbox";
  state.sandbox.currentRoom = SANDBOX_ROOMS[roomId] ? roomId : "living";
  state.sandbox.worldTime = "rain_evening";
  ephemeralQueue = [];
  activeChoices = null;

  applyStageVideo(null);
  applyStageSprite(null);
  applyStageSprites(null);
  applyPropOverlay(null);
  applyIncomingCard(null);

  dom.epilogueBar.hidden = true;
  dom.vnBottomPanel.hidden = true;
  dom.roomNav.hidden = false;
  dom.hotspotLayer.hidden = false;
  dom.roomPropsLayer.hidden = false;
  dom.gameScreen.classList.remove("is-inspecting-spot");

  sound.setChoiceDuck(false);
  state.lastMusic = "penthouse_mystery";
  state.lastMusicVolume = 1.0;
  state.lastMusicFilter = "none";
  sound.setMusic("penthouse_mystery", { fadeIn: 3.0, fadeOut: 2.0, volume: 1.0 });

  state.lastAmbience = "penthouse";
  state.lastAmbienceVolume = 1.0;
  sound.setAmbience("penthouse", { fadeIn: 1.2, fadeOut: 1.0, volume: 1.0 });

  renderSandboxRoom(state.sandbox.currentRoom);
  saveGame();
}

function isRoomFullyExplored(roomId) {
  const rp = state.roomProps || {};
  if (roomId === "living") return Boolean(rp.living_table_clue?.taken);
  if (roomId === "kitchen") return Boolean(rp.kitchen_calla_clue?.taken);
  if (roomId === "bathroom") return Boolean(rp.bathroom_lace_dilemma?.taken);
  if (roomId === "bedroom") {
    return Boolean(rp.bedroom_swing_photo?.taken && state.flags.masha_phone_unlocked);
  }
  return false;
}

function getHotspotSvg(iconName) {
  switch (iconName) {
    case "moon":
      return '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />';
    case "sparkle":
      return '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />';
    case "eye":
      return '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="2.6" />';
    case "phone":
      return '<rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10 5.5h4" />';
    default:
      return '<circle cx="11" cy="11" r="6.8" /><path d="M20 20l-4.2-4.2" />';
  }
}

// ==================== ИНТЕРАКТИВНОЕ ГАДАНИЕ «РАСКЛАД НА 4 КОРОЛЕВ» ====================
function runScopedBoardTransition(updateFn) {
  const boardEl = dom.queensCardsBoard;
  if (
    boardEl &&
    !isMotionDisabled() &&
    typeof Element !== "undefined" &&
    "startViewTransition" in Element.prototype
  ) {
    const vt = boardEl.startViewTransition(() => {
      updateFn();
    });
    vt.ready?.catch?.(() => {});
    return;
  }
  updateFn();
}

function renderCardFaceContent(btn, card, faceUp) {
  btn.classList.toggle("is-faceup", faceUp);
  btn.classList.toggle("is-facedown", !faceUp);
  btn.classList.toggle("suit-red", faceUp && card.suitColor === "red");
  btn.classList.toggle("suit-dark", faceUp && card.suitColor !== "red");
  if (!faceUp) {
    btn.setAttribute("aria-label", `Закрытая карта расклада`);
    btn.innerHTML = `<span class="card-back-crest" aria-hidden="true">♛</span>`;
  } else {
    btn.setAttribute("aria-label", `${card.title} — ${card.archetype}`);
    btn.innerHTML = `
      <span class="card-corner" aria-hidden="true">${card.rank}<br>${card.suit}</span>
      <span class="card-queen-emblem" aria-hidden="true">
        <span class="card-queen-crown">${card.suit}</span>
        <span class="card-queen-label">${card.title.replace("Дама ", "")}</span>
      </span>
      <span class="card-corner bottom" aria-hidden="true">${card.rank}<br>${card.suit}</span>
    `;
  }
}

function launchQueensCardGame() {
  state.cardGameActive = true;
  dom.vnBottomPanel.hidden = false;
  dom.choiceWrap.hidden = true;
  dom.queensSpreadOverlay.hidden = false;
  dom.btnQueensAction.hidden = true;

  const cardButtons = new Map();
  const revealedIds = new Set();
  let phase = "cut"; // "cut" | "spread" | "wager"
  let wagerResolved = false;

  dom.queensSpreadKicker.textContent = "НОЧНОЕ ГАДАНИЕ • 01:46";
  dom.queensSpreadTitle.textContent = "Расклад на Четырёх Королев";
  dom.queensSpreadHint.textContent = "Сдвиньте колоду левой рукой к сердцу";
  dom.queensCardsBoard.className = "queens-cards-board mode-cut";
  dom.queensCardsBoard.innerHTML = "";

  const deckBtn = document.createElement("button");
  deckBtn.type = "button";
  deckBtn.className = "playing-card-btn is-facedown";
  deckBtn.setAttribute("aria-label", "Сдвинуть колоду левой рукой к себе");
  deckBtn.innerHTML = `<span class="card-back-crest" aria-hidden="true">♛</span>`;

  renderDialogueLine({
    role: "masha",
    speaker: "Маша",
    text: "Колода перетасована. Коснись верхней пачки — сними левой рукой к сердцу, и разложим четырёх Королев."
  });

  deckBtn.addEventListener("click", () => {
    if (phase !== "cut") return;
    phase = "spread";
    sound.play("cloth");
    haptic("light");

    runScopedBoardTransition(() => {
      deckBtn.remove();
      dom.queensCardsBoard.className = "queens-cards-board";
      dom.queensSpreadHint.textContent = "Откройте все 4 карты по очереди — Маша растолкует каждую Даму";

      QUEENS_SPREAD_CARDS.forEach((card) => {
        const cBtn = document.createElement("button");
        cBtn.type = "button";
        cBtn.className = "playing-card-btn";
        cBtn.dataset.cardId = card.id;
        renderCardFaceContent(cBtn, card, false);

        cBtn.addEventListener("click", () => {
          if (phase === "spread") {
            if (revealedIds.has(card.id)) return;
            revealedIds.add(card.id);
            sound.play("choice");
            haptic("light");
            runScopedBoardTransition(() => {
              renderCardFaceContent(cBtn, card, true);
            });
            renderDialogueLine({
              role: "masha",
              speaker: "Маша",
              text: card.mashaLine
            });
            if (revealedIds.size === QUEENS_SPREAD_CARDS.length) {
              dom.queensSpreadHint.textContent = "Все 4 Королевы открыты! Готовы сыграть с Машей на откровенность?";
              dom.btnQueensAction.hidden = false;
              dom.btnQueensAction.focus();
            }
          } else if (phase === "wager" && !wagerResolved) {
            wagerResolved = true;
            const won = card.id === "queen_diamonds";
            sound.play(won ? "achiev" : "choice");
            haptic(won ? "success" : "medium");

            runScopedBoardTransition(() => {
              cardButtons.forEach((b, cid) => {
                const cObj = QUEENS_SPREAD_CARDS.find((x) => x.id === cid);
                if (cObj && b.isConnected) {
                  b.classList.remove("has-tell");
                  renderCardFaceContent(b, cObj, true);
                }
              });
            });

            dom.queensSpreadHint.textContent = won
              ? "В яблочко! Бубновая Королева у вас в руках!"
              : "Промах! Бубновая Дама лежала рядом…";

            setTimeout(() => {
              state.cardGameActive = false;
              dom.queensSpreadOverlay.hidden = true;
              jumpToStoryBlock(won ? "Intro_5_cards_win" : "Intro_5_cards_miss");
            }, 950);
          }
        });

        cardButtons.set(card.id, cBtn);
        dom.queensCardsBoard.appendChild(cBtn);
      });
    });
  });

  dom.queensCardsBoard.appendChild(deckBtn);

  dom.btnQueensAction.onclick = () => {
    if (phase !== "spread") return;
    phase = "wager";
    dom.btnQueensAction.hidden = true;
    sound.play("cloth");
    haptic("medium");

    const wagerPool = ["queen_hearts", "queen_diamonds", "queen_spades"];
    // Честная перемешка Фишера-Йейтса
    for (let i = wagerPool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [wagerPool[i], wagerPool[j]] = [wagerPool[j], wagerPool[i]];
    }

    // Сохраняем и переставляем существующие DOM-узлы для корректного match-element перехода
    runScopedBoardTransition(() => {
      const clubsBtn = cardButtons.get("queen_clubs");
      if (clubsBtn && clubsBtn.isConnected) clubsBtn.remove();
      dom.queensCardsBoard.className = "queens-cards-board mode-wager";

      wagerPool.forEach((cid) => {
        const b = cardButtons.get(cid);
        const cObj = QUEENS_SPREAD_CARDS.find((x) => x.id === cid);
        if (b && cObj) {
          renderCardFaceContent(b, cObj, false);
          // Тонкая визуальная подсказка: взгляд Маши чуть выдал карту Бубновой Дамы
          b.classList.toggle("has-tell", cid === "queen_diamonds");
          dom.queensCardsBoard.appendChild(b);
        }
      });
    });

    dom.queensSpreadTitle.textContent = "Спор на честный ответ";
    dom.queensSpreadHint.textContent = "Найдите Бубновую Даму ♦ с одной попытки (присмотритесь, куда скользнул взгляд Маши)";
    renderDialogueLine({
      role: "masha",
      speaker: "Маша",
      text: "А теперь спор, Соколов! Я перемешала трёх дам рубашкой вверх. Вытянешь мою Бубновую Королеву с одной попытки — честно отвечу на один вопрос про этот вечер!"
    });
  };
}

function renderSandboxRoom(roomId) {
  const room = SANDBOX_ROOMS[roomId] || SANDBOX_ROOMS.living;
  state.sandbox.currentRoom = room.id;
  const tKey = "rain_evening";
  state.sandbox.worldTime = tKey;
  const baseLocName = room.locationBadge.split("•")[0].trim();
  const syncedBadge = `${baseLocName} • 22:25`;
  state.location = syncedBadge;
  dom.hudLocationBadge.textContent = syncedBadge;

  const bgPath = room.bgByTime?.[tKey] || room.bg;
  const fxMode = room.fxByTime?.[tKey] || room.fxShader || "none";
  applyStageBackground(bgPath, "zoom-slow");
  state.lastFxShader = fxMode;
  fxEngine?.setMode(state.lastFxShader);

  const goalsDone = countExploredSandboxGoals(state);
  if (dom.sandboxProgressPill) {
    const ready = goalsDone >= 4;
    dom.sandboxProgressPill.classList.toggle("is-ready", ready);
    dom.sandboxProgressPill.textContent = ready
      ? "Все 4 зоны осмотрены • Лечь спать →"
      : `Осмотрено зон: ${goalsDone} / 4`;
  }

  dom.roomPropsLayer.innerHTML = "";

  // Деликатные световые маячки поверх интерьера (без наклеенных дубль-стикеров)
  dom.hotspotLayer.innerHTML = "";
  (room.hotspots || []).forEach((spot) => {
    const inspected =
      spot.propKey === "bedroom_masha_phone"
        ? Boolean(state.flags?.masha_phone_unlocked)
        : spot.propKey
          ? Boolean(state.roomProps?.[spot.propKey]?.taken)
          : false;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `hotspot-beacon-btn${inspected ? " is-inspected" : ""}${spot.isExit ? " is-exit" : ""}`;
    btn.style.left = `${spot.x}%`;
    btn.style.top = `${spot.y}%`;
    btn.setAttribute("aria-label", spot.label);

    const coreContent = inspected
      ? '<svg class="icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" /></svg>'
      : "";

    btn.innerHTML = `
      <span class="hotspot-beacon" aria-hidden="true">
        <span class="hotspot-beacon-ring"></span>
        <span class="hotspot-beacon-core">${coreContent}</span>
      </span>
      <span class="hotspot-object-tag">${spot.shortTag || spot.label}</span>
    `;
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      handleHotspotClick(spot.id);
    });
    dom.hotspotLayer.appendChild(btn);
  });

  // Чистые названия 4 комнат без системных эмодзи
  dom.roomTabs.innerHTML = "";
  Object.values(SANDBOX_ROOMS).forEach((r) => {
    const tab = document.createElement("button");
    tab.type = "button";
    const isCurrent = r.id === room.id;
    tab.className = `room-tab-btn${isCurrent ? " active" : ""}`;
    tab.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    const hasUnseen = !isRoomFullyExplored(r.id);
    const cleanLabel = r.shortLabel.replace(/^[^\p{L}\p{N}]+/u, "").trim();
    tab.innerHTML = `${cleanLabel}${hasUnseen ? '<span class="room-tab-dot" aria-hidden="true"></span>' : ""}`;
    tab.addEventListener("click", () => {
      if (r.id === state.sandbox.currentRoom) return;
      sound.play("tap");
      haptic("light");
      renderSandboxRoom(r.id);
      saveGame();
    });
    dom.roomTabs.appendChild(tab);
  });
  emitDevUpdate();
}

function handleHotspotClick(spotId) {
  sound.play("tap");
  haptic("light");

  const result = getHotspotSequence(spotId, state);
  if (result === "OPEN_MASHA_PHONE") {
    openMashaWorkPhone();
    return;
  }
  if (result === "CONFIRM_SLEEP") {
    openSleepConfirmation();
    return;
  }
  if (Array.isArray(result) && result.length > 0) {
    startEphemeralSequence(result);
  }
}

function openSleepConfirmation() {
  const done = countExploredSandboxGoals(state);
  if (done < 4) {
    dom.confirmSleepSummary.textContent = `Вы изучили ${done} из 4 ключевых зон пентхауса. Если лечь на диван сейчас, ночь продолжится и Маша скоро вернётся со встречи.`;
  } else {
    dom.confirmSleepSummary.textContent =
      "Вы осмотрели все комнаты апартаментов и проверили рабочий смартфон Маши. Самое время погасить бра и дождаться её возвращения.";
  }
  openModalDialog(dom.confirmSleepDialog);
}

// ==================== СМАРТФОН АРТЁМА (ШКАЛЫ, ЧАТЫ, УЛИКИ, ОТКЛИКИ) ====================
function getArchetypeSummary() {
  const v = state.player.vector;
  if (v >= 2) {
    return {
      title: "Уверенный Альфа",
      desc: "Вы держите взгляд прямо и не боитесь брать мужскую инициативу в напряжённые секунды."
    };
  }
  if (v <= -2) {
    return {
      title: "Тёплый Романтик",
      desc: "Чуткость, бережная забота и внимание к деталям заставляют девушек открываться вам без защиты."
    };
  }
  if (v > 0) {
    return {
      title: "Склонность к Альфе",
      desc: "Спокойная внутренняя твёрдость в сочетании со сдержанным тактом."
    };
  }
  if (v < 0) {
    return {
      title: "Склонность к Ванили",
      desc: "Мягкая эмпатия и деликатность в общении с близкими."
    };
  }
  return {
    title: "Точка баланса",
    desc: "Характер только формируется между бережной чуткостью и решительным напором."
  };
}

function openMcSmartphone(initialTab = mcPhoneActiveTab) {
  mcPhoneActiveTab = ["scales", "chats", "clues"].includes(initialTab) ? initialTab : "scales";
  mcActiveChatId = null;
  mcExpandedClueId = null;
  setPhoneUnread(false);

  const clockMatch = (state.location || "").match(/\d{2}:\d{2}/);
  dom.mcPhoneClock.textContent = clockMatch ? clockMatch[0] : "22:15";

  updateMcPhoneTabButtons();
  renderMcPhoneContent();
  openModalDialog(dom.mcPhoneDialog);
}

function updateMcPhoneTabButtons() {
  dom.mcPhoneDialog.querySelectorAll("[data-mc-tab]").forEach((btn) => {
    const active = btn.getAttribute("data-mc-tab") === mcPhoneActiveTab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });
}

function getContactAvatarUrl(contactId) {
  if (contactId === "katya") {
    return withDevVersion(
      state.flags?.katya_makeover_stage >= 1
        ? "./assets/characters/katya/katya_glow_avatar.webp"
        : "./assets/characters/katya/katya_avatar.webp"
    );
  }
  if (contactId === "lenka") {
    return isCharacterMet("lenka")
      ? withDevVersion("./assets/characters/lenka/lenka_avatar.webp")
      : UNKNOWN_CONTACT_AVATAR_URI;
  }
  return isCharacterMet("masha")
    ? withDevVersion("./assets/characters/masha/masha_avatar.webp")
    : UNKNOWN_CONTACT_AVATAR_URI;
}

function renderMcPhoneContent() {
  const container = dom.mcPhoneBody;
  container.innerHTML = "";

  if (mcPhoneActiveTab === "scales") {
    const arch = getArchetypeSummary();
    const pendulumPct = clamp(50 + state.player.vector * 10, 8, 92);
    const loyaltyPct = clamp(((state.masha.loyalty + 1) / 5) * 100, 6, 100);
    const riskPct = clamp((state.risk / 4) * 100, 4, 100);

    let starsSvgHtml = "";
    for (let i = 1; i <= 5; i++) {
      const filled = i <= state.masha.stars;
      starsSvgHtml += `
        <svg class="icon-svg star-glyph${filled ? " filled" : ""}" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3z" />
        </svg>
      `;
    }

    container.innerHTML = `
      <div class="relation-card">
        <div class="relation-card-top">
          <img class="relation-avatar" src="${getContactAvatarUrl("masha")}" alt="Маша" width="44" height="44" />
          <div class="relation-main">
            <div class="scale-card-head">
              <span class="scale-card-title">Маша</span>
              <span class="scale-card-badge">★ ${state.masha.stars} / 5</span>
            </div>
            <div class="stars-row" aria-label="Звёзд близости: ${state.masha.stars} из 5">${starsSvgHtml}</div>
          </div>
        </div>
        <div class="scale-card-head">
          <span class="scale-card-desc">Доверие: ${state.masha.loyalty} ед.</span>
          <span class="scale-card-desc">Риск: ${state.risk} ед.</span>
        </div>
        <div class="meter-track">
          <div class="meter-fill loyalty" style="width: ${loyaltyPct}%"></div>
        </div>
        <div class="meter-track">
          <div class="meter-fill risk" style="width: ${riskPct}%"></div>
        </div>
        <p class="scale-card-desc">
          ${
            !isCharacterMet("masha")
              ? "Двенадцать лет разлуки — вы ещё не видели, как Маша выглядит сейчас."
              : state.masha.stars >= 1
                ? "Первая искра доверия и домашней непринуждённости между вами уже зажглась."
                : "Двенадцать лет разлуки только позади — Маша привыкает видеть в вас взрослого человека."
          }
        </p>
      </div>

      <div class="relation-card">
        <div class="relation-card-top">
          <img class="relation-avatar" src="${getContactAvatarUrl("katya")}" alt="Катя" width="44" height="44" />
          <div class="relation-main">
            <div class="scale-card-head">
              <span class="scale-card-title">Катя</span>
              <span class="scale-card-badge">${state.relations.katya > 0 ? "Тёплая связь" : "Союзница"}</span>
            </div>
            <p class="scale-card-desc">Проверяет архив канцелярии по делу отца.</p>
          </div>
        </div>
      </div>

      <div class="relation-card">
        <div class="relation-card-top">
          <img class="relation-avatar" src="${getContactAvatarUrl("lenka")}" alt="${isCharacterMet("lenka") ? "Ленка" : "Неизвестный персонаж"}" width="44" height="44" />
          <div class="relation-main">
            <div class="scale-card-head">
              <span class="scale-card-title">${isCharacterMet("lenka") ? "Ленка" : "???"}</span>
              <span class="scale-card-badge">${isCharacterMet("lenka") ? "Знакомы" : "Незнакомка"}</span>
            </div>
            <p class="scale-card-desc">${isCharacterMet("lenka") ? "С порога проверяет вас на прочность и задаёт неудобные вопросы." : "Вы ещё не встречали этого персонажа."}</p>
          </div>
        </div>
      </div>

      <div class="scale-card">
        <div class="scale-card-head">
          <span class="scale-card-title">Вектор характера</span>
          <span class="scale-card-badge">${arch.title}</span>
        </div>
        <div class="pendulum-labels">
          <span>Ваниль (${state.player.vanilla})</span>
          <span>Баланс</span>
          <span>Альфа (${state.player.alpha})</span>
        </div>
        <div class="pendulum-track">
          <span class="pendulum-center-tick"></span>
          <span class="pendulum-thumb" style="left: ${pendulumPct}%"></span>
        </div>
        <p class="scale-card-desc">${arch.desc}</p>
      </div>
    `;
    return;
  }

  if (mcPhoneActiveTab === "chats") {
    if (mcActiveChatId && state.mcChats[mcActiveChatId]) {
      const thread = state.mcChats[mcActiveChatId];
      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "chat-back-inline";
      backBtn.innerHTML = `
        <svg class="icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
        <span>Все чаты</span>
      `;
      backBtn.addEventListener("click", () => {
        mcActiveChatId = null;
        sound.play("tap");
        renderMcPhoneContent();
      });
      container.appendChild(backBtn);

      const list = document.createElement("div");
      list.className = "chat-messages";

      if (thread.messages.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-note";
        empty.textContent = "Сообщений пока нет — только выписанный от руки номер.";
        list.appendChild(empty);
      } else {
        thread.messages.forEach((msg) => {
          const bubble = document.createElement("div");
          bubble.className = `msg-bubble ${msg.dir === "out" ? "out" : "in"}`;
          const attachmentsHtml = Array.isArray(msg.attachments)
            ? `<div class="incoming-msg-attachments">${msg.attachments
                .map((att) => `<span class="attachment-chip">${formatText(att)}</span>`)
                .join("")}</div>`
            : "";
          bubble.innerHTML = `
            <div class="msg-meta">
              <strong>${formatText(thread.title)}</strong>
              <span>${msg.time || ""}</span>
            </div>
            <p>${formatText(msg.text)}</p>
            ${attachmentsHtml}
          `;
          list.appendChild(bubble);
        });
      }

      container.appendChild(list);
      return;
    }

    Object.values(state.mcChats).forEach((thread) => {
      const lastMsg = thread.messages[thread.messages.length - 1];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "chat-thread-btn";
      card.innerHTML = `
        <div class="chat-thread-row">
          <img class="chat-thread-avatar" src="${getContactAvatarUrl(thread.id)}" alt="" width="38" height="38" />
          <div class="thread-content">
            <div class="thread-top">
              <span class="thread-name">${formatText(thread.title)}</span>
              <span class="thread-sub">${lastMsg ? lastMsg.time : "пусто"}</span>
            </div>
            <p class="thread-preview">${
              lastMsg ? formatText(lastMsg.text) : "Текстовых сообщений пока не поступало."
            }</p>
          </div>
        </div>
      `;
      card.addEventListener("click", () => {
        mcActiveChatId = thread.id;
        sound.play("tap");
        renderMcPhoneContent();
      });
      container.appendChild(card);
    });
    return;
  }

  if (mcPhoneActiveTab === "clues") {
    const clueHead = document.createElement("p");
    clueHead.className = "section-subhead";
    clueHead.textContent = `Зацепки и досье (${state.clues.length} / ${Object.keys(CLUES_CATALOG).length})`;
    container.appendChild(clueHead);

    if (state.clues.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = "Пока не собрано ни одной зацепки. Внимательно слушайте собеседников и осматривайте детали.";
      container.appendChild(empty);
    } else {
      state.clues.forEach((clueId) => {
        const clue = CLUES_CATALOG[clueId];
        if (!clue) return;
        const expanded = mcExpandedClueId === clue.id;
        const card = document.createElement("button");
        card.type = "button";
        card.className = "clue-accordion-card";
        card.setAttribute("aria-expanded", expanded ? "true" : "false");

        const thumbHtml = clue.image
          ? `<img class="clue-thumb" src="${withDevVersion(clue.image)}" alt="" width="54" height="54" loading="lazy" decoding="async" />`
          : "";

        card.innerHTML = `
          <div class="clue-card-row">
            ${thumbHtml}
            <div class="thread-content">
              <div class="thread-top">
                <span class="thread-name">${clue.title}</span>
                <span class="thread-sub">${clue.tag}</span>
              </div>
              <p class="thread-preview">${clue.summary}</p>
            </div>
          </div>
          ${
            expanded
              ? `<div class="clue-accordion-detail">
                  <p>${clue.summary}</p>
                  ${clue.detail ? `<p class="clue-accordion-note">${clue.detail}</p>` : ""}
                </div>`
              : ""
          }
        `;
        card.addEventListener("click", () => {
          sound.play("tap");
          mcExpandedClueId = expanded ? null : clue.id;
          renderMcPhoneContent();
        });
        container.appendChild(card);
      });
    }

    const itemsHead = document.createElement("p");
    itemsHead.className = "section-subhead";
    itemsHead.textContent = `Личные вещи (${state.items.length})`;
    container.appendChild(itemsHead);

    state.items.forEach((itemId) => {
      const item = ITEMS_CATALOG[itemId];
      if (!item) return;
      const card = document.createElement("div");
      card.className = "scale-card";
      card.innerHTML = `
        <div class="scale-card-head">
          <span class="scale-card-title">${item.title}</span>
          <span class="scale-card-badge">${item.subtitle}</span>
        </div>
        <p class="scale-card-desc">${item.desc}</p>
      `;
      container.appendChild(card);
    });
  }
}

// ==================== ВТОРОЙ РАБОЧИЙ IPHONE МАШИ (PIN: 1408 + 3 ЧАТА) ====================
function openMashaWorkPhone() {
  pinBuffer = "";
  mashaActiveChatId = null;

  if (state.flags.masha_phone_unlocked) {
    dom.mashaLockScreen.hidden = true;
    dom.mashaUnlockedScreen.hidden = false;
    renderMashaMessenger();
  } else {
    dom.mashaLockScreen.hidden = false;
    dom.mashaUnlockedScreen.hidden = true;
    dom.mashaPinHint.textContent = state.flags.saw_lake_photo_date
      ? "Подсказка со снимка у кровати: летняя дата «14.08»"
      : "Требуется 4-значный PIN. Присмотритесь к вещам на тумбочке у кровати.";
    updatePinDotsUi();
  }

  openModalDialog(dom.mashaPhoneDialog);
}

function updatePinDotsUi(isError = false) {
  dom.mashaPinDots.classList.toggle("is-error", isError);
  dom.mashaPinDots.setAttribute("aria-label", `Введено цифр: ${pinBuffer.length} из 4`);
  const dots = dom.mashaPinDots.querySelectorAll(".pin-dot");
  dots.forEach((dot, idx) => {
    dot.classList.toggle("filled", idx < pinBuffer.length);
  });
}

function handleMashaPinInput(digitOrAction) {
  if (state.flags.masha_phone_unlocked) return;

  if (digitOrAction === "clear") {
    pinBuffer = "";
    sound.play("tap");
    updatePinDotsUi();
    return;
  }

  if (digitOrAction === "back") {
    pinBuffer = pinBuffer.slice(0, -1);
    sound.play("tap");
    updatePinDotsUi();
    return;
  }

  if (pinBuffer.length >= 4) return;
  pinBuffer += String(digitOrAction);
  sound.play("key_beep");
  haptic("light");
  updatePinDotsUi();

  if (pinBuffer.length === 4) {
    if (pinBuffer === MASHA_PIN_CODE) {
      sound.play("achiev");
      haptic("success");
      state.flags.masha_phone_unlocked = true;
      scriptApi.markPropTaken("bedroom_masha_phone");
      scriptApi.addClue("clue_masha_phone");
      pendingPostPhoneSequence = true;
      saveGame();

      setTimeout(() => {
        dom.mashaLockScreen.hidden = true;
        dom.mashaUnlockedScreen.hidden = false;
        renderMashaMessenger();
      }, 220);
    } else {
      sound.play("error");
      haptic("error");
      dom.mashaPinHint.textContent = state.flags.saw_lake_photo_date
        ? "Неверный код. На рамке у качелей выведена дата: 14.08"
        : "Неверный код-пароль. Изучите фотографию у ночника.";
      updatePinDotsUi(true);
      setTimeout(() => {
        pinBuffer = "";
        updatePinDotsUi(false);
      }, 420);
    }
  }
}

function renderMashaMessenger() {
  const container = dom.mashaMessengerBody;
  container.innerHTML = "";

  if (mashaActiveChatId && MASHA_WORK_PHONE_CHATS[mashaActiveChatId]) {
    const chat = MASHA_WORK_PHONE_CHATS[mashaActiveChatId];
    state.flags.masha_chats_read[chat.id] = true;

    dom.btnMashaChatBack.hidden = false;
    dom.mashaHeaderTitle.textContent = chat.title;

    const list = document.createElement("div");
    list.className = "chat-messages";

    chat.messages.forEach((msg) => {
      const bubble = document.createElement("div");
      bubble.className = `msg-bubble ${msg.dir === "out" ? "out" : "in"}`;
      bubble.innerHTML = `
        <div class="msg-meta">
          <strong>${formatText(msg.sender)}</strong>
          <span>${msg.time}</span>
        </div>
        <p>${formatText(msg.text)}</p>
      `;
      list.appendChild(bubble);
    });

    container.appendChild(list);
    saveGame();
    return;
  }

  dom.btnMashaChatBack.hidden = true;
  dom.mashaHeaderTitle.textContent = "Чаты Маши (Рабочий iPhone)";

  Object.values(MASHA_WORK_PHONE_CHATS).forEach((chat) => {
    const lastMsg = chat.messages[chat.messages.length - 1];
    const isRead = Boolean(state.flags.masha_chats_read?.[chat.id]);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "chat-thread-btn";
    card.innerHTML = `
      <div class="thread-top">
        <span class="thread-name">${chat.title}</span>
        <span class="thread-sub">${isRead ? lastMsg.time : `Новое • ${lastMsg.time}`}</span>
      </div>
      <p class="thread-preview">${formatText(lastMsg.text)}</p>
    `;
    card.addEventListener("click", () => {
      mashaActiveChatId = chat.id;
      sound.play("tap");
      renderMashaMessenger();
    });
    container.appendChild(card);
  });
}

// ==================== СИСТЕМНОЕ МЕНЮ И ФИНАЛ ПРОЛОГА ====================
function openSystemMenu(initialTab = "settings") {
  const activeTab = initialTab === "history" ? "history" : "settings";
  renderBacklogList();
  syncSoundUi();
  syncMotionUi();
  dom.btnTextSpeedToggle.textContent = prefs.textSpeed === "instant" ? "Мгновенная" : "Плавная";
  dom.systemMenuDialog.querySelectorAll("[data-menu-tab]").forEach((btn) => {
    const isTarget = btn.getAttribute("data-menu-tab") === activeTab;
    btn.classList.toggle("active", isTarget);
    btn.setAttribute("aria-selected", isTarget ? "true" : "false");
  });
  dom.menuHistoryPane.hidden = activeTab !== "history";
  dom.menuSettingsPane.hidden = activeTab !== "settings";
  openModalDialog(dom.systemMenuDialog);
}

function renderBacklogList() {
  dom.backlogList.innerHTML = "";
  if (!state.backlog || state.backlog.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-note";
    empty.textContent = "История реплик пока пуста.";
    dom.backlogList.appendChild(empty);
    return;
  }

  [...state.backlog].reverse().forEach((entry) => {
    const item = document.createElement("div");
    item.className = "backlog-entry";
    item.innerHTML = `
      <span class="backlog-speaker">${entry.speaker}</span>
      <p class="backlog-text">${entry.text}</p>
    `;
    dom.backlogList.appendChild(item);
  });
}

function completePrologueFinale() {
  state.prologueCompleted = true;
  state.mode = "epilogue";
  sound.setChoiceDuck(false);
  state.lastMusic = "title_main";
  state.lastMusicVolume = 0.85;
  state.lastMusicFilter = "none";
  sound.setMusic("title_main", { fadeIn: 3.0, fadeOut: 2.0, volume: 0.85 });
  applyStageSprite(null);
  applyStageSprites(null);
  applyPropOverlay(null);
  applyIncomingCard(null);
  dom.vnBottomPanel.hidden = true;
  dom.epilogueBar.hidden = false;
  saveGame();

  renderEndingSummary();
  openModalDialog(dom.endingDialog);
}

function renderEndingSummary() {
  const arch = getArchetypeSummary();
  const totalClues = Object.keys(CLUES_CATALOG).length;
  const fantasyNotes = {
    katya:
      "Ночная фантазия (Глава 4): перед сном в гостевой спальне мысли унесли вас к Кате — рыжим косичкам, веснушкам и чёрному кружеву.",
    masha:
      "Ночная фантазия (Глава 4): перед сном в гостевой спальне запретное притяжение взяло верх — в воображении осталась Маша в кремовом шёлке.",
    lenka:
      "Ночная фантазия (Глава 4): перед сном в гостевой спальне вспыхнул утренний накал с Ленкой — алое кружево и дерзкая ухмылка."
  };

  const branchNotes = [
    state.flags.ch2_masha_believed_mc
      ? "Глава 2 (провокация Ленки): Маша раскусила спектакль подруги, но страх за тайну пентхауса заставил вас уйти."
      : "Глава 2 (провокация Ленки): ссора на пике эмоций пробила трещину в доверии Маши, и вы гордо покинули её дом.",
    state.flags.lenka_temptation === "yielded"
      ? "На диване с Ленкой вы на миг поддались соблазну (повышенный Риск), прежде чем щёлкнул замок."
      : "На диване с Ленкой вы держали дистанцию до самого прихода Маши.",
    state.flags.katya_lip_touch
      ? "Глава 3 (Парк Горького): преобразившаяся Катя растаяла от вашего прикосновения на кленовой аллее."
      : "Глава 3 (Парк Горького): тёплая прогулка с преобразившейся Катей вернула вам почву под ногами.",
    ...(typeof state.flags.katya_restroom_peeked === "boolean"
      ? [
          state.flags.katya_restroom_peeked
            ? "У паркового павильона вы не удержались у приоткрытой двери — Катя вспылила, но быстро оттаяла."
            : "У паркового павильона вы вовремя отвели взгляд и закрыли дверь, заслужив искреннее доверие Кати."
        ]
      : []),
    "Тайна отца (Глава 3 → Глава 4): в корпус часов Виктора встроено двойное дно от мастера на Старом Арбате — вы прислушались к предупреждению Кати, не пошли туда в одиночку и вернулись в пентхаус Маши, пока Катя проверяет по реестру Вадима Коршунова.",
    ...(state.flags.ch4_fantasy_girl && fantasyNotes[state.flags.ch4_fantasy_girl]
      ? [fantasyNotes[state.flags.ch4_fantasy_girl]]
      : [])
  ];

  dom.endingSummaryBody.innerHTML = `
    <p class="dialog-lead">
      Часть 1 (Главы 1–4) завершена! Все решения, вектор характера и собранные улики сохранены для <strong>Части 2</strong>.
    </p>
    <div class="ending-stat-grid">
      <div class="ending-stat-box">
        <span>Архетип ${formatText("{mc_gen}")}</span>
        <strong>${arch.title}</strong>
      </div>
      <div class="ending-stat-box">
        <span>Близость с Машей</span>
        <strong>★${state.masha.stars} / 5</strong>
      </div>
      <div class="ending-stat-box">
        <span>Доверие / Риск</span>
        <strong>${state.masha.loyalty} / ${state.risk}</strong>
      </div>
      <div class="ending-stat-box">
        <span>Собрано зацепок</span>
        <strong>${state.clues.length} из ${totalClues}</strong>
      </div>
    </div>
    <ul class="ending-recap-list">
      ${branchNotes.map((line) => `<li>${line}</li>`).join("")}
    </ul>
  `;
}

// ==================== ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ (TITLE <-> GAME) ====================
function formatTitleMeta(saved) {
  const playerName = saved.player?.name || "Артём";
  const rawLoc = String(saved.location || "Москва").trim();
  const locParts = rawLoc
    .split(/\s*[•·]\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const letters = part.replace(/[^А-ЯЁA-Zа-яёa-z]/g, "");
      if (letters.length > 1 && letters === letters.toUpperCase()) {
        const lower = part.toLowerCase();
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      }
      return part;
    });
  return [playerName, ...locParts].join(", ");
}

function refreshTitleButtons() {
  const saved = loadSavedGame();
  const newGameLabel = dom.btnNewGame?.querySelector("span");
  if (saved) {
    dom.btnContinue.hidden = false;
    dom.continueMeta.textContent = formatTitleMeta(saved);
    if (dom.btnNewGame) {
      dom.btnNewGame.classList.remove("btn-primary");
      dom.btnNewGame.classList.add("btn-secondary");
      if (newGameLabel) newGameLabel.textContent = "Новая игра";
    }
  } else {
    dom.btnContinue.hidden = true;
    if (dom.btnNewGame) {
      dom.btnNewGame.classList.remove("btn-secondary");
      dom.btnNewGame.classList.add("btn-primary");
      if (newGameLabel) newGameLabel.textContent = "Начать историю";
    }
  }
}

function showScreen(screenName) {
  const isGame = screenName === "game";
  dom.titleScreen.classList.toggle("active", !isGame);
  dom.gameScreen.classList.toggle("active", isGame);
  setCleanFrame(false);

  if (!isGame) {
    sound.setChoiceDuck(false);
    sound.stopAmbience(1.0);
    sound.setMusic("title_main", { fadeIn: 2.2, fadeOut: 1.5, volume: 0.9 });
    stopStageVideoDom();
    applyStageSprite(null);
    applyStageSprites(null);
    applyPropOverlay(null);
    applyIncomingCard(null);
    fxEngine?.setMode("none");
    refreshTitleButtons();
    syncTitleVideoPlayback();
  } else {
    syncTitleVideoPlayback();
    fxEngine?.resize();
    syncStageVideoPlayback();
  }
  emitDevUpdate();
}

function startFreshGameWithName(playerName) {
  clearSavedGame();
  state = createInitialState(playerName);
  state.started = true;
  ephemeralQueue = [];
  activeChoices = null;
  lastSpokenContext = "";
  currentDisplayedBgUrl = "";
  currentDisplayedBgPath = "";
  currentRequestedBgPath = "";
  stopStageVideoDom();
  applyStageSprite(null);
  applyStageSprites(null);
  applyPropOverlay(null);
  applyIncomingCard(null);

  setPhoneUnread(false);
  showScreen("game");
  jumpToStoryBlock("Intro_1");
}

function startChapterDirectJump(targetBlockId) {
  const saved = loadSavedGame();
  const baseName = saved?.player?.name || state.player?.name || "Артём";
  state = saved ? { ...createInitialState(baseName), ...saved } : createInitialState(baseName);
  state.started = true;
  state.prologueCompleted = false;
  state.mode = "story";

  if (!state.flags) state.flags = {};
  if (/^Intro_[123]/.test(String(targetBlockId))) {
    state.flags.cafeTopics = {};
  }
  state.flags.masha_met = !/^Intro_[12](?:_|$)/.test(String(targetBlockId));
  state.flags.lenka_met = /^Ch[234]_/.test(String(targetBlockId));

  // Базовые улики и предметы Главы 1, если игрок прыгнул сразу в Главу 2 или 3 с чистого листа
  if (!Array.isArray(state.items)) state.items = ["orphanage_referral", "father_watch"];
  if (!Array.isArray(state.clues)) state.clues = [];
  if (!state.items.includes("katya_cross")) state.items.push("katya_cross");
  for (const baseClue of ["clue_monpansier", "clue_father_week", "clue_realtor_cover", "clue_katya_archive"]) {
    if (!state.clues.includes(baseClue)) state.clues.push(baseClue);
  }
  if (saved == null) {
    state.masha.loyalty = 2;
    state.masha.stars = 1;
  }
  if ((targetBlockId === "Ch3_1" || /^Ch[34]_/.test(String(targetBlockId))) && !state.clues.includes("clue_lenka_penthouse_owner")) {
    state.clues.push("clue_lenka_penthouse_owner");
  }
  if (targetBlockId === "Ch4_1" || /^Ch4_/.test(String(targetBlockId))) {
    state.flags.katya_makeover_stage = 1;
    state.currentChapter = 4;
    for (const ch3Clue of ["clue_vadim_custody", "clue_father_watch_cache"]) {
      if (!state.clues.includes(ch3Clue)) state.clues.push(ch3Clue);
    }
  }

  ephemeralQueue = [];
  activeChoices = null;
  lastSpokenContext = "";
  currentDisplayedBgUrl = "";
  currentDisplayedBgPath = "";
  currentRequestedBgPath = "";
  state.lastBg = null;
  state.lastSprite = null;
  state.lastSprites = null;
  state.lastVideo = null;
  state.lastVideoEndBg = null;
  const defAudio = getBlockAudioDefaults(targetBlockId);
  state.lastMusic = defAudio.music;
  state.lastMusicVolume = 1.0;
  state.lastMusicFilter = "none";
  state.lastAmbience = defAudio.ambience;
  state.lastAmbienceVolume = 1.0;
  stopStageVideoDom();
  applyStageSprite(null);
  applyStageSprites(null);
  applyPropOverlay(null);
  applyIncomingCard(null);
  setPhoneUnread(false);
  showScreen("game");
  jumpToStoryBlock(targetBlockId);
}

function resumeSavedGame() {
  const saved = loadSavedGame();
  if (!saved) {
    openModalDialog(dom.nameDialog);
    return;
  }

  state = saved;
  ephemeralQueue = [];
  activeChoices = null;
  currentDisplayedBgUrl = "";
  currentDisplayedBgPath = "";
  currentRequestedBgPath = "";
  stopStageVideoDom();

  setPhoneUnread(state.phoneUnread);
  dom.hudLocationBadge.textContent = state.location || "МОСКВА";
  showScreen("game");

  if (state.lastMusic) {
    sound.setMusic(state.lastMusic, {
      fadeIn: 2.0,
      fadeOut: 1.5,
      volume: state.lastMusicVolume ?? 1.0,
      filter: state.lastMusicFilter || "none"
    });
  }
  if (state.lastAmbience) {
    sound.setAmbience(state.lastAmbience, {
      fadeIn: 1.2,
      fadeOut: 1.0,
      volume: state.lastAmbienceVolume ?? 1.0
    });
  }

  if (state.mode === "sandbox") {
    enterPenthouseSandbox(state.sandbox?.currentRoom || "living");
    return;
  }

  if (state.mode === "epilogue" || state.prologueCompleted) {
    applyStageBackground(state.lastBg, state.lastCam);
    fxEngine?.setMode(state.lastFxShader || "none");
    completePrologueFinale();
    return;
  }

  const resumeBg = isMotionDisabled() && state.lastVideoEndBg ? state.lastVideoEndBg : state.lastBg;
  applyStageBackground(resumeBg, state.lastCam, { preserveStateBg: resumeBg !== state.lastBg });
  applyStageVideo(state.lastVideo, state.lastVideoMode || "loop");
  if (!isStoryCgBg(state.lastBg) && state.lastSprites) {
    applyStageSprites(state.lastSprites, lastRenderRole);
  } else {
    applyStageSprites(null);
    applyStageSprite(isStoryCgBg(state.lastBg) ? null : state.lastSprite);
  }
  fxEngine?.setMode(state.lastFxShader || "none");
  runCurrentStoryStep();
}

// ==================== СОБЫТИЯ ИНТЕРФЕЙСА И КЛАВИАТУРЫ ====================
function bindEvents() {
  dom.titleSoundBtn?.addEventListener("click", toggleGlobalSound);
  dom.gameSoundBtn?.addEventListener("click", toggleGlobalSound);
  dom.btnMenuSoundToggle?.addEventListener("click", toggleGlobalSound);
  dom.btnMenuMotionToggle?.addEventListener("click", toggleMotionPaused);

  const wireMixerSlider = (inputEl, valEl, channel, prefKey) => {
    if (!inputEl) return;
    inputEl.addEventListener("input", (e) => {
      sound.unlock();
      const raw = Number(e.target.value);
      const val = clampUnitVol(Number.isFinite(raw) ? raw / 100 : prefs[prefKey], prefs[prefKey]);
      prefs[prefKey] = val;
      sound.setChannelVolume(channel, val);
      if (valEl) valEl.textContent = `${Math.round(val * 100)}%`;
      savePrefs();
    });
    if (channel === "fx") {
      inputEl.addEventListener("change", () => {
        if (!sound.muted) sound.play("tap");
      });
    }
  };
  wireMixerSlider(dom.sliderMusicVol, dom.valMusicVol, "music", "musicVol");
  wireMixerSlider(dom.sliderAmbienceVol, dom.valAmbienceVol, "ambience", "ambienceVol");
  wireMixerSlider(dom.sliderSfxVol, dom.valSfxVol, "fx", "sfxVol");
  window
    .matchMedia?.("(prefers-reduced-motion: reduce)")
    ?.addEventListener?.("change", syncMotionUi);

  dom.btnNewGame.addEventListener("click", () => {
    sound.play("tap");
    dom.playerNameInput.value = state.player?.name || "Артём";
    openModalDialog(dom.nameDialog);
  });

  dom.btnOpenEpisodes?.addEventListener("click", () => {
    sound.play("tap");
    openModalDialog(dom.episodesDialog);
  });

  dom.episodesDialog?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-jump-chapter]");
    if (!btn) return;
    const targetChapter = btn.getAttribute("data-jump-chapter");
    sound.play("choice");
    closeModalDialog(dom.episodesDialog);
    if (targetChapter === "Intro_1" && !loadSavedGame()) {
      dom.playerNameInput.value = state.player?.name || "Артём";
      openModalDialog(dom.nameDialog);
    } else {
      startChapterDirectJump(targetChapter);
    }
  });

  dom.nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sound.play("choice");
    const chosenName = dom.playerNameInput.value.trim() || "Артём";
    closeModalDialog(dom.nameDialog);
    startFreshGameWithName(chosenName);
  });

  dom.btnContinue.addEventListener("click", () => {
    sound.play("choice");
    resumeSavedGame();
  });

  // Верхний HUD
  dom.btnMcPhone.addEventListener("click", () => {
    sound.play("tap");
    haptic("light");
    openMcSmartphone();
  });

  dom.btnMenu.addEventListener("click", () => {
    sound.play("tap");
    openSystemMenu("settings");
  });

  dom.btnDialogueHistory?.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.play("tap");
    openSystemMenu("history");
  });

  dom.btnDialogueClean?.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.play("tap");
    setCleanFrame(!dom.appRoot.classList.contains("clean-frame"));
  });

  // Клик в любое место экрана сцены листает реплику (или выходит из режима «Чистый кадр»)
  dom.stageViewport.addEventListener("click", (e) => {
    if (dom.appRoot.classList.contains("clean-frame")) {
      setCleanFrame(false);
      return;
    }
    if (
      e.target.closest(
        "button, a, .queens-spread-overlay, .epilogue-bar"
      )
    ) {
      return;
    }
    if (state.mode === "story" || dom.gameScreen.classList.contains("is-inspecting-spot")) {
      handleAdvanceAction();
    }
  });

  // Продвижение реплик кликом или клавишами Space / Enter / ArrowRight
  dom.dialogueBox.addEventListener("click", handleAdvanceAction);

  document.addEventListener("keydown", (e) => {
    if (dom.mashaPhoneDialog.open && !state.flags.masha_phone_unlocked) {
      if (/^[0-9]$/.test(e.key)) {
        handleMashaPinInput(e.key);
        return;
      }
      if (e.key === "Backspace") {
        handleMashaPinInput("back");
        return;
      }
    }

    if (isAnyModalDialogOpen() || !dom.gameScreen.classList.contains("active")) return;

    const tag = document.activeElement?.tagName;
    const isTypingField =
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      document.activeElement?.isContentEditable;

    if (
      !isTypingField &&
      !activeChoices &&
      (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") &&
      !e.target?.closest?.("button, a, .hud-icon-btn, dialog")
    ) {
      e.preventDefault();
      handleAdvanceAction();
    }
  });

  // Вкладки смартфона Артёма
  dom.mcPhoneDialog.querySelectorAll("[data-mc-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      mcPhoneActiveTab = btn.getAttribute("data-mc-tab");
      mcActiveChatId = null;
      mcExpandedClueId = null;
      sound.play("tap");
      updateMcPhoneTabButtons();
      renderMcPhoneContent();
    });
  });

  // PIN-клавиатура и кнопка «Назад» в рабочем iPhone Маши
  dom.mashaPinPad.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.hasAttribute("data-pin-digit")) {
      handleMashaPinInput(btn.getAttribute("data-pin-digit"));
    } else if (btn.hasAttribute("data-pin-action")) {
      handleMashaPinInput(btn.getAttribute("data-pin-action"));
    }
  });

  dom.btnMashaChatBack.addEventListener("click", () => {
    mashaActiveChatId = null;
    sound.play("tap");
    renderMashaMessenger();
  });

  // Песочница Intro_4: кнопка подтверждения сна после осмотра всех зон
  dom.sandboxProgressPill?.addEventListener("click", () => {
    if (countExploredSandboxGoals(state) < 4) return;
    sound.play("tap");
    openSleepConfirmation();
  });

  dom.btnConfirmSleepNow.addEventListener("click", () => {
    sound.play("choice");
    closeModalDialog(dom.confirmSleepDialog);
    jumpToStoryBlock("Intro_5");
  });

  // Вкладки системного меню
  dom.systemMenuDialog.querySelectorAll("[data-menu-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-menu-tab");
      sound.play("tap");
      dom.systemMenuDialog.querySelectorAll("[data-menu-tab]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      dom.menuHistoryPane.hidden = tab !== "history";
      dom.menuSettingsPane.hidden = tab !== "settings";
    });
  });

  dom.btnTextSpeedToggle.addEventListener("click", () => {
    prefs.textSpeed = prefs.textSpeed === "instant" ? "smooth" : "instant";
    savePrefs();
    sound.play("tap");
    dom.btnTextSpeedToggle.textContent = prefs.textSpeed === "instant" ? "Мгновенная" : "Плавная";
  });

  dom.btnMenuEpisodes?.addEventListener("click", () => {
    sound.play("tap");
    closeModalDialog(dom.systemMenuDialog);
    openModalDialog(dom.episodesDialog);
  });

  dom.btnReturnTitle.addEventListener("click", () => {
    sound.play("tap");
    closeModalDialog(dom.systemMenuDialog);
    showScreen("title");
  });

  dom.btnResetProgressMenu.addEventListener("click", () => {
    sound.play("tap");
    if (!resetConfirmArmed) {
      resetConfirmArmed = true;
      dom.btnResetProgressMenu.textContent = "Нажмите ещё раз для полного сброса";
      return;
    }
    resetConfirmArmed = false;
    clearSavedGame();
    closeModalDialog(dom.systemMenuDialog);
    showScreen("title");
    enqueueToast("Прогресс сброшен");
  });

  // Кнопки экрана итогов Пролога + плашки эпилога
  dom.btnEndingOpenPhone.addEventListener("click", () => {
    sound.play("tap");
    closeModalDialog(dom.endingDialog);
    openMcSmartphone("scales");
  });

  const replaySandboxHandler = () => {
    sound.play("choice");
    closeModalDialog(dom.endingDialog);
    state.prologueCompleted = false;
    enterPenthouseSandbox("living");
  };

  const restartPrologueHandler = () => {
    sound.play("choice");
    closeModalDialog(dom.endingDialog);
    openModalDialog(dom.nameDialog);
  };

  dom.btnEndingReplaySandbox.addEventListener("click", replaySandboxHandler);
  dom.btnEpilogueSandbox.addEventListener("click", replaySandboxHandler);
  dom.btnEndingRestart.addEventListener("click", restartPrologueHandler);
  dom.btnEpilogueRestart.addEventListener("click", restartPrologueHandler);

  dom.btnReopenEnding.addEventListener("click", () => {
    sound.play("tap");
    renderEndingSummary();
    openModalDialog(dom.endingDialog);
  });
}

// ==================== ИНИЦИАЛИЗАЦИЯ И DEV BRIDGE ====================
function installDevBridge() {
  window.__MASHA_DEV__ = {
    getSnapshot() {
      const block = SCRIPT[state.blockId] || [];
      return {
        screen: dom.gameScreen.classList.contains("active") ? "game" : "title",
        mode: state.mode,
        blockId: state.blockId,
        stepIndex: state.stepIndex,
        totalSteps: block.length,
        location: state.location,
        music: state.lastMusic,
        ambience: state.lastAmbience,
        bg: state.lastBg,
        sprite: state.lastSprite,
        sprites: state.lastSprites ? { ...state.lastSprites } : null,
        spritePosClass: lastSpritePosClass,
        video: state.lastVideo,
        avatar: lastAvatarPath,
        avatarHiddenByGdd: lastAvatarHiddenByGdd,
        role: lastRenderRole,
        portraitMood: lastPortraitMood,
        speaker: lastSpeaker,
        lineText: lastLineText,
        sandboxRoom: state.sandbox?.currentRoom || "living",
        worldTime: state.sandbox?.worldTime || "rain_evening",
        katyaGlow: state.flags?.katya_makeover_stage || 0,
        stats: {
          loyalty: state.masha.loyalty,
          alpha: state.player.alpha,
          vanilla: state.player.vanilla,
          risk: state.risk
        }
      };
    },
    jumpTo(blockId, stepIndex = 0) {
      const wasStarted = state.started;
      if (!wasStarted) {
        startChapterDirectJump(blockId);
      }
      if (!state.flags) state.flags = {};
      if (blockId === "Intro_3_cafe_hub" || /^Intro_(?:1|2|3$|3_trap_|3_hug)/.test(String(blockId))) {
        state.flags.cafeTopics = {};
      }
      state.flags.masha_met = !/^Intro_[12](?:_|$)/.test(String(blockId));
      state.flags.lenka_met = /^Ch[234]_/.test(String(blockId));
      state.flags.katya_makeover_stage = /^(?:Ch3_[2345]|Ch4_)/.test(String(blockId)) ? 1 : 0;
      if (/^Ch4_/.test(String(blockId))) {
        state.currentChapter = 4;
      }
      jumpToStoryStep(blockId, stepIndex, { skipHistory: !wasStarted });
      saveGame();
    },
    stepBack() {
      if (state.mode !== "story") return;
      if (state.stepIndex > 0) {
        jumpToStoryStep(state.blockId, state.stepIndex - 1, { skipHistory: true });
        return;
      }
      const prev = devNavHistory.pop();
      if (prev && prev.blockId) {
        jumpToStoryStep(prev.blockId, prev.stepIndex, { skipHistory: true });
      }
    },
    stepNext() {
      if (activeChoices) return;
      if (isTyping) stopTyping(true);
      handleAdvanceAction();
    },
    replayCurrentStep() {
      if (state.mode === "sandbox") {
        renderSandboxRoom(state.sandbox.currentRoom);
      } else if (state.mode === "story") {
        jumpToStoryStep(state.blockId, state.stepIndex, { skipHistory: true });
      }
      emitDevUpdate();
    },
    setStat(key, val) {
      const n = Number(val) || 0;
      if (key === "loyalty") state.masha.loyalty = clamp(n, -5, 12);
      if (key === "risk") state.risk = clamp(n, 0, 15);
      if (key === "alpha") state.player.alpha = Math.max(0, n);
      if (key === "vanilla") state.player.vanilla = Math.max(0, n);
      state.player.vector = clamp(state.player.alpha - state.player.vanilla, -10, 10);
      saveGame();
      emitDevUpdate();
    },
    setFlag(key, val) {
      if (!state.flags) state.flags = {};
      state.flags[key] = val;
      if (key === "katya_makeover_stage") {
        applyPortraitAvatar(lastRenderRole, lastPortraitMood, lastSpeaker);
      }
      saveGame();
      emitDevUpdate();
    },
    enterSandbox(roomId = "living") {
      if (!dom.gameScreen.classList.contains("active")) showScreen("game");
      state.started = true;
      enterPenthouseSandbox(roomId);
      emitDevUpdate();
    },
    bustAsset(gameRel) {
      const norm = normalizeDevGameRel(gameRel);
      if (!norm) return;
      const ver = Date.now();
      devAssetVersions.set(norm, ver);
      for (const k of Array.from(assetCache.keys())) {
        if (normalizeDevGameRel(k) === norm) assetCache.delete(k);
      }
      const titleImg = document.getElementById("titleCoverImg");
      if (titleImg && normalizeDevGameRel(titleImg.getAttribute("src")) === norm) {
        titleImg.src = withDevVersion("./assets/ui/title_cover.webp");
      }
      if (normalizeDevGameRel(state.lastBg) === norm) {
        currentDisplayedBgUrl = "";
        applyStageBackground(state.lastBg, state.lastCam);
      }
      if (normalizeDevGameRel(state.lastSprite) === norm) {
        applyStageSprite(state.lastSprite, lastSpritePosExplicit);
      }
      if (
        state.lastSprites &&
        (normalizeDevGameRel(state.lastSprites.left) === norm ||
          normalizeDevGameRel(state.lastSprites.right) === norm)
      ) {
        applyStageSprites(state.lastSprites, lastRenderRole);
      }
      if (normalizeDevGameRel(state.lastVideo) === norm) {
        currentDisplayedVideoUrl = "";
        applyStageVideo(state.lastVideo, state.lastVideoMode);
      }
      if (normalizeDevGameRel(lastAvatarPath) === norm) {
        applyPortraitAvatar(lastRenderRole, lastPortraitMood, lastSpeaker);
      }
      if (state.mode === "sandbox") {
        renderSandboxRoom(state.sandbox.currentRoom);
      }
      emitDevUpdate();
    },
    bustAllAssets() {
      const ver = Date.now();
      for (const pathVal of [
        state.lastBg,
        state.lastSprite,
        state.lastSprites?.left,
        state.lastSprites?.right,
        state.lastVideo,
        lastAvatarPath,
        "./assets/ui/title_cover.webp"
      ]) {
        const norm = normalizeDevGameRel(pathVal);
        if (norm) devAssetVersions.set(norm, ver);
      }
      assetCache.clear();
      currentDisplayedBgUrl = "";
      currentDisplayedVideoUrl = "";
      this.bustAsset("ui/title_cover.webp");
      this.replayCurrentStep();
    },
    syncLayout() {
      fxEngine?.resize();
    }
  };
}

function preventDoubleTapZoom() {
  document.addEventListener("dblclick", (e) => {
    e.preventDefault();
  }, { passive: false });

  document.addEventListener("gesturestart", (e) => {
    e.preventDefault();
  }, { passive: false });
}

function bootstrap() {
  preventDoubleTapZoom();
  initTelegramMiniApp();
  sound.setChannelVolume("music", prefs.musicVol);
  sound.setChannelVolume("ambience", prefs.ambienceVol);
  sound.setChannelVolume("fx", prefs.sfxVol);
  sound.setMuted(prefs.muted);
  syncSoundUi();
  bindSoundUnlock();
  document.addEventListener("visibilitychange", () => sound.handleVisibilityChange());

  fxEngine = new FxEngine(dom.fxCanvas);
  setupTitleCoverVideo();
  syncMotionUi();
  setupDialogs();
  bindEvents();
  installDevBridge();
  refreshTitleButtons();
  syncTitleVideoPlayback();
  initOptionalV2Assets();

  // Восстановление позиции после горячей перезагрузки в режиме разработчика
  try {
    const restoreRaw = sessionStorage.getItem("masha_dev_restore");
    if (restoreRaw) {
      sessionStorage.removeItem("masha_dev_restore");
      const snap = JSON.parse(restoreRaw);
      const saved = loadSavedGame();
      if (saved) state = saved;
      if (snap.screen === "game") {
        state.started = true;
        showScreen("game");
        if (snap.mode === "sandbox") {
          if (snap.worldTime) state.sandbox.worldTime = snap.worldTime;
          enterPenthouseSandbox(snap.sandboxRoom || "living");
        } else if (snap.blockId) {
          jumpToStoryStep(snap.blockId, Number(snap.stepIndex) || 0, { skipHistory: true });
        }
      }
    }
  } catch {}

  if (!dom.gameScreen?.classList.contains("active")) {
    sound.setMusic("title_main", { fadeIn: 2.5, fadeOut: 1.5, volume: 0.9 });
  }

  const devParam = new URLSearchParams(window.location.search).get("dev");
  if (devParam === "1" || sessionStorage.getItem("masha_dev_mode") === "1") {
    import("./dev_mode.js?v=5.7").then((m) => m.initDevUi({ open: true })).catch(() => {});
  }

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    const isTypingField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable;
    if ((e.key === "F2" || (e.shiftKey && e.code === "KeyD" && !isTypingField)) && !window.__MASHA_DEV_UI_LOADING__) {
      if (document.getElementById("devDirectorPanel")) return;
      e.preventDefault();
      window.__MASHA_DEV_UI_LOADING__ = true;
      import("./dev_mode.js?v=5.7")
        .then((m) => m.initDevUi({ open: true }))
        .finally(() => {
          window.__MASHA_DEV_UI_LOADING__ = false;
        });
    }
  });

  // Восстановление сохранения из Telegram CloudStorage, если локальное хранилище пусто
  if (!loadSavedGame() && tg?.CloudStorage?.getItem) {
    try {
      tg.CloudStorage.getItem(SAVE_KEY, (err, val) => {
        if (!err && val && !loadSavedGame()) {
          localStorage.setItem(SAVE_KEY, val);
          refreshTitleButtons();
        }
      });
    } catch {}
  }
}

bootstrap();
