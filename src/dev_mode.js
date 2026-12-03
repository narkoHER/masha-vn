/**
 * Ren'Py-style Developer Mode & Live Hot-Reload Panel (`?dev=1` или клавиша `F2`).
 * Без модификации игрового процесса при обычном запуске.
 */

let initialized = false;
let metaCache = { byGameRel: {}, blockToFile: {}, blockOrder: [], notes: [] };
let panelEl = null;
let ribbonEl = null;
let floatBtnEl = null;
let srStatusEl = null;
let eventSource = null;

const spriteTune = { scale: 1, x: 0, y: 0 };

function normalizeAssetRel(rawPath) {
  if (!rawPath) return "";
  let clean = String(rawPath).split("?")[0].trim();
  if (clean.startsWith("./")) clean = clean.slice(2);
  if (clean.startsWith("assets/")) clean = clean.slice("assets/".length);
  return clean;
}

function getBridge() {
  return window.__MASHA_DEV__ || null;
}

function announceStatus(msg) {
  if (srStatusEl) srStatusEl.textContent = msg;
  const badge = document.getElementById("devSseLabel");
  if (badge) badge.textContent = msg;
}

function ensureCssLoaded() {
  if (document.getElementById("devModeCssLink")) return;
  const link = document.createElement("link");
  link.id = "devModeCssLink";
  link.rel = "stylesheet";
  link.href = `./src/dev_mode.css?dv=${Date.now()}`;
  document.head.appendChild(link);
}

function applySpriteTuningVars() {
  const root = document.documentElement;
  root.style.setProperty("--dev-spr-scale", String(spriteTune.scale));
  root.style.setProperty("--dev-spr-x", `${spriteTune.x}%`);
  root.style.setProperty("--dev-spr-y", `${spriteTune.y}%`);
  const valScale = document.getElementById("devTuneScaleVal");
  const valX = document.getElementById("devTuneXVal");
  const valY = document.getElementById("devTuneYVal");
  if (valScale) valScale.textContent = `${Math.round(spriteTune.scale * 100)}%`;
  if (valX) valX.textContent = `${spriteTune.x > 0 ? "+" : ""}${spriteTune.x}%`;
  if (valY) valY.textContent = `${spriteTune.y > 0 ? "+" : ""}${spriteTune.y}%`;
}

function getTuneSummary() {
  if (spriteTune.scale === 1 && spriteTune.x === 0 && spriteTune.y === 0) return "";
  return `scale=${Math.round(spriteTune.scale * 100)}%, dx=${spriteTune.x}%, dy=${spriteTune.y}%`;
}

async function copyClipboard(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    announceStatus(`Скопировано: ${label}`);
  } catch {
    announceStatus(`Не удалось скопировать: ${label}`);
  }
}

async function postJson(url, payload) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

async function revealInFinder(target, relOrUid) {
  if (!relOrUid) return;
  const body =
    target === "kit" ? { target: "kit", uid: relOrUid } : { target, relPath: relOrUid };
  const res = await postJson("/_dev/reveal", body).catch((e) => ({ ok: false, error: e.message }));
  if (res.ok) {
    announceStatus("Открыто в Finder");
  } else {
    announceStatus(res.error || "Ошибка Finder");
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = () => reject(fr.error || new Error("FileReader error"));
    fr.readAsDataURL(file);
  });
}

async function handleAssetReplace(gameRel, kind, file) {
  if (!gameRel || !file) return;
  announceStatus(`Загружаю ${file.name} -> ${gameRel}...`);
  try {
    const dataBase64 = await readFileAsDataUrl(file);
    const out = await postJson("/_dev/replace-asset", {
      gameRel,
      kind,
      filename: file.name,
      dataBase64,
      updateKit: true,
    });
    if (!out.ok) {
      announceStatus(`Ошибка замены: ${out.error || "неизвестно"}`);
      return;
    }
    const bridge = getBridge();
    bridge?.bustAsset(gameRel);
    announceStatus(`Обновлено в моменте: ${gameRel} (${out.detail})`);
  } catch (err) {
    announceStatus(`Ошибка: ${err.message}`);
  }
}

