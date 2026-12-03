#!/usr/bin/env node
/**
 * Local Developer Mode Server + Hot-Reload Watcher for `masha-vn-mvp`.
 *
 * Features:
 *   - Serves `masha-vn-mvp/` on 127.0.0.1:4173 with `Cache-Control: no-store` and HTTP Range for MP4/WebM.
 *   - Google-Drive-FUSE-safe polling watcher (900ms):
 *       * `assets/...` -> SSE `asset-changed`
 *       * `МАША_ВСЕ_КАДРЫ_ПО_ПОРЯДКУ/<UID>__*` -> auto-runs `СИНХРОНИЗАТОР_В_ИГРУ.py --only <UID>` -> SSE `asset-changed`
 *       * `styles.css` / `src/dev_mode.css` -> SSE `css-changed`
 *       * `src/*.js` / `scripts/story/...` / `index.html` -> SSE `code-changed`
 *   - `/_dev/meta`, `/_dev/events` (SSE), `/_dev/reveal` (Finder reveal),
 *     `/_dev/replace-asset` (drag-and-drop instant swap), `/_dev/notes` (persistent review notes).
 *
 * Usage:
 *   cd /tmp && node "/path/to/masha-vn-mvp/tools/dev_server.mjs" [--port 4173] [--open]
 */

import { execFile } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const TOOLS_DIR = path.dirname(fileURLToPath(import.meta.url));
const MVP_DIR = path.resolve(TOOLS_DIR, "..");
const ROOT_WS = path.resolve(MVP_DIR, "..");
const KIT_DIR = path.join(ROOT_WS, "МАША_ВСЕ_КАДРЫ_ПО_ПОРЯДКУ");
const SYNC_SCRIPT = path.join(KIT_DIR, "СИНХРОНИЗАТОР_В_ИГРУ.py");
const MANIFEST_PATH = path.join(KIT_DIR, ".remake_manifest.json");
const NOTES_JSON_PATH = path.join(MVP_DIR, "dev_review_notes.json");
const NOTES_MD_PATH = path.join(MVP_DIR, "ПРАВКИ_ОТ_РЕЖИССЁРА.md");

const MIME_MAP = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".md": "text/markdown; charset=utf-8",
  ".ico": "image/x-icon",
};

const KIT_SKIP_DIRS = new Set(["_все_22_дубля_2K", "_исходники_2K_зеленка"]);
const UID_RE = /^([A-Z0-9]+_[A-Z0-9_]+?)__/;

function parseArgs(argv) {
  const opts = { host: "127.0.0.1", port: 4173, open: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--port") opts.port = Number(argv[++i]) || 4173;
    else if (a === "--host") opts.host = argv[++i] || "127.0.0.1";
    else if (a === "--open") opts.open = true;
  }
  return opts;
}

function safeInside(baseDir, relPath) {
  const cleaned = String(relPath || "").replace(/^[/\\]+/, "");
  const resolved = path.resolve(baseDir, cleaned);
  if (resolved !== baseDir && !resolved.startsWith(baseDir + path.sep)) {
    throw new Error("Path outside allowed directory");
  }
  return resolved;
}

async function readJsonBody(req, maxBytes = 40 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw new Error("Request body too large");
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate",
  });
  res.end(body);
}

// ==================== METADATA PARSING ====================
async function loadManifestData() {
  try {
    const raw = await fsp.readFile(MANIFEST_PATH, "utf8");
    const manifest = JSON.parse(raw);
    const byGameRel = {};
    for (const [uid, meta] of Object.entries(manifest)) {
      if (meta && meta.game_rel) {
        byGameRel[meta.game_rel] = {
          uid,
          rel_path: meta.rel_path,
          kind: meta.kind,
          slug: meta.slug,
        };
      }
    }
    return { manifest, byGameRel };
  } catch {
    return { manifest: {}, byGameRel: {} };
  }
}

