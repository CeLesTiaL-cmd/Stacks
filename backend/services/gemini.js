// Thin Gemini client (Google AI Studio). The API key lives ONLY in the server environment.
const base = () => process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com/v1beta";
const key = () => process.env.GEMINI_API_KEY;
export const aiEnabled = () => Boolean(key());

async function call(path, { method = "POST", body, timeoutMs = 45000, signal } = {}) {
  const ctrl = new AbortController();
  if (signal) signal.addEventListener("abort", () => ctrl.abort(), { once: true });
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${base()}/${path}`, {
      method,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key() },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* not json */ }
    if (!res.ok) {
      const err = new Error(json?.error?.message || `Gemini HTTP ${res.status}`);
      err.upstreamStatus = res.status;
      throw err;
    }
    return json;
  } catch (e) {
    if (e.name === "AbortError") { const err = new Error("AI timed out"); err.upstreamStatus = 504; throw err; }
    throw e;
  } finally { clearTimeout(timer); }
}

/** Map any upstream failure to a safe, friendly HTTP error (never leak the raw upstream message). */
export function toHttpError(err) {
  const s = err?.upstreamStatus;
  if (err?.status && err.status < 500) return { status: err.status, message: err.message };
  if (s === 429) return { status: 429, message: "The AI is busy right now. Please try again in a minute." };
  if (s === 503 || s === 504) return { status: 503, message: "The AI is very busy right now (high demand at Google). Please try again in a minute." };
  if (s === 400 || s === 401 || s === 403 || s === 404) { console.error("[AI] configuration/upstream error:", err.message); return { status: 503, message: "The AI assistant isn't available right now." }; }
  console.error("[AI] upstream failure:", err?.message);
  return { status: 502, message: "The AI service didn't respond. Please try again." };
}

// ---- model discovery: model names change often, so pick from what the key can actually use ----
let cache = { at: 0, chat: null, chatChain: [], embed: null };
const ver = (n) => Number((String(n).match(/(\d+(?:\.\d+)?)/) || [0, 0])[1]);
export function pickModels(models, env = {}) {
  const gen = models.filter((m) => m.supportedGenerationMethods?.includes("generateContent")).map((m) => m.name.replace(/^models\//, ""));
  const emb = models.filter((m) => m.supportedGenerationMethods?.some((x) => /embed/i.test(x))).map((m) => m.name.replace(/^models\//, ""));
  const byVer = (a, b) => ver(b) - ver(a);
  const flash = gen.filter((n) => /^gemini-[\d.]+-flash$/.test(n)).sort(byVer);
  const lite = gen.filter((n) => /^gemini-[\d.]+-flash-lite$/.test(n)).sort(byVer);
  const loose = gen.find((n) => /flash/.test(n) && !/(lite|image|tts|live|audio|preview|exp|thinking|robotics)/.test(n));
  // Ordered fallback chain: if one model is overloaded ("high demand") the next one is tried automatically.
  // Every stable flash version (newest first), because the OLDER stable ones are usually the least overloaded;
  // then a lite model, then the "-latest" aliases (they point at the newest model, so they come last).
  const chain = [...new Set([env.chat, ...flash.slice(0, 4), lite[0], gen.includes("gemini-flash-latest") && "gemini-flash-latest", gen.includes("gemini-flash-lite-latest") && "gemini-flash-lite-latest", loose].filter(Boolean))];
  const embeds = emb.filter((n) => /embedding/.test(n));
  const stable = embeds.filter((n) => !/(preview|exp)/.test(n)).sort(byVer); // previews are less reliable
  return { chat: chain[0] || "gemini-flash-latest", chatChain: chain.length ? chain : ["gemini-flash-latest"], embed: env.embed || stable[0] || embeds.sort(byVer)[0] || "gemini-embedding-001" };
}
export async function resolveModels() {
  if (cache.chat && Date.now() - cache.at < 6 * 3600 * 1000) return cache;
  const env = { chat: process.env.GEMINI_MODEL, embed: process.env.GEMINI_EMBED_MODEL };
  try {
    const list = await call("models?pageSize=200", { method: "GET", timeoutMs: 15000 });
    cache = { at: Date.now(), ...pickModels(list.models || [], env) };
  } catch {
    cache = { at: Date.now(), chat: env.chat || "gemini-flash-latest", chatChain: [env.chat || "gemini-flash-latest"], embed: env.embed || "gemini-embedding-001" };
  }
  console.log(`[AI] chat models (in order): ${cache.chatChain.join(", ")} | embedding model: ${cache.embed}`);
  return cache;
}
export const resetModelCache = () => { cache = { at: 0, chat: null, chatChain: [], embed: null }; };

const normalize = (v) => { const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1; return v.map((x) => x / n); };

export async function embedTexts(texts, taskType = "RETRIEVAL_DOCUMENT") {
  const { embed } = await resolveModels();
  const dim = Number(process.env.GEMINI_EMBED_DIM || 256);
  const out = [];
  for (let i = 0; i < texts.length; i += 40) {
    const batch = texts.slice(i, i + 40);
    const mk = (extra) => ({ requests: batch.map((t) => ({ model: `models/${embed}`, content: { parts: [{ text: t.slice(0, 8000) }] }, ...extra })) });
    let res;
    try { res = await call(`models/${embed}:batchEmbedContents`, { timeoutMs: 15000, body: mk({ taskType, outputDimensionality: dim }) }); }
    catch (e) { if (e.upstreamStatus === 400) res = await call(`models/${embed}:batchEmbedContents`, { timeoutMs: 15000, body: mk({}) }); else throw e; }
    (res.embeddings || []).forEach((e) => out.push(normalize(e.values)));
  }
  if (out.length !== texts.length) throw new Error("Embedding count mismatch");
  return out;
}

const RETRY = [429, 500, 503, 504];
const health = new Map(); // model -> { until }  (skip a model for a while after it failed)
let lastGood = null;      // the model that answered most recently starts first next time
export const resetHealth = () => { health.clear(); lastGood = null; };

function order(chain) {
  const now = Date.now();
  const bad = (m) => (health.get(m)?.until || 0) > now;
  const ok = chain.filter((m) => !bad(m));
  const first = lastGood && ok.includes(lastGood) ? [lastGood, ...ok.filter((m) => m !== lastGood)] : ok;
  return [...first, ...chain.filter(bad)];
}

/**
 * Google's newest models are often overloaded. Instead of waiting for each one in turn, start the next model
 * after a short delay (or immediately when one fails) and use whichever answers first.
 */
export async function generate({ system, messages, temperature = 0.4, maxOutputTokens = 2048 }) {
  const { chatChain } = await resolveModels();
  const models = order(chatChain).slice(0, 6);
  const hedgeMs = Number(process.env.AI_HEDGE_MS || 3000);
  const attemptMs = Number(process.env.AI_ATTEMPT_TIMEOUT_MS || 20000);
  const totalMs = Number(process.env.AI_TOTAL_MS || 45000);
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: messages.map((m) => ({ role: m.role === "model" ? "model" : "user", parts: [{ text: m.text }] })),
    generationConfig: { temperature, maxOutputTokens },
  };

  return new Promise((resolve, reject) => {
    let next = 0, running = 0, settled = false, lastErr;
    const ctrls = [], timers = [];
    const finish = (fn, val) => { if (settled) return; settled = true; timers.forEach(clearTimeout); ctrls.forEach((c) => c.abort()); fn(val); };

    const launch = () => {
      if (settled || next >= models.length) return false;
      const model = models[next++];
      running += 1;
      const ctrl = new AbortController();
      ctrls.push(ctrl);
      call(`models/${model}:generateContent`, { body, timeoutMs: attemptMs, signal: ctrl.signal })
        .then((res) => {
          if (res.promptFeedback?.blockReason) { const e = new Error("I can't help with that request."); e.status = 422; return finish(reject, e); }
          const text = (res.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
          if (!text) { const e = new Error("empty answer"); e.upstreamStatus = 503; throw e; } // try another model
          lastGood = model; health.delete(model);
          return finish(resolve, text);
        })
        .catch((e) => {
          if (settled) return undefined;
          lastErr = e; running -= 1;
          const st = e.upstreamStatus;
          if (st === 404) health.set(model, { until: Date.now() + 3600000 });
          else if (st === undefined || RETRY.includes(st)) health.set(model, { until: Date.now() + 180000 });
          else return finish(reject, e); // bad key / forbidden: no point trying others
          console.warn(`[AI] ${model} is busy or unavailable, trying the next model`);
          if (!launch() && running === 0) finish(reject, lastErr);
          return undefined;
        });
      return true;
    };

    launch();
    for (let i = 1; i < models.length; i += 1) timers.push(setTimeout(launch, hedgeMs * i));
    timers.push(setTimeout(() => { const e = new Error("AI timed out"); e.upstreamStatus = 504; finish(reject, lastErr && lastErr.upstreamStatus ? lastErr : e); }, totalMs));
  });
}