function createDomShell() {
  const appRoot = document.getElementById("appRoot");

  // 1. Плашка адресов прямо поверх 9:16 сцены
  ribbonEl = document.createElement("aside");
  ribbonEl.id = "devStageRibbon";
  ribbonEl.className = "dev-stage-ribbon";
  ribbonEl.setAttribute("aria-label", "Адреса текущего кадра");
  appRoot?.appendChild(ribbonEl);

  // 2. Плавающая кнопка в свёрнутом состоянии
  floatBtnEl = document.createElement("button");
  floatBtnEl.id = "devFloatToggle";
  floatBtnEl.type = "button";
  floatBtnEl.className = "dev-float-toggle";
  floatBtnEl.textContent = "🛠 Режим разраба (F2)";
  floatBtnEl.addEventListener("click", () => setPanelOpen(true));
  document.body.appendChild(floatBtnEl);

  // 3. Боковая панель режиссёра справа
  panelEl = document.createElement("aside");
  panelEl.id = "devDirectorPanel";
  panelEl.className = "dev-panel";
  panelEl.setAttribute("aria-label", "Инспектор разработчика");
  panelEl.innerHTML = `
    <div class="dev-panel-header">
      <div class="dev-panel-title-group">
        <h2 class="dev-panel-title">Режим разработчика</h2>
        <div class="dev-sse-status">
          <span id="devSseDot" class="dev-sse-dot is-offline" aria-hidden="true"></span>
          <span id="devSseLabel">Подключение...</span>
        </div>
      </div>
      <div class="dev-header-actions">
        <button id="devRefreshAllBtn" class="dev-btn" type="button" title="Сбросить кэш картинок (R)">🔄 Кэш</button>
        <button id="devCollapseBtn" class="dev-btn" type="button" title="Свернуть панель (F2)">✕</button>
      </div>
    </div>

    <section class="dev-section" aria-label="Навигация по сцене">
      <div class="dev-section-head">
        <h3 class="dev-section-title">Навигация (Ren'Py)</h3>
        <label class="dev-checkbox-row" for="devRibbonCheck">
          <input id="devRibbonCheck" type="checkbox" checked />
          <span>Адреса на кадре</span>
        </label>
      </div>

      <div class="dev-nav-row">
        <label for="devBlockSelect" class="sr-only">Выбор блока сюжета</label>
        <select id="devBlockSelect" class="dev-select"></select>
      </div>

      <div class="dev-nav-row">
        <button id="devPrevStepBtn" class="dev-btn" type="button" title="Шаг назад (←)">◀ Назад</button>
        <span id="devStepPill" class="dev-step-pill">0 / 0</span>
        <button id="devNextStepBtn" class="dev-btn" type="button" title="Шаг вперёд (→)">Вперёд ▶</button>
        <button id="devSandboxBtn" class="dev-btn dev-btn-gold" type="button">🏠 Песочница</button>
        <a class="dev-btn" href="./penthouse-3d.html" target="_blank" rel="noopener" style="text-decoration:none;">📐 3D</a>
      </div>

      <div class="dev-nav-row">
        <span id="devScriptFilePath" class="dev-media-path">—</span>
        <button id="devRevealScriptBtn" class="dev-btn" type="button">📂 Скрипт</button>
      </div>

      <details class="dev-details">
        <summary>Параметры и флаги ветвления</summary>
        <div class="dev-stats-grid" style="margin-block-start: 0.5rem;">
          <div class="dev-stat-chip">
            <span>Доверие Маши</span>
            <div class="dev-stat-mini-btns">
              <button class="dev-mini-btn" type="button" data-stat-delta="loyalty:-1">−</button>
              <strong id="devStatLoyalty">0</strong>
              <button class="dev-mini-btn" type="button" data-stat-delta="loyalty:1">+</button>
            </div>
          </div>
          <div class="dev-stat-chip">
            <span>Альфа / Ваниль</span>
            <div class="dev-stat-mini-btns">
              <button class="dev-mini-btn" type="button" data-stat-delta="vanilla:1">В</button>
              <strong id="devStatVector">0</strong>
              <button class="dev-mini-btn" type="button" data-stat-delta="alpha:1">А</button>
            </div>
          </div>
          <div class="dev-stat-chip">
            <span>Риск</span>
            <div class="dev-stat-mini-btns">
              <button class="dev-mini-btn" type="button" data-stat-delta="risk:-1">−</button>
              <strong id="devStatRisk">0</strong>
              <button class="dev-mini-btn" type="button" data-stat-delta="risk:1">+</button>
            </div>
          </div>
          <div class="dev-stat-chip">
            <span>Катя мэйковер</span>
            <div class="dev-stat-mini-btns">
              <button id="devToggleKatyaGlowBtn" class="dev-mini-btn" type="button" style="padding-inline:0.4rem;">0</button>
            </div>
          </div>
        </div>
      </details>
    </section>

    <section class="dev-section" aria-label="Ассеты текущего кадра">
      <div class="dev-section-head">
        <h3 class="dev-section-title">Активные файлы (можно кидать сюда)</h3>
      </div>
      <div id="devMediaCards" style="display:flex;flex-direction:column;gap:0.5rem;"></div>

      <details class="dev-details">
        <summary>Подгонка спрайта на сцене (масштаб и сдвиг)</summary>
        <div class="dev-sliders">
          <label class="dev-slider-row" for="devTuneScale">
            <span>Масштаб</span>
            <input id="devTuneScale" type="range" min="0.55" max="1.45" step="0.01" value="1" />
            <span id="devTuneScaleVal">100%</span>
          </label>
          <label class="dev-slider-row" for="devTuneX">
            <span>Сдвиг X</span>
            <input id="devTuneX" type="range" min="-35" max="35" step="1" value="0" />
            <span id="devTuneXVal">0%</span>
          </label>
          <label class="dev-slider-row" for="devTuneY">
            <span>Сдвиг Y</span>
            <input id="devTuneY" type="range" min="-25" max="25" step="1" value="0" />
            <span id="devTuneYVal">0%</span>
          </label>
          <div>
            <button id="devTuneResetBtn" class="dev-btn" type="button">Сбросить сдвиг</button>
          </div>
        </div>
      </details>
    </section>

    <section class="dev-section" aria-label="Тикет и заметки по правкам">
      <div class="dev-section-head">
        <h3 class="dev-section-title">Заметка / Правка по кадру</h3>
        <button id="devCopyTicketBtn" class="dev-btn dev-btn-gold" type="button">📋 Тикет для меня</button>
      </div>

      <div class="dev-chips" id="devQuickChips">
        <button type="button" class="dev-chip-btn" data-chip="Кривой спрайт — поправить позу/позицию">Кривой спрайт</button>
        <button type="button" class="dev-chip-btn" data-chip="Заменить кадр целиком (ошибки/артефакты)">Заменить кадр</button>
        <button type="button" class="dev-chip-btn" data-chip="Съехал кроп / аватар не по центру">Кроп/аватар</button>
        <button type="button" class="dev-chip-btn" data-chip="Видео не совпадает со стартовым кадром">Видео</button>
        <button type="button" class="dev-chip-btn" data-chip="Поправить текст или имя говорящего">Текст</button>
      </div>

      <label for="devNoteInput" class="sr-only">Описание правки</label>
      <textarea id="devNoteInput" class="dev-textarea" placeholder="Например: здесь Катя чуть выше пола, сдвинуть правее и перерисовать руку..."></textarea>

      <div class="dev-nav-row">
        <button id="devAddNoteBtn" class="dev-btn dev-btn-gold" type="button">➕ В список правок</button>
        <button id="devCopyAllNotesBtn" class="dev-btn" type="button">📋 Все правки (<span id="devNotesCount">0</span>)</button>
      </div>

      <div id="devNotesList" class="dev-notes-list"></div>
    </section>

    <p class="dev-hotkeys-hint">
      Клавиши: <strong>←</strong> шаг назад, <strong>→ / Пробел</strong> вперёд, <strong>R</strong> обновить картинки, <strong>F2</strong> свернуть панель. Перетащи PNG/WEBP/MP4 на карточку файла или сохрани новый файл в <code>МАША_ВСЕ_КАДРЫ_ПО_ПОРЯДКУ/</code> — игра подхватит мгновенно.
    </p>
  `;
  document.body.appendChild(panelEl);

  srStatusEl = document.createElement("div");
  srStatusEl.className = "dev-sr-status";
  srStatusEl.setAttribute("aria-live", "polite");
  document.body.appendChild(srStatusEl);
}

