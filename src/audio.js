// 3-канальный WebAudio-движок в архитектуре Amnesia 2.0 Remaster:
// music (2 деки кроссфейда + дакинг + lowpass), ambience (2 деки + фильтры), fx (буферные сэмплы + UI-тоны).

const AUDIO_ASSET_VER = "5.9";

export const MUSIC_MANIFEST = {
  title_main: { file: "title_main.mp3", baseVol: 0.48 },
  rain_departure: { file: "rain_departure.mp3", baseVol: 0.46 },
  moscow_dusk: { file: "moscow_dusk.mp3", baseVol: 0.45 },
  masha_cafe_warm: { file: "masha_cafe_warm.mp3", baseVol: 0.44 },
  porsche_night: { file: "porsche_night.mp3", baseVol: 0.44 },
  penthouse_mystery: { file: "penthouse_mystery.mp3", baseVol: 0.46 },
  masha_velvet_night: { file: "masha_velvet_night.mp3", baseVol: 0.45 },
  masha_cards_lounge: { file: "masha_cards_lounge.mp3", baseVol: 0.44 },
  morning_penthouse: { file: "morning_penthouse.mp3", baseVol: 0.44 },
  lenka_shark: { file: "lenka_shark.mp3", baseVol: 0.45 },
  lenka_seduction: { file: "lenka_seduction.mp3", baseVol: 0.45 },
  drama_heartbreak: { file: "drama_heartbreak.mp3", baseVol: 0.48 },
  katya_park_sun: { file: "katya_park_sun.mp3", baseVol: 0.44 },
  noir_conspiracy: { file: "noir_conspiracy.mp3", baseVol: 0.46 },
  insomnia_pulse: { file: "insomnia_pulse.mp3", baseVol: 0.45 },
  katya_dream: { file: "katya_dream.mp3", baseVol: 0.46 }
};

export const AMBIENCE_PRESETS = {
  rain: { file: "rain.mp3", baseVol: 0.42, lowpassHz: null },
  cafe: { file: "rain.mp3", baseVol: 0.16, lowpassHz: 480 },
  car: { file: "car.mp3", baseVol: 0.36, lowpassHz: null },
  trolleybus: { file: "car.mp3", baseVol: 0.36, lowpassHz: null },
  memory: { file: "memory.mp3", baseVol: 0.42, lowpassHz: null },
  shower: { file: "shower.mp3", baseVol: 0.38, lowpassHz: null },
  water_sink: { file: "water_sink.mp3", baseVol: 0.28, lowpassHz: 650 },
  park: { file: "park.mp3", baseVol: 0.32, lowpassHz: null },
  city: { file: "city.mp3", baseVol: 0.32, lowpassHz: null },
  penthouse: { file: "city.mp3", baseVol: 0.14, lowpassHz: 380 },
  morning: { file: "park.mp3", baseVol: 0.14, lowpassHz: 1800 }
};

export const FX_MANIFEST = {
  door: { file: "door.mp3", baseVol: 0.8 },
  door_open: { file: "door_open.mp3", baseVol: 0.78 },
  door_car: { file: "door_car.mp3", baseVol: 0.8 },
  door_locked: { file: "door_locked.mp3", baseVol: 0.85 },
  latch: { file: "latch.mp3", baseVol: 0.8 },
  elevator: { file: "elevator.mp3", baseVol: 0.75 },
  clothes_drop: { file: "clothes_drop.mp3", baseVol: 0.72 },
  small_door: { file: "small_door.mp3", baseVol: 0.76 },
  leaf_crunch: { file: "leaf_crunch.mp3", baseVol: 0.78 },
  brakes: { file: "brakes.mp3", baseVol: 0.72 },
  phone_ring: { file: "phone_ring.mp3", baseVol: 0.65 },
  phone_dial: { file: "phone_dial.mp3", baseVol: 0.65 },
  phone_end: { file: "phone_end.mp3", baseVol: 0.7 },
  phone_buzz: { file: "phone_buzz.mp3", baseVol: 0.78 },
  notify: { file: "notify.mp3", baseVol: 0.72 },
  glass_clink: { file: "glass_clink.mp3", baseVol: 0.75 },
  cup: { file: "cup.mp3", baseVol: 0.72 },
  cloth: { file: "cloth.mp3", baseVol: 0.78 },
  undress: { file: "undress.mp3", baseVol: 0.78 },
  zip: { file: "zip.mp3", baseVol: 0.82 },
  towel: { file: "towel.mp3", baseVol: 0.78 },
  blanket: { file: "blanket.mp3", baseVol: 0.78 },
  heels: { file: "heels.mp3", baseVol: 0.78 },
  heartbeat: { file: "heartbeat.mp3", baseVol: 0.85 },
  kiss_cheek: { file: "kiss_cheek.mp3", baseVol: 0.78 },
  slap: { file: "slap.mp3", baseVol: 0.78 },
  hit_soft: { file: "hit_soft.mp3", baseVol: 0.78 },
  page: { file: "page.mp3", baseVol: 0.82 },
  memory_flash: { file: "memory_flash.mp3", baseVol: 0.72 },
  whoosh: { file: "whoosh.mp3", baseVol: 0.68 }
};

