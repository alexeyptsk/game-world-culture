// v33-1 (вид: карта и дорожки), 16.12.2026 — ходьба по разметке архива карты. Сделано с ИИ (Claude), сессия «Вид-1».
// Источник — исходники/2026-12-14_жребий_карта-слои_v3/ → assets/map/: navigation.json (1096 точек «где стоят ноги»
// и 5157 проверенных связей) и walkable_mask.png (белое — можно ходить). Требования Златы (замысел §2 п. 4):
// «траектории и дорожки нужно исправить, чтобы никто не выходил за границы своей дорожки»; «когда игрок выбирает точку
// куда идти — идёт именно туда». Разметка 2048×1152 и карта игры (assets/b/map_hd.webp) — один рисунок (сверено: сдвиг 0),
// поэтому координаты разметки × 0,78125 = единицы карты игры 1600×900.
// Путь: от точки — к ближайшей точке сетки, видной напрямую → кратчайший путь по сетке → «натянутая нить» (напрямик там,
// где маска позволяет, с отступом от края) → скруглённые углы (угол срезается, только если срез весь внутри маски).
// Каждый отрезок итогового пути проверен по маске; проверка картинкой — tools/vid1_paths.py.
const GW = 2048, GH = 1152, K = 1600 / GW;
const PULL = 5;    // отступ от края дорожки при «натягивании нити», пиксели разметки (≈ 4 единицы карты)
const EDGE = 1.5;  // меньше нельзя: срез угла и подход к сетке — не ближе 1,5 пикселя к краю
const NAV = { ready: false };
let D = null, NX = null, NY = null, ADJ = null, NN = 0, COMP = null, MAIN = 0;

/** Расстояние от каждой проходимой точки до края дорожки (пиксели разметки; 0 — нельзя ходить). Два прохода «фаски». */
function clearance(m) {
  const n = GW * GH, d = new Float32Array(n), R = Math.SQRT2;
  for (let i = 0; i < n; i++) d[i] = m[i] ? 1e6 : 0;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x; if (!d[i]) continue; let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + 1);
    if (y > 0) { v = Math.min(v, d[i - GW] + 1); if (x > 0) v = Math.min(v, d[i - GW - 1] + R); if (x < GW - 1) v = Math.min(v, d[i - GW + 1] + R) }
    d[i] = v;
  }
  for (let y = GH - 1; y >= 0; y--) for (let x = GW - 1; x >= 0; x--) {
    const i = y * GW + x; if (!d[i]) continue; let v = d[i];
    if (x < GW - 1) v = Math.min(v, d[i + 1] + 1);
    if (y < GH - 1) { v = Math.min(v, d[i + GW] + 1); if (x < GW - 1) v = Math.min(v, d[i + GW + 1] + R); if (x > 0) v = Math.min(v, d[i + GW - 1] + R) }
    d[i] = v;
  }
  return d;
}
async function loadMask(url) {
  // v33-1: картинка — через fetch и createImageBitmap: Image.decode() в скрытой вкладке ждёт отрисовки кадра и не дожидается (было — таймаут 6 с)
  const img = await createImageBitmap(await (await fetch(url)).blob());
  const c = document.createElement('canvas'); c.width = GW; c.height = GH;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, GW, GH).data, m = new Uint8Array(GW * GH);
  for (let i = 0; i < m.length; i++) m[i] = px[i * 4] > 127 ? 1 : 0;
  return m;
}
/** Загрузить разметку. Не загрузилась за 6 с — игра идёт по старым дорожкам (walk.js, граф N). */
const LATE = []; // v33-1: что сделать, когда разметка догрузится после 6 с (walk.js — сдвинуть узлы в маску)
/** Выполнить f, когда разметка готова (сразу, если уже готова). */
export const onReady = f => NAV.ready ? f() : LATE.push(f);
export async function load(base = 'assets/map/') {
  NAV.t = [performance.now()]; // v33-1: время загрузки (мс от начала страницы) — для проверки
  const job = Promise.all([fetch(base + 'navigation.json?v=42').then(r => r.json()), loadMask(base + 'walkable_mask.png?v=42')]); /* v42: кэш 41 → 42 */
  try {
    await Promise.race([job, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 6000))]);
  } catch (e) {
    console.warn('v33-1: разметка дорожек не загрузилась за 6 с — пока старые дорожки, догружается', e?.message || e);
    job.then(r => { build(r); LATE.splice(0).forEach(f => f()) }, () => {}); // догрузилась позже — дальше ходьба по разметке
    return false;
  }
  build(await job);
  return NAV.ready;
}
function build([j, m]) {
  NAV.t.push(performance.now());
  try {
    NN = j.nodes.length; NX = new Float32Array(NN); NY = new Float32Array(NN); ADJ = Array.from({ length: NN }, () => []);
    const ix = new Map(); j.nodes.forEach((n, i) => { ix.set(n.id, i); NX[i] = n.x + 0.5; NY[i] = n.y + 0.5 }); // v33-1: точка — в середине своего пикселя, не на его углу
    D = clearance(m); // сначала отступы: по ним проверяются и связи сетки
    j.edges.forEach(e => { const a = ix.get(e.a), b = ix.get(e.b); if (a == null || b == null) return; if (!los(NX[a], NY[a], NX[b], NY[b], 1)) return; // связь задевает край маски — не берём (проверка «пути против маски»)
      const w = Math.hypot(NX[a] - NX[b], NY[a] - NY[b]); ADJ[a].push(b, w); ADJ[b].push(a, w) });
    // v33-1: куски сетки — после отбора связей; ходим только по самому большому (иначе A* не находит путь и отрезок не проверен)
    COMP = new Int32Array(NN).fill(-1); let best = 0, size = 0;
    for (let s0 = 0, c = 0; s0 < NN; s0++) { if (COMP[s0] >= 0) continue; const st = [s0]; COMP[s0] = c; let n = 0;
      while (st.length) { const u = st.pop(); n++; const a = ADJ[u]; for (let k = 0; k < a.length; k += 2) if (COMP[a[k]] < 0) { COMP[a[k]] = c; st.push(a[k]) } }
      if (n > size) { size = n; best = c } c++ }
    MAIN = best; NAV.main = size;
    NAV.ready = true; NAV.t.push(performance.now());
  } catch (e) { console.warn('v33-1: разметка дорожек не разобралась — старые дорожки', e?.message || e) }
}
export const ready = () => NAV.ready;
export const times = () => (NAV.t || []).map(Math.round);