function setPanelOpen(open) {
  document.body.classList.toggle("dev-mode-open", open);
  sessionStorage.setItem("masha_dev_panel_collapsed", open ? "0" : "1");
  if (panelEl) panelEl.hidden = !open;
  if (floatBtnEl) floatBtnEl.hidden = open;
  getBridge()?.syncLayout?.();
}

function buildTicketText(snap, commentText = "") {
  const bgRel = normalizeAssetRel(snap.bg);
  const sprRel = normalizeAssetRel(snap.sprite);
  const sprLeftRel = normalizeAssetRel(snap.sprites?.left);
  const sprRightRel = normalizeAssetRel(snap.sprites?.right);
  const vidRel = normalizeAssetRel(snap.video);
  const avaRel = normalizeAssetRel(snap.avatar);
  const blockMeta = metaCache.blockToFile[snap.blockId];
  const lines = [
    `[ПРАВКА] ${snap.blockId} [шаг ${snap.stepIndex + 1}/${snap.totalSteps || 1}] (${blockMeta?.file || snap.mode})`,
  ];
  if (snap.location) lines.push(`Локация: ${snap.location}`);
  if (bgRel) lines.push(`BG: ${bgRel} [${metaCache.byGameRel[bgRel]?.uid || "-"}]`);
  if (sprLeftRel || sprRightRel) {
    if (sprLeftRel) {
      lines.push(
        `SPR-L: ${sprLeftRel} [${metaCache.byGameRel[sprLeftRel]?.uid || "-"}] (${snap.sprites?.active || "both"}${snap.sprites?.leftFlip ? ", flip" : ""})`
      );
    }
    if (sprRightRel) {
      lines.push(
        `SPR-R: ${sprRightRel} [${metaCache.byGameRel[sprRightRel]?.uid || "-"}] (${snap.sprites?.active || "both"}${snap.sprites?.rightFlip ? ", flip" : ""})`
      );
    }
  } else if (sprRel) {
    lines.push(
      `SPR: ${sprRel} [${metaCache.byGameRel[sprRel]?.uid || "-"}] (${snap.spritePosClass || "default"})`
    );
  }
  const tune = getTuneSummary();
  if (tune) lines.push(`Проба подгонки спрайта: ${tune}`);
  if (vidRel) lines.push(`VID: ${vidRel} [${metaCache.byGameRel[vidRel]?.uid || "-"}]`);
  if (avaRel) lines.push(`AVA: ${avaRel} [${metaCache.byGameRel[avaRel]?.uid || "-"}]`);
  if (snap.lineText) lines.push(`Реплика (${snap.speaker}): «${snap.lineText.slice(0, 120)}»`);
  if (commentText.trim()) lines.push(`Комментарий: ${commentText.trim()}`);
  return lines.join("\n");
}

