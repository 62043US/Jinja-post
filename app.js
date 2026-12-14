(() => {
"use strict";

/* ===== 基本の定義 ===== */
const PREFS = [
  { id: "fukuoka", name: "福岡県", r: "kyushu" }, { id: "saga", name: "佐賀県", r: "kyushu" }, { id: "nagasaki", name: "長崎県", r: "kyushu" },
  { id: "kumamoto", name: "熊本県", r: "kyushu" }, { id: "oita", name: "大分県", r: "kyushu" }, { id: "miyazaki", name: "宮崎県", r: "kyushu" },
  { id: "kagoshima", name: "鹿児島県", r: "kyushu" },
  { id: "tottori", name: "鳥取県", r: "chugoku" }, { id: "shimane", name: "島根県", r: "chugoku" }, { id: "okayama", name: "岡山県", r: "chugoku" },
  { id: "hiroshima", name: "広島県", r: "chugoku" }, { id: "yamaguchi", name: "山口県", r: "chugoku" },
  { id: "tokushima", name: "徳島県", r: "shikoku" }, { id: "kagawa", name: "香川県", r: "shikoku" }, { id: "ehime", name: "愛媛県", r: "shikoku" }, { id: "kochi", name: "高知県", r: "shikoku" }
];
const REGIONS = [
  { id: "kyushu", name: "九州", base: { x: 50, y: 10, w: 600, h: 910 }, kuni: ["筑前", "筑後", "豊前", "豊後", "肥前", "肥後", "日向", "大隅", "薩摩", "壱岐", "対馬"] },
  { id: "chugoku", name: "中国", base: { x: 410, y: -330, w: 660, h: 560 }, kuni: ["因幡", "伯耆", "出雲", "石見", "隠岐", "美作", "備前", "備中", "備後", "安芸", "周防", "長門"] },
  { id: "shikoku", name: "四国", base: { x: 590, y: 20, w: 540, h: 430 }, kuni: ["阿波", "讃岐", "伊予", "土佐"] }
];
const PREG = Object.fromEntries(PREFS.map(p => [p.id, p.r]));
const PNAME = Object.fromEntries(PREFS.map(p => [p.id, p.name]));
PNAME.other = "その他";

/* 区分: 一宮の国名、神話ゆかり、社名から分かる系統 */
const ICHINOMIYA = {
  "fukuoka:住吉神社": "筑前", "fukuoka:筥崎宮": "筑前", "fukuoka:高良大社": "筑後",
  "oita:宇佐神宮": "豊前", "oita:柞原八幡宮": "豊後", "oita:西寒多神社": "豊後",
  "saga:千栗八幡宮": "肥前", "saga:與止日女神社": "肥前", "kumamoto:阿蘇神社": "肥後",
  "miyazaki:都農神社": "日向", "kagoshima:鹿児島神宮": "大隅",
  "kagoshima:枚聞神社": "薩摩", "kagoshima:新田神社": "薩摩",
  "nagasaki:天手長男神社": "壱岐", "nagasaki:海神神社": "対馬",
  "tottori:宇倍神社": "因幡", "tottori:倭文神社": "伯耆",
  "shimane:出雲大社": "出雲", "shimane:熊野大社": "出雲", "shimane:物部神社": "石見",
  "shimane:水若酢神社": "隠岐", "shimane:玉若酢命神社": "隠岐",
  "okayama:中山神社": "美作", "okayama:吉備津彦神社": "備前", "okayama:吉備津神社": "備中",
  "hiroshima:吉備津神社": "備後", "hiroshima:嚴島神社": "安芸", "hiroshima:速谷神社": "安芸",
  "yamaguchi:玉祖神社": "周防", "yamaguchi:住吉神社": "長門",
  "tokushima:大麻比古神社": "阿波", "kagawa:田村神社": "讃岐", "ehime:大山祇神社": "伊予", "kochi:土佐神社": "土佐"
};
const ICHI_MULTI = new Set(["筑前", "豊後", "肥前", "薩摩", "出雲", "隠岐", "安芸"]);
const KUNI = REGIONS.flatMap(r => r.kuni);
const MYTH = new Set([
  "miyazaki:高千穂神社", "miyazaki:天岩戸神社", "miyazaki:荒立神社", "miyazaki:くし觸神社",
  "kagoshima:霧島神宮", "miyazaki:鵜戸神宮", "miyazaki:青島神社", "miyazaki:江田神社",
  "miyazaki:宮崎神宮", "miyazaki:狭野神社", "miyazaki:都万神社", "kagoshima:鹿児島神宮",
  "shimane:出雲大社", "shimane:熊野大社", "shimane:佐太神社", "shimane:八重垣神社", "shimane:神魂神社",
  "shimane:須佐神社", "shimane:美保神社", "shimane:日御碕神社", "tottori:白兎神社"
]);
const CATS = [["ichi", "一宮"], ["myth", "神話ゆかり"], ["hachiman", "八幡"], ["tenjin", "天神"], ["inari", "稲荷"], ["suwa", "諏訪"]];
const TAGNAME = Object.fromEntries(CATS);
function tagsOf(s) {
  const n = s.n0 || s.n, k = s.p + ":" + n, t = [];
  if (ICHINOMIYA[k]) t.push("ichi");
  if (MYTH.has(k)) t.push("myth");
  if (/八幡|八旛/.test(n)) t.push("hachiman");
  if (/天満|天神/.test(n)) t.push("tenjin");
  if (/稲荷/.test(n)) t.push("inari");
  if (/諏訪/.test(n)) t.push("suwa");
  return t;
}
const ichiOf = s => ICHINOMIYA[s.p + ":" + (s.n0 || s.n)] || null;
function bearingText(a, b, c, d) {
  const r = Math.PI / 180, dl = (d - b) * r;
  const y = Math.sin(dl) * Math.cos(c * r), x = Math.cos(a * r) * Math.sin(c * r) - Math.sin(a * r) * Math.cos(c * r) * Math.cos(dl);
  const deg = (Math.atan2(y, x) / r + 360) % 360;
  return ["北", "北東", "東", "南東", "南", "南西", "西", "北西"][Math.round(deg / 45) % 8];
}
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 保存できない環境 */ } }
const NS = "http://www.w3.org/2000/svg";
const KX = Math.cos(32.3 * Math.PI / 180), SC = 200;
const proj = (lon, lat) => [(lon - 128.3) * KX * SC, (34.8 - lat) * SC];
let BASE = { ...REGIONS[0].base };
const NEAR_M = 600;
const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) {
    const v = props[k];
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, "");
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids.flat()) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(c));
  }
  return e;
}
function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const p2 = n => String(n).padStart(2, "0");
function fmt(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
}
function dist(a, b, c, d) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (c - a) * r, dLon = (d - b) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const fmtDist = m => m < 1000 ? `${Math.round(m / 10) * 10}m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)}km`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* nullやfalseを文字として出さずに子要素を足す */
function app(parent, ...kids) {
  for (const c of kids.flat()) { if (c == null || c === false) continue; parent.append(c.nodeType ? c : document.createTextNode(c)); }
  return parent;
}

let toastTimer = 0;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

/* ===== 端末内の保存(IndexedDB) ===== */
let db;
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("kyushu-shrine", 3);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains("visits")) d.createObjectStore("visits", { keyPath: "id", autoIncrement: true });
      if (!d.objectStoreNames.contains("shrines")) d.createObjectStore("shrines", { keyPath: "id" });
      if (!d.objectStoreNames.contains("overrides")) d.createObjectStore("overrides", { keyPath: "id" });
      if (!d.objectStoreNames.contains("edits")) d.createObjectStore("edits", { keyPath: "id" });
      if (!d.objectStoreNames.contains("bgs")) d.createObjectStore("bgs", { keyPath: "id", autoIncrement: true });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function idb(store, mode, fn) {
  return new Promise((res, rej) => {
    const tx = db.transaction(store, mode);
    const out = fn(tx.objectStore(store));
    tx.oncomplete = () => res(out && "result" in out ? out.result : undefined);
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error);
  });
}
const dbAll = s => idb(s, "readonly", st => st.getAll());
const dbPut = (s, v) => idb(s, "readwrite", st => st.put(v));
const dbDel = (s, k) => idb(s, "readwrite", st => st.delete(k));

/* ===== データ ===== */
SHRINES.forEach(s => { s.id = s.p + ":" + s.n + ":" + s.c; });
let userShrines = [], visits = [], overrides = {}, edits = {}, route = [];
let ALL = [], BYID = new Map(), VBY = new Map();
const st = { region: "kyushu", pref: "all", q: "", sel: null, view: "map", me: null, filter: "all", cat: "all", trail: false, year: "all", expand: null, album: "all" };

function regionOf(s) {
  if (PREG[s.p]) return PREG[s.p];
  for (const R of REGIONS) { const b = R.base; if (s.x > b.x - 40 && s.x < b.x + b.w + 40 && s.y > b.y - 40 && s.y < b.y + b.h + 40) return R.id; }
  return null;
}
const inRegion = s => !s.reg || s.reg === st.region;
const curRegion = () => REGIONS.find(r => r.id === st.region) || REGIONS[0];
function rebuildAll() {
  ALL = SHRINES.map(s => {
    const o = overrides[s.id];
    return o ? { ...s, lat: o.lat, lon: o.lon, r: 0, moved: true } : { ...s };
  }).concat(userShrines.map(u => ({ ...u, mine: true })));
  BYID = new Map();
  for (const s of ALL) {
    s.n0 = s.n;
    const e = edits[s.id];
    if (e) {
      if (e.n) s.n = e.n;
      if (e.c) s.c = e.c;
      if (e.d) s.d = e.d;
      s.deity = e.deity || ""; s.benefit = e.benefit || ""; s.memo = e.memo || ""; s.edited = true;
    }
    s.tags = tagsOf(s);
    const [x, y] = proj(s.lon, s.lat); s.x = x; s.y = y; s.reg = regionOf(s); BYID.set(s.id, s);
  }
  visits.sort((a, b) => b.ts - a.ts);
  VBY = new Map();
  for (const v of visits) { if (!VBY.has(v.shrineId)) VBY.set(v.shrineId, []); VBY.get(v.shrineId).push(v); }
}
const visitsOf = id => VBY.get(id) || [];

const urlCache = new Map();
function blobURL(kind, v) {
  const b = kind === "t" ? v.thumb : v.photo;
  if (!b) return "";
  const k = kind + v.id;
  let u = urlCache.get(k);
  if (!u) { u = URL.createObjectURL(b); urlCache.set(k, u); }
  return u;
}
function dropURLs(v) {
  for (const k of ["t" + v.id, "p" + v.id]) { const u = urlCache.get(k); if (u) { URL.revokeObjectURL(u); urlCache.delete(k); } }
}