async function scanStoryBlocks() {
  const chapters = [
    { dir: "chapter_1_intro", title: "Глава 1 • Знакомство" },
    { dir: "chapter_2_penthouse", title: "Глава 2 • Чужой дом" },
    { dir: "chapter_3_arbat", title: "Глава 3 • Стрелки назад" },
    { dir: "chapter_4_return", title: "Глава 4 • Возвращение" },
  ];
  const blockToFile = {};
  const blockOrder = [];

  for (const ch of chapters) {
    const chDir = path.join(MVP_DIR, "scripts", "story", ch.dir);
    let files = [];
    try {
      files = (await fsp.readdir(chDir)).filter((f) => f.endsWith(".js")).sort();
    } catch {
      continue;
    }
    for (const fname of files) {
      const full = path.join(chDir, fname);
      const rel = path.posix.join("scripts", "story", ch.dir, fname);
      const src = await fsp.readFile(full, "utf8");
      const firstLine = (src.split("\n")[0] || "").replace(/^\/\/\s*/, "").trim();
      const reBlock = /^\s{2,4}([A-Za-z0-9_]+)\s*:\s*\[/gm;
      let m;
      while ((m = reBlock.exec(src)) !== null) {
        const blockId = m[1];
        blockToFile[blockId] = {
          file: rel,
          fileName: fname,
          chapter: ch.dir,
          chapterTitle: ch.title,
          headerNote: firstLine,
        };
        blockOrder.push({
          blockId,
          file: rel,
          fileName: fname,
          chapter: ch.dir,
          chapterTitle: ch.title,
        });
      }
    }
  }
  return { blockToFile, blockOrder };
}

async function loadNotes() {
  try {
    const raw = await fsp.readFile(NOTES_JSON_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveNotes(notes) {
  await fsp.writeFile(NOTES_JSON_PATH, JSON.stringify(notes, null, 2) + "\n", "utf8");
  const lines = [
    "# ПРАВКИ ОТ РЕЖИССЁРА (Режим разработчика)",
    "",
    `Всего заметок: **${notes.length}**`,
    "",
    "---",
    "",
  ];
  for (const n of notes) {
    lines.push(`## ${n.blockId || "Сцена"} [шаг ${n.stepLabel || "?"}] — ${n.createdAt || ""}`);
    if (n.scriptFile) lines.push(`- **Скрипт**: \`${n.scriptFile}\``);
    if (n.location) lines.push(`- **Локация**: ${n.location}`);
    if (n.bg) lines.push(`- **Фон/CG**: \`${n.bg}\`${n.bgUid ? ` (${n.bgUid})` : ""}`);
    if (n.sprite) {
      const spExtra = n.spritePos ? ` [${n.spritePos}]` : "";
      lines.push(`- **Спрайт**: \`${n.sprite}\`${n.spriteUid ? ` (${n.spriteUid})` : ""}${spExtra}`);
    }
    if (n.spriteTune) lines.push(`- **Подгонка спрайта (проба)**: ${n.spriteTune}`);
    if (n.video) lines.push(`- **Видео**: \`${n.video}\`${n.videoUid ? ` (${n.videoUid})` : ""}`);
    if (n.avatar) lines.push(`- **Аватар**: \`${n.avatar}\``);
    if (n.linePreview) lines.push(`- **Реплика**: «${n.linePreview}»`);
    lines.push("", `**Комментарий:** ${n.comment || "—"}`, "", "---", "");
  }
  await fsp.writeFile(NOTES_MD_PATH, lines.join("\n"), "utf8");
}

// ==================== SSE CLIENTS ====================
const sseClients = new Set();

function broadcastEvent(payload) {
  const line = `data: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(line);
    } catch {
      sseClients.delete(res);
    }
  }
}

setInterval(() => {
  for (const res of sseClients) {
    try {
      res.write(": ping\n\n");
    } catch {
      sseClients.delete(res);
    }
  }
}, 20000).unref();

// ==================== POLLING WATCHER ====================
const snapAssets = new Map();
const snapCss = new Map();
const snapCode = new Map();
const snapKit = new Map();
const suppressKitSyncUntil = new Map();
const suppressAssetEventUntil = new Map();

async function walkStatFiles(dir, onFile, skipDirs = new Set()) {
  let entries;
  try {
    entries = await fsp.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const ent of entries) {
    if (ent.name.startsWith(".")) continue;
    if (ent.isDirectory()) {
      if (skipDirs.has(ent.name)) continue;
      await walkStatFiles(path.join(dir, ent.name), onFile, skipDirs);
    } else if (ent.isFile()) {
      const full = path.join(dir, ent.name);
      try {
        const st = await fsp.stat(full);
        await onFile(full, st);
      } catch {}
    }
  }
}

async function captureSnapshots() {
  const assets = new Map();
  await walkStatFiles(path.join(MVP_DIR, "assets"), (full, st) => {
    const rel = path.relative(path.join(MVP_DIR, "assets"), full).split(path.sep).join("/");
    assets.set(rel, `${Math.trunc(st.mtimeMs)}:${st.size}`);
  });

  const css = new Map();
  for (const rel of ["styles.css", "src/dev_mode.css"]) {
    try {
      const st = await fsp.stat(path.join(MVP_DIR, rel));
      css.set(rel, `${Math.trunc(st.mtimeMs)}:${st.size}`);
    } catch {}
  }

  const code = new Map();
  try {
    const st = await fsp.stat(path.join(MVP_DIR, "index.html"));
    code.set("index.html", `${Math.trunc(st.mtimeMs)}:${st.size}`);
  } catch {}
  await walkStatFiles(path.join(MVP_DIR, "src"), (full, st) => {
    const rel = path.relative(MVP_DIR, full).split(path.sep).join("/");
    if (rel !== "src/dev_mode.css") {
      code.set(rel, `${Math.trunc(st.mtimeMs)}:${st.size}`);
    }
  });
  await walkStatFiles(path.join(MVP_DIR, "scripts"), (full, st) => {
    const rel = path.relative(MVP_DIR, full).split(path.sep).join("/");
    code.set(rel, `${Math.trunc(st.mtimeMs)}:${st.size}`);
  });

  const kit = new Map();
  await walkStatFiles(
    KIT_DIR,
    (full, st) => {
      const base = path.basename(full);
      const ext = path.extname(base).toLowerCase();
      if (![".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm"].includes(ext)) return;
      const m = base.match(UID_RE);
      if (!m) return;
      const rel = path.relative(KIT_DIR, full).split(path.sep).join("/");
      kit.set(rel, { uid: m[1], sig: `${Math.trunc(st.mtimeMs)}:${st.size}` });
    },
    KIT_SKIP_DIRS
  );

  return { assets, css, code, kit };
}

let kitSyncChain = Promise.resolve();
let watcherBusy = false;

function queueKitUidSync(uid) {
  kitSyncChain = kitSyncChain
    .then(async () => {
      if (!fs.existsSync(SYNC_SCRIPT)) return;
      console.log(`[DEV] Auto-syncing changed kit item ${uid}...`);
      const { stdout, stderr } = await execFileAsync("python3", ["-u", SYNC_SCRIPT, "--only", uid], {
        cwd: "/tmp",
      });
      if (stdout.trim()) console.log(stdout.trim());
      if (stderr.trim()) console.error(stderr.trim());
    })
    .catch((err) => {
      console.error(`[DEV] Kit sync failed for ${uid}:`, err.message);
    });
  return kitSyncChain;
}

async function pollTick() {
  if (watcherBusy) return;
  watcherBusy = true;
  try {
    const now = Date.now();
    const { assets, css, code, kit } = await captureSnapshots();

    for (const [rel, sig] of assets) {
      if (snapAssets.get(rel) !== sig) {
        snapAssets.set(rel, sig);
        const supUntil = suppressAssetEventUntil.get(rel) || 0;
        if (now > supUntil) {
          console.log(`[DEV] Asset changed: assets/${rel}`);
          broadcastEvent({ type: "asset-changed", gameRel: rel, ts: now });
        }
      }
    }

    for (const [rel, sig] of css) {
      if (snapCss.get(rel) !== sig) {
        snapCss.set(rel, sig);
        console.log(`[DEV] CSS changed: ${rel}`);
        broadcastEvent({ type: "css-changed", file: rel, ts: now });
      }
    }

    for (const [rel, sig] of code) {
      if (snapCode.get(rel) !== sig) {
        snapCode.set(rel, sig);
        console.log(`[DEV] Code changed: ${rel}`);
        broadcastEvent({ type: "code-changed", file: rel, ts: now });
      }
    }

    const changedUids = new Set();
    for (const [rel, info] of kit) {
      const prev = snapKit.get(rel);
      if (!prev || prev.sig !== info.sig) {
        snapKit.set(rel, info);
        const supUntil = suppressKitSyncUntil.get(info.uid) || 0;
        if (now > supUntil) {
          changedUids.add(info.uid);
        }
      }
    }
    for (const uid of changedUids) {
      await queueKitUidSync(uid);
    }
  } finally {
    watcherBusy = false;
  }
}

// ==================== ASSET CONVERSION (DRAG & DROP) ====================
async function convertAndInstallAsset({ gameRel, filename, dataBase64, kind, updateKit }) {
  const dstAbs = safeInside(path.join(MVP_DIR, "assets"), gameRel);
  const ext = (path.extname(filename || "") || ".png").toLowerCase();
  const cleanB64 = String(dataBase64 || "").replace(/^data:[^;]+;base64,/, "");
  const buf = Buffer.from(cleanB64, "base64");
  const tmpSrc = path.join(os.tmpdir(), `masha_drop_${Date.now()}${ext}`);
  await fsp.writeFile(tmpSrc, buf);

  try {
    const { stdout } = await execFileAsync(
      "python3",
      [
        "-c",
        `
import json, shutil, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps

tools_dir = Path(sys.argv[1])
sys.path.insert(0, str(tools_dir))
from clean_alpha_and_avatars import process_sprite

tmp_src = Path(sys.argv[2])
dst_abs = Path(sys.argv[3])
game_rel = sys.argv[4]
kind = sys.argv[5]
kit_dir = Path(sys.argv[6])
manifest_path = Path(sys.argv[7])
update_kit = sys.argv[8] == "1"

dst_abs.parent.mkdir(parents=True, exist_ok=True)
vid_exts = {".mp4", ".webm"}
if kind == "video" or game_rel.startswith("videos/") or tmp_src.suffix.lower() in vid_exts:
    shutil.copy2(tmp_src, dst_abs)
    msg = f"video copied ({dst_abs.stat().st_size} bytes)"
else:
    with Image.open(tmp_src) as im:
        if kind == "sprite" or game_rel.startswith("sprites/"):
            rgba = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else None
            has_alpha = False
            if rgba is not None:
                a = np.asarray(rgba)[:, :, 3]
                corners = [a[0, 0], a[0, -1], a[-1, 0], a[-1, -1]]
                has_alpha = (min(corners) < 30 and float((a > 240).mean()) < 0.92)
            if has_alpha:
                alpha = np.asarray(rgba)[:, :, 3]
                ys, _ = np.where(alpha > 20)
                if len(ys) > 0 and ys.max() < rgba.height - 6:
                    rgba = rgba.crop((0, 0, rgba.width, int(ys.max()) + 1))
                scale = min(720 / rgba.width, 1280 / rgba.height)
                nw, nh = max(1, int(round(rgba.width * scale))), max(1, int(round(rgba.height * scale)))
                resized = rgba.resize((nw, nh), Image.Resampling.LANCZOS)
                canvas = Image.new("RGBA", (720, 1280), (0, 0, 0, 0))
                canvas.paste(resized, ((720 - nw) // 2, 1280 - nh), resized)
                canvas.save(dst_abs, "WEBP", quality=92, method=6)
                msg = "RGBA sprite anchored bottom -> 720x1280 webp"
            else:
                info = process_sprite(tmp_src, dst_abs, width=720, height=1280, quality=92)
                msg = f"sprite keyed ({info['opaque_pct']}% opaque)"
        elif kind == "cutout" or "cutout_" in game_rel:
            rgba = im.convert("RGBA")
            rgba.thumbnail((768, 768), Image.Resampling.LANCZOS)
            rgba.save(dst_abs, "WEBP", quality=92, method=6)
            msg = f"cutout RGBA {rgba.size}"
        elif kind == "avatar" or game_rel.endswith("_avatar.webp"):
            fitted = ImageOps.fit(im.convert("RGB"), (512, 512), method=Image.Resampling.LANCZOS)
            fitted.save(dst_abs, "WEBP", quality=92, method=6)
            msg = "avatar 512x512 webp"
        elif "sheet" in game_rel or kind == "item" or game_rel.startswith("items/"):
            fitted = ImageOps.fit(im.convert("RGB"), (1024, 1024), method=Image.Resampling.LANCZOS)
            fitted.save(dst_abs, "WEBP", quality=90, method=6)
            msg = "square 1024x1024 webp"
        elif kind == "card" or game_rel.endswith("card_2k.webp"):
            fitted = ImageOps.fit(im.convert("RGB"), (888, 1184), method=Image.Resampling.LANCZOS)
            fitted.save(dst_abs, "WEBP", quality=92, method=6)
            msg = "card 888x1184 webp"
        else:
            fitted = ImageOps.fit(im.convert("RGB"), (720, 1280), method=Image.Resampling.LANCZOS)
            fitted.save(dst_abs, "WEBP", quality=90, method=6)
            msg = "cover 720x1280 webp"

uid_updated = None
if update_kit and manifest_path.exists():
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    state_path = kit_dir / ".sync_state.json"
    sync_state = json.loads(state_path.read_text(encoding="utf-8")) if state_path.exists() else {}
    for uid, meta in manifest.items():
        if meta.get("game_rel") == game_rel:
            kit_dst = kit_dir / meta["rel_path"]
            if kit_dst.parent.exists():
                if meta.get("kind") == "video":
                    shutil.copy2(tmp_src, kit_dst)
                else:
                    with Image.open(tmp_src) as im:
                        conv = im.convert("RGBA") if (meta.get("kind") in ("sprite", "cutout") and im.mode in ("RGBA", "LA", "P")) else im.convert("RGB")
                        conv.save(kit_dst, "PNG")
                st = kit_dst.stat()
                sync_state[uid] = {"rel_path": meta["rel_path"], "mtime_ns": st.st_mtime_ns, "size": st.st_size}
                state_path.write_text(json.dumps(sync_state, ensure_ascii=False, indent=2), encoding="utf-8")
                uid_updated = uid
            break

print(json.dumps({"msg": msg, "uid": uid_updated}))
`,
        TOOLS_DIR,
        tmpSrc,
        dstAbs,
        gameRel,
        kind || "",
        KIT_DIR,
        MANIFEST_PATH,
        updateKit ? "1" : "0",
      ],
      { cwd: "/tmp" }
    );

    const parsed = JSON.parse(stdout.trim());
    const now = Date.now();
    const st = await fsp.stat(dstAbs);
    snapAssets.set(gameRel, `${Math.trunc(st.mtimeMs)}:${st.size}`);
    suppressAssetEventUntil.set(gameRel, now + 1800);
    if (parsed.uid) {
      suppressKitSyncUntil.set(parsed.uid, now + 3500);
      const { kit } = await captureSnapshots();
      snapKit.clear();
      for (const [k, v] of kit) snapKit.set(k, v);
    }
    broadcastEvent({ type: "asset-changed", gameRel, uid: parsed.uid || null, ts: now });
    return { ok: true, gameRel, uid: parsed.uid, detail: parsed.msg };
  } finally {
    await fsp.rm(tmpSrc, { force: true }).catch(() => {});
  }
}

// ==================== HTTP SERVER ====================
async function handleRequest(req, res) {
  const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
  const pathname = decodeURIComponent(url.pathname);

  if (req.method === "GET" && pathname === "/_dev/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store",
      Connection: "keep-alive",
    });
    res.write(`data: ${JSON.stringify({ type: "connected", ts: Date.now() })}\n\n`);
    sseClients.add(res);
    req.on("close", () => sseClients.delete(res));
    return;
  }

  if (req.method === "GET" && pathname === "/_dev/meta") {
    const [{ byGameRel }, { blockToFile, blockOrder }, notes] = await Promise.all([
      loadManifestData(),
      scanStoryBlocks(),
      loadNotes(),
    ]);
    sendJson(res, 200, {
      byGameRel,
      blockToFile,
      blockOrder,
      notes,
      mvpDir: MVP_DIR,
      kitDir: KIT_DIR,
    });
    return;
  }

  if (req.method === "GET" && pathname === "/_dev/notes") {
    const notes = await loadNotes();
    sendJson(res, 200, { notes });
    return;
  }

  if (req.method === "POST" && pathname === "/_dev/notes") {
    try {
      const body = await readJsonBody(req);
      let notes = await loadNotes();
      if (body.action === "add" && body.note) {
        notes.unshift({
          id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          createdAt: new Date().toLocaleString("ru-RU"),
          ...body.note,
        });
      } else if (body.action === "delete" && body.id) {
        notes = notes.filter((n) => n.id !== body.id);
      } else if (body.action === "clear") {
        notes = [];
      }
      await saveNotes(notes);
      sendJson(res, 200, { ok: true, notes });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (req.method === "POST" && pathname === "/_dev/reveal") {
    try {
      const body = await readJsonBody(req);
      let targetPath = "";
      if (body.target === "kit") {
        if (body.relPath) {
          targetPath = safeInside(KIT_DIR, body.relPath);
        } else if (body.uid) {
          const { manifest } = await loadManifestData();
          const m = manifest[body.uid];
          if (m?.rel_path) targetPath = safeInside(KIT_DIR, m.rel_path);
        }
      } else {
        targetPath = safeInside(MVP_DIR, body.relPath || "");
      }
      if (!targetPath || !fs.existsSync(targetPath)) {
        sendJson(res, 404, { ok: false, error: `Файл не найден: ${targetPath || body.relPath}` });
        return;
      }
      await execFileAsync("open", ["-R", targetPath]);
      sendJson(res, 200, { ok: true, revealed: targetPath });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (req.method === "POST" && pathname === "/_dev/replace-asset") {
    try {
      const body = await readJsonBody(req);
      const result = await convertAndInstallAsset(body);
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message });
    }
    return;
  }

  // Static serving of `masha-vn-mvp/`
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405);
    res.end();
    return;
  }

  let rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  let filePath;
  try {
    filePath = safeInside(MVP_DIR, rel);
  } catch {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  let st;
  try {
    st = await fsp.stat(filePath);
    if (st.isDirectory()) {
      filePath = path.join(filePath, "index.html");
      st = await fsp.stat(filePath);
    }
  } catch {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_MAP[ext] || "application/octet-stream";
  const baseHeaders = {
    "Content-Type": contentType,
    "Cache-Control": "no-store, no-cache, must-revalidate",
    Pragma: "no-cache",
    Expires: "0",
    "Accept-Ranges": "bytes",
  };

  const range = req.headers.range;
  if (range && st.size > 0) {
    const m = range.match(/^bytes=(\d*)-(\d*)$/);
    if (m) {
      const start = m[1] ? Number(m[1]) : 0;
      const end = m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
      if (start <= end && start < st.size) {
        res.writeHead(206, {
          ...baseHeaders,
          "Content-Range": `bytes ${start}-${end}/${st.size}`,
          "Content-Length": end - start + 1,
        });
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
    }
  }

  res.writeHead(200, { ...baseHeaders, "Content-Length": st.size });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  fs.createReadStream(filePath).pipe(res);
}

async function main() {
  const opts = parseArgs(process.argv);
  const init = await captureSnapshots();
  for (const [k, v] of init.assets) snapAssets.set(k, v);
  for (const [k, v] of init.css) snapCss.set(k, v);
  for (const [k, v] of init.code) snapCode.set(k, v);
  for (const [k, v] of init.kit) snapKit.set(k, v);

  setInterval(pollTick, 900).unref();

  const server = http.createServer(handleRequest);
  await new Promise((resolve) => server.listen(opts.port, opts.host, resolve));

  const devUrl = `http://${opts.host}:${opts.port}/?dev=1`;
  const cleanUrl = `http://${opts.host}:${opts.port}/`;
  console.log(`\n=== MASHA VN DEV SERVER READY ===`);
  console.log(`  Dev Mode : ${devUrl}`);
  console.log(`  Clean VN : ${cleanUrl}`);
  console.log(`  Watching : assets/ + CSS + scripts/ + МАША_ВСЕ_КАДРЫ_ПО_ПОРЯДКУ/\n`);

  if (opts.open) {
    execFile("open", [devUrl], () => {});
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