function renderMediaCards(snap) {
  const container = document.getElementById("devMediaCards");
  if (!container) return;
  container.innerHTML = "";

  const bgRel = normalizeAssetRel(snap.bg);
  const sprRel = normalizeAssetRel(snap.sprite);
  const sprLeftRel = normalizeAssetRel(snap.sprites?.left);
  const sprRightRel = normalizeAssetRel(snap.sprites?.right);
  const vidRel = normalizeAssetRel(snap.video);
  const avaRel = normalizeAssetRel(snap.avatar);

  const spriteSlots =
    sprLeftRel || sprRightRel
      ? [
          {
            label: `Спрайт (левый)${snap.sprites?.leftFlip ? " • flip" : ""}`,
            kind: "sprite",
            rel: sprLeftRel,
            domId: "stageSpriteLeft",
          },
          {
            label: `Спрайт (правый)${snap.sprites?.rightFlip ? " • flip" : ""}`,
            kind: "sprite",
            rel: sprRightRel,
            domId: "stageSpriteRight",
          },
        ]
      : [
          {
            label: `Спрайт${snap.spritePosClass ? ` (${snap.spritePosClass})` : ""}`,
            kind: "sprite",
            rel: sprRel,
            domId: "stageSprite",
          },
        ];

  const slots = [
    { label: "Фон / CG", kind: bgRel.startsWith("locations/") ? "bg" : "cg", rel: bgRel, domId: "stageBg" },
    ...spriteSlots,
    { label: "Видео MP4", kind: "video", rel: vidRel, domId: "stageVideo" },
    { label: `Аватар (${snap.portraitMood || snap.role || "hud"})`, kind: avaRel.includes("sheet") ? "sheet" : "avatar", rel: avaRel, domId: null },
  ];

  for (const slot of slots) {
    const card = document.createElement("div");
    card.className = "dev-media-card";

    if (!slot.rel) {
      card.innerHTML = `
        <div class="dev-media-head">
          <span class="dev-media-kind">${slot.label}</span>
          <span class="dev-media-dim">не задан</span>
        </div>
      `;
      container.appendChild(card);
      continue;
    }

    const kitMeta = metaCache.byGameRel[slot.rel];
    let dimText = "";
    const mediaEl = slot.domId ? document.getElementById(slot.domId) : null;
    if (mediaEl) {
      if (mediaEl.tagName === "VIDEO" && mediaEl.videoWidth) {
        dimText = `${mediaEl.videoWidth}×${mediaEl.videoHeight}`;
      } else if (mediaEl.naturalWidth) {
        dimText = `${mediaEl.naturalWidth}×${mediaEl.naturalHeight}`;
      }
    }

    const head = document.createElement("div");
    head.className = "dev-media-head";
    head.innerHTML = `
      <span class="dev-media-kind">${slot.label}</span>
      <span>${kitMeta?.uid ? `<span class="dev-uid-badge">${kitMeta.uid}</span>` : ""} <span class="dev-media-dim">${dimText}</span></span>
    `;
    card.appendChild(head);

    const pathDiv = document.createElement("div");
    pathDiv.className = "dev-media-path";
    pathDiv.textContent = `assets/${slot.rel}`;
    card.appendChild(pathDiv);

    const actions = document.createElement("div");
    actions.className = "dev-media-actions";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "dev-btn";
    copyBtn.textContent = "📋 Путь";
    copyBtn.addEventListener("click", () => copyClipboard(`assets/${slot.rel}`, slot.rel));
    actions.appendChild(copyBtn);

    const revealAssetBtn = document.createElement("button");
    revealAssetBtn.type = "button";
    revealAssetBtn.className = "dev-btn";
    revealAssetBtn.textContent = "📂 assets";
    revealAssetBtn.addEventListener("click", () => revealInFinder("asset", `assets/${slot.rel}`));
    actions.appendChild(revealAssetBtn);

    if (kitMeta?.uid) {
      const revealKitBtn = document.createElement("button");
      revealKitBtn.type = "button";
      revealKitBtn.className = "dev-btn";
      revealKitBtn.textContent = `📂 ${kitMeta.uid}`;
      revealKitBtn.addEventListener("click", () => revealInFinder("kit", kitMeta.uid));
      actions.appendChild(revealKitBtn);
    }

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = slot.kind === "video" ? "video/mp4,video/webm" : "image/png,image/jpeg,image/webp";
    fileInput.hidden = true;
    fileInput.addEventListener("change", () => {
      if (fileInput.files?.[0]) handleAssetReplace(slot.rel, slot.kind, fileInput.files[0]);
      fileInput.value = "";
    });
    card.appendChild(fileInput);

    const replaceBtn = document.createElement("button");
    replaceBtn.type = "button";
    replaceBtn.className = "dev-btn dev-btn-gold";
    replaceBtn.textContent = "🔄 Заменить";
    replaceBtn.addEventListener("click", () => fileInput.click());
    actions.appendChild(replaceBtn);

    card.appendChild(actions);

    card.addEventListener("dragover", (e) => {
      e.preventDefault();
      card.classList.add("is-drop-over");
    });
    card.addEventListener("dragleave", () => card.classList.remove("is-drop-over"));
    card.addEventListener("drop", (e) => {
      e.preventDefault();
      card.classList.remove("is-drop-over");
      const file = e.dataTransfer?.files?.[0];
      if (file) handleAssetReplace(slot.rel, slot.kind, file);
    });

    container.appendChild(card);
  }
}