/* 県の形(点がどの県に入るか調べる) */
const POLYS = {};
for (const p of PREFS) {
  POLYS[p.id] = PATHS[p.id].split("M").filter(Boolean).map(seg =>
    seg.replace("Z", "").split("L").map(pt => pt.trim().split(" ").map(Number)));
}
function inPoly(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function guessPref(lat, lon) {
  const [x, y] = proj(lon, lat);
  for (const p of PREFS) if (POLYS[p.id].some(poly => inPoly(x, y, poly))) return p.id;
  let best = null, bd = 1e9;
  for (const s of ALL) { const d = dist(lat, lon, s.lat, s.lon); if (d < bd) { bd = d; best = s; } }
  return best && bd < 30000 ? best.p : "other";
}

/* ===== 地図の描画 ===== */
const svg = $("#map");
const gPrefs = $("#prefs"), gLabels = $("#labels"), gPins = $("#pins"), gMe = $("#me"), gTrail = $("#trail");
let vb = { ...BASE }, raf = 0;
const labelEls = {};

PREFS.forEach(p => {
  const path = el("path", { class: "pref", "data-p": p.id, d: PATHS[p.id] }, gPrefs);
  const t = el("title", {}, path); t.textContent = p.name;
  const g = el("g", { class: "plabel" }, gLabels);
  const tx = el("text", {}, g); tx.textContent = p.name;
  labelEls[p.id] = g;
});

function aspect() { const r = svg.getBoundingClientRect(); return r.width / r.height || 0.7; }
function fitBox(b, pad) {
  const asp = aspect();
  let w = b.w + pad * 2, hh = b.h + pad * 2;
  if (w / hh > asp) hh = w / asp; else w = hh * asp;
  return { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - hh / 2, w, h: hh };
}
function clampVB() {
  vb.w = clamp(vb.w, 70, 1400);
  vb.h = vb.w / aspect();
  const cx = clamp(vb.x + vb.w / 2, BASE.x - 60, BASE.x + BASE.w + 60);
  const cy = clamp(vb.y + vb.h / 2, BASE.y - 60, BASE.y + BASE.h + 60);
  vb.x = cx - vb.w / 2; vb.y = cy - vb.h / 2;
}
const pinEls = new Map();
function renderPins() {
  gPins.textContent = "";
  pinEls.clear();
  for (const s of ALL) {
    const cls = ["pin"];
    if (visitsOf(s.id).length) cls.push("visited");
    if (s.mine) cls.push("mine");
    if (s.r) cls.push("rough");
    const g = el("g", { class: cls.join(" "), "data-id": s.id, tabindex: "0", role: "button", "aria-label": s.n + "（" + PNAME[s.p] + "）" }, gPins);
    el("circle", { class: "hit", r: 24 }, g);
    el("circle", { class: "ring", r: 12 }, g);
    el("circle", { class: "dot", r: 7 }, g);
    const t = el("text", { class: "name", y: 4 }, g); t.textContent = s.n;
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectShrine(s.id); showDetail(); } });
    pinEls.set(s.id, g);
  }
  syncPins();
  apply();
  renderExtras();
}
function syncPins() {
  for (const s of ALL) {
    const g = pinEls.get(s.id); if (!g) continue;
    const okPref = (st.pref === "all" || s.p === st.pref) && inRegion(s);
    g.classList.toggle("hide", !okPref || (!passFilter(s) && s.id !== st.sel));
    g.classList.toggle("sel", s.id === st.sel);
    if (s.id === st.sel) gPins.appendChild(g);
  }
  gPrefs.querySelectorAll(".pref").forEach(p => {
    p.classList.toggle("dim", st.pref !== "all" && p.dataset.p !== st.pref);
    p.classList.toggle("off", PREG[p.dataset.p] !== st.region);
  });
  PREFS.forEach(p => labelEls[p.id].classList.toggle("hide", PREG[p.id] !== st.region || (st.pref !== "all" && p.id !== st.pref)));
}

/* 絞り込み(訪問の状態と区分) */
const VF = [["all", "すべて"], ["todo", "未訪問"], ["done", "訪問済み"], ["photo", "写真あり"]];
function passFilter(s) {
  const vs = visitsOf(s.id);
  if (st.filter === "todo" && vs.length) return false;
  if (st.filter === "done" && !vs.length) return false;
  if (st.filter === "photo" && !vs.some(v => v.photo)) return false;
  if (st.cat !== "all" && !(s.tags || []).includes(st.cat)) return false;
  return true;
}
function renderFilters() {
  for (const [id, withTrail] of [["fbar-map", true], ["fbar-list", false]]) {
    const box = $("#" + id); if (!box) continue;
    box.textContent = "";
    box.append(h("div", { class: "seg4" }, VF.map(([k, n]) =>
      h("button", { type: "button", "aria-pressed": String(st.filter === k), text: n, onclick: () => { st.filter = k; filterChanged(); } }))));
    const sel = h("select", { class: "mini", "aria-label": "区分", onchange: e => { st.cat = e.target.value; filterChanged(); } },
      h("option", { value: "all", text: "区分: すべて" }), CATS.map(([k, n]) => h("option", { value: k, text: n })));
    sel.value = st.cat;
    box.append(sel);
    if (withTrail) {
      box.append(h("button", { class: "mini tog", type: "button", "aria-pressed": String(st.trail), text: "足あと", onclick: () => { st.trail = !st.trail; renderTrail(); renderFilters(); } }));
      if (st.trail) {
        const years = [...new Set(visits.map(v => new Date(v.ts).getFullYear()))].sort((a, b) => b - a);
        const ys = h("select", { class: "mini", "aria-label": "年", onchange: e => { st.year = e.target.value; renderTrail(); } },
          h("option", { value: "all", text: "全期間" }), years.map(y => h("option", { value: String(y), text: y + "年" })));
        ys.value = st.year;
        box.append(ys);
      }
    }
  }
}
function filterChanged() { syncPins(); renderFilters(); if (st.view === "list") renderList(); }

/* 足あと(訪れた順の線)とルート(これから行く順の点線) */
function renderTrail() {
  gTrail.textContent = "";
  const line = (pts, cls) => el("path", { class: cls, d: "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") }, gTrail);
  if (st.trail) {
    const list = visits.filter(v => st.year === "all" || String(new Date(v.ts).getFullYear()) === st.year).slice().sort((a, b) => a.ts - b.ts);
    const pts = []; let last = null;
    for (const v of list) {
      if (v.shrineId === last) continue;
      last = v.shrineId;
      const s = BYID.get(v.shrineId); if (s) pts.push([s.x, s.y]);
    }
    if (pts.length > 1) line(pts, "trail");
  }
  const rp = route.map(id => BYID.get(id)).filter(Boolean);
  if (rp.length > 1) line(rp.map(s => [s.x, s.y]), "route");
}
function renderExtras() { renderTrail(); renderBanner(); updateRouteBtn(); renderFilters(); }
function ppu() {
  const r = svg.getBoundingClientRect();
  return Math.min(r.width / vb.w, r.height / vb.h) || 0.7;
}
function apply() {
  svg.setAttribute("viewBox", `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`);
  const inv = 1 / ppu();
  const sc = inv.toFixed(4);
  const psc = (inv * Math.min(1, Math.sqrt(260 / vb.w))).toFixed(4); /* 引いて見るときは印を小さく */
  for (const s of ALL) {
    const g = pinEls.get(s.id); if (!g) continue;
    g.setAttribute("transform", `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) scale(${psc})`);
    const right = (s.x - vb.x) / vb.w > 0.58;
    const t = g.querySelector(".name");
    t.setAttribute("x", right ? -14 : 14);
    t.setAttribute("text-anchor", right ? "end" : "start");
  }
  PREFS.forEach(p => {
    const [lx, ly] = LABELS[p.id];
    labelEls[p.id].setAttribute("transform", `translate(${lx} ${ly}) scale(${sc})`);
  });
  const mp = gMe.querySelector(".mepin");
  if (mp && st.me) mp.setAttribute("transform", `translate(${st.me.x.toFixed(1)} ${st.me.y.toFixed(1)}) scale(${sc})`);
}
function animateTo(t) {
  cancelAnimationFrame(raf);
  if (reduced) { vb = { ...t }; clampVB(); apply(); return; }
  const s = { ...vb }, t0 = performance.now(), D = 420;
  (function step(now) {
    const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
    vb = { x: s.x + (t.x - s.x) * e, y: s.y + (t.y - s.y) * e, w: s.w + (t.w - s.w) * e, h: s.h + (t.h - s.h) * e };
    apply();
    if (p < 1) raf = requestAnimationFrame(step); else { clampVB(); apply(); }
  })(t0);
}
function targetVB(pref) {
  if (pref === "all") return fitBox(BASE, 0);
  const pins = ALL.filter(s => s.p === pref && !(pref === "shimane" && s.lat > 36));
  const pb = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  pins.forEach(s => { pb.x0 = Math.min(pb.x0, s.x); pb.x1 = Math.max(pb.x1, s.x); pb.y0 = Math.min(pb.y0, s.y); pb.y1 = Math.max(pb.y1, s.y); });
  let b;
  if (pref === "nagasaki" || pref === "kagoshima" || pref === "shimane") {
    b = { x: pb.x0, y: pb.y0, w: pb.x1 - pb.x0, h: pb.y1 - pb.y0 };
    const m = 50; b = { x: b.x - m, y: b.y - m, w: b.w + 2 * m, h: b.h + 2 * m };
  } else {
    const bb = gPrefs.querySelector(`[data-p="${pref}"]`).getBBox();
    b = { x: bb.x, y: bb.y, w: bb.width, h: bb.height };
  }
  const f = fitBox(b, 24);
  if (f.w < 200) { const k = 200 / f.w; const cx = f.x + f.w / 2, cy = f.y + f.h / 2; f.w = 200; f.h *= k; f.x = cx - 100; f.y = cy - f.h / 2; }
  return f;
}
function focusOn(s, w = 150) {
  const asp = aspect();
  animateTo({ x: s.x - w / 2, y: s.y - w / asp / 2, w, h: w / asp });
}