export const UI_TONE_NAMES = new Set([
  "tap",
  "choice",
  "key_beep",
  "lock_beep",
  "intercom",
  "error",
  "achiev"
]);

function clamp01(val, fallback = 1.0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

function getMusicUrl(trackId) {
  const entry = MUSIC_MANIFEST[trackId];
  return entry ? `./assets/audio/music/${entry.file}?v=${AUDIO_ASSET_VER}` : null;
}

function getAmbienceUrl(presetId) {
  const entry = AMBIENCE_PRESETS[presetId];
  return entry ? `./assets/audio/ambience/${entry.file}?v=${AUDIO_ASSET_VER}` : null;
}

function getFxUrl(fxName) {
  const entry = FX_MANIFEST[fxName];
  return entry ? `./assets/audio/fx/${entry.file}?v=${AUDIO_ASSET_VER}` : null;
}

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;

    this.channelVolumes = {
      music: 0.8,
      ambience: 0.75,
      fx: 0.85
    };

    this.masterBus = null;
    this.musicBus = null;
    this.musicDuckGain = null;
    this.choiceDuckGain = null;
    this.ambienceBus = null;
    this.fxBus = null;

    this.currentMusic = null;
    this.currentMusicVolume = 1.0;
    this.currentMusicFilter = "none";
    this.musicDecks = [null, null];
    this.activeMusicDeckIdx = -1;
    this.musicReqSeq = 0;

    this.currentAmbience = null;
    this.currentAmbienceVolume = 1.0;
    this.ambienceDecks = [null, null];
    this.activeAmbDeckIdx = -1;
    this.ambReqSeq = 0;

    this.choiceDuckActive = false;
    this.wasPlayingBeforeHide = false;

    this.fxBuffers = new Map();
    this.fxLoading = new Map();
    this.activeFxNodes = new Set();
    this.fxPreloaded = false;
    this.musicPrefetchEls = new Map();
  }

  init() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          this._buildAudioGraph();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state !== "running") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _kickIosAudioContext() {
    if (!this.ctx) return;
    try {
      const buf = this.ctx.createBuffer(1, 1, this.ctx.sampleRate || 22050);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.start(0);
      src.onended = () => {
        try {
          src.disconnect();
        } catch {}
      };
    } catch {}
  }

  _buildAudioGraph() {
    if (!this.ctx || this.masterBus) return;
    const now = this.ctx.currentTime;

    this.masterBus = this.ctx.createGain();
    this.masterBus.gain.setValueAtTime(this.muted ? 0.0001 : 1.0, now);
    this.masterBus.connect(this.ctx.destination);

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.setValueAtTime(this.channelVolumes.music, now);

    this.choiceDuckGain = this.ctx.createGain();
    this.choiceDuckGain.gain.setValueAtTime(this.choiceDuckActive ? 0.65 : 1.0, now);

    this.musicDuckGain = this.ctx.createGain();
    this.musicDuckGain.gain.setValueAtTime(Math.max(0.0001, this.currentMusicVolume), now);

    this.musicDuckGain.connect(this.choiceDuckGain);
    this.choiceDuckGain.connect(this.musicBus);
    this.musicBus.connect(this.masterBus);

    this.ambienceBus = this.ctx.createGain();
    this.ambienceBus.gain.setValueAtTime(this.channelVolumes.ambience, now);
    this.ambienceBus.connect(this.masterBus);

    this.fxBus = this.ctx.createGain();
    this.fxBus.gain.setValueAtTime(this.channelVolumes.fx, now);
    this.fxBus.connect(this.masterBus);
  }

  unlock() {
    this.unlocked = true;
    this.init();
    this._kickIosAudioContext();
    if (this.muted) return;

    if (this.ctx && this.masterBus) {
      const now = this.ctx.currentTime;
      try {
        this.masterBus.gain.cancelScheduledValues(now);
        this.masterBus.gain.setValueAtTime(1.0, now);
      } catch {}
    }

    if (this.currentMusic) {
      const active = this.musicDecks[this.activeMusicDeckIdx];
      if (!active || active.id !== this.currentMusic || (active.el.paused && !active.starting)) {
        this._startMusicDeck(this.currentMusic, {
          fadeIn: 1.5,
          fadeOut: 0,
          volume: this.currentMusicVolume,
          volDelay: 0.4,
          filter: this.currentMusicFilter
        });
      }
    }

    if (this.currentAmbience) {
      const activeAmb = this.ambienceDecks[this.activeAmbDeckIdx];
      if (!activeAmb || activeAmb.id !== this.currentAmbience || (activeAmb.el.paused && !activeAmb.starting)) {
        this._startAmbienceDeck(this.currentAmbience, {
          fadeIn: 0.8,
          fadeOut: 0,
          volume: this.currentAmbienceVolume
        });
      }
    }

    if (!this.fxPreloaded) {
      this.fxPreloaded = true;
      this.preloadFx([
        "door",
        "door_open",
        "door_car",
        "door_locked",
        "latch",
        "elevator",
        "clothes_drop",
        "small_door",
        "leaf_crunch",
        "phone_buzz",
        "phone_ring",
        "phone_end",
        "notify",
        "heartbeat",
        "glass_clink",
        "cup",
        "blanket",
        "hit_soft",
        "slap",
        "kiss_cheek",
        "heels",
        "page"
      ]);
    }
  }

  _rampParam(param, target, durationSec = 0.5, minVal = 0.0001) {
    if (!this.ctx || !param) return;
    const now = this.ctx.currentTime;
    const safeTarget = Math.max(minVal, target);
    try {
      if (typeof param.cancelAndHoldAtTime === "function") {
        param.cancelAndHoldAtTime(now);
      } else {
        const cur = Math.max(minVal, Number.isFinite(param.value) ? param.value : minVal);
        param.cancelScheduledValues(now);
        param.setValueAtTime(cur, now);
      }
    } catch {
      param.cancelScheduledValues(now);
      param.setValueAtTime(Math.max(minVal, Number.isFinite(param.value) ? param.value : minVal), now);
    }
    if (this.ctx.state !== "running" || !durationSec || durationSec <= 0.015) {
      param.setValueAtTime(safeTarget, now);
    } else {
      param.linearRampToValueAtTime(safeTarget, now + durationSec);
    }
  }

  _rampFallbackVolume(deck, targetVol, durationSec, onDone) {
    if (!deck || !deck.el) return;
    if (deck.rafId) {
      cancelAnimationFrame(deck.rafId);
      deck.rafId = null;
    }
    const clampedTarget = clamp01(targetVol, 0);
    if (!durationSec || durationSec <= 0.02) {
      deck.el.volume = clampedTarget;
      if (onDone) onDone();
      return;
    }
    const startVol = clamp01(deck.el.volume, 0);
    const startTime = performance.now();
    const durMs = durationSec * 1000;
    const step = (now) => {
      const p = Math.min(1, (now - startTime) / durMs);
      deck.el.volume = clamp01(startVol + (clampedTarget - startVol) * p, 0);
      if (p < 1) {
        deck.rafId = requestAnimationFrame(step);
      } else {
        deck.rafId = null;
        if (onDone) onDone();
      }
    };
    deck.rafId = requestAnimationFrame(step);
  }

  _ensureDeck(pool, idx, busNode) {
    if (pool[idx]) return pool[idx];
    const el = new Audio();
    el.loop = true;
    el.preload = "auto";
    el.playsInline = true;
    el.setAttribute("playsinline", "");
    el.setAttribute("webkit-playsinline", "");
    el.muted = this.muted;
    el.volume = 1.0;

    const deck = {
      index: idx,
      el,
      source: null,
      filter: null,
      gain: null,
      usingFallback: false,
      id: null,
      baseVol: 1.0,
      volScalar: 1.0,
      lowpassHz: null,
      fadeTimer: null,
      rafId: null,
      starting: false,
      token: 0
    };

    if (this.ctx && busNode) {
      try {
        deck.source = this.ctx.createMediaElementSource(el);
        deck.filter = this.ctx.createBiquadFilter();
        deck.filter.type = "lowpass";
        deck.filter.frequency.setValueAtTime(22000, this.ctx.currentTime);
        deck.filter.Q.setValueAtTime(0.7, this.ctx.currentTime);

        deck.gain = this.ctx.createGain();
        deck.gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        deck.source.connect(deck.filter);
        deck.filter.connect(deck.gain);
        deck.gain.connect(busNode);
      } catch {
        deck.usingFallback = true;
      }
    } else {
      deck.usingFallback = true;
    }

    pool[idx] = deck;
    return deck;
  }

  _fadeOutAndStopDeck(deck, fadeOutSec, fallbackChannelMultiplier = 1.0) {
    if (!deck) return;
    if (deck.fadeTimer) {
      clearTimeout(deck.fadeTimer);
      deck.fadeTimer = null;
    }
    const myToken = ++deck.token;
    deck.starting = false;
    const dur = Math.max(0, Number(fadeOutSec) || 0);

    if (dur <= 0.01) {
      if (deck.gain && !deck.usingFallback) {
        this._rampParam(deck.gain.gain, 0.0001, 0);
      } else {
        this._rampFallbackVolume(deck, 0, 0);
      }
      try {
        deck.el.pause();
      } catch {}
      return;
    }

    if (deck.gain && !deck.usingFallback) {
      this._rampParam(deck.gain.gain, 0.0001, dur);
      deck.fadeTimer = setTimeout(() => {
        if (deck.token !== myToken) return;
        try {
          deck.el.pause();
        } catch {}
      }, dur * 1000 + 80);
    } else {
      const target = 0 * fallbackChannelMultiplier;
      this._rampFallbackVolume(deck, target, dur, () => {
        if (deck.token !== myToken) return;
        try {
          deck.el.pause();
        } catch {}
      });
    }
  }

  setMuted(nextMuted, { fromGesture = false } = {}) {
    this.muted = !!nextMuted;

    if (this.muted) {
      this.musicReqSeq += 1;
      this.ambReqSeq += 1;

      if (this.ctx && this.masterBus) {
        const now = this.ctx.currentTime;
        try {
          this.masterBus.gain.cancelScheduledValues(now);
          this.masterBus.gain.setValueAtTime(0.0001, now);
        } catch {}
      }

      for (const node of this.activeFxNodes) {
        try {
          node.stop(0);
        } catch {}
        try {
          node.disconnect();
        } catch {}
      }
      this.activeFxNodes.clear();

      const stopImmediate = (d) => {
        if (!d) return;
        if (d.fadeTimer) {
          clearTimeout(d.fadeTimer);
          d.fadeTimer = null;
        }
        if (d.rafId) {
          cancelAnimationFrame(d.rafId);
          d.rafId = null;
        }
        d.token += 1;
        d.starting = false;
        d.el.muted = true;
        try {
          d.el.pause();
        } catch {}
      };
      this.musicDecks.forEach(stopImmediate);
      this.ambienceDecks.forEach(stopImmediate);
    } else {
      for (const d of this.musicDecks) {
        if (d) d.el.muted = false;
      }
      for (const d of this.ambienceDecks) {
        if (d) d.el.muted = false;
      }
      if (fromGesture || this.unlocked) {
        this.unlock();
      }
      if (this.ctx && this.masterBus) {
        if (this.ctx.state !== "running") {
          try {
            this.masterBus.gain.cancelScheduledValues(this.ctx.currentTime);
            this.masterBus.gain.setValueAtTime(1.0, this.ctx.currentTime);
          } catch {}
        } else {
          this._rampParam(this.masterBus.gain, 1.0, 0.08);
        }
      }
    }

    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted, { fromGesture: true });
  }

  setChannelVolume(channel, value) {
    const ch = channel === "sfx" ? "fx" : channel;
    if (!(ch in this.channelVolumes)) return;
    const v = clamp01(value, this.channelVolumes[ch]);
    this.channelVolumes[ch] = v;

    if (this.ctx) {
      const now = this.ctx.currentTime;
      const bus = ch === "music" ? this.musicBus : ch === "ambience" ? this.ambienceBus : this.fxBus;
      if (bus) {
        try {
          bus.gain.setTargetAtTime(Math.max(0.0001, v), now, 0.04);
        } catch {
          bus.gain.setValueAtTime(Math.max(0.0001, v), now);
        }
      }
    }

    // Синхронизация fallback-дек (если WebAudio недоступен)
    if (ch === "music") {
      const d = this.musicDecks[this.activeMusicDeckIdx];
      if (d && d.usingFallback && !this.muted) {
        const duck = this.currentMusicVolume * (this.choiceDuckActive ? 0.65 : 1.0);
        d.el.volume = clamp01(d.baseVol * duck * v, 0);
      }
    } else if (ch === "ambience") {
      const d = this.ambienceDecks[this.activeAmbDeckIdx];
      if (d && d.usingFallback && !this.muted) {
        d.el.volume = clamp01(d.baseVol * d.volScalar * v, 0);
      }
    }
  }

  getChannelVolumes() {
    return {
      music: this.channelVolumes.music,
      ambience: this.channelVolumes.ambience,
      sfx: this.channelVolumes.fx
    };
  }

  // ==================== КАНАЛ МУЗЫКИ (DUAL-DECK CROSSFADE + DUCKING + LOWPASS) ====================
  setMusic(trackId, opts = {}) {
    if (trackId === null || trackId === undefined || trackId === "") {
      this.stopMusic(opts.fadeOut ?? 3.0);
      return;
    }
    if (!MUSIC_MANIFEST[trackId]) return;

    const fadeIn = opts.fadeIn ?? 3.0;
    const fadeOut = opts.fadeOut ?? 2.0;
    const volume = clamp01(opts.volume ?? 1.0, 1.0);
    const volDelay = opts.volDelay ?? 1.5;
    const filter = opts.filter === "muffled" ? "muffled" : "none";

    const activeDeck = this.musicDecks[this.activeMusicDeckIdx];
    const isSameTrack = this.currentMusic === trackId;

    this.currentMusic = trackId;
    this.currentMusicVolume = volume;
    this.currentMusicFilter = filter;

    if (this.muted || !this.unlocked) {
      return;
    }

    // Exact Ren'Py `if_changed`: не перезапускаем трек с начала, только плавно меняем громкость/фильтр
    if (isSameTrack && activeDeck && activeDeck.id === trackId && (!activeDeck.el.paused || activeDeck.starting)) {
      this.setMusicDuck(volume, volDelay);
      this.setMusicFilter(filter, 0.8);
      return;
    }

    this._startMusicDeck(trackId, { fadeIn, fadeOut, volume, volDelay, filter });
  }

  _startMusicDeck(trackId, { fadeIn = 3.0, fadeOut = 2.0, volume = 1.0, volDelay = 1.5, filter = "none" }) {
    const spec = MUSIC_MANIFEST[trackId];
    const url = getMusicUrl(trackId);
    if (!spec || !url) return;

    this.init();
    const seq = ++this.musicReqSeq;

    const curIdx = this.activeMusicDeckIdx;
    const curDeck = curIdx >= 0 ? this.musicDecks[curIdx] : null;
    const nextIdx = curIdx === 0 ? 1 : 0;

    // Если старая дека уже играет этот трек в процессе затухания, можно подхватить её же
    let targetDeck = null;
    if (curDeck && curDeck.id === trackId) {
      targetDeck = curDeck;
    } else {
      const otherDeck = this.musicDecks[nextIdx];
      if (otherDeck && otherDeck.id === trackId && (!otherDeck.el.paused || otherDeck.starting)) {
        if (curDeck && curDeck !== otherDeck) this._fadeOutAndStopDeck(curDeck, fadeOut);
        targetDeck = otherDeck;
        this.activeMusicDeckIdx = nextIdx;
      } else {
        if (curDeck) this._fadeOutAndStopDeck(curDeck, fadeOut);
        targetDeck = this._ensureDeck(this.musicDecks, nextIdx, this.musicDuckGain);
        this.activeMusicDeckIdx = nextIdx;
      }
    }

    if (targetDeck.fadeTimer) {
      clearTimeout(targetDeck.fadeTimer);
      targetDeck.fadeTimer = null;
    }
    targetDeck.token += 1;
    targetDeck.id = trackId;
    targetDeck.baseVol = spec.baseVol;
    targetDeck.el.muted = this.muted;
    targetDeck.starting = true;

    if (targetDeck.el.getAttribute("data-track") !== trackId) {
      targetDeck.el.src = url;
      targetDeck.el.setAttribute("data-track", trackId);
      try {
        targetDeck.el.currentTime = 0;
      } catch {}
    }

    this.setMusicDuck(
      volume,
      targetDeck === curDeck ? volDelay : Math.min(Math.max(fadeOut || 0.25, 0.25), 1.2)
    );
    this.setMusicFilter(filter, targetDeck === curDeck ? 0.8 : 0.02);

    const targetGain = spec.baseVol;
    const applyTargetGain = () => {
      if (seq !== this.musicReqSeq || this.muted) {
        try {
          targetDeck.el.pause();
        } catch {}
        return;
      }
      this._rampParam(targetDeck.gain.gain, targetGain, fadeIn);
    };

    if (targetDeck.gain && !targetDeck.usingFallback) {
      if (targetDeck.el.paused) {
        this._rampParam(targetDeck.gain.gain, 0.0001, 0);
      }
      targetDeck.el
        .play()
        .then(() => {
          targetDeck.starting = false;
          if (seq !== this.musicReqSeq || this.muted) {
            try {
              targetDeck.el.pause();
            } catch {}
            return;
          }
          if (this.ctx && this.ctx.state !== "running") {
            this.ctx.resume().then(applyTargetGain).catch(applyTargetGain);
          } else {
            applyTargetGain();
          }
        })
        .catch(() => {
          targetDeck.starting = false;
        });
    } else {
      const mult = this.channelVolumes.music * volume * (this.choiceDuckActive ? 0.65 : 1.0);
      if (targetDeck.el.paused) targetDeck.el.volume = 0;
      targetDeck.el
        .play()
        .then(() => {
          targetDeck.starting = false;
          if (seq !== this.musicReqSeq || this.muted) {
            try {
              targetDeck.el.pause();
            } catch {}
            return;
          }
          this._rampFallbackVolume(targetDeck, targetGain * mult, fadeIn);
        })
        .catch(() => {
          targetDeck.starting = false;
        });
    }
  }

  stopMusic(fadeOut = 3.0) {
    this.currentMusic = null;
    this.musicReqSeq += 1;
    for (const d of this.musicDecks) {
      if (d) this._fadeOutAndStopDeck(d, fadeOut);
    }
  }

  setMusicDuck(level = 1.0, delay = 1.5) {
    const v = clamp01(level, 1.0);
    this.currentMusicVolume = v;
    if (this.ctx && this.musicDuckGain) {
      this._rampParam(this.musicDuckGain.gain, Math.max(0.0001, v), delay);
    }
    const active = this.musicDecks[this.activeMusicDeckIdx];
    if (active && active.usingFallback && !this.muted && !active.el.paused) {
      const mult = this.channelVolumes.music * v * (this.choiceDuckActive ? 0.65 : 1.0);
      this._rampFallbackVolume(active, active.baseVol * mult, delay);
    }
  }

  setChoiceDuck(active) {
    const next = Boolean(active);
    if (this.choiceDuckActive === next) return;
    this.choiceDuckActive = next;
    const dur = next ? 0.8 : 1.0;
    const target = next ? 0.65 : 1.0;
    if (this.ctx && this.choiceDuckGain) {
      this._rampParam(this.choiceDuckGain.gain, target, dur);
    }
    const deck = this.musicDecks[this.activeMusicDeckIdx];
    if (deck && deck.usingFallback && !this.muted && !deck.el.paused) {
      const mult = this.channelVolumes.music * this.currentMusicVolume * target;
      this._rampFallbackVolume(deck, deck.baseVol * mult, dur);
    }
  }

  setMusicFilter(mode = "none", delay = 0.8) {
    const m = mode === "muffled" ? "muffled" : "none";
    this.currentMusicFilter = m;
    const freq = m === "muffled" ? 520 : 22000;
    const active = this.musicDecks[this.activeMusicDeckIdx];
    if (this.ctx && active && active.filter && !active.usingFallback) {
      this._rampParam(active.filter.frequency, freq, delay, 60);
    }
  }

  preloadMusic(trackId) {
    const url = getMusicUrl(trackId);
    if (!url || this.musicPrefetchEls.has(trackId)) return;
    const a = new Audio();
    a.preload = "auto";
    a.src = url;
    this.musicPrefetchEls.set(trackId, a);
    if (this.musicPrefetchEls.size > 4) {
      const oldestKey = this.musicPrefetchEls.keys().next().value;
      this.musicPrefetchEls.delete(oldestKey);
    }
  }

  // ==================== КАНАЛ АТМОСФЕРЫ (DUAL-DECK + BiquadFilter) ====================
  setAmbience(presetId, opts = {}) {
    if (presetId === null || presetId === undefined || presetId === "") {
      this.stopAmbience(opts.fadeOut ?? 1.0);
      return;
    }
    if (!AMBIENCE_PRESETS[presetId]) return;

    const fadeIn = opts.fadeIn ?? 1.0;
    const fadeOut = opts.fadeOut ?? 1.0;
    const volume = clamp01(opts.volume ?? 1.0, 1.0);

    const activeDeck = this.ambienceDecks[this.activeAmbDeckIdx];
    const isSamePreset = this.currentAmbience === presetId;

    this.currentAmbience = presetId;
    this.currentAmbienceVolume = volume;

    if (this.muted || !this.unlocked) {
      return;
    }

    if (isSamePreset && activeDeck && activeDeck.id === presetId && (!activeDeck.el.paused || activeDeck.starting)) {
      const spec = AMBIENCE_PRESETS[presetId];
      activeDeck.volScalar = volume;
      if (activeDeck.gain && !activeDeck.usingFallback) {
        this._rampParam(activeDeck.gain.gain, spec.baseVol * volume, 0.8);
      } else {
        this._rampFallbackVolume(activeDeck, spec.baseVol * volume * this.channelVolumes.ambience, 0.8);
      }
      return;
    }

    this._startAmbienceDeck(presetId, { fadeIn, fadeOut, volume });
  }

  _startAmbienceDeck(presetId, { fadeIn = 1.0, fadeOut = 1.0, volume = 1.0 }) {
    const spec = AMBIENCE_PRESETS[presetId];
    const url = getAmbienceUrl(presetId);
    if (!spec || !url) return;

    this.init();
    const seq = ++this.ambReqSeq;

    const curIdx = this.activeAmbDeckIdx;
    const curDeck = curIdx >= 0 ? this.ambienceDecks[curIdx] : null;
    const nextIdx = curIdx === 0 ? 1 : 0;

    if (curDeck && curDeck.id !== presetId) {
      this._fadeOutAndStopDeck(curDeck, fadeOut, this.channelVolumes.ambience);
    }

    const deck = curDeck && curDeck.id === presetId
      ? curDeck
      : this._ensureDeck(this.ambienceDecks, nextIdx, this.ambienceBus);
    this.activeAmbDeckIdx = deck.index;

    if (deck.fadeTimer) {
      clearTimeout(deck.fadeTimer);
      deck.fadeTimer = null;
    }
    deck.token += 1;
    deck.id = presetId;
    deck.baseVol = spec.baseVol;
    deck.volScalar = volume;
    deck.el.muted = this.muted;
    deck.starting = true;

    const fileKey = spec.file;
    if (deck.el.getAttribute("data-file") !== fileKey) {
      deck.el.src = url;
      deck.el.setAttribute("data-file", fileKey);
      try {
        deck.el.currentTime = 0;
      } catch {}
    }

    const lpHz = spec.lowpassHz ?? 22000;
    if (this.ctx && deck.filter && !deck.usingFallback) {
      this._rampParam(deck.filter.frequency, lpHz, deck === curDeck ? 0.8 : 0.02, 80);
    }

    const targetGain = spec.baseVol * volume;
    const applyAmbGain = () => {
      if (seq !== this.ambReqSeq || this.muted) {
        try {
          deck.el.pause();
        } catch {}
        return;
      }
      this._rampParam(deck.gain.gain, targetGain, fadeIn);
    };

    if (deck.gain && !deck.usingFallback) {
      if (deck.el.paused) {
        this._rampParam(deck.gain.gain, 0.0001, 0);
      }
      deck.el
        .play()
        .then(() => {
          deck.starting = false;
          if (seq !== this.ambReqSeq || this.muted) {
            try {
              deck.el.pause();
            } catch {}
            return;
          }
          if (this.ctx && this.ctx.state !== "running") {
            this.ctx.resume().then(applyAmbGain).catch(applyAmbGain);
          } else {
            applyAmbGain();
          }
        })
        .catch(() => {
          deck.starting = false;
        });
    } else {
      if (deck.el.paused) deck.el.volume = 0;
      deck.el
        .play()
        .then(() => {
          deck.starting = false;
          if (seq !== this.ambReqSeq || this.muted) {
            try {
              deck.el.pause();
            } catch {}
            return;
          }
          this._rampFallbackVolume(deck, targetGain * this.channelVolumes.ambience, fadeIn);
        })
        .catch(() => {
          deck.starting = false;
        });
    }
  }

  stopAmbience(fadeOut = 1.0) {
    this.currentAmbience = null;
    this.ambReqSeq += 1;
    for (const d of this.ambienceDecks) {
      if (d) this._fadeOutAndStopDeck(d, fadeOut, this.channelVolumes.ambience);
    }
  }

  // ==================== КАНАЛ FX (СЭМПЛЫ + ЗАДЕРЖКИ + СЛОИ + UI-ТОНЫ) ====================
  preloadFx(names = []) {
    if (!this.ctx) return;
    for (const name of names) {
      if (FX_MANIFEST[name]) {
        this._loadFxBuffer(name).catch(() => {});
      }
    }
  }

  _loadFxBuffer(name) {
    if (this.fxBuffers.has(name)) {
      return Promise.resolve(this.fxBuffers.get(name));
    }
    if (this.fxLoading.has(name)) {
      return this.fxLoading.get(name);
    }
    const url = getFxUrl(name);
    if (!url || !this.ctx) return Promise.resolve(null);

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => this.ctx.decodeAudioData(buf))
      .then((decoded) => {
        this.fxBuffers.set(name, decoded);
        this.fxLoading.delete(name);
        return decoded;
      })
      .catch(() => {
        this.fxLoading.delete(name);
        return null;
      });

    this.fxLoading.set(name, promise);
    return promise;
  }

  play(fxSpec) {
    this.fx(fxSpec);
  }

  fx(fxSpec) {
    if (!fxSpec || this.muted) return;
    if (Array.isArray(fxSpec)) {
      fxSpec.forEach((entry) => this.fx(entry));
      return;
    }

    const spec = typeof fxSpec === "string" ? { name: fxSpec } : fxSpec;
    const name = spec?.name;
    if (!name) return;

    this.init();
    if (!this.ctx) return;

    const delay = Math.max(0, Number(spec.delay) || 0);
    const volume = clamp01(spec.volume ?? 1.0, 1.0);
    const filter = spec.filter === "muffled" ? "muffled" : "none";

    if (FX_MANIFEST[name]) {
      const cached = this.fxBuffers.get(name);
      if (cached) {
        this._playDecodedFx(name, cached, { delay, volume, filter });
        return;
      }

      const startStamp = performance.now();
      this._loadFxBuffer(name).then((decoded) => {
        if (this.muted) return;
        if (decoded) {
          const elapsedSec = (performance.now() - startStamp) / 1000;
          const remainingDelay = Math.max(0, delay - elapsedSec);
          this._playDecodedFx(name, decoded, { delay: remainingDelay, volume, filter });
        } else {
          this._playProceduralTone(name, { delay, volume });
        }
      });
      return;
    }

    this._playProceduralTone(name, { delay, volume });
  }

  _playDecodedFx(name, buffer, { delay = 0, volume = 1.0, filter = "none" }) {
    if (!this.ctx || !this.fxBus || !buffer || this.muted) return;
    if (this.ctx.state !== "running") {
      this.ctx.resume().catch(() => {});
    }
    const startAt = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const gain = this.ctx.createGain();
    const baseVol = FX_MANIFEST[name]?.baseVol ?? 0.8;
    gain.gain.setValueAtTime(Math.max(0.0001, baseVol * volume), startAt);

    if (filter === "muffled") {
      const flt = this.ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(600, startAt);
      src.connect(flt);
      flt.connect(gain);
    } else {
      src.connect(gain);
    }
    gain.connect(this.fxBus);

    this.activeFxNodes.add(src);
    src.onended = () => {
      this.activeFxNodes.delete(src);
      try {
        src.disconnect();
        gain.disconnect();
      } catch {}
    };
    src.start(startAt);
  }

  _playProceduralTone(name, { delay = 0, volume = 1.0 } = {}) {
    if (!this.ctx || !this.fxBus || this.muted) return;
    const v = clamp01(volume, 1.0);

    switch (name) {
      case "tap":
        this._tone(440, 0.028, "sine", 0.028 * v, delay);
        break;
      case "choice":
        this._tone(520, 0.045, "sine", 0.036 * v, delay);
        this._tone(680, 0.06, "sine", 0.03 * v, delay + 0.035);
        break;
      case "key_beep":
        this._tone(880, 0.04, "sine", 0.036 * v, delay);
        break;
      case "lock_beep":
        this._tone(1046.5, 0.06, "sine", 0.04 * v, delay);
        this._tone(1318.5, 0.08, "sine", 0.034 * v, delay + 0.07);
        break;
      case "intercom":
        this._tone(784, 0.16, "sine", 0.06 * v, delay);
        this._tone(659.25, 0.28, "sine", 0.055 * v, delay + 0.16);
        break;
      case "error":
        this._tone(220, 0.1, "triangle", 0.055 * v, delay);
        this._tone(175, 0.14, "triangle", 0.055 * v, delay + 0.11);
        break;
      case "achiev":
        this._tone(523.25, 0.09, "triangle", 0.055 * v, delay);
        this._tone(659.25, 0.09, "triangle", 0.055 * v, delay + 0.08);
        this._tone(783.99, 0.22, "triangle", 0.06 * v, delay + 0.16);
        break;
      case "notify":
        this._tone(587.33, 0.08, "sine", 0.05 * v, delay);
        this._tone(880, 0.14, "sine", 0.045 * v, delay + 0.075);
        break;
      case "phone_buzz":
        this._tone(132, 0.13, "sine", 0.06 * v, delay);
        this._tone(132, 0.13, "sine", 0.06 * v, delay + 0.19);
        break;
      case "phone_ring":
        this._tone(440, 0.28, "sine", 0.04 * v, delay);
        this._tone(480, 0.28, "sine", 0.032 * v, delay);
        break;
      case "glass_clink":
        this._tone(1760, 0.16, "sine", 0.045 * v, delay);
        this._tone(2480, 0.11, "sine", 0.03 * v, delay + 0.015);
        break;
      case "door":
      case "door_open":
      case "door_car":
        this._tone(115, 0.075, "sine", 0.065 * v, delay);
        this._tone(72, 0.12, "sine", 0.075 * v, delay + 0.055);
        break;
      case "heartbeat":
        this._tone(64, 0.11, "sine", 0.12 * v, delay);
        this._tone(58, 0.14, "sine", 0.09 * v, delay + 0.16);
        break;
      case "cloth":
      case "towel":
      case "blanket":
      case "undress":
        this._noiseBurst(0.15, 1100, 0.04 * v, delay);
        break;
      default:
        break;
    }
  }

  _tone(freq, dur, type = "sine", vol = 0.04, delay = 0) {
    if (!this.ctx || !this.fxBus) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(Math.max(0.0001, vol), t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(g);
    g.connect(this.fxBus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _noiseBurst(dur, cutoff, vol, delay = 0) {
    if (!this.ctx || !this.fxBus) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const startAt = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(cutoff, startAt);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, vol), startAt);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.fxBus);
    src.start(startAt);
  }

  handleVisibilityChange() {
    if (typeof document === "undefined") return;
    if (document.hidden) {
      this.wasPlayingBeforeHide = !this.muted;
      if (this.ctx && this.masterBus) {
        this._rampParam(this.masterBus.gain, 0.0001, 0.15);
      }
      this.musicDecks.forEach((d) => {
        if (d && !d.el.paused) {
          d.starting = false;
          try {
            d.el.pause();
          } catch {}
        }
      });
      this.ambienceDecks.forEach((d) => {
        if (d && !d.el.paused) {
          d.starting = false;
          try {
            d.el.pause();
          } catch {}
        }
      });
      if (this.ctx && this.ctx.state === "running") {
        this.ctx.suspend().catch(() => {});
      }
    } else if (this.wasPlayingBeforeHide && !this.muted && this.unlocked) {
      this.init();
      this._kickIosAudioContext();
      if (this.ctx && this.masterBus) {
        this._rampParam(this.masterBus.gain, 1.0, 0.4);
      }
      const mDeck = this.musicDecks[this.activeMusicDeckIdx];
      if (this.currentMusic && mDeck && mDeck.id === this.currentMusic) {
        mDeck.el.muted = false;
        mDeck.el.play().catch(() => {});
      }
      const aDeck = this.ambienceDecks[this.activeAmbDeckIdx];
      if (this.currentAmbience && aDeck && aDeck.id === this.currentAmbience) {
        aDeck.el.muted = false;
        aDeck.el.play().catch(() => {});
      }
    }
  }
}

export const sound = new SoundEngine();