function renderNotesList(notes) {
  const list = document.getElementById("devNotesList");
  const countEl = document.getElementById("devNotesCount");
  if (countEl) countEl.textContent = String(notes.length);
  if (!list) return;
  list.innerHTML = "";

  for (const n of notes) {
    const item = document.createElement("div");
    item.className = "dev-note-item";

    const head = document.createElement("div");
    head.className = "dev-note-head";

    const titleBtn = document.createElement("button");
    titleBtn.type = "button";
    titleBtn.style.textAlign = "left";
    titleBtn.style.color = "var(--gold-bright)";
    titleBtn.style.fontWeight = "700";
    titleBtn.textContent = `${n.blockId || "?"} [${n.stepLabel || "?"}] • ${n.bgUid || n.spriteUid || n.bg || ""}`;
    titleBtn.addEventListener("click", () => {
      if (n.blockId) getBridge()?.jumpTo(n.blockId, Math.max(0, Number(n.stepIndex) || 0));
    });
    head.appendChild(titleBtn);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "dev-mini-btn";
    delBtn.setAttribute("aria-label", "Удалить заметку");
    delBtn.textContent = "×";
    delBtn.addEventListener("click", async () => {
      const res = await postJson("/_dev/notes", { action: "delete", id: n.id });
      if (res.notes) {
        metaCache.notes = res.notes;
        renderNotesList(metaCache.notes);
      }
    });
    head.appendChild(delBtn);
    item.appendChild(head);

    const body = document.createElement("div");
    body.textContent = n.comment || "—";
    item.appendChild(body);
    list.appendChild(item);
  }
}

function populateBlockSelect() {
  const sel = document.getElementById("devBlockSelect");
  if (!sel) return;
  sel.innerHTML = "";
  const groups = new Map();
  for (const b of metaCache.blockOrder) {
    if (!groups.has(b.chapterTitle)) groups.set(b.chapterTitle, []);
    groups.get(b.chapterTitle).push(b);
  }
  for (const [label, rows] of groups) {
    const og = document.createElement("optgroup");
    og.label = label;
    for (const r of rows) {
      const opt = document.createElement("option");
      opt.value = r.blockId;
      opt.textContent = `${r.blockId} (${r.fileName})`;
      og.appendChild(opt);
    }
    sel.appendChild(og);
  }
}