/* 地図のドラッグ・ピンチ・タップ */
const ptrs = new Map();
let tap = null, pinch = null;
function toSvg(cx, cy) {
  const r = svg.getBoundingClientRect();
  return { x: vb.x + (cx - r.left) / r.width * vb.w, y: vb.y + (cy - r.top) / r.height * vb.h };
}
function zoomAt(x, y, f) {
  const nw = clamp(vb.w * f, 70, 1400), ff = nw / vb.w;
  vb = { x: x - (x - vb.x) * ff, y: y - (y - vb.y) * ff, w: nw, h: vb.h * ff };
}
svg.addEventListener("pointerdown", e => {
  svg.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) { tap = { t: e.target, x: e.clientX, y: e.clientY, moved: false }; cancelAnimationFrame(raf); }
  else { if (tap) tap.moved = true; const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
});
svg.addEventListener("pointermove", e => {
  if (!ptrs.has(e.pointerId)) return;
  const prev = ptrs.get(e.pointerId), cur = { x: e.clientX, y: e.clientY };
  ptrs.set(e.pointerId, cur);
  const r = svg.getBoundingClientRect();
  if (ptrs.size === 1) {
    if (tap && !tap.moved && Math.hypot(cur.x - tap.x, cur.y - tap.y) > 8) tap.moved = true;
    if (tap && tap.moved) {
      const k = vb.w / r.width;
      vb.x -= (cur.x - prev.x) * k; vb.y -= (cur.y - prev.y) * k;
      clampVB(); apply();
    }
  } else if (pinch) {
    const [a, b] = [...ptrs.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (d > 0 && pinch.d > 0) {
      const c = toSvg(mx, my);
      zoomAt(c.x, c.y, pinch.d / d);
      const k = vb.w / r.width;
      vb.x -= (mx - pinch.mx) * k; vb.y -= (my - pinch.my) * k;
    }
    pinch = { d, mx, my };
    clampVB(); apply();
  }
});
function endPtr(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (ptrs.size === 0) {
    if (tap && !tap.moved && e.type === "pointerup") onTap(tap.t);
    tap = null; pinch = null;
  } else pinch = null;
}
svg.addEventListener("pointerup", endPtr);
svg.addEventListener("pointercancel", endPtr);
svg.addEventListener("wheel", e => {
  e.preventDefault();
  const c = toSvg(e.clientX, e.clientY);
  zoomAt(c.x, c.y, e.deltaY > 0 ? 1.18 : 1 / 1.18);
  clampVB(); apply();
}, { passive: false });
function onTap(t) {
  const pin = t.closest && t.closest(".pin");
  if (pin) { selectShrine(pin.dataset.id, false); showDetail(); return; }
  const pref = t.closest && t.closest(".pref");
  if (pref && pref.dataset.p !== st.pref) { setPref(pref.dataset.p); return; }
  if (st.sel) { st.sel = null; syncPins(); renderDetail(); }
}
addEventListener("resize", () => { clampVB(); apply(); });

/* ===== 県の切り替え・選択 ===== */
function renderChips() {
  const box = $("#chips"); box.textContent = "";
  const defs = [{ id: "all", name: curRegion().name + "全体" }].concat(PREFS.filter(p => p.r === st.region));
  for (const d of defs) {
    const list = d.id === "all" ? ALL.filter(inRegion) : ALL.filter(s => s.p === d.id);
    const done = list.filter(s => visitsOf(s.id).length).length;
    box.append(h("button", { class: "chip", type: "button", "data-p": d.id, "aria-pressed": String(st.pref === d.id), onclick: () => setPref(d.id) },
      h("span", { class: "sw" }), h("span", { text: d.name }), h("span", { class: "n", text: `${done}/${list.length}` })));
  }
}
function renderRegions() {
  const box = $("#regions"); if (!box) return;
  box.textContent = "";
  for (const R of REGIONS) box.append(h("button", { type: "button", "aria-pressed": String(R.id === st.region), text: R.name, onclick: () => setRegion(R.id) }));
}
function setRegion(id, opt = {}) {
  const R = REGIONS.find(r => r.id === id); if (!R) return;
  const changed = id !== st.region;
  st.region = id; BASE = { ...R.base };
  lsSet("shrine-region", id);
  st.pref = "all";
  if (st.sel) { const s = BYID.get(st.sel); if (s && s.reg && s.reg !== id) st.sel = null; }
  renderRegions(); renderChips(); syncPins(); renderDetail(); updateStat();
  if (changed && !opt.keepView) { cancelAnimationFrame(raf); vb = targetVB("all"); clampVB(); apply(); }
}
function setPref(id) {
  st.pref = id;
  if (st.sel) { const s = BYID.get(st.sel); if (s && id !== "all" && s.p !== id) st.sel = null; }
  renderChips(); syncPins(); renderDetail();
  animateTo(targetVB(id));
}
function showDetail() {
  requestAnimationFrame(() => {
    const d = $("#detail"); if (!d || d.hidden || !d.firstChild) return;
    d.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  });
}
function selectShrine(id, move = true) {
  const s = BYID.get(id); if (!s) return;
  st.sel = id;
  if (st.pref !== "all" && s.p !== st.pref) { st.pref = s.p; renderChips(); }
  syncPins(); renderDetail();
  if (move) focusOn(s, Math.min(vb.w, 220));
}
function goView(v) {
  st.view = v;
  for (const x of ["map", "album", "list", "set"]) $("#v-" + x).hidden = x !== v;
  document.querySelectorAll(".tab").forEach(t => t.setAttribute("aria-current", t.dataset.v === v ? "page" : "false"));
  $("#main").scrollTop = 0;
  if (v === "map") { clampVB(); apply(); }
  if (v === "album") renderAlbum();
  if (v === "list") renderList();
  if (v === "set") renderSettings();
}
document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => goView(t.dataset.v)));
function showOnMap(id) {
  goView("map");
  const s = BYID.get(id); if (!s) return;
  if (s.reg && s.reg !== st.region) setRegion(s.reg, { keepView: true });
  st.pref = s.p === "other" ? "all" : s.p;
  renderChips();
  requestAnimationFrame(() => { clampVB(); selectShrine(id, true); });
}

/* ===== 詳細 ===== */
function renderDetail() {
  const box = $("#detail"); box.textContent = "";
  const s = BYID.get(st.sel);
  if (!s) { box.append(h("p", { class: "empty", text: "地図の印を押すと、神社の詳細が出ます。ドラッグで動かし、2本指で拡大できます。" })); return; }
  const vs = visitsOf(s.id);
  const shown = st.expand === s.id ? vs : vs.slice(0, 3);
  const tagNodes = (s.tags || []).map(t => {
    if (t === "ichi") { const k = ichiOf(s); return h("span", { class: "tag ichi", text: `一宮（${k}国${ICHI_MULTI.has(k) ? "・諸説あり" : ""}）` }); }
    return h("span", { class: "tag", text: TAGNAME[t] });
  });
  const inRoute = route.includes(s.id);
  app(box,
    h("h2", { text: s.n }),
    h("p", { class: "where", text: PNAME[s.p] + (s.c ? "・" + s.c : "") }),
    tagNodes.length ? h("div", { class: "tags" }, tagNodes) : null,
    s.d ? h("p", { class: "note", text: s.d }) : null,
    s.deity ? h("p", { class: "meta" }, h("b", { text: "御祭神" }), s.deity) : null,
    s.benefit ? h("p", { class: "meta" }, h("b", { text: "ご利益" }), s.benefit) : null,
    s.memo ? h("p", { class: "meta" }, h("b", { text: "メモ" }), s.memo) : null,
    vs.length ? h("p", { class: "vis", text: `訪問 ${vs.length}回・最後 ${fmt(vs[0].ts)}` }) : h("p", { class: "vis none", text: "まだ訪れていません" }),
    shown.length ? h("div", { class: "vlist" }, shown.map(v =>
      h("button", { class: "vrow", type: "button", onclick: () => openViewer(v.id) },
        v.thumb ? h("img", { src: blobURL("t", v), alt: "" }) : h("span", { class: "noimg" }),
        h("span", { class: "vt" }, h("span", { class: "d", text: fmt(v.ts) + (v.kind === "goshuin" ? "　御朱印" : "") }), v.note ? h("span", { class: "n", text: v.note }) : null)))) : null,
    vs.length > 3 && st.expand !== s.id ? h("button", { class: "btn small vmore", type: "button", text: `すべて見る（${vs.length}件）`, onclick: () => { st.expand = s.id; renderDetail(); } }) : null,
    h("div", { class: "actions" },
      h("button", { class: "btn primary", type: "button", onclick: () => openSheet(s.id), text: "ここで記録" }),
      h("a", { class: "btn", target: "_blank", rel: "noopener", href: `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lon}`, text: "Googleマップ" }),
      h("button", { class: "btn", type: "button", onclick: () => toggleRoute(s.id), text: inRoute ? "ルートから外す" : "ルートに追加" }),
      h("button", { class: "btn small", type: "button", onclick: () => openEdit(s.id), text: "情報を編集" }),
      h("button", { class: "btn small", type: "button", onclick: () => fixPosition(s.id), text: "位置を現在地に直す" }),
      s.moved ? h("button", { class: "btn small", type: "button", onclick: () => resetPosition(s.id), text: "位置を元に戻す" }) : null,
      h("button", { class: "btn small", type: "button", text: "↑ 地図にもどる", onclick: () => $("#main").scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }) }),
      s.mine && !vs.length ? h("button", { class: "btn small danger", type: "button", onclick: () => removeShrine(s.id), text: "この神社を削除" }) : null
    )
  );
}
function getPosition(opts = {}) {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error("この端末では位置情報を使えません"));
    navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0, ...opts });
  });
}
function locErr(e) {
  if (e && e.code === 1) return "位置情報の許可がありません。ブラウザの設定で許可してください";
  if (e && e.code === 3) return "位置を取得できませんでした。空が開けた場所でもう一度試してください";
  return (e && e.message) || "位置を取得できませんでした";
}
async function fixPosition(id) {
  const s = BYID.get(id);
  try {
    toast("現在地を取得中…");
    const p = await getPosition();
    const acc = Math.round(p.coords.accuracy);
    const d = fmtDist(dist(s.lat, s.lon, p.coords.latitude, p.coords.longitude));
    if (!confirm(`「${s.n}」の位置を現在地に変更します。\n精度: ±${acc}m / 今の印からの距離: ${d}\nよろしいですか？`)) return;
    if (s.mine) {
      const u = userShrines.find(x => x.id === id);
      if (!u) return;
      u.lat = p.coords.latitude; u.lon = p.coords.longitude;
      await dbPut("shrines", u);
    } else {
      overrides[id] = { id, lat: p.coords.latitude, lon: p.coords.longitude };
      await dbPut("overrides", overrides[id]);
    }
    rebuildAll(); renderPins(); renderDetail();
    toast("位置を直しました");
  } catch (e) { toast(locErr(e)); }
}
async function resetPosition(id) {
  if (!confirm("直した位置を取り消して、元の位置に戻しますか？")) return;
  delete overrides[id];
  await dbDel("overrides", id);
  rebuildAll(); renderPins(); renderDetail(); renderChips();
}
async function removeShrine(id) {
  const s = BYID.get(id);
  if (!confirm(`「${s.n}」を削除しますか？`)) return;
  await dbDel("shrines", id);
  userShrines = userShrines.filter(u => u.id !== id);
  if (st.sel === id) st.sel = null;
  rebuildAll(); renderPins(); renderChips(); renderDetail(); updateStat();
}

