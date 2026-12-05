const CDN = "https://cdn.jsdelivr.net/gh/zaka13alt/assets2026@main/";
const PREFIX = "/test/asset/";
const SRI = { "probe.js": "sha384-mXev91AOg09lmVJqryhKJKeSuiaCc8MqVnQGDRalKBzvWYBwVgPskgYxlT0v6R3G" };
const CT = { js: "application/javascript; charset=utf-8", css: "text/css; charset=utf-8", wasm: "application/wasm", svg: "image/svg+xml", ttf: "font/ttf", json: "application/json", html: "text/html; charset=utf-8" };

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(clients.claim()));

async function sriOk(buf, want) {
  if (!want) return true;
  const [alg, b64] = want.split("-");
  const map = { sha256: "SHA-256", sha384: "SHA-384", sha512: "SHA-512" };
  const d = await crypto.subtle.digest(map[alg] || "SHA-384", buf);
  let s = ""; const u = new Uint8Array(d);
  for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  return btoa(s) === b64;
}

async function tunnelFetch() { return null; }

async function serveAsset(path) {
  const cache = await caches.open("assets2026-v1");
  const key = PREFIX + path;
  const hit = await cache.match(key);
  if (hit) return hit;
  let resp = null, via = "cdn-direct";
  try { resp = await fetch(CDN + path, { cache: "no-store" }); } catch (e) { resp = null; }
  if (!resp || !resp.ok) { resp = await tunnelFetch(path); via = "wisp-epoxy"; }
  if (!resp || !resp.ok) return new Response("asset unavailable: " + path, { status: 502 });
  const buf = await resp.arrayBuffer();
  if (!(await sriOk(buf, SRI[path]))) return new Response("SRI mismatch: " + path, { status: 409 });
  const ext = (path.split(".").pop() || "").toLowerCase();
  const out = new Response(buf, { status: 200, headers: { "Content-Type": CT[ext] || "application/octet-stream", "X-Asset-Source": via, "Cross-Origin-Resource-Policy": "cross-origin" } });
  cache.put(key, out.clone());
  return out;
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.startsWith(PREFIX)) event.respondWith(serveAsset(url.pathname.slice(PREFIX.length)));
});