function refreshUi() {
  const bridge = getBridge();
  if (!bridge) return;
  const snap = bridge.getSnapshot();

  const bgRel = normalizeAssetRel(snap.bg);
  const sprRel = normalizeAssetRel(snap.sprite);
  const sprLeftRel = normalizeAssetRel(snap.sprites?.left);
  const sprRightRel = normalizeAssetRel(snap.sprites?.right);
  const vidRel = normalizeAssetRel(snap.video);
  const avaRel = normalizeAssetRel(snap.avatar);
  const blockMeta = metaCache.blockToFile[snap.blockId];

  // Ribbon overlay inside 9:16 stage
  if (ribbonEl) {
    const showRibbon = document.getElementById("devRibbonCheck")?.checked !== false;
    ribbonEl.hidden = !showRibbon || snap.screen !== "game";
    if (!ribbonEl.hidden) {
      const rows = [
        `<div class="dev-ribbon-row"><span class="dev-ribbon-tag">SCENE</span><span class="dev-ribbon-val">${blockMeta?.fileName || snap.mode} → ${snap.blockId} [${snap.stepIndex + 1}/${snap.totalSteps || 1}]</span></div>`,
      ];
      if (bgRel) {
        const uid = metaCache.byGameRel[bgRel]?.uid;
        rows.push(`<div class="dev-ribbon-row"><span class="dev-ribbon-tag">BG</span><span class="dev-ribbon-val">${bgRel}</span>${uid ? `<span class="dev-ribbon-uid">${uid}</span>` : ""}</div>`);
      }
      if (sprLeftRel || sprRightRel) {
        if (sprLeftRel) {
          const uidL = metaCache.byGameRel[sprLeftRel]?.uid;
          rows.push(`<div class="dev-ribbon-row"><span class="dev-ribbon-tag">SPR-L</span><span class="dev-ribbon-val">${sprLeftRel}${snap.sprites?.leftFlip ? " (flip)" : ""}</span>${uidL ? `<span class="dev-ribbon-uid">${uidL}</span>` : ""}</div>`);
        }
        if (sprRightRel) {
          const uidR = metaCache.byGameRel[sprRightRel]?.uid;
          rows.push(`<div class="dev-ribbon-row"><span class="dev-ribbon-tag">SPR-R</span><span class="dev-ribbon-val">${sprRightRel}${snap.sprites?.rightFlip ? " (flip)" : ""}</span>${uidR ? `<span class="dev-ribbon-uid">${uidR}</span>` : ""}</div>`);
        }
      } else if (sprRel) {
        const uid = metaCache.byGameRel[sprRel]?.uid;
        rows.push(`<div class="dev-ribbon-row"><span class="dev-ribbon-tag">SPR</span><span class="dev-ribbon-val">${sprRel} (${snap.spritePosClass || "center"})</span>${uid ? `<span class="dev-ribbon-uid">${uid}</span>` : ""}</div>`);
      }
      if (vidRel) {
        const uid = metaCache.byGameRel[vidRel]?.uid;
        rows.push(`<div class="dev-ribbon-row"><span class="dev-ribbon-tag">VID</span><span class="dev-ribbon-val">${vidRel}</span>${uid ? `<span class="dev-ribbon-uid">${uid}</span>` : ""}</div>`);
      }
      if (avaRel) {
        const uid = metaCache.byGameRel[avaRel]?.uid;
        rows.push(`<div class="dev-ribbon-row"><span class="dev-ribbon-tag">AVA</span><span class="dev-ribbon-val">${avaRel} (${snap.portraitMood || ""})</span>${uid ? `<span class="dev-ribbon-uid">${uid}</span>` : ""}</div>`);
      }
      ribbonEl.innerHTML = rows.join("");
    }
  }

  const sel = document.getElementById("devBlockSelect");
  if (sel && sel.value !== snap.blockId && metaCache.blockToFile[snap.blockId]) {
    sel.value = snap.blockId;
  }

  const pill = document.getElementById("devStepPill");
  if (pill) pill.textContent = `${snap.stepIndex + 1} / ${snap.totalSteps || 1}`;

  const scriptEl = document.getElementById("devScriptFilePath");
  if (scriptEl) scriptEl.textContent = blockMeta?.file || "—";

  const stL = document.getElementById("devStatLoyalty");
  const stV = document.getElementById("devStatVector");
  const stR = document.getElementById("devStatRisk");
  const kgBtn = document.getElementById("devToggleKatyaGlowBtn");
  if (stL) stL.textContent = String(snap.stats?.loyalty ?? 0);
  if (stV) stV.textContent = `${snap.stats?.vanilla ?? 0}В / ${snap.stats?.alpha ?? 0}А`;
  if (stR) stR.textContent = String(snap.stats?.risk ?? 0);
  if (kgBtn) kgBtn.textContent = String(snap.katyaGlow ?? 0);

  renderMediaCards(snap);
}