/* 現在地ボタン */
$("#locate").addEventListener("click", async () => {
  const b = $("#locate");
  b.setAttribute("aria-busy", "true");
  try {
    const p = await getPosition();
    showMe(p.coords.latitude, p.coords.longitude, p.coords.accuracy);
    toast(`現在地を表示しました（精度 ±${Math.round(p.coords.accuracy)}m）`);
  } catch (e) { toast(locErr(e)); }
  b.removeAttribute("aria-busy");
});
function showMe(lat, lon, acc) {
  const [x, y] = proj(lon, lat);
  st.me = { x, y, lat, lon, acc };
  gMe.textContent = "";
  el("circle", { class: "acc", cx: x, cy: y, r: Math.max(acc * SC / 111320, 0.5) }, gMe);
  const g = el("g", { class: "mepin" }, gMe);
  el("circle", { class: "mpulse", r: 13 }, g);
  el("circle", { class: "mdot", r: 7 }, g);
  const R = REGIONS.find(r => r.id === PREG[guessPref(lat, lon)]) || REGIONS.find(r => x > r.base.x - 40 && x < r.base.x + r.base.w + 40 && y > r.base.y - 40 && y < r.base.y + r.base.h + 40);
  if (R) {
    if (R.id !== st.region) setRegion(R.id, { keepView: true });
    if (st.pref !== "all") { st.pref = "all"; renderChips(); syncPins(); }
    focusOn({ x, y }, 200);
  } else toast("現在地は、地図にある地方（九州・中国）の外です");
  apply();
}

/* ===== アルバム ===== */
function renderAlbum() {
  const box = $("#album"); box.textContent = "";
  if (!visits.length) {
    box.append(h("div", { class: "empty-box", text: "まだ記録がありません。右下の「記録」から、訪れた神社の写真を残せます。" }));
    return;
  }
  const list = visits.filter(v => st.album === "all" || v.kind === "goshuin");
  box.append(h("div", { class: "fchips" }, [["all", "すべて"], ["goshuin", "御朱印"]].map(([k, n]) =>
    h("button", { class: "chip", type: "button", "aria-pressed": String(st.album === k), onclick: () => { st.album = k; renderAlbum(); } }, h("span", { text: n })))));
  if (!list.length) { box.append(h("div", { class: "empty-box", text: "御朱印の記録はまだありません。記録するときに「写真の種類」で御朱印を選べます。" })); return; }
  let month = "", grid = null;
  for (const v of list) {
    const d = new Date(v.ts), m = `${d.getFullYear()}年${d.getMonth() + 1}月`;
    if (m !== month) { month = m; box.append(h("h3", { class: "mh", text: m })); grid = h("div", { class: "grid" }); box.append(grid); }
    const s = BYID.get(v.shrineId);
    const name = (s ? s.n : "（削除された神社）") + (v.kind === "goshuin" ? "（御朱印）" : "");
    grid.append(v.thumb
      ? h("button", { class: "cell", type: "button", "aria-label": name + " " + fmt(v.ts), onclick: () => openViewer(v.id) },
          h("img", { src: blobURL("t", v), alt: "", loading: "lazy" }), h("span", { class: "cap", text: name }))
      : h("button", { class: "cell nophoto", type: "button", onclick: () => openViewer(v.id) }, name));
  }
}

/* ===== 一覧 ===== */
function badges() {
  const out = [];
  const done = new Set(visits.map(v => v.shrineId).filter(id => BYID.has(id))).size;
  for (const n of [1, 5, 10, 25, 50, 100]) if (done >= n) out.push({ id: "n" + n, label: n === 1 ? "はじめての参拝" : `${n}社参拝` });
  for (const p of PREFS) {
    const l = ALL.filter(x => x.p === p.id); if (!l.length) continue;
    const d = l.filter(x => visitsOf(x.id).length).length;
    if (d / l.length >= 0.5) out.push({ id: "h" + p.id, label: p.name + " 半分" });
    if (d === l.length) out.push({ id: "f" + p.id, label: p.name + " 制覇" });
  }
  const got = k => ALL.some(x => ichiOf(x) === k && visitsOf(x.id).length);
  const kn = KUNI.filter(got).length;
  if (kn >= 1) out.push({ id: "i1", label: "一宮はじめ" });
  if (kn >= 5) out.push({ id: "i5", label: "一宮5国" });
  for (const R of REGIONS) if (R.kuni.every(got)) out.push({ id: "i-" + R.id, label: R.name + " 一宮めぐり達成" });
  const gs = visits.filter(v => v.kind === "goshuin").length;
  if (gs >= 1) out.push({ id: "g1", label: "御朱印はじめ" });
  if (gs >= 10) out.push({ id: "g10", label: "御朱印10枚" });
  return out;
}
function renderProgress() {
  const box = $("#progress"); box.textContent = "";
  const done = new Set(visits.map(v => v.shrineId).filter(id => BYID.has(id))).size;
  const rows = REGIONS.flatMap(R => [h("p", { class: "sub", text: R.name }), ...PREFS.filter(p => p.r === R.id).map(p => {
    const l = ALL.filter(x => x.p === p.id), d = l.filter(x => visitsOf(x.id).length).length;
    return h("div", { class: "pg" }, h("span", { text: p.name }), h("span", { class: "bar" }, h("i", { style: `width:${l.length ? Math.round(d / l.length * 100) : 0}%` })), h("span", { class: "pc", text: `${d}/${l.length}` }));
  })]);
  const kuni = KUNI.map(k => {
    const got = ALL.some(x => ichiOf(x) === k && visitsOf(x.id).length);
    return h("span", { class: "kuni" + (got ? " on" : ""), text: k + (got ? " 済" : "") });
  });
  const kn = kuni.filter(e => e.classList.contains("on")).length;
  const bs = badges();
  const goal = [1, 5, 10, 25, 50, 100].find(n => n > done);
  box.append(h("div", { class: "card" },
    h("h3", { text: "県ごとの進み具合" }), rows,
    h("p", { class: "sub", text: `一宮（${kn}/${KUNI.length}国）` }), h("div", { class: "chipset" }, kuni),
    h("p", { class: "sub", text: `バッジ（${bs.length}）` }),
    bs.length ? h("div", { class: "chipset" }, bs.map(b => h("span", { class: "bdg", text: b.label }))) : h("p", { class: "next", text: "記録するとバッジがもらえます。" }),
    goal ? h("p", { class: "next", text: `次は${goal}社参拝まで、あと${goal - done}社です。` }) : null,
    h("p", { class: "next", text: "一宮は国ごとに諸説あります。区分は社名などにもとづく目安です。" })));
}
function renderList() {
  renderProgress();
  const box = $("#list"); box.textContent = "";
  const q = st.q.trim();
  const groups = PREFS.map(p => p.id).concat("other");
  let any = false;
  for (const pid of groups) {
    const items = ALL.filter(s => s.p === pid && passFilter(s) && (!q || (s.n + s.c + PNAME[s.p] + (s.d || "")).includes(q)));
    if (!items.length) continue;
    any = true;
    const done = items.filter(s => visitsOf(s.id).length).length;
    box.append(h("h3", { class: "group-h" }, h("span", { text: PNAME[pid] }), h("span", { text: `訪問 ${done}/${items.length}` })));
    box.append(h("div", { class: "group" }, items.map(s => {
      const n = visitsOf(s.id).length;
      return h("button", { class: "item", type: "button", onclick: () => showOnMap(s.id) },
        h("span", { class: "tx" }, h("span", { class: "t", text: s.n }), h("span", { class: "s", text: s.c + (s.d ? "　" + s.d : "") })),
        n ? h("span", { class: "badge", text: `訪問済み ${n}` }) : s.mine ? h("span", { class: "badge mine", text: "追加" }) : null);
    })));
  }
  if (!any) box.append(h("div", { class: "empty-box", text: "該当する神社がありません。" }));
}
$("#q").addEventListener("input", e => { st.q = e.target.value; renderList(); });

/* ===== 写真の処理 ===== */
async function readExif(file) {
  try {
    const v = new DataView(await file.slice(0, 131072).arrayBuffer());
    if (v.getUint16(0) !== 0xFFD8) return null;
    let off = 2;
    while (off < v.byteLength - 4) {
      const mk = v.getUint16(off), len = v.getUint16(off + 2);
      if (mk === 0xFFE1 && v.getUint32(off + 4) === 0x45786966) return parseTiff(v, off + 10);
      if ((mk & 0xFF00) !== 0xFF00) break;
      off += 2 + len;
    }
  } catch (e) { /* 読めなければ位置なし */ }
  return null;
}
function parseTiff(v, t) {
  const le = v.getUint16(t) === 0x4949;
  const u16 = o => v.getUint16(o, le), u32 = o => v.getUint32(o, le);
  if (u16(t + 2) !== 42) return null;
  const readIfd = p => { const n = u16(p), m = {}; for (let i = 0; i < n; i++) { const e = p + 2 + i * 12; m[u16(e)] = { type: u16(e + 2), count: u32(e + 4), off: e + 8 }; } return m; };
  const SZ = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1 };
  const valOff = e => ((SZ[e.type] || 1) * e.count) > 4 ? t + u32(e.off) : e.off;
  const rat = o => { const d = u32(o + 4); return d ? u32(o) / d : NaN; };
  const str = e => { let s = ""; const o = valOff(e); for (let i = 0; i < e.count - 1; i++) s += String.fromCharCode(v.getUint8(o + i)); return s; };
  const tags = readIfd(t + u32(t + 4)), out = {};
  if (tags[0x8769]) {
    const ex = readIfd(t + u32(tags[0x8769].off));
    const dt = ex[0x9003] || ex[0x9004];
    if (dt) {
      const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/.exec(str(dt));
      if (m) { const ts = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime(); if (isFinite(ts)) out.ts = ts; }
    }
  }
  if (tags[0x8825]) {
    const g = readIfd(t + u32(tags[0x8825].off));
    if (g[1] && g[2] && g[3] && g[4]) {
      const ref = e => String.fromCharCode(v.getUint8(e.off));
      const dms = e => { const o = valOff(e); return rat(o) + rat(o + 8) / 60 + rat(o + 16) / 3600; };
      let lat = dms(g[2]), lon = dms(g[4]);
      if (ref(g[1]) === "S") lat = -lat;
      if (ref(g[3]) === "W") lon = -lon;
      if (isFinite(lat) && isFinite(lon) && (lat || lon)) { out.lat = lat; out.lon = lon; }
    }
  }
  return out;
}
async function toBitmap(file) {
  try { return await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch (e) {
    return await new Promise((res, rej) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { res(im); URL.revokeObjectURL(u); };
      im.onerror = () => { rej(new Error("写真を読み込めませんでした")); URL.revokeObjectURL(u); };
      im.src = u;
    });
  }
}
function scaleTo(bmp, max, q) {
  const w0 = bmp.width, h0 = bmp.height, k = Math.min(1, max / Math.max(w0, h0));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error("写真を変換できませんでした")), "image/jpeg", q));
}
async function processPhoto(file, source) {
  const exif = await readExif(file);
  const bmp = await toBitmap(file);
  const full = await scaleTo(bmp, 1600, 0.85);
  const thumb = await scaleTo(bmp, 360, 0.8);
  if (bmp.close) bmp.close();
  return { full, thumb, exif, source };
}

