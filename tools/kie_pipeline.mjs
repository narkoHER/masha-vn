#!/usr/bin/env node
/**
 * Batch generation runner for kie.ai (Seedream 5.5 + Recraft remove-background)
 * with SHA-256 reference upload caching and automatic dependency ordering.
 *
 * Usage:
 *   cd /tmp && node /path/to/kie_pipeline.mjs --manifest stage1.json [--only id1,id2] [--force] [--concurrency 4]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const ROOT_WS =
  "/Users/admin/Library/CloudStorage/GoogleDrive-iluharusskih@gmail.com/Мой диск/WMG/БОРАТ/БОРАТ ВИДЕО/Маша канал";
const KIE_ENV_PATH = path.join(ROOT_WS, "kie-studio", ".env");
const MASTER_ROOT = path.join(ROOT_WS, "masha-vn-mvp", "production", "06_kie_seedream55_master");
const UPLOAD_CACHE_PATH = path.join(MASTER_ROOT, "upload_cache.json");

const KIE_API_BASE = "https://api.kie.ai";
const KIE_UPLOAD_BASE = "https://kieai.redpandaai.co";
const CACHE_TTL_MS = 17 * 60 * 60 * 1000;

function loadKieKey() {
  if (process.env.KIE_API_KEY) return String(process.env.KIE_API_KEY).trim();
  const raw = fs.readFileSync(KIE_ENV_PATH, "utf8");
  const m = raw.match(/^KIE_API_KEY=(.+)$/m);
  if (!m) throw new Error("KIE_API_KEY missing in kie-studio/.env");
  return m[1].trim().replace(/^["']|["']$/g, "");
}

function parseArgs(argv) {
  const out = { manifest: "", only: null, force: false, concurrency: 4 };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--manifest") out.manifest = argv[++i];
    else if (a === "--only") out.only = new Set(String(argv[++i]).split(",").map((s) => s.trim()).filter(Boolean));
    else if (a === "--force") out.force = true;
    else if (a === "--concurrency") out.concurrency = Math.max(1, Number(argv[++i]) || 4);
  }
  if (!out.manifest) throw new Error("Missing --manifest <path>");
  return out;
}

function guessMime(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return "image/jpeg";
}

function safeAsciiName(filePath) {
  const ext = path.extname(filePath).toLowerCase() || ".png";
  const base = path.basename(filePath, path.extname(filePath)).replace(/[^A-Za-z0-9_-]+/g, "_").slice(0, 48) || "ref";
  return `${base}${ext}`;
}

async function fetchBalance(apiKey) {
  const res = await fetch(`${KIE_API_BASE}/api/v1/chat/credit`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  const json = await res.json();
  if (!res.ok || json.code !== 200) throw new Error(`Balance error (${res.status}): ${JSON.stringify(json)}`);
  return Number(json.data);
}

let uploadCache = {};
let cacheDirty = false;
const inflightUploads = new Map();

async function loadUploadCache() {
  try {
    uploadCache = JSON.parse(await fsp.readFile(UPLOAD_CACHE_PATH, "utf8"));
  } catch {
    uploadCache = {};
  }
}

async function saveUploadCache() {
  if (!cacheDirty) return;
  await fsp.mkdir(path.dirname(UPLOAD_CACHE_PATH), { recursive: true });
  await fsp.writeFile(UPLOAD_CACHE_PATH, JSON.stringify(uploadCache, null, 2), "utf8");
  cacheDirty = false;
}

async function uploadRef(apiKey, localPath) {
  const buf = await fsp.readFile(localPath);
  const hash = crypto.createHash("sha256").update(buf).digest("hex");
  const now = Date.now();
  const cached = uploadCache[hash];
  if (cached && cached.url && now - cached.at < CACHE_TTL_MS) {
    return cached.url;
  }
  if (inflightUploads.has(hash)) {
    return await inflightUploads.get(hash);
  }

  const promise = (async () => {
    const mime = guessMime(localPath);
    const safeName = `${hash.slice(0, 12)}_${safeAsciiName(localPath)}`;
    let remoteUrl = null;
    let lastErr = null;

    try {
      const form = new FormData();
      form.append("file", new Blob([buf], { type: mime }), safeName);
      form.append("uploadPath", "masha-vn");
      form.append("fileName", safeName);
      const res = await fetch(`${KIE_UPLOAD_BASE}/api/file-stream-upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form,
      });
      const json = await res.json();
      if (res.ok && json.code === 200) {
        remoteUrl = json.data?.downloadUrl || json.data?.fileUrl || json.data?.url || null;
      } else {
        lastErr = `stream (${res.status}): ${JSON.stringify(json)}`;
      }
    } catch (e) {
      lastErr = e.message;
    }

    if (!remoteUrl) {
      const base64Data = `data:${mime};base64,${buf.toString("base64")}`;
      const res2 = await fetch(`${KIE_UPLOAD_BASE}/api/file-base64-upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ base64Data, uploadPath: "masha-vn", fileName: safeName }),
      });
      const json2 = await res2.json();
      if (res2.ok && json2.code === 200) {
        remoteUrl = json2.data?.downloadUrl || json2.data?.fileUrl || json2.data?.url || null;
      } else {
        throw new Error(`Upload failed for ${localPath}: ${lastErr} / ${res2.status} ${JSON.stringify(json2)}`);
      }
    }

    uploadCache[hash] = { url: remoteUrl, at: Date.now(), file: path.basename(localPath) };
    cacheDirty = true;
    await saveUploadCache();
    return remoteUrl;
  })();

  inflightUploads.set(hash, promise);
  try {
    return await promise;
  } finally {
    inflightUploads.delete(hash);
  }
}

async function createAndPoll(apiKey, model, input, outPath, jobId) {
  let taskId = null;
  let lastErr = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(`${KIE_API_BASE}/api/v1/jobs/createTask`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model, input }),
      });
      const json = await res.json();
      if (res.ok && json.code === 200 && json.data?.taskId) {
        taskId = json.data.taskId;
        break;
      }
      lastErr = `createTask HTTP ${res.status}: ${json.msg || JSON.stringify(json)}`;
    } catch (e) {
      lastErr = e.message;
    }
    await new Promise((r) => setTimeout(r, 2500));
  }
  if (!taskId) throw new Error(`[${jobId}] ${lastErr}`);

  const started = Date.now();
  while (Date.now() - started < 12 * 60 * 1000) {
    await new Promise((r) => setTimeout(r, 3000));
    const res = await fetch(`${KIE_API_BASE}/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) continue;
    const json = await res.json();
    const data = json.data || {};
    const st = data.state || data.status || "waiting";

    if (st === "success") {
      let parsed = data.resultJson;
      if (typeof parsed === "string") {
        try { parsed = JSON.parse(parsed); } catch { parsed = null; }
      }
      const remoteUrl = parsed?.resultUrls?.[0];
      if (!remoteUrl) throw new Error(`[${jobId}] Missing resultUrls in ${JSON.stringify(data)}`);
      const dl = await fetch(remoteUrl);
      if (!dl.ok) throw new Error(`[${jobId}] Download failed (${dl.status})`);
      const buf = Buffer.from(await dl.arrayBuffer());
      await fsp.mkdir(path.dirname(outPath), { recursive: true });
      const tmpPath = `${outPath}.tmp`;
      await fsp.writeFile(tmpPath, buf);
      await fsp.rename(tmpPath, outPath);
      return { taskId, bytes: buf.length, sec: ((Date.now() - started) / 1000).toFixed(1) };
    }

    if (st === "fail") {
      throw new Error(`[${jobId}] FAIL (${data.failCode || "?"}): ${data.failMsg || "unknown"}`);
    }
  }
  throw new Error(`[${jobId}] Timeout after 12m (task ${taskId})`);
}

async function runSingleJob(apiKey, job) {
  const refs = Array.isArray(job.refs) ? job.refs : [];
  const refUrls = [];
  for (const r of refs) {
    refUrls.push(await uploadRef(apiKey, r));
  }

  let kieModel;
  let input;
  if (job.mode === "remove-bg") {
    kieModel = "recraft/remove-background";
    input = { image: refUrls[0], nsfw_checker: false };
  } else {
    kieModel = refUrls.length > 0 ? "seedream/5-5-image-to-image" : "seedream/5-5-text-to-image";
    input = {
      prompt: job.prompt,
      aspect_ratio: job.aspect_ratio || (refUrls.length > 0 ? "auto" : "9:16"),
      size: job.size || "1.5K",
      output_format: job.output_format || "png",
      background: job.background || "opaque",
      nsfw_checker: false,
    };
    if (refUrls.length > 0) input.image_urls = refUrls;
  }

  const res = await createAndPoll(apiKey, kieModel, input, job.out, job.id);
  console.log(`[OK] ${job.id} (${kieModel}, ${res.sec}s, ${(res.bytes / 1024).toFixed(0)} KB) -> ${path.basename(job.out)}`);
}

async function main() {
  const args = parseArgs(process.argv);
  const apiKey = loadKieKey();
  await loadUploadCache();

  const manifest = JSON.parse(await fsp.readFile(args.manifest, "utf8"));
  const allJobs = manifest.jobs || [];
  const targetJobs = allJobs.filter((j) => (!args.only || args.only.has(j.id)));

  // Determine jobs needing execution
  const todo = [];
  for (const j of targetJobs) {
    const exists = fs.existsSync(j.out) && fs.statSync(j.out).size > 2048;
    if (exists && !args.force) {
      console.log(`[SKIP] ${j.id} (already exists)`);
      continue;
    }
    todo.push(j);
  }

  if (todo.length === 0) {
    console.log("All target jobs already exist on disk.");
    return;
  }

  const balBefore = await fetchBalance(apiKey);
  console.log(`=== KIE Pipeline Start: ${todo.length} jobs | Balance before: ${balBefore} credits ===`);

  const unfinishedOuts = new Set(todo.map((j) => j.out));
  const pending = [...todo];
  const running = new Set();
  const failures = [];

  await new Promise((resolve) => {
    function pump() {
      if (pending.length === 0 && running.size === 0) {
        resolve();
        return;
      }
      while (running.size < args.concurrency) {
        const idx = pending.findIndex((j) => !(j.refs || []).some((r) => unfinishedOuts.has(r)));
        if (idx === -1) break;
        const job = pending.splice(idx, 1)[0];
        const taskPromise = runSingleJob(apiKey, job)
          .catch((err) => {
            console.error(String(err.message || err));
            failures.push({ id: job.id, error: String(err.message || err) });
          })
          .finally(() => {
            unfinishedOuts.delete(job.out);
            running.delete(taskPromise);
            pump();
          });
        running.add(taskPromise);
      }
    }
    pump();
  });

  await saveUploadCache();
  const balAfter = await fetchBalance(apiKey).catch(() => balBefore);
  console.log(
    `=== Done: ${todo.length - failures.length}/${todo.length} succeeded | Failures: ${failures.length} | Balance after: ${balAfter} cr (spent ${(balBefore - balAfter).toFixed(2)} cr) ===`
  );
  if (failures.length > 0) {
    console.error("Failed IDs:", JSON.stringify(failures, null, 2));
    process.exitCode = 2;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