function wireEvents() {
  document.getElementById("devCollapseBtn")?.addEventListener("click", () => setPanelOpen(false));
  document.getElementById("devRefreshAllBtn")?.addEventListener("click", () => {
    getBridge()?.bustAllAssets();
    announceStatus("Кэш всех ассетов сброшен");
  });
  document.getElementById("devRibbonCheck")?.addEventListener("change", refreshUi);

  document.getElementById("devBlockSelect")?.addEventListener("change", (e) => {
    getBridge()?.jumpTo(e.target.value, 0);
  });
  document.getElementById("devPrevStepBtn")?.addEventListener("click", () => getBridge()?.stepBack());
  document.getElementById("devNextStepBtn")?.addEventListener("click", () => getBridge()?.stepNext());
  document.getElementById("devSandboxBtn")?.addEventListener("click", () => getBridge()?.enterSandbox("living"));
  document.getElementById("devRevealScriptBtn")?.addEventListener("click", () => {
    const snap = getBridge()?.getSnapshot();
    const f = metaCache.blockToFile[snap?.blockId]?.file;
    if (f) revealInFinder("script", f);
  });

  panelEl.querySelectorAll("[data-stat-delta]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [key, deltaStr] = btn.getAttribute("data-stat-delta").split(":");
      const delta = Number(deltaStr) || 0;
      const snap = getBridge()?.getSnapshot();
      const curr =
        key === "loyalty"
          ? snap.stats.loyalty
          : key === "risk"
            ? snap.stats.risk
            : key === "alpha"
              ? snap.stats.alpha
              : snap.stats.vanilla;
      getBridge()?.setStat(key, curr + delta);
    });
  });

  document.getElementById("devToggleKatyaGlowBtn")?.addEventListener("click", () => {
    const snap = getBridge()?.getSnapshot();
    getBridge()?.setFlag("katya_makeover_stage", snap?.katyaGlow ? 0 : 1);
  });

  const sScale = document.getElementById("devTuneScale");
  const sX = document.getElementById("devTuneX");
  const sY = document.getElementById("devTuneY");
  [sScale, sX, sY].forEach((inp) => {
    inp?.addEventListener("input", () => {
      spriteTune.scale = Number(sScale.value) || 1;
      spriteTune.x = Number(sX.value) || 0;
      spriteTune.y = Number(sY.value) || 0;
      applySpriteTuningVars();
    });
  });
  document.getElementById("devTuneResetBtn")?.addEventListener("click", () => {
    spriteTune.scale = 1;
    spriteTune.x = 0;
    spriteTune.y = 0;
    if (sScale) sScale.value = "1";
    if (sX) sX.value = "0";
    if (sY) sY.value = "0";
    applySpriteTuningVars();
  });

  document.getElementById("devQuickChips")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-chip]");
    if (!btn) return;
    const ta = document.getElementById("devNoteInput");
    if (!ta) return;
    const prefix = ta.value.trim() ? `${ta.value.trim()}; ` : "";
    ta.value = `${prefix}${btn.getAttribute("data-chip")}`;
    ta.focus();
  });

  document.getElementById("devCopyTicketBtn")?.addEventListener("click", () => {
    const snap = getBridge()?.getSnapshot();
    const ta = document.getElementById("devNoteInput");
    if (snap) copyClipboard(buildTicketText(snap, ta?.value || ""), "тикет правки");
  });

  document.getElementById("devAddNoteBtn")?.addEventListener("click", async () => {
    const snap = getBridge()?.getSnapshot();
    const ta = document.getElementById("devNoteInput");
    if (!snap) return;
    const bgRel = normalizeAssetRel(snap.bg);
    const sprLeftRel = normalizeAssetRel(snap.sprites?.left);
    const sprRightRel = normalizeAssetRel(snap.sprites?.right);
    const singleSprRel = normalizeAssetRel(snap.sprite);
    const sprRel = singleSprRel || [sprLeftRel, sprRightRel].filter(Boolean).join(" + ");
    const sprUid =
      metaCache.byGameRel[singleSprRel]?.uid ||
      [metaCache.byGameRel[sprLeftRel]?.uid, metaCache.byGameRel[sprRightRel]?.uid].filter(Boolean).join("+") ||
      "";
    const vidRel = normalizeAssetRel(snap.video);
    const avaRel = normalizeAssetRel(snap.avatar);
    const blockMeta = metaCache.blockToFile[snap.blockId];
    const res = await postJson("/_dev/notes", {
      action: "add",
      note: {
        blockId: snap.blockId,
        stepIndex: snap.stepIndex,
        stepLabel: `${snap.stepIndex + 1}/${snap.totalSteps || 1}`,
        scriptFile: blockMeta?.file || "",
        location: snap.location || "",
        bg: bgRel,
        bgUid: metaCache.byGameRel[bgRel]?.uid || "",
        sprite: sprRel,
        spriteUid: sprUid,
        spritePos: snap.spritePosClass || "",
        spriteTune: getTuneSummary(),
        video: vidRel,
        videoUid: metaCache.byGameRel[vidRel]?.uid || "",
        avatar: avaRel,
        linePreview: (snap.lineText || "").slice(0, 110),
        comment: (ta?.value || "").trim() || "Отмечено к правке",
      },
    });
    if (res.ok && res.notes) {
      metaCache.notes = res.notes;
      renderNotesList(metaCache.notes);
      if (ta) ta.value = "";
      announceStatus("Сохранено в ПРАВКИ_ОТ_РЕЖИССЁРА.md");
    }
  });

  document.getElementById("devCopyAllNotesBtn")?.addEventListener("click", () => {
    if (!metaCache.notes.length) {
      announceStatus("Список правок пуст");
      return;
    }
    const text = metaCache.notes
      .map(
        (n, idx) =>
          `${idx + 1}. ${n.blockId} [${n.stepLabel}] (${n.scriptFile || ""}) | BG:${n.bgUid || n.bg} | SPR:${n.spriteUid || n.sprite || "-"} | ${n.comment}`
      )
      .join("\n");
    copyClipboard(text, `${metaCache.notes.length} правок`);
  });

  let devRefreshRaf = 0;
  function scheduleRefreshUi() {
    if (devRefreshRaf) return;
    devRefreshRaf = requestAnimationFrame(() => {
      devRefreshRaf = 0;
      refreshUi();
    });
  }
  window.addEventListener("masha:dev-update", scheduleRefreshUi);

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    const isTypingField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable;
    if (e.key === "F2" || (e.shiftKey && e.code === "KeyD" && !isTypingField)) {
      e.preventDefault();
      setPanelOpen(panelEl.hidden);
      return;
    }
    if (isTypingField || document.querySelector("dialog[open]")) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      getBridge()?.stepBack();
    } else if (e.code === "KeyR" && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      getBridge()?.bustAllAssets();
      announceStatus("Ассеты перезагружены (R)");
    }
  });
}