/* ===== 記録シート ===== */
let rec = null, ovOpen = false;
function pushOv() { if (!ovOpen) { ovOpen = true; history.pushState({ ov: 1 }, ""); } }
function popOv() { if (ovOpen) history.back(); }
addEventListener("popstate", () => { ovOpen = false; hideSheet(); hideViewer(); });

function parseLatLon(t) {
  t = (t || "").replace(/[０-９．，－]/g, c => ({ "．": ".", "，": ",", "－": "-" }[c] || String.fromCharCode(c.charCodeAt(0) - 0xFEE0)));
  try { t = decodeURIComponent(t); } catch (e) { /* そのまま */ }
  const pats = [/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /[?&](?:q|query|ll|center)=(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/, /(-?\d+\.\d+)\s*[,、 ]\s*(-?\d+\.\d+)/];
  for (const re of pats) {
    const m = t.match(re);
    if (m) { const lat = +m[1], lon = +m[2]; if (lat > 20 && lat < 46 && lon > 122 && lon < 154) return { lat, lon }; return { bad: "日本の範囲の座標ではありません" }; }
  }
  if (/goo\.gl|maps\.app/.test(t)) return { bad: "短縮リンクは読み取れません。座標（例: 33.2382, 131.6126）をコピーして貼ってください" };
  return t.trim() ? { bad: "座標を読み取れませんでした" } : null;
}
function effPos() {
  if (rec.manual) return { lat: rec.manual.lat, lon: rec.manual.lon, acc: null, src: "manual" };
  if (rec.photo && rec.photo.exif && rec.photo.exif.lat != null) return { lat: rec.photo.exif.lat, lon: rec.photo.exif.lon, acc: null, src: "exif" };
  if (rec.gps) return { lat: rec.gps.lat, lon: rec.gps.lon, acc: rec.gps.acc, src: "gps" };
  return null;
}
function startLocate() {
  stopLocate();
  rec.locErr = null;
  if (!navigator.geolocation) { rec.locErr = "この端末では位置情報を使えません"; refreshRec(); return; }
  rec.watch = navigator.geolocation.watchPosition(p => {
    const c = p.coords;
    if (!rec.gps || c.accuracy <= rec.gps.acc + 5 || Date.now() - rec.gps.ts > 8000) rec.gps = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, ts: Date.now() };
    rec.locErr = null;
    refreshRec();
  }, e => { rec.locErr = locErr(e); refreshRec(); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 25000 });
}
function stopLocate() { if (rec && rec.watch != null) { navigator.geolocation.clearWatch(rec.watch); rec.watch = null; } }

function openSheet(presetId) {
  rec = { mode: "near", kind: "photo", shrineId: presetId || null, preset: !!presetId, touched: !!presetId, prefTouched: false, photo: null, gps: null, locErr: null, watch: null, key: "" };
  const sh = $("#sheet");
  sh.textContent = "";
  const R = rec.ui = {};
  R.loc = h("div", { class: "loc" });
  R.photoBox = h("div", { class: "photos" });
  R.warn = h("p", { class: "warn", hidden: true });
  R.kindSeg = h("div", { class: "seg" },
    R.kPhoto = h("button", { type: "button", text: "風景・社殿", "aria-pressed": "true", onclick: () => setKind("photo") }),
    R.kGo = h("button", { type: "button", text: "御朱印", "aria-pressed": "false", onclick: () => setKind("goshuin") }));
  const setKind = k => { rec.kind = k; R.kPhoto.setAttribute("aria-pressed", String(k === "photo")); R.kGo.setAttribute("aria-pressed", String(k === "goshuin")); };
  R.seg = h("div", { class: "seg" },
    R.bNear = h("button", { type: "button", text: "登録済みの神社", onclick: () => { rec.mode = "near"; rec.touched = true; refreshRec(true); } }),
    R.bNew = h("button", { type: "button", text: "新しい神社", onclick: () => { rec.mode = "new"; rec.touched = true; refreshRec(true); } }));
  R.sel = h("select", { class: "field", id: "r-shrine", "aria-label": "神社を選ぶ", onchange: e => { rec.shrineId = e.target.value; rec.touched = true; } });
  R.nearHint = h("p", { class: "hint" });
  R.search = h("input", { class: "field", id: "r-search", type: "search", placeholder: "名前・市町村で探す（遠くの神社はここから）", autocomplete: "off", "aria-label": "神社を名前で探す",
    oninput: e => { rec.q = e.target.value.trim(); rec.touched = true; refreshRec(true); } });
  R.nearBox = h("div", { class: "row" }, h("label", { for: "r-shrine", text: "神社" }), R.search, R.sel, R.nearHint);
  R.name = h("input", { class: "field", id: "r-name", type: "text", placeholder: "例: 〇〇神社", autocomplete: "off" });
  R.pref = h("select", { class: "field", id: "r-pref", "aria-label": "県", onchange: () => { rec.prefTouched = true; } },
    PREFS.map(p => h("option", { value: p.id, text: p.name })), h("option", { value: "other", text: "その他（地図の外）" }));
  R.city = h("input", { class: "field", id: "r-city", type: "text", placeholder: "市町村（任意）", autocomplete: "off" });
  R.mapIn = h("input", { class: "field", id: "r-map", type: "text", inputmode: "text", placeholder: "例: 33.2382, 131.6126 またはGoogleマップのリンク", autocomplete: "off", "aria-label": "Googleマップの座標かリンク",
    oninput: e => {
      const r = parseLatLon(e.target.value);
      rec.manual = r && !r.bad ? r : null;
      R.mapMsg.textContent = r && r.bad ? r.bad : "";
      refreshRec(true);
    } });
  R.mapMsg = h("p", { class: "warn" });
  R.mapOpen = h("button", { class: "btn small", type: "button", text: "Googleマップを開く", onclick: () => {
    const p = rec.gps;
    window.open(p ? `https://www.google.com/maps/@${p.lat},${p.lon},17z` : "https://www.google.com/maps/@33.0,131.0,8z", "_blank", "noopener");
  } });
  R.newBox = h("div", { class: "row" },
    h("label", { for: "r-name", text: "神社の名前" }), R.name,
    h("label", { for: "r-pref", text: "県と市町村" }), R.pref, R.city,
    h("p", { class: "hint", text: "いまの位置（または写真の位置）がこの神社の場所として登録されます。別の場所にしたいときは、Googleマップで神社を長押し→上に出る座標をタップしてコピー→下に貼り付けてください（共有リンクでも可）。" }),
    h("label", { for: "r-map", text: "Googleマップで場所を指定（任意）" }), R.mapIn, R.mapMsg, R.mapOpen);
  R.note = h("textarea", { class: "field", id: "r-note", placeholder: "ひとことメモ（任意）" });
  R.save = h("button", { class: "btn primary", type: "button", text: "保存", onclick: saveRec });
  sh.append(
    h("h2", { id: "sheet-title", text: "訪問を記録" }),
    h("div", { class: "row" }, h("span", { class: "lab", text: "位置" }), R.loc),
    h("div", { class: "row" }, h("span", { class: "lab", text: "写真" }), R.photoBox, R.warn, h("span", { class: "lab", text: "写真の種類" }), R.kindSeg),
    h("div", { class: "row" }, R.seg),
    R.nearBox, R.newBox,
    h("div", { class: "row" }, h("label", { for: "r-note", text: "メモ・願い事" }), R.note),
    h("div", { class: "actions" }, h("button", { class: "btn", type: "button", text: "キャンセル", onclick: closeSheet }), R.save)
  );
  $("#backdrop").hidden = false; sh.hidden = false;
  sh.scrollTop = 0;
  pushOv();
  refreshRec(true);
  startLocate();
}
function hideSheet() {
  stopLocate();
  $("#sheet").hidden = true; $("#backdrop").hidden = true;
  rec = null;
}
function closeSheet() { if (ovOpen) popOv(); else hideSheet(); }
$("#backdrop").addEventListener("click", closeSheet);