// ---------- маска ----------
const cl = (gx, gy) => { gx = Math.floor(gx); gy = Math.floor(gy); return gx < 0 || gy < 0 || gx >= GW || gy >= GH ? 0 : D[gy * GW + gx] };
/** Отступ точки карты (единицы 1600×900) от края дорожки, в пикселях разметки; 0 — вне дорожки. */
export const room = p => NAV.ready ? cl(p[0] / K, p[1] / K) : 1e6;
/** Отрезок a–b (пиксели разметки) весь проходим с отступом c. v33-1: проверяется КАЖДЫЙ пиксель, через который идёт отрезок
 *  (обход клеток по порядку пересечения), — раньше пробы через 0,35 пикселя пропускали срезанный угол чёрного пикселя. */
function los(ax, ay, bx, by, c) {
  let x = Math.floor(ax), y = Math.floor(ay);
  if (cl(x, y) < c) return false;
  const dx = bx - ax, dy = by - ay, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const tdx = dx ? Math.abs(1 / dx) : Infinity, tdy = dy ? Math.abs(1 / dy) : Infinity;
  let tx = dx ? (sx > 0 ? x + 1 - ax : ax - x) * tdx : Infinity, ty = dy ? (sy > 0 ? y + 1 - ay : ay - y) * tdy : Infinity;
  for (let k = 0; k < 20000 && Math.min(tx, ty) <= 1; k++) {
    if (Math.abs(tx - ty) < 1e-9) { // через угол клетки — обе соседние тоже
      if (cl(x + sx, y) < c || cl(x, y + sy) < c) return false;
      x += sx; y += sy; tx += tdx; ty += tdy;
    } else if (tx < ty) { x += sx; tx += tdx } else { y += sy; ty += tdy }
    if (cl(x, y) < c) return false;
  }
  return true;
}
/** Ближайшая к p проходимая точка с отступом не меньше c (единицы карты); дальше 80 пикселей не ищет — тогда отступ меньше. */
export function snap(p, c = PULL) {
  if (!NAV.ready) return p.slice();
  const x0 = Math.floor(p[0] / K), y0 = Math.floor(p[1] / K);
  if (cl(x0, y0) >= c) return p.slice();
  for (const need of [c, 3, EDGE]) {
    let best = null, bd = 1e9;
    for (let r = 1; r <= 80 && !best; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (cl(x0 + dx, y0 + dy) >= need) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = [x0 + dx, y0 + dy] } }
      }
    }
    if (best) return [(best[0] + 0.5) * K, (best[1] + 0.5) * K];
  }
  return p.slice();
}