function connectSse() {
  try {
    eventSource = new EventSource("/_dev/events");
  } catch {
    announceStatus("Статический режим (без live-сервера)");
    return;
  }

  const dot = document.getElementById("devSseDot");
  eventSource.onopen = () => {
    dot?.classList.remove("is-offline");
    announceStatus("Live Reload активен");
  };
  eventSource.onerror = () => {
    dot?.classList.add("is-offline");
    announceStatus("Нет связи с dev_server.mjs");
  };
  eventSource.onmessage = (ev) => {
    let msg;
    try {
      msg = JSON.parse(ev.data);
    } catch {
      return;
    }
    if (msg.type === "asset-changed") {
      getBridge()?.bustAsset(msg.gameRel);
      announceStatus(`Обновлён кадр: ${msg.gameRel}`);
    } else if (msg.type === "css-changed") {
      document.querySelectorAll('link[rel="stylesheet"]').forEach((lk) => {
        const base = lk.getAttribute("href").split("?")[0];
        if (base.endsWith(msg.file)) {
          lk.href = `${base}?dv=${Date.now()}`;
        }
      });
      announceStatus(`Обновлён CSS: ${msg.file}`);
    } else if (msg.type === "code-changed") {
      const snap = getBridge()?.getSnapshot();
      if (snap) {
        sessionStorage.setItem("masha_dev_restore", JSON.stringify(snap));
      }
      announceStatus(`Перезагрузка (${msg.file})...`);
      window.location.reload();
    }
  };
}

export async function initDevUi({ open = true } = {}) {
  if (initialized) {
    setPanelOpen(open);
    refreshUi();
    return;
  }
  initialized = true;
  sessionStorage.setItem("masha_dev_mode", "1");
  document.body.classList.add("dev-mode-enabled");
  ensureCssLoaded();
  createDomShell();

  try {
    const res = await fetch(`/_dev/meta?ts=${Date.now()}`);
    if (res.ok) metaCache = await res.json();
  } catch {}

  populateBlockSelect();
  renderNotesList(metaCache.notes || []);
  wireEvents();
  connectSse();

  const collapsed = sessionStorage.getItem("masha_dev_panel_collapsed") === "1";
  setPanelOpen(open && !collapsed);
  refreshUi();
}

export function toggleDevPanel() {
  if (!initialized) {
    initDevUi({ open: true });
    return;
  }
  setPanelOpen(panelEl.hidden);
}