function renderPhotoBox() {
  const R = rec.ui, box = R.photoBox;
  box.textContent = "";
  if (rec.busy) { box.append(h("span", { class: "hint", text: "写真を処理中…" })); return; }
  if (rec.photo) {
    box.append(h("div", { class: "prev" }, h("img", { src: rec.photo.url, alt: "選んだ写真" })));
    box.append(h("button", { class: "btn small", type: "button", text: "撮り直す", onclick: () => $("#in-cam").click() }));
    box.append(h("button", { class: "btn small", type: "button", text: "外す", onclick: () => { URL.revokeObjectURL(rec.photo.url); rec.photo = null; refreshRec(true); } }));
  } else {
    box.append(h("button", { class: "btn primary", type: "button", text: "写真を撮る", onclick: () => $("#in-cam").click() }));
    box.append(h("button", { class: "btn", type: "button", text: "ギャラリーから選ぶ", onclick: () => $("#in-gal").click() }));
  }
}
function refreshRec(force) {
  if (!rec) return;
  const R = rec.ui, pos = effPos();
  /* 位置の表示 */
  R.loc.textContent = "";
  if (pos && pos.src === "manual") R.loc.append(h("span", {}, h("span", { class: "ok", text: "Googleマップで指定した位置を使います" }), h("small", { text: `北緯${pos.lat.toFixed(5)} 東経${pos.lon.toFixed(5)}` })));
  else if (pos && pos.src === "exif") R.loc.append(h("span", {}, h("span", { class: "ok", text: "写真の位置を使います" }), h("small", { text: `北緯${pos.lat.toFixed(5)} 東経${pos.lon.toFixed(5)}` })));
  else if (pos) R.loc.append(h("span", {}, h("span", { class: "ok", text: "現在地を取得しました" }), h("small", { text: `精度 ±${Math.round(pos.acc)}m` + (rec.gps && rec.gps.acc > 100 ? "（外に出ると正確になります）" : "") })));
  else if (rec.locErr) R.loc.append(h("span", { class: "ng", text: rec.locErr }));
  else R.loc.append(h("span", { text: "現在地を取得中…" }));
  R.loc.append(h("button", { class: "btn small", type: "button", text: "再取得", onclick: () => { rec.gps = null; startLocate(); refreshRec(); } }));
  /* 写真 */
  if (force || rec.photoDirty !== (rec.photo ? rec.photo.url : "") + rec.busy) { renderPhotoBox(); rec.photoDirty = (rec.photo ? rec.photo.url : "") + rec.busy; }
  const noGps = rec.photo && rec.photo.source === "gallery" && !(rec.photo.exif && rec.photo.exif.lat != null);
  R.warn.hidden = !noGps;
  if (noGps) R.warn.textContent = "この写真には位置情報がありません。今いる場所が選んだ神社から遠いときは、選んだ神社の場所を訪問先として記録します。";
  /* 神社の候補。位置が少し動いただけでは並べ替えない */
  const key = (pos ? Math.round(pos.lat * 5000) + "," + Math.round(pos.lon * 5000) : "none") + (pos ? pos.src : "");
  if (force || key !== rec.key) {
    rec.key = key;
    const near = pos ? ALL.map(s => ({ s, d: dist(pos.lat, pos.lon, s.lat, s.lon) })).sort((a, b) => a.d - b.d) : ALL.map(s => ({ s, d: null }));
    const q = (rec.q || "").toLowerCase();
    let list = q ? near.filter(x => (x.s.n + " " + (x.s.c || "") + " " + (PNAME[x.s.p] || "")).toLowerCase().includes(q)).slice(0, 60) : near.slice(0, 40);
    if (!q && rec.shrineId && !list.some(x => x.s.id === rec.shrineId)) { const x = near.find(y => y.s.id === rec.shrineId); if (x) list.unshift(x); }
    if (q && !list.some(x => x.s.id === rec.shrineId)) rec.shrineId = list[0] ? list[0].s.id : null;
    if (!rec.touched) {
      if (near[0] && near[0].d != null && near[0].d <= NEAR_M) { rec.mode = "near"; rec.shrineId = near[0].s.id; }
      else if (pos) rec.mode = "new";
    }
    if (!rec.shrineId && list[0]) rec.shrineId = list[0].s.id;
    R.sel.textContent = "";
    if (!list.length) R.sel.append(h("option", { value: "", text: "見つかりません" }));
    for (const x of list) R.sel.append(h("option", { value: x.s.id, text: x.s.n + (x.d != null ? `（${fmtDist(x.d)}）` : `（${PNAME[x.s.p]}）`) }));
    if (rec.shrineId) R.sel.value = rec.shrineId;
    const nn = near[0];
    R.nearHint.textContent = q ? `${list.length}件見つかりました（近い順）。` : !pos ? "位置が分かると、近い順に並びます。"
      : nn && nn.d <= NEAR_M ? `いちばん近いのは「${nn.s.n}」です。` : "近くに登録済みの神社がありません。新しい神社として登録できます。";
    if (pos && !rec.prefTouched) R.pref.value = guessPref(pos.lat, pos.lon);
  }
  R.bNear.setAttribute("aria-pressed", String(rec.mode === "near"));
  R.bNew.setAttribute("aria-pressed", String(rec.mode === "new"));
  R.nearBox.hidden = rec.mode !== "near";
  R.newBox.hidden = rec.mode !== "new";
}
async function onPhotoPicked(file, source) {
  if (!file || !rec) return;
  rec.busy = true; refreshRec(true);
  try {
    const p = await processPhoto(file, source);
    if (!rec) return;
    if (rec.photo) URL.revokeObjectURL(rec.photo.url);
    p.url = URL.createObjectURL(p.thumb);
    rec.photo = p;
    if (p.exif && p.exif.lat != null) rec.touched = !!rec.preset;
  } catch (e) { toast(e.message || "写真を読み込めませんでした"); }
  if (rec) { rec.busy = false; refreshRec(true); }
}
$("#in-cam").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; onPhotoPicked(f, "camera"); });
$("#in-gal").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; onPhotoPicked(f, "gallery"); });

async function saveRec() {
  if (!rec || rec.busy) return;
  const R = rec.ui, pos = effPos();
  let shrineId, ns = null;
  const bBefore = new Set(badges().map(b => b.id));
  if (rec.mode === "near") {
    shrineId = R.sel.value;
    if (!shrineId) return toast("神社を選んでください");
  } else {
    const name = R.name.value.trim();
    if (!name) return toast("神社の名前を入力してください");
    if (!pos) return toast("位置が取れていません。再取得してから保存してください");
    ns = { id: "u" + Date.now().toString(36), n: name, p: R.pref.value, c: R.city.value.trim(), lat: pos.lat, lon: pos.lon, d: "", user: 1 };
    shrineId = ns.id;
  }
  const note = R.note.value.trim();
  let rp = pos;
  if (!ns && (!pos || pos.src !== "exif")) {
    const sh = BYID.get(shrineId);
    if (sh && (!pos || dist(pos.lat, pos.lon, sh.lat, sh.lon) > 2000)) rp = { lat: sh.lat, lon: sh.lon, acc: null, src: "shrine" };
  }
  if (!rec.photo && !note && !confirm("写真もメモもありません。訪問だけを記録しますか？")) return;
  const v = {
    shrineId, note, kind: rec.kind,
    ts: rec.photo && rec.photo.exif && rec.photo.exif.ts ? rec.photo.exif.ts : Date.now(),
    lat: rp ? rp.lat : null, lon: rp ? rp.lon : null, acc: rp ? rp.acc : null, src: rp ? rp.src : "none",
    photo: rec.photo ? rec.photo.full : null, thumb: rec.photo ? rec.photo.thumb : null
  };
  R.save.disabled = true;
  try {
    if (ns) { await dbPut("shrines", ns); userShrines.push(ns); }
    v.id = await idb("visits", "readwrite", s => s.add(v));
    visits.push(v); slideReload();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  } catch (e) {
    R.save.disabled = false;
    return toast("保存できませんでした。端末の空き容量を確認してください");
  }
  const url = rec.photo && rec.photo.url; if (url) URL.revokeObjectURL(url);
  closeSheet();
  rebuildAll(); renderPins(); renderChips(); updateStat();
  goView("map");
  st.pref = "all";
  renderChips();
  requestAnimationFrame(() => { clampVB(); selectShrine(shrineId, true); });
  const gained = badges().filter(b => !bBefore.has(b.id));
  toast((ns ? "新しい神社を登録しました" : "記録しました") + (gained.length ? "　バッジ: " + gained.map(b => b.label).join("、") : ""));
}
/* 右下の「記録」は今いる場所から神社を探す。特定の神社から始めるときは詳細の「ここで記録」 */
$("#fab").addEventListener("click", () => openSheet(null));

/* ===== 近くの未訪問・ルート・情報の編集 ===== */
function openPanel(title, nodes, opts = {}) {
  rec = null;
  const sh = $("#sheet"); sh.textContent = "";
  app(sh, h("h2", { id: "sheet-title", text: title }), ...nodes,
    opts.noClose ? null : h("div", { class: "actions" }, h("button", { class: "btn", type: "button", text: "閉じる", onclick: closeSheet })));
  $("#backdrop").hidden = false; sh.hidden = false; sh.scrollTop = 0;
  pushOv();
}
const panelOpen = () => !$("#sheet").hidden;
function jumpTo(id) { closeSheet(); setTimeout(() => showOnMap(id), 60); }

async function openNearby() {
  const body = h("div", {});
  openPanel("近くの未訪問神社", [body]);
  body.append(h("p", { class: "hint", text: "現在地を取得中…" }));
  try {
    const p = await getPosition();
    if (!panelOpen()) return;
    const lat = p.coords.latitude, lon = p.coords.longitude;
    const list = ALL.filter(s => !visitsOf(s.id).length).map(s => ({ s, d: dist(lat, lon, s.lat, s.lon) })).sort((a, b) => a.d - b.d).slice(0, 12);
    body.textContent = "";
    if (!list.length) { body.append(h("p", { class: "hint", text: "未訪問の神社はありません。" })); return; }
    body.append(
      h("p", { class: "hint", text: `現在地から近い順です（精度 ±${Math.round(p.coords.accuracy)}m）。直線の距離です。` }),
      h("div", { class: "group" }, list.map(({ s, d }) =>
        h("div", { class: "item" },
          h("span", { class: "tx" }, h("span", { class: "t", text: s.n }), h("span", { class: "s", text: `${bearingText(lat, lon, s.lat, s.lon)}へ ${fmtDist(d)}・${s.c}` })),
          h("span", { class: "btns" },
            h("button", { class: "btn", type: "button", text: "地図", onclick: () => jumpTo(s.id) }),
            h("button", { class: "btn", type: "button", text: route.includes(s.id) ? "追加済み" : "ルートに追加", disabled: route.includes(s.id), onclick: e => { toggleRoute(s.id, true); e.target.textContent = "追加済み"; e.target.disabled = true; } }))))));
  } catch (e) {
    if (!panelOpen()) return;
    body.textContent = "";
    body.append(h("p", { class: "warn", text: locErr(e) }), h("button", { class: "btn", type: "button", text: "もう一度", onclick: openNearby }));
  }
}
$("#b-near").addEventListener("click", openNearby);