// ---------- сетка и путь ----------
/** Точка сетки, к которой от (x, y) можно пройти напрямую (пиксели разметки); из 40 ближайших — первая видимая. */
function entry(x, y) {
  const ids = []; for (let i = 0; i < NN; i++) if (COMP[i] === MAIN) ids.push(i); // v33-1: только связная сетка
  const d2 = i => (NX[i] - x) ** 2 + (NY[i] - y) ** 2;
  ids.sort((a, b) => d2(a) - d2(b));
  for (const i of ids.slice(0, 80)) if (los(x, y, NX[i], NY[i], EDGE)) return i;
  return ids[0];
}
/** Кратчайший путь по сетке (A*), список номеров точек. */
function astar(s, t) {
  const g = new Float64Array(NN).fill(Infinity), prev = new Int32Array(NN).fill(-1), done = new Uint8Array(NN);
  const h = i => Math.hypot(NX[i] - NX[t], NY[i] - NY[t]);
  const heap = [[h(s), s]]; g[s] = 0;
  const push = it => { heap.push(it); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (; ;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break;[heap[m], heap[i]] = [heap[i], heap[m]]; i = m } } return top };
  while (heap.length) {
    const [, u] = pop(); if (done[u]) continue; done[u] = 1; if (u === t) break;
    const a = ADJ[u]; for (let k = 0; k < a.length; k += 2) { const v = a[k], nd = g[u] + a[k + 1]; if (nd < g[v]) { g[v] = nd; prev[v] = u; push([nd + h(v), v]) } }
  }
  if (s !== t && prev[t] < 0) return [s];
  const out = [t]; while (out[0] !== s) out.unshift(prev[out[0]]); return out;
}
/** «Натянутая нить»: из каждой точки — напрямик к самой дальней, видной с отступом c (соседние — всегда: связи сетки проверены). */
function pull(q, c) {
  const out = [q[0]]; let i = 0;
  while (i < q.length - 1) { let j = i + 1; while (j + 1 < q.length && los(q[i][0], q[i][1], q[j + 1][0], q[j + 1][1], c)) j++; out.push(q[j]); i = j }
  return out;
}
/** Скруглить углы: угол срезается отрезком, только если срез весь внутри маски; иначе угол остаётся. */
function smooth(q) {
  for (const R of [18, 9, 4.5]) { // радиус среза в пикселях разметки: три прохода — плавная дуга
    if (q.length < 3) return q;
    const out = [q[0]];
    for (let i = 1; i < q.length - 1; i++) {
      const p = q[i], a0 = q[i - 1], b0 = q[i + 1];
      const la = Math.hypot(a0[0] - p[0], a0[1] - p[1]), lb = Math.hypot(b0[0] - p[0], b0[1] - p[1]);
      const ka = Math.min(0.25, R / Math.max(la, 1e-6)), kb = Math.min(0.25, R / Math.max(lb, 1e-6));
      const a = [p[0] + (a0[0] - p[0]) * ka, p[1] + (a0[1] - p[1]) * ka], b = [p[0] + (b0[0] - p[0]) * kb, p[1] + (b0[1] - p[1]) * kb];
      if (los(a[0], a[1], b[0], b[1], EDGE)) out.push(a, b); else out.push(a, p, b);
    }
    out.push(q[q.length - 1]); q = out;
  }
  return q;
}
/** Путь между двумя точками карты (пиксели разметки на входе и выходе). */
function leg(a, b) {
  if (los(a[0], a[1], b[0], b[1], PULL)) return [a, b];
  if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 24 && los(a[0], a[1], b[0], b[1], EDGE)) return [a, b]; // короткий шаг у края (точки колонны через 5 ед.) — напрямик, без петли по сетке
  const s = entry(a[0], a[1]), t = entry(b[0], b[1]);
  const q = [a, ...astar(s, t).map(i => [NX[i], NY[i]]), b];
  return pull(q, PULL);
}
/** Путь через точки pts (единицы карты 1600×900) — каждая промежуточная точка проходится; null — разметка не загружена. */
export function path(pts) {
  if (!NAV.ready || pts.length < 1) return null;
  const g = pts.map(p => { const q = cl(p[0] / K, p[1] / K) >= EDGE ? p : snap(p, 3); return [q[0] / K, q[1] / K] });
  let q = [g[0]];
  for (let i = 1; i < g.length; i++) { if (Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]) < 0.5) continue; q = q.concat(leg(g[i - 1], g[i]).slice(1)) }
  return smooth(q).map(p => [p[0] * K, p[1] * K]);
}
/** Для проверки (tools/vid1_paths.py): вся сетка разметки в единицах карты. */
export const debugGrid = () => NAV.ready ? { n: NN, x: [...NX].map(v => v * K), y: [...NY].map(v => v * K), comp: [...COMP], main: MAIN, deg: ADJ.map(a => a.length / 2) } : null;