/* ルート */
function loadRoute() { try { route = JSON.parse(lsGet("shrine-route") || "[]").filter(Boolean); } catch (e) { route = []; } }
function saveRoute() { lsSet("shrine-route", JSON.stringify(route)); renderTrail(); updateRouteBtn(); }
function updateRouteBtn() { const n = route.filter(id => BYID.has(id)).length; $("#route-n").textContent = n ? `（${n}）` : ""; }
function toggleRoute(id, quiet) {
  const i = route.indexOf(id);
  if (i >= 0) route.splice(i, 1); else route.push(id);
  saveRoute(); renderDetail();
  if (!quiet) toast(i >= 0 ? "ルートから外しました" : "ルートに追加しました");
}
const routeOpts = { mode: "driving", fromHere: true };
function gmapsURL(stops) {
  const q = s => `${s.lat.toFixed(6)},${s.lon.toFixed(6)}`;
  const use = stops.slice(0, routeOpts.fromHere ? 10 : 11);
  if (!use.length) return "";
  const dest = use[use.length - 1];
  let origin = null, wps = use.slice(0, -1);
  if (!routeOpts.fromHere) { origin = use[0]; wps = use.slice(1, -1); }
  let u = "https://www.google.com/maps/dir/?api=1&destination=" + q(dest) + "&travelmode=" + routeOpts.mode;
  if (origin) u += "&origin=" + q(origin);
  if (wps.length) u += "&waypoints=" + wps.map(q).join("%7C");
  return u;
}
function moveRoute(i, d) { const j = i + d; if (j < 0 || j >= route.length) return; [route[i], route[j]] = [route[j], route[i]]; saveRoute(); openRoute(); }
async function sortRoute() {
  let start = null;
  try { const p = await getPosition({ timeout: 10000 }); start = { lat: p.coords.latitude, lon: p.coords.longitude }; }
  catch (e) { toast("現在地が取れないので、最初の神社から並べます"); }
  const rest = route.map(id => BYID.get(id)).filter(Boolean), out = [];
  let cur = start;
  if (!cur && rest.length) { cur = rest.shift(); out.push(cur); }
  while (rest.length) {
    let bi = 0, bd = Infinity;
    rest.forEach((s, i) => { const d = dist(cur.lat, cur.lon, s.lat, s.lon); if (d < bd) { bd = d; bi = i; } });
    cur = rest.splice(bi, 1)[0]; out.push(cur);
  }
  route = out.map(s => s.id); saveRoute(); renderDetail();
  if (panelOpen()) openRoute();
}
function showRouteOnMap() {
  const rp = route.map(id => BYID.get(id)).filter(Boolean); if (!rp.length) return;
  closeSheet();
  setTimeout(() => {
    goView("map"); st.pref = "all"; renderChips(); syncPins();
    const x0 = Math.min(...rp.map(s => s.x)), x1 = Math.max(...rp.map(s => s.x)), y0 = Math.min(...rp.map(s => s.y)), y1 = Math.max(...rp.map(s => s.y));
    requestAnimationFrame(() => animateTo(fitBox({ x: x0, y: y0, w: Math.max(x1 - x0, 60), h: Math.max(y1 - y0, 60) }, 40)));
  }, 60);
}
function openRoute() {
  route = route.filter(id => BYID.has(id));
  const stops = route.map(id => BYID.get(id));
  const nodes = [];
  if (!stops.length) nodes.push(h("p", { class: "hint", text: "まだ行き先がありません。神社の詳細か「近くの未訪問」で「ルートに追加」を押してください。" }));
  else {
    let total = 0; for (let i = 1; i < stops.length; i++) total += dist(stops[i - 1].lat, stops[i - 1].lon, stops[i].lat, stops[i].lon);
    const modeSel = h("select", { class: "mini", "aria-label": "移動手段", onchange: e => { routeOpts.mode = e.target.value; openRoute(); } },
      h("option", { value: "driving", text: "車" }), h("option", { value: "walking", text: "徒歩" }), h("option", { value: "transit", text: "電車・バス" }));
    modeSel.value = routeOpts.mode;
    const url = gmapsURL(stops);
    nodes.push(
      h("p", { class: "hint", text: `${stops.length}か所・神社どうしの直線距離の合計は約${fmtDist(total)}です。` }),
      h("div", { class: "group" }, stops.map((s, i) =>
        h("div", { class: "item rt" },
          h("span", { class: "no", text: String(i + 1) }),
          h("span", { class: "tx" }, h("span", { class: "t", text: s.n }), h("span", { class: "s", text: PNAME[s.p] + "・" + s.c })),
          h("span", { class: "btns" },
            h("button", { class: "btn", type: "button", "aria-label": "上へ", text: "↑", disabled: i === 0, onclick: () => moveRoute(i, -1) }),
            h("button", { class: "btn", type: "button", "aria-label": "下へ", text: "↓", disabled: i === stops.length - 1, onclick: () => moveRoute(i, 1) }),
            h("button", { class: "btn", type: "button", text: "外す", onclick: () => { route.splice(i, 1); saveRoute(); renderDetail(); openRoute(); } }))))),
      h("div", { class: "opts" }, modeSel,
        h("label", {}, h("input", { type: "checkbox", id: "rt-here", checked: routeOpts.fromHere, onchange: e => { routeOpts.fromHere = e.target.checked; openRoute(); } }), "現在地から出発")),
      stops.length > (routeOpts.fromHere ? 10 : 11) ? h("p", { class: "hint", text: "Googleマップに渡せるのは経由地9か所までなので、最初の10か所だけ渡します。" }) : null,
      h("div", { class: "actions" },
        h("button", { class: "btn", type: "button", text: "近い順に並べる", onclick: sortRoute }),
        h("button", { class: "btn", type: "button", text: "地図で見る", onclick: showRouteOnMap })),
      h("div", { class: "actions" },
        h("a", { class: "btn primary", target: "_blank", rel: "noopener", href: url, text: "Googleマップで開く" }),
        h("button", { class: "btn danger", type: "button", text: "ルートを空にする", onclick: () => { if (confirm("ルートを空にしますか？")) { route = []; saveRoute(); renderDetail(); openRoute(); } } })));
  }
  openPanel("ルート", nodes);
}
$("#b-route").addEventListener("click", openRoute);

/* 神社の情報の編集(名前・市町村・説明・御祭神・ご利益・メモ) */
function openEdit(id) {
  const s = BYID.get(id);
  const base = SHRINES.find(x => x.id === id) || userShrines.find(x => x.id === id) || s;
  const F = {
    n: h("input", { class: "field", id: "e-n", type: "text", value: s.n }),
    c: h("input", { class: "field", id: "e-c", type: "text", value: s.c || "" }),
    d: h("textarea", { class: "field", id: "e-d", text: s.d || "" }),
    deity: h("input", { class: "field", id: "e-deity", type: "text", value: s.deity || "", placeholder: "例: 菅原道真" }),
    benefit: h("input", { class: "field", id: "e-benefit", type: "text", value: s.benefit || "", placeholder: "例: 学業成就" }),
    memo: h("textarea", { class: "field", id: "e-memo", text: s.memo || "", placeholder: "自分用のメモ" })
  };
  const row = (label, f, idn) => h("div", { class: "row" }, h("label", { for: idn, text: label }), f);
  const save = async () => {
    const n = F.n.value.trim(), c = F.c.value.trim(), d = F.d.value.trim();
    if (!n) return toast("名前を入れてください");
    const e = { id, n: n !== base.n ? n : "", c: c !== (base.c || "") ? c : "", d: d !== (base.d || "") ? d : "",
      deity: F.deity.value.trim(), benefit: F.benefit.value.trim(), memo: F.memo.value.trim() };
    try {
      if (!e.n && !e.c && !e.d && !e.deity && !e.benefit && !e.memo) { delete edits[id]; await dbDel("edits", id); }
      else { edits[id] = e; await dbPut("edits", e); }
    } catch (err) { return toast("保存できませんでした"); }
    closeSheet(); rebuildAll(); renderPins(); renderChips(); renderDetail(); toast("保存しました");
  };
  const reset = async () => {
    if (!confirm("編集した内容をすべて元に戻しますか？")) return;
    delete edits[id]; await dbDel("edits", id);
    closeSheet(); rebuildAll(); renderPins(); renderChips(); renderDetail();
  };
  openPanel("神社の情報を編集", [
    row("名前", F.n, "e-n"), row("市町村", F.c, "e-c"), row("説明", F.d, "e-d"),
    row("御祭神", F.deity, "e-deity"), row("ご利益", F.benefit, "e-benefit"), row("メモ", F.memo, "e-memo"),
    h("div", { class: "actions" },
      h("button", { class: "btn", type: "button", text: "キャンセル", onclick: closeSheet }),
      s.edited ? h("button", { class: "btn danger", type: "button", text: "元に戻す", onclick: reset }) : null,
      h("button", { class: "btn primary", type: "button", text: "保存", onclick: save }))
  ], { noClose: true });
}

/* ===== 写真ビューア ===== */
function openViewer(vid) {
  const v = visits.find(x => x.id === vid); if (!v) return;
  const s = BYID.get(v.shrineId);
  const vw = $("#viewer"); vw.textContent = "";
  const srcLabel = v.src === "exif" ? "写真の位置" : v.src === "gps" ? "現在地" : "位置なし";
  vw.append(
    h("div", { class: "img" }, v.photo ? h("img", { src: blobURL("p", v), alt: "" }) : h("p", { text: "写真はありません" })),
    h("div", { class: "meta" },
      h("h3", { text: (s ? s.n : "（削除された神社）") + (v.kind === "goshuin" ? "　御朱印" : "") }),
      h("p", { text: fmt(v.ts) + (s ? "　" + PNAME[s.p] + (s.c ? "・" + s.c : "") : "") }),
      v.lat != null ? h("p", { text: `${srcLabel}: 北緯${v.lat.toFixed(5)} 東経${v.lon.toFixed(5)}` + (v.acc ? `（±${Math.round(v.acc)}m）` : "") }) : null,
      v.note ? h("p", { text: v.note }) : null,
      h("div", { class: "actions" },
        h("button", { class: "btn", type: "button", text: "閉じる", onclick: closeViewer }),
        s ? h("button", { class: "btn", type: "button", text: "地図で見る", onclick: () => { closeViewer(); setTimeout(() => showOnMap(s.id), 60); } }) : null,
        h("button", { class: "btn danger", type: "button", text: "削除", onclick: () => deleteVisit(v.id) })))
  );
  vw.hidden = false;
  pushOv();
}
function hideViewer() { $("#viewer").hidden = true; $("#viewer").textContent = ""; }
function closeViewer() { if (ovOpen) popOv(); else hideViewer(); }
async function deleteVisit(id) {
  if (!confirm("この記録を削除しますか？写真も消えます。")) return;
  const v = visits.find(x => x.id === id);
  await dbDel("visits", id);
  visits = visits.filter(x => x.id !== id);
  if (v) dropURLs(v);
  slideReload();
  closeViewer();
  rebuildAll(); renderPins(); renderChips(); renderDetail(); updateStat();
  if (st.view === "album") renderAlbum();
  toast("削除しました");
}

/* ===== データ画面(バックアップ) ===== */
let installEvt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (st.view === "set") renderSettings(); });
function blobToDataURL(b) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); }); }
async function exportData() {
  toast("バックアップを作っています…");
  try {
    const out = { app: "kyushu-shrine-map", version: 1, exported: new Date().toISOString(), shrines: userShrines, overrides: Object.values(overrides), edits: Object.values(edits), visits: [], bgs: [] };
    for (const b of bgs) out.bgs.push({ ts: b.ts, data: await blobToDataURL(b.blob) });
    for (const v of visits) {
      const { photo, thumb, ...rest } = v;
      out.visits.push({ ...rest, photoData: photo ? await blobToDataURL(photo) : null, thumbData: thumb ? await blobToDataURL(thumb) : null });
    }
    const d = new Date(), name = `kyushu-shrine-backup-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}.json`;
    const blob = new Blob([JSON.stringify(out)], { type: "application/json" });
    const a = h("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    lsSet("shrine-backup", JSON.stringify({ ts: Date.now(), count: visits.length }));
    renderBanner();
    toast("バックアップを保存しました");
  } catch (e) { toast("バックアップを作れませんでした"); }
}
async function importData(file) {
  try {
    const j = JSON.parse(await file.text());
    if (j.app !== "kyushu-shrine-map") throw new Error("形式が違います");
    let addV = 0, addS = 0;
    for (const s of j.shrines || []) if (!userShrines.some(u => u.id === s.id)) { await dbPut("shrines", s); userShrines.push(s); addS++; }
    for (const o of j.overrides || []) { await dbPut("overrides", o); overrides[o.id] = o; }
    for (const e of j.edits || []) { await dbPut("edits", e); edits[e.id] = e; }
    const have = new Set(visits.map(v => v.shrineId + "|" + v.ts));
    for (const x of j.visits || []) {
      if (have.has(x.shrineId + "|" + x.ts)) continue;
      const { photoData, thumbData, id, ...rest } = x;
      const v = { ...rest, photo: photoData ? await (await fetch(photoData)).blob() : null, thumb: thumbData ? await (await fetch(thumbData)).blob() : null };
      v.id = await idb("visits", "readwrite", s => s.add(v));
      visits.push(v); addV++;
    }
    const haveBg = new Set(bgs.map(b => b.ts));
    for (const x of j.bgs || []) {
      if (haveBg.has(x.ts) || !x.data) continue;
      const b = { ts: x.ts, blob: await (await fetch(x.data)).blob() };
      b.id = await idb("bgs", "readwrite", s => s.add(b));
      bgs.push(b);
    }
    slideReload();
    rebuildAll(); renderPins(); renderChips(); renderDetail(); updateStat(); renderSettings();
    toast(`読み込みました（記録 ${addV}件、神社 ${addS}件を追加）`);
  } catch (e) { toast("読み込めませんでした: " + (e.message || "ファイルを確認してください")); }
}
$("#in-import").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; if (f) importData(f); });

function lastBackup() { try { return JSON.parse(lsGet("shrine-backup") || "null"); } catch (e) { return null; } }
function lastBackupText() { const b = lastBackup(); return b ? `${fmt(b.ts)}（記録${b.count}件）` : "まだありません"; }
function renderBanner() {
  const box = $("#banner"); box.textContent = ""; box.hidden = true;
  if (!visits.length || Date.now() < (+lsGet("shrine-snooze") || 0)) return;
  const b = lastBackup(), added = visits.length - (b ? b.count : 0);
  const days = b ? Math.floor((Date.now() - b.ts) / 86400000) : null;
  let msg = null;
  if (!b && visits.length >= 3) msg = `まだバックアップがありません。記録が${visits.length}件あります。`;
  else if (b && ((days >= 30 && added >= 1) || added >= 10)) msg = `最後のバックアップから${days}日、記録が${added}件増えています。`;
  if (!msg) return;
  box.hidden = false;
  box.append(h("p", { text: msg + "スマホのデータは消えると戻せないので、保存をおすすめします。" }),
    h("div", { class: "actions" },
      h("button", { class: "btn primary small", type: "button", text: "今すぐ保存", onclick: exportData }),
      h("button", { class: "btn small", type: "button", text: "あとで（7日間表示しない）", onclick: () => { lsSet("shrine-snooze", String(Date.now() + 7 * 86400000)); renderBanner(); } })));
}

async function renderSettings() {
  const box = $("#settings"); box.textContent = "";
  const photos = visits.filter(v => v.photo).length;
  const visited = new Set(visits.map(v => v.shrineId)).size;
  let usage = "", persisted = null;
  try { const e = await navigator.storage.estimate(); usage = `${(e.usage / 1048576).toFixed(1)}MB 使用 / 約${Math.round(e.quota / 1048576)}MB まで`; } catch (e) { /* 取れない */ }
  try { persisted = await navigator.storage.persisted(); } catch (e) { /* 取れない */ }
  if (st.view !== "set") return;
  box.textContent = "";
  box.append(
    h("div", { class: "card" },
      h("h3", { text: "いまの記録" }),
      h("dl", { class: "kv" },
        h("dt", { text: "訪れた神社" }), h("dd", { text: `${visited}社` }),
        h("dt", { text: "写真" }), h("dd", { text: `${photos}枚` }),
        h("dt", { text: "追加した神社" }), h("dd", { text: `${userShrines.length}社` }),
        h("dt", { text: "保存量" }), h("dd", { text: usage || "不明" }),
        h("dt", { text: "最後のバックアップ" }), h("dd", { text: lastBackupText() }))),
    bgCard(),
    h("div", { class: "card" },
      h("h3", { text: "バックアップ" }),
      h("p", { text: "写真と記録はこの端末のブラウザの中にだけ保存されています。ブラウザのデータを消したり機種変更したりすると失われるので、ときどき保存してください。" }),
      h("div", { class: "actions" },
        h("button", { class: "btn primary", type: "button", text: "バックアップを保存", onclick: exportData }),
        h("button", { class: "btn", type: "button", text: "バックアップを読み込む", onclick: () => $("#in-import").click() }))),
    h("div", { class: "card" },
      h("h3", { text: "アプリとして使う" }),
      h("p", { text: persisted ? "この端末で、データを自動で消されないよう保護されています。" : "ホーム画面に追加すると、アプリのように開けて、データも消えにくくなります。" }),
      installEvt ? h("div", { class: "actions" }, h("button", { class: "btn", type: "button", text: "ホーム画面に追加", onclick: async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; renderSettings(); } })) : h("p", { text: "Chromeのメニューの「ホーム画面に追加」または「アプリをインストール」から追加できます。" })),
    h("p", { class: "credit", text: "神社名と位置の多くはウォーカープラス（walkerplus.com）の掲載情報を参照しています。位置は概略で、数百mから数km程度ずれることがあります。薄い破線の印は、位置が分からず市町村付近に置いたものです。" })
  );
}

function updateStat() {
  const list = ALL.filter(inRegion), total = list.length, done = list.filter(s => visitsOf(s.id).length).length;
  $("#stat").textContent = `${curRegion().name}　訪問 ${done} / ${total}社`;
}

/* ===== 背景スライドショー ===== */
let bgs = [];
const bgURL = new Map();
function bgSrc(b) { let u = bgURL.get(b.id); if (!u) { u = URL.createObjectURL(b.blob); bgURL.set(b.id, u); } return u; }
function bgCfg() {
  let c = {};
  try { c = JSON.parse(lsGet("shrine-bg") || "{}"); } catch (e) { /* 既定値を使う */ }
  return { on: c.on !== false, visits: c.visits !== false, custom: c.custom !== false, sec: [5, 8, 15, 30].includes(c.sec) ? c.sec : 8 };
}
function bgSave(c) { lsSet("shrine-bg", JSON.stringify(c)); slideReload(); }
let slideTimer = null, slidePool = [], slideLast = "", slideFront = "a";
function slidePoolNow() {
  const c = bgCfg(); if (!c.on) return [];
  const out = [];
  if (c.visits) for (const v of visits) if (v.photo && v.kind !== "goshuin") out.push(() => blobURL("p", v));
  if (c.custom) for (const b of bgs) out.push(() => bgSrc(b));
  return out;
}
function slideShow() {
  const top = $("#top");
  if (!slidePool.length) { top.classList.remove("has-photo"); return; }
  let pick;
  for (let i = 0; i < 5; i++) { pick = slidePool[Math.floor(Math.random() * slidePool.length)](); if (pick !== slideLast || slidePool.length < 2) break; }
  slideLast = pick;
  const nxt = $("#sl-" + (slideFront === "a" ? "b" : "a")), cur = $("#sl-" + slideFront);
  const done = () => { top.classList.add("has-photo"); nxt.classList.add("on"); cur.classList.remove("on"); slideFront = slideFront === "a" ? "b" : "a"; };
  nxt.onload = done; nxt.onerror = () => {}; nxt.src = pick;
  if (nxt.complete && nxt.naturalWidth) done();
}
function slideReload() {
  clearInterval(slideTimer); slideTimer = null;
  slidePool = slidePoolNow();
  if (!slidePool.length) { $("#top").classList.remove("has-photo"); $("#sl-a").classList.remove("on"); $("#sl-b").classList.remove("on"); return; }
  slideShow();
  if (slidePool.length > 1) slideTimer = setInterval(() => { if (!document.hidden) slideShow(); }, bgCfg().sec * 1000);
}
async function addBgs(files) {
  let n = 0;
  for (const f of files) {
    try {
      const bmp = await toBitmap(f);
      const blob = await scaleTo(bmp, 1000, 0.78);
      if (bmp.close) bmp.close();
      const b = { ts: Date.now() + n, blob };
      b.id = await idb("bgs", "readwrite", s => s.add(b));
      bgs.push(b); n++;
    } catch (e) { /* 読めない画像はとばす */ }
  }
  toast(n ? `背景に${n}枚追加しました` : "画像を読み込めませんでした");
  slideReload(); if (st.view === "set") renderSettings();
}
async function delBg(id) {
  await dbDel("bgs", id);
  bgs = bgs.filter(b => b.id !== id);
  const u = bgURL.get(id); if (u) { URL.revokeObjectURL(u); bgURL.delete(id); }
  slideReload(); renderSettings();
}
$("#in-bg").addEventListener("change", e => { const fs = [...e.target.files]; e.target.value = ""; if (fs.length) addBgs(fs); });
function bgCard() {
  const c = bgCfg();
  const chk = (key, label) => h("label", {}, h("input", { type: "checkbox", checked: c[key], onchange: e => { const n = bgCfg(); n[key] = e.target.checked; bgSave(n); } }), label);
  const nv = visits.filter(v => v.photo && v.kind !== "goshuin").length;
  return h("div", { class: "card" },
    h("h3", { text: "背景のスライドショー" }),
    h("p", { text: "ヘッダーに写真をランダムで流します。写真がないときは、いつもの絵になります。" }),
    h("div", { class: "bgset" },
      chk("on", "スライドショーを使う"),
      chk("visits", `訪問で撮った写真を使う（${nv}枚）`),
      chk("custom", `追加した背景画像を使う（${bgs.length}枚）`),
      h("label", {}, "切り替え間隔",
        h("select", { onchange: e => { const n = bgCfg(); n.sec = +e.target.value; bgSave(n); } },
          [5, 8, 15, 30].map(s => h("option", { value: s, selected: s === c.sec, text: s + "秒" }))))),
    bgs.length ? h("div", { class: "bggrid" }, bgs.map(b => h("div", { class: "bgi" },
      h("img", { src: bgSrc(b), alt: "背景画像" }),
      h("button", { type: "button", "aria-label": "この背景画像を削除", text: "×", onclick: () => { if (confirm("この背景画像を削除しますか？")) delBg(b.id); } })))) : null,
    h("div", { class: "actions" }, h("button", { class: "btn", type: "button", text: "背景画像を追加", onclick: () => $("#in-bg").click() })));
}

/* ===== 起動 ===== */
(async function init() {
  try {
    db = await openDB();
    userShrines = await dbAll("shrines");
    visits = await dbAll("visits");
    for (const o of await dbAll("overrides")) overrides[o.id] = o;
    for (const e of await dbAll("edits")) edits[e.id] = e;
    bgs = await dbAll("bgs");
  } catch (e) {
    toast("この環境では記録を保存できません（プライベートモードではないか確認してください）");
    db = null;
  }
  { const r0 = lsGet("shrine-region"); if (REGIONS.some(r => r.id === r0)) { st.region = r0; BASE = { ...REGIONS.find(r => r.id === r0).base }; } }
  rebuildAll();
  renderRegions();
  renderChips();
  syncPins();
  vb = targetVB("all");
  loadRoute();
  renderPins();
  renderDetail();
  updateStat();
  goView("map");
  slideReload();
  vb = targetVB("all"); apply();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
})();
