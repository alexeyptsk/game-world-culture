// «Жребий» v3: бродилка — герой ходит по карте праздника (исходники/…картинки-финал/Карта.png → assets/b/map_hd.webp, 5600×3151).
// Сделано с ИИ (Claude) 14.12.2026 по решению Златы: «бродилка вплетена в сюжет и должна остаться».
// v17 (замечание Златы к v16: «стоят и ходят криво, не строем, мигают, на обочине, висят в воздухе; нужна вся карта;
// герой не должен появляться там, куда не приходил»): путь — сглаженная кривая по узлам дороги; фигуры мельче и
// камера ближе (на экране тот же рост, но фигура уже дороги); ноги — в точке на земле, под ними тень; ступни
// выровнены по кадрам листа (meta.json → fx); колонна идёт строем по расстоянию вдоль пути; обзор всей карты.
// Координаты — единицы карты 1600×900 (x вправо, y вниз). Дорожки — граф узлов по нарисованным дорогам.
// Листы фигур — assets/c (ряд 0: колонка 0 вправо, 1 влево, 2 лицом, 3 спиной; ряд 1 — шаг вправо; 2 — шаг к нам; 3 — шаг от нас).
// v22 (замечание Златы к v21: «когда герой завершает действие на одной точке, камера должна показывать всю карту
// с опциями, куда он может пойти, и только потом приближать — или даже по мере того, как герой подходит к выбранной
// точке»): появились цели — камера плавно отъезжает к обзору всей карты; игрок выбрал цель — по ходу пути камера
// приближается к герою и к приходу снова крупная. Флажки целей не наезжают друг на друга и на героя, окно задания
// встаёт в тот угол экрана, где нет ни героя, ни меток. Сделано с ИИ (Claude) 14.12.2026.
// v33-1 (вид: карта и дорожки), 16.12.2026, сделано с ИИ (Claude), сессия «Вид-1» (замысел §2 п. 4, 8; ляпы §2, §4):
// путь — по разметке архива карты (src/vid1.js: navigation.json внутри walkable_mask.png), старые имена мест N сохранены;
// шаг ровный (без «бега»); клик — в саму точку; цели нажимаются и во время свободной ходьбы; обзор — «уместить героя
// и варианты», а не вся карта (одна цель — без отъезда); «Вся карта» — только пока ждём выбора; арка ворот двора поверх героя.
import { esc } from './ui.js?v=42'; /* v42: кэш 41 → 42 */
import { sheetTo, frame, backdrop, META } from './stage.js?v=42';
import * as NAV from './vid1.js?v=42'; // v33-1 (вид: карта и дорожки)
await NAV.load(); // v33-1: разметка грузится до начала игры (не дольше 6 с; не загрузилась — старые дорожки)

const MW = 1600, MH = 900;
let ZOOM = 4.6; const ZOOM0 = 4.6; // ширина карты = 4,6 ширины экрана (крупный план); v24: у Одеона ближе — closeUp()
const PH = 21;      // рост человека в единицах карты (у середины карты; выше на карте — чуть меньше); v18: 19 → 21, героя лучше видно
const SPEED = 90;   // шаг героя, единиц/с
const FOCUS = 0.44; // герой — на 44 % высоты экрана: нижнюю часть занимает окно реплики
const persp = y => 0.82 + 0.36 * y / MH; // дальше (выше на карте) — мельче
export const N = { // узлы дорожек — по середине нарисованной дороги (v18: сверены по цвету дороги — tools/map_routes.py)
  // v20 (замечание Златы «на пути к агоре есть проход мимо дороги»): a2–a5 сняты с северного бордюра на середину дороги,
  // agoraM — обход угла красной крыши лавки у агоры (путь шёл по крыше), agora — не у самых корзин лавки
  gate: [312, 419], g1: [348, 433], j1: [403, 439],
  a1: [452, 421], a2: [551, 410], a3: [640, 406], a4: [700, 396], a45: [748, 377], a5j: [756, 352], a5: [690, 398], // v33-1: a5 — «Уйти» у Одеона: точка выхода на дороге к воротам (была развилка между поэтами — теперь a5j)
  odeon: [751, 349], aw1: [772, 334], aw2: [800, 326], agoraW: [846, 314], agoraM: [877, 310], agora: [905, 313], agoraE: [985, 306], ae2: [1018, 281], statues: [1030, 258],
  oineus: [1071, 253], // v21: у третьей статуи — там вдова из Ахарн читает список (T07)
  // v23: у Одеона — где встаёт герой перед каждым поэтом и знатоком трагедий; к дому Каллия — в обход навеса лавки (место дома выбрано ИИ [не подтверждено])
  // v24: поэты и хоры — на мостовой перед ступенями (не на ступенях и не под навесом лавки x ≥ 790), герой встаёт перед каждым
  od_ar: [740, 352], od_eu: [763, 353], od_le: [781, 352], od_ex: [768, 361],
  k1: [1108, 247], k2: [1145, 252], kallias: [1156, 283],
  yard1: [522, 367], yard2: [478, 334], yardS: [462, 325], yard: [452, 309],
  d1: [368, 473], bend: [312, 496], theatre: [302, 507], d2: [374, 518], d3: [434, 550], d4: [445, 575], d5: [423, 613],
  d6: [396, 649], d7: [435, 678], d8: [498, 684], d9: [576, 686], d10: [644, 703], d11: [684, 733], d12: [752, 759],
  d13: [852, 763], d14: [952, 769], d15: [1073, 769], d16: [1175, 754], temple: [1236, 743], altar: [1267, 722]
};
const E = [['gate', 'g1'], ['g1', 'j1'], ['j1', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'a45'], ['a4', 'a5'], ['a45', 'a5j'], ['a5j', 'odeon'], ['a5j', 'aw1'], ['odeon', 'aw1'], ['aw1', 'aw2'], ['aw2', 'agoraW'], ['agoraW', 'agoraM'], ['agoraM', 'agora'], ['agora', 'agoraE'], ['agoraE', 'ae2'], ['ae2', 'statues'], ['statues', 'oineus'], ['odeon', 'od_ar'], ['aw1', 'od_eu'], ['aw1', 'od_le'], ['a5j', 'od_ex'], ['od_le', 'od_ex'], ['oineus', 'k1'], ['k1', 'k2'], ['k2', 'kallias'],
  ['a2', 'yard1'], ['yard1', 'yard2'], ['yard2', 'yardS'], ['yardS', 'yard'], ['j1', 'd1'], ['d1', 'bend'], ['bend', 'theatre'], ['bend', 'd2'], ['d2', 'd3'], ['d3', 'd4'], ['d4', 'd5'], ['d5', 'd6'], ['d6', 'd7'], ['d7', 'd8'], ['d8', 'd9'], ['d9', 'd10'], ['d10', 'd11'], ['d11', 'd12'], ['d12', 'd13'], ['d13', 'd14'], ['d14', 'd15'], ['d15', 'd16'], ['d16', 'temple'], ['temple', 'altar']];
const ADJ = {}; E.forEach(([a, b]) => { (ADJ[a] ||= []).push(b); (ADJ[b] ||= []).push(a) });
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const P = v => typeof v === 'string' ? N[v] : v;
/** Кратчайший путь по дорожкам (Дейкстра), список узлов. */
export function route(from, to) {
  const d = { [from]: 0 }, prev = {}, todo = new Set(Object.keys(N));
  while (todo.size) {
    let u = null; todo.forEach(k => { if (d[k] != null && (u == null || d[k] < d[u])) u = k }); if (u == null || u === to) break; todo.delete(u);
    for (const v of ADJ[u] || []) { const nd = d[u] + dist(N[u], N[v]); if (d[v] == null || nd < d[v]) { d[v] = nd; prev[v] = u } }
  }
  const path = [to]; while (path[0] !== from && prev[path[0]]) path.unshift(prev[path[0]]); return path[0] === from ? path : [from, to];
}
export const nearest = p => Object.keys(N).reduce((b, k) => dist(N[k], P(p)) < dist(N[b], P(p)) ? k : b, 'gate');
// v33-1 (вид: карта и дорожки): узлы — внутри разметки (agoraW, yard, altar стояли за краем дорожки): к ближайшей проходимой точке
NAV.onReady(() => { for (const k in N) if (NAV.room(N[k]) < 2) N[k] = NAV.snap(N[k], 3) }); // v33-1: и если разметка догрузилась позже

/** v33-1: путь через точки — по разметке (vid1.js: ломаная внутри маски, углы скруглены); разметки нет — старая кривая.
 *  Возвращает { L — длина, at(s) — точка на расстоянии s от начала }. */
export function track(points) {
  const q = NAV.ready() ? NAV.path(points.map(P)) : null;
  return q && q.length ? lin(q) : trackOld(points);
}
/** v33-1: ломаная → { L, at } с равномерным ходом по длине. */
function lin(out) {
  const len = [0]; for (let i = 1; i < out.length; i++) len.push(len[i - 1] + dist(out[i - 1], out[i]));
  const Lt = len[len.length - 1];
  const at = s => {
    s = clamp(s, 0, Lt); let lo = 0, hi = len.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m }
    const k = len[hi] > len[lo] ? (s - len[lo]) / (len[hi] - len[lo]) : 0;
    return [out[lo][0] + (out[hi][0] - out[lo][0]) * k, out[lo][1] + (out[hi][1] - out[lo][1]) * k];
  };
  return { L: Lt, at, pts: out };
}
/** Сглаженный путь через точки (центростремительная кривая Кэтмелла — Рома), шаг ~2 единицы (v33-1: запас, если разметка не загрузилась). */
function trackOld(points) {
  const pts = points.map(P).filter((p, i, a) => i === 0 || dist(p, a[i - 1]) > 0.5);
  const out = [pts[0].slice()];
  const Q = [pts[0], ...pts, pts[pts.length - 1]];
  const tj = (a, b) => Math.max(Math.sqrt(dist(a, b)), 1e-3);
  for (let i = 1; i < Q.length - 2; i++) {
    const p0 = Q[i - 1], p1 = Q[i], p2 = Q[i + 1], p3 = Q[i + 2];
    const t0 = 0, t1 = tj(p0, p1), t2 = t1 + tj(p1, p2), t3 = t2 + tj(p2, p3);
    const n = Math.max(1, Math.ceil(dist(p1, p2) / 2));
    for (let j = 1; j <= n; j++) {
      const t = t1 + (t2 - t1) * j / n;
      const L = (a, b, ta, tb) => [((tb - t) * a[0] + (t - ta) * b[0]) / (tb - ta), ((tb - t) * a[1] + (t - ta) * b[1]) / (tb - ta)];
      const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
      out.push(L(L(A1, A2, t0, t2), L(A2, A3, t1, t3), t1, t2));
    }
  }
  return lin(out);
}

let W = null; // { el, map, act, marks, sprites, node, cam, z, ... }
const ST = () => document.getElementById('stage');
const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild };
let onMove = null;
/** Вызывать fn(node), когда герой пришёл в узел (игра сохраняет, где он стоит). */
export function setOnMove(fn) { onMove = fn }
function setNode(n) { if (!W) return; W.node = n; onMove?.(n) }

/** Открыть карту (или показать уже открытую). tint: '' | 'morning' | 'evening' | 'night'.
 *  at — узел героя: только для начала игры или продолжения сохранения; иначе герой там, куда пришёл сам. */
export function open({ at = null, tint = '' } = {}) {
  if (!W) {
    const root = el(`<div class="world"><div class="wmap"><div class="wimg"></div><div class="wtint"></div><div class="wact"></div><div class="wmarks"></div></div>
      <button class="wview" type="button" aria-label="Показать всю карту"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#e6d5b0" stroke="#3b2f22" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="#8f3f22" stroke-width="1.4"/></svg><span>Вся карта</span></button></div>`);
    ST().insertBefore(root, ST().querySelector('.bd') || document.getElementById('ui'));
    W = { el: root, map: root.querySelector('.wmap'), act: root.querySelector('.wact'), marks: root.querySelector('.wmarks'), sprites: {}, node: at || 'gate', cam: N[at || 'gate'].slice(), camGoal: null, free: null, z: ZOOM, zGoal: ZOOM };
    W.hero = sprite('hero', { sheet: 'V01_protagonist_walk_sheet', at: at || 'gate', face: 'front' });
    W.hero.box.insertAdjacentHTML('beforeend', '<div class="wme">Ты</div>');
    W.view = root.querySelector('.wview'); W.view.onclick = e => { e.stopPropagation(); overview() };
    W.view.hidden = true; // v33-1 (ляп 2.9): «Вся карта» — только пока ждём выбора цели, не во время разговоров
    // v33-1: арка ворот двора поверх героя — тот же кусок карты, вырезанный по markers/gate_arch_foreground.png (styles-vid1.css)
    W.act.insertAdjacentHTML('beforeend', '<div class="v1arch" aria-hidden="true"><div class="wimg v1img"></div><div class="wtint v1tint"></div></div>');
    // v33-1 (решение Златы 16.12, вариант 2): обновлённые статуи героев фил — слой из map_clean.png поверх карты, под тоном времени суток
    W.map.querySelector('.wimg').insertAdjacentHTML('afterend', '<div class="v1statues" aria-hidden="true"></div>');
    W.map.addEventListener('click', onMapClick);
    root.addEventListener('wheel', onWheel, { passive: false });
    root.addEventListener('pointerdown', onDown); root.addEventListener('pointermove', onDrag); root.addEventListener('pointerup', onUp); root.addEventListener('pointercancel', onUp);
    window.addEventListener('resize', layout); layout(); requestAnimationFrame(loop);
  } else if (at) { W.node = at; place('hero', N[at]); W.cam = N[at].slice() }
  backdrop(null, [], { over: true }); // сцена поверх карты — прозрачная (плавный переход сцена → карта)
  W.el.hidden = false; setTint(tint);
  layout(); return W;
}
export function hide() { if (W) W.el.hidden = true }
export function isOpen() { return !!W && !W.el.hidden }
/** Узел, где стоит герой (null — карта ещё не открывалась). */
export function here() { return W ? W.node : null }
export function setTint(t) { if (!W) return; W.el.dataset.tint = t || '' }

// ---------- камера и обзор ----------
function layout() {
  if (!W) return; const r = ST().getBoundingClientRect(); if (!r.width) return;
  W.vw = r.width; W.vh = r.height; W.zMin = Math.min(1, (W.vh / W.vw) * (MW / MH)); // вся карта помещается в экран
  W.z = clamp(W.z, W.zMin, ZOOM); W.zGoal = clamp(W.zGoal, W.zMin, ZOOM);
  [...W.marks.children].forEach(m => { m._w = 0 }); // шрифт меняется с размером экрана — флажки перемерить
  size(); spreadFlags(); placeTask();
}
const zTarget = () => W.tw ? (W.tw.z1 ?? W.zMin) : W.zGoal; // куда едет камера (во время плавного отъезда/приближения)
function size() {
  // v33-1: игрок сам отъехал дальше вида выбора цели («Вся карта», колесо, два пальца) — флажки и окно задания раскладываются
  // заново для нового вида (иначе на всей карте они наезжают друг на друга); при приближении раскладка не меняется
  if (goalRes && W.gv && !W.committed && zTarget() < W.gv.z * 0.98) { W.gv = { z: zTarget(), cam: (W.camGoal || W.free || W.cam).slice() }; spreadFlags(); placeTask() }
  W.u = W.vw * W.z / MW; W.mw = MW * W.u; W.mh = MH * W.u;
  W.map.style.width = W.mw + 'px'; W.map.style.height = W.mh + 'px'; W.map.style.setProperty('--u', W.u + 'px');
  for (const id in W.sprites) place(id, W.sprites[id].p);
  const far = W.z < ZOOM * 0.55; W.el.classList.toggle('far', far); ST().classList.toggle('wfar', far); // в обзоре видна метка «Ты»
  W.view.querySelector('span').textContent = zTarget() < ZOOM * 0.55 ? 'Ближе' : 'Вся карта';
  applyCam();
}
function applyCam() {
  const u = W.u; let x = W.cam[0] * u - W.vw / 2, y = W.cam[1] * u - W.vh * FOCUS;
  x = W.mw <= W.vw ? (W.mw - W.vw) / 2 : clamp(x, 0, W.mw - W.vw);
  y = W.mh <= W.vh ? (W.mh - W.vh) / 2 : clamp(y, 0, W.mh - W.vh);
  W.map.style.transform = `translate3d(${-x}px,${-y}px,0)`;
}
function loop(ts) {
  if (!W) return;
  const dt = W.t0 && ts ? Math.min(0.1, (ts - W.t0) / 1000) : 0.016; W.t0 = ts; // плавность по времени, а не по кадрам
  if (!W.el.hidden) {
    if (W.tw) { // v22: плавный отъезд к обзору или приближение по ходу пути (масштаб — в логарифме: глазу равномерно)
      const tw = W.tw, z1 = tw.z1 ?? W.zMin;
      let f = tw.st ? (tw.st.done ? 1 : (tw.st.S || 0) / Math.max(tw.L, 1)) : (ts - (tw.t0 ??= ts)) / 1000 / tw.dur; // ts — в миллисекундах, dur — в секундах
      if (tw.st && tw.min) f = Math.min(f, (ts - (tw.t0 ??= ts)) / 1000 / tw.min); // v33-1 (ляп 2.x): короткий путь — приближение не быстрее tw.min с, без рывка
      f = clamp(f, 0, 1); const e = f * f * (3 - 2 * f);
      W.z = W.zGoal = clamp(tw.z0 * Math.pow(z1 / tw.z0, e), W.zMin, Math.max(ZOOM, tw.z0)); if (f >= 1) W.tw = null; size(); // v24: max(ZOOM, z0) — отъезд после closeUp() плавно
    } else if (Math.abs(Math.log(W.zGoal / W.z)) > 0.002) { // колесо, кнопка, два пальца
      W.z *= Math.pow(W.zGoal / W.z, 1 - Math.exp(-dt * 5)); if (Math.abs(Math.log(W.zGoal / W.z)) <= 0.002) W.z = W.zGoal; size();
    }
    const target = W.free || (W.follow && W.sprites[W.follow]?.p) || W.camGoal || W.sprites.hero.p;
    const k = 1 - Math.exp(-dt * (W.free ? 30 : 4.5));
    W.cam[0] += (target[0] - W.cam[0]) * k; W.cam[1] += (target[1] - W.cam[1]) * k; applyCam();
  }
  requestAnimationFrame(loop);
}
/** Камера смотрит на точку (null — снова за героем). */
export function look(p) { if (W) { W.camGoal = p ? P(p).slice() : null; W.free = null; W.follow = null } }
/** Камера идёт за фигурой id (например, за статуей в ночной колонне); look(null) — снова за героем. */
export function follow(id) { if (W) { W.follow = id; W.camGoal = null; W.free = null } }
/** Вся карта ↔ крупный план (кнопка). Игрок сам меняет масштаб — плавный отъезд/приближение прерывается. */
export function overview(on) { if (!W) return; on ??= zTarget() > W.zMin + 0.01; W.tw = null; W.zGoal = on ? W.zMin : ZOOM; if (!on) W.free = null; size() }
/** v22: плавно сменить масштаб за dur секунд (z — масштаб, null — вся карта). */
export function zoomTo(z, dur = 1.4) { if (!W) return; W.tw = { z0: W.z, z1: z, dur }; W.zGoal = W.z }
/** v24: крупный план на время сцены (у Одеона фигуры были мелкие): closeUp(6.4) — ближе, closeUp() — как было. */
export function closeUp(z = ZOOM0, dur = 1.6) { ZOOM = z; if (W) { W.tw = { z0: W.z, z1: z, dur }; W.zGoal = W.z } }
function onWheel(e) { e.preventDefault(); W.tw = null; W.zGoal = clamp(W.zGoal * Math.exp(-e.deltaY * 0.0015), W.zMin, ZOOM); if (W.zGoal > ZOOM * 0.9) W.free = null; size() }
// перетаскивание — смотреть карту; два пальца — приблизить/отдалить
const ptr = new Map();
function onDown(e) { if (e.target.closest('button')) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); W.drag = { x: e.clientX, y: e.clientY, cam: (W.free || W.cam).slice(), moved: false }; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; W.pinch = { d: dist(a, b), z: W.zGoal } } }
function onDrag(e) {
  if (!ptr.has(e.pointerId) || !W.drag) return; ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2 && W.pinch) { const [a, b] = [...ptr.values()]; W.tw = null; W.zGoal = clamp(W.pinch.z * dist(a, b) / W.pinch.d, W.zMin, ZOOM); W.drag.moved = true; size(); return }
  const dx = e.clientX - W.drag.x, dy = e.clientY - W.drag.y;
  if (!W.drag.moved && Math.hypot(dx, dy) < 8) return;
  W.drag.moved = true; W.free = [W.drag.cam[0] - dx / W.u, W.drag.cam[1] - dy / W.u];
}
function onUp(e) { ptr.delete(e.pointerId); if (ptr.size < 2) W.pinch = null; if (!ptr.size && W.drag) { W.dragged = W.drag.moved; W.drag = null; setTimeout(() => { if (W) W.dragged = false }, 50) } }

// ---------- фигуры на карте ----------
const FACE = { right: [0, 0], left: [0, 1], front: [0, 2], back: [0, 3] };
// v33-3 (вид: люди) повороты по листам: у этих листов ряд 0 стоит не по общему порядку (листы проверены глазами).
// [ряд, кадр, зеркало]: у старшего филы, посланца и метека 1 — лицом, 2 — влево; у гончара кадра «влево» нет — кадр 0 зеркально, лицом — 2.
const FACE_BY = {
  V03c_tribal_elder_walk_sheet: { front: [0, 1], left: [0, 2] },
  V06c_colonial_gift_bearer_walk_sheet: { front: [0, 1], left: [0, 2] },
  V06d_red_cloaked_metic_walk_sheet: { front: [0, 1], left: [0, 2] },
  V01_potter_walk_sheet: { front: [0, 2], left: [0, 0, 1] },
};
const faceOf = (sheet, dir) => FACE_BY[sheet]?.[dir] || FACE[dir]; // v33-3
/** Фигура на карте: ноги — в точке at, под ногами тень. sheet — лист assets/c, h — рост в единицах карты. */
export function sprite(id, { sheet, at, face = 'front', h = PH, src = null, cls = '', free = false /* v40: не тянуть на дорожку — зрители сидят на скамьях */ }) {
  remove(id);
  const box = el(`<div class="wfig ${cls}"><div class="wsh"></div></div>`); box.dataset.id = id;
  const n = src ? el(`<img class="wbody still" alt="" src="assets/c/${src}.webp">`) : el(`<div class="wbody sheet"></div>`);
  if (!src) sheetTo(n, sheet);
  n.style.animationDelay = `${-Math.random() * 3}s`;
  box.appendChild(n); W.act.appendChild(box);
  let p0 = P(at).slice(); if (!free && !src && NAV.room(p0) < 2) p0 = NAV.snap(p0, 3); // v40: free — не тянуть; v33-1: ноги — на дорожке (хорег во дворе, Каллий, хор, знаток, гость стояли за краем)
  const s = W.sprites[id] = { id, box, n, p: p0, h, sheet, face };
  place(id, s.p); if (!src) pose(s, face, false); return s;
}
export const posOf = id => W?.sprites[id]?.p?.slice(); // v33-3 (вид: люди) — где стоит фигура: к ней подходит герой (src/vid3.js)
export function remove(id) { if (W?.sprites[id]) { W.sprites[id].token = null; W.sprites[id].box.remove(); delete W.sprites[id] } }
export function clearNpcs() { if (W) Object.keys(W.sprites).forEach(k => k !== 'hero' && remove(k)) }
function place(id, p) {
  const s = W.sprites[id]; if (!s) return; s.p = p.slice();
  const u = W.u || 1, hh = s.h * persp(p[1]) * u;
  s.box.style.transform = `translate3d(${p[0] * u}px,${p[1] * u}px,0)`; s.box.style.zIndex = Math.round(p[1] * 2);
  if (Math.abs((s.hh || 0) - hh) > 0.05) { s.hh = hh; s.box.style.setProperty('--hh', hh + 'px') }
}
/** Поза: стоит лицом dir или идёт в сторону dir. Ступни выравниваются по кадру (meta.json → fx). */
function pose(s, dir, walking, spd = 0.26 /* v42: было 0.24 («семенят», Злата 17.12) */ /* v38: было 0.34 («проезжает», цель ≈1,0 роста за цикл); v36: было 0.62 — за цикл ~2,7 роста, ноги «не успевали» */) {
  if (!s.sheet) return; s.face = dir;
  const fc = faceOf(s.sheet, dir), rows = +s.n.dataset.rows, cols = +s.n.dataset.cols, flip = walking ? dir === 'left' : !!fc[2]; // v33-3
  const row = walking ? (dir === 'front' ? 2 : dir === 'back' ? 3 : 1) : 0;
  const fx = META[s.sheet]?.fx, f = fx ? (walking ? fx[row][0] : fx[0][fc[1]]) : 0; // v33-3
  s.n.classList.toggle('flip', flip); s.n.classList.toggle('idle', !walking);
  s.n.style.setProperty('--fx', `${(flip ? f : -f) * 100}%`);
  if (!walking) return frame(s.n, { row: 0, col: fc[1], rows, cols }); // v33-3
  frame(s.n, { row, rows, cols, play: true, spd });
}
// направление по касательной пути; смена — только если новое направление держится (без дёрганья на изгибах)
function dirOf(dx, dy, cur) {
  const ax = Math.abs(dx), ay = Math.abs(dy) * 1.4, horiz = cur === 'left' || cur === 'right';
  const vert = horiz ? ay > ax * 1.35 : ay * 1.35 > ax;
  return vert ? (dy > 0 ? 'front' : 'back') : (dx > 0 ? 'right' : 'left');
}
/** Колонна: фигуры ids идут строем по одному пути — ведущий впереди, i-я — на gap единиц позади.
 *  from — где ведущий в начале (расстояние от начала пути); кто ещё «до начала пути» — не виден (выходит из ворот).
 *  Ведущий останавливается в to (по умолчанию конец пути), остальные — на своих местах в строю. */
export function column(ids, pts, { speed = SPEED, gap = 16, from = null, to = null, face = null, hideBefore = false, state = null } = {}) {
  const tr = pts.L != null ? pts : track(pts);
  const off = i => Array.isArray(gap) ? gap.slice(0, i).reduce((a, b) => a + b, 0) : i * gap; // gap — число или список промежутков (широкой группе — больше места)
  const S0 = from ?? off(ids.length - 1), S1 = to ?? tr.L;
  const ms = ids.map(id => W.sprites[id]).filter(Boolean); // порядок в строю = порядок ids
  const tok = {}; ms.forEach(s => { s.token = tok; s.dirT = 0 });
  const spd = clamp(0.26 /* v42: было 0.24 («семенят», Злата 17.12) */ * SPEED / Math.max(speed, 1), 0.2, 1.6) /* v38: было 0.34; v36: было 0.62 / 0.32 */;
  return new Promise(res => {
    let t0 = null;
    const step = ts => {
      const live = ms.filter(s => s.token === tok && s.box.isConnected);
      if (!live.length) return res();
      if (t0 == null) t0 = ts;
      const S = Math.min(S1, S0 + (ts - t0) / 1000 * speed), done = S >= S1;
      if (state) { state.S = S; state.done = done }
      ms.forEach((s, i) => {
        if (s.token !== tok) return;
        const si = S - off(i);
        if (hideBefore) s.box.classList.toggle('gone', si < 0);
        const p = tr.at(si), q = tr.at(si + 6);
        const prev = s.p; place(s.id, p);
        if (done) { pose(s, face || s.face, false); return }
        if (si < 0 || dist(prev, p) < 0.01) { if (s.walking) { s.walking = false; pose(s, s.face, false) } return }
        const want = dirOf(q[0] - p[0], q[1] - p[1], s.walking ? s.face : null);
        if (!s.walking || (want !== s.face && ts - s.dirT > 180)) { s.walking = true; s.dirT = ts; pose(s, want, true, spd) }
      });
      if (done) { ms.forEach(s => { if (s.token === tok) { s.walking = false; s.token = null } }); return res() }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
/** Провести фигуру по точкам (узлы или [x, y]). */
export function walkPath(id, pts, o = {}) { const s = W?.sprites[id]; if (!s) return Promise.resolve(); return column([id], [s.p, ...pts], { ...o, from: 0 }) }
/** Поставить фигуры строем на пути (ведущий — на расстоянии s от начала), лицом по ходу. */
export function lineUp(ids, pts, s, gap = 16) {
  const tr = pts.L != null ? pts : track(pts);
  ids.forEach((id, i) => { const si = s - i * gap, p = tr.at(si), q = tr.at(si + 6); place(id, p); const sp = W.sprites[id]; if (sp) pose(sp, dirOf(q[0] - p[0], q[1] - p[1], null), false) });
  return tr;
}
/** Горожанин ходит туда-обратно по короткому пути с остановками (живой фон). */
export async function stroll(id, pts, { speed = 34, pause = 1800 } = {}) {
  let fwd = true;
  while (W?.sprites[id]) {
    const s = W.sprites[id], path = fwd ? pts : pts.slice().reverse();
    await column([id], track([s.p, ...path.slice(1)]), { speed, from: 0 });
    if (!W?.sprites[id] || W.sprites[id].token) return; // фигуру увели — прогулка кончилась
    await new Promise(r => setTimeout(r, pause + Math.random() * 1500)); fwd = !fwd;
    if (!W?.sprites[id] || W.sprites[id].token) return;
  }
}
/** Герой идёт к узлу или точке [x, y]. v33-1: по разметке (кратчайший путь внутри дорожек), шаг ровный — SPEED
 *  (раньше длинный путь сжимался до ~7 с, и герой «бежал», ляп 4.6); новый путь перебивает старый (тот вернёт false).
 *  o.zoom (v22) — камера по ходу пути приближается к герою: от нынешнего масштаба к крупному плану к приходу (не быстрее 1,2 с).
 *  Возвращает true — дошёл. */
export async function walkTo(to, o = {}) {
  if (!W) return false; look(null); W.free = null;
  const h = W.sprites.hero, n = W.walkN = (W.walkN || 0) + 1;
  let tr;
  if (NAV.ready()) tr = track([h.p, P(to)]);
  else { // запас: старый граф узлов
    const k = typeof to === 'string' ? to : nearest(to);
    let path = route(nearest(h.p), k).map(q => N[q]);
    if (path.length > 1 && dist(h.p, path[1]) < dist(path[0], path[1])) path = path.slice(1);
    tr = track([h.p, ...path]);
  }
  const speed = o.speed || SPEED, st = {};
  if (o.zoom) W.tw = { z0: W.z, z1: ZOOM, st, L: tr.L, min: 1.2 };
  await column(['hero'], tr, { speed, from: 0, face: o.face, state: st });
  if (W.walkN !== n || dist(h.p, tr.at(tr.L)) > 2) return false;
  setNode(typeof to === 'string' ? to : nearest(h.p)); return true;
}
/** Герой встаёт в узел после общего шествия (колонна сама его привела). */
export function settle() { if (W) setNode(nearest(W.sprites.hero.p)) }
/** Повернуть фигуру. */
export function face(id, dir) { const s = W?.sprites[id]; if (s) pose(s, dir, false) }
/** Повернуть фигуру лицом к точке или другой фигуре. */
export function faceTo(id, to) {
  const s = W?.sprites[id]; if (!s) return; const q = W.sprites[to]?.p || P(to);
  const dx = q[0] - s.p[0], dy = q[1] - s.p[1]; pose(s, Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'front' : 'back'), false);
}

/** Повернуть друг к другу героя и того, кто говорит (лист sheet); стоящие рядом смотрят на говорящего (v19, замечание Златы). */
export function talkTo(sheet, r = 60) {
  if (!W || W.el.hidden) return; const h = W.sprites.hero;
  const npcs = Object.values(W.sprites).filter(s => s.id !== 'hero' && !s.id.startsWith('amb') && !s.token && !s.box.classList.contains('gone'));
  const sp = npcs.filter(s => s.sheet === sheet).sort((a, b) => dist(a.p, h.p) - dist(b.p, h.p))[0];
  if (!sp || dist(sp.p, h.p) > r) return;
  if (!h.token) faceTo('hero', sp.id); faceTo(sp.id, 'hero');
  npcs.forEach(s => { if (s !== sp && dist(s.p, h.p) < r) faceTo(s.id, sp.id) });
}
/** Герой пришёл: стоящие рядом поворачиваются к нему, он — к ближнему. */
export function greet(r = 50) {
  if (!W) return; const h = W.sprites.hero;
  const npcs = Object.values(W.sprites).filter(s => s.id !== 'hero' && !s.id.startsWith('amb') && !s.token && !s.box.classList.contains('gone') && dist(s.p, h.p) < r);
  if (!npcs.length) return;
  npcs.forEach(s => faceTo(s.id, 'hero'));
  faceTo('hero', npcs.sort((a, b) => dist(a.p, h.p) - dist(b.p, h.p))[0].id);
}
/** Колонна с живым состоянием: { tr, S — где ведущий, done, promise }. */
export function march(ids, pts, o = {}) {
  const tr = track(pts), st = { tr, S: o.from ?? 0, done: false, ids, gap: o.gap ?? 16, speed: o.speed ?? SPEED };
  st.promise = column(ids, tr, { ...o, state: st }); return st;
}
const sOn = (tr, p) => { let b = 0, bd = 1e9; for (let s = 0; s <= tr.L; s += 1) { const d = dist(tr.at(s), p); if (d < bd) { bd = d; b = s } } return b };
/** Где на пути tr стоит фигура id (расстояние от начала пути), если она на нём (ближе tol); иначе null. */
export function project(tr, id, tol = 12) { const s = W?.sprites[id]; if (!s) return null; const k = sOn(tr, s.p); return dist(tr.at(k), s.p) <= tol ? k : null }
/** Идти следом за колонной st: фигура id идёт по своей дороге pts (сливается с путём колонны в узле join)
 *  и держится в gap единицах позади замыкающего; догоняет со скоростью speed, дальше идёт в шаг с колонной. */
export function trail(id, pts, st, { join, gap = 26, speed = 70 } = {}) {
  const s = W?.sprites[id]; if (!s) return Promise.resolve();
  const tr = track([s.p, ...pts]), J1 = sOn(st.tr, P(join)), J3 = sOn(tr, P(join));
  const n = st.ids.length - 1, tailOff = Array.isArray(st.gap) ? st.gap.slice(0, n).reduce((a, b) => a + b, 0) : n * st.gap;
  const tok = {}; s.token = tok; s.walking = false;
  let s3 = 0, last = null;
  return new Promise(res => {
    const step = ts => {
      if (s.token !== tok || !s.box.isConnected) return res();
      const dt = last == null ? 0 : Math.min(0.1, (ts - last) / 1000); last = ts;
      const goal = clamp(st.S - tailOff - J1 + J3 - gap, 0, tr.L);
      const ds = Math.min(speed * dt, Math.max(0, goal - s3));
      if (ds > 0.01) {
        s3 += ds; const p = tr.at(s3), q = tr.at(s3 + 6); place(id, p);
        const want = dirOf(q[0] - p[0], q[1] - p[1], s.walking ? s.face : null);
        if (!s.walking || want !== s.face) { s.walking = true; pose(s, want, true, clamp(0.26 /* v42: было 0.24 («семенят», Злата 17.12) */ * SPEED / Math.max(st.speed, 1), 0.2, 1.6) /* v38: было 0.34 */) }
      } else if (s.walking) { s.walking = false; pose(s, s.face, false) }
      if (st.done && s3 >= goal - 0.5) { s.walking = false; s.token = null; pose(s, s.face, false); setNode(nearest(s.p)); return res() }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// ---------- цели: метки на карте ----------
let goalRes = null, goalTargets = [];
function clearGoal() { W.marks.innerHTML = ''; W.taskEl?.remove(); W.taskEl = null; W.view.hidden = true } // v33-1: «Вся карта» прячется вместе с целями
/** v33-1 (ляпы §2; решение ИИ, Злата подтвердила 16.12): вид для выбора цели — уместить героя и все открытые цели, а не вся карта.
 *  Поля: ширина 0,8 экрана, высота 0,75 экрана − 80 px над кольцами (флажки). Влезают в нынешний масштаб — масштаб тот же,
 *  камера на середину; одна цель далеко — без отъезда, камера за героем. Возвращает { z, cam } (cam: null — за героем). */
function fitView(targets) {
  const h = W.sprites.hero.p, pts = targets.filter(t => !t.locked).map(t => t.p || N[t.node]);
  const zNow = W.tw?.z1 ?? W.zGoal;
  if (!pts.length || !W.vw) return { z: zNow, cam: null };
  const xs = [h, ...pts].map(p => p[0]), ys = [h, ...pts].map(p => p[1]);
  const x0 = Math.min(...xs) - 14, x1 = Math.max(...xs) + 14, y0 = Math.min(...ys) - PH * 1.25, y1 = Math.max(...ys) + 6;
  const uFit = Math.min(W.vw * 0.8 / (x1 - x0), (W.vh * 0.75 - 80) / (y1 - y0));
  const zFit = clamp(uFit * MW / W.vw, W.zMin, ZOOM);
  if (zFit < zNow && pts.length === 1) return { z: zNow, cam: null };
  const z = Math.min(zFit, zNow), u = W.vw * z / MW, T = (y1 - y0) * u + 80;
  return { z, cam: [(x0 + x1) / 2, y0 + (W.vh * FOCUS - (W.vh / 2 - T / 2 + 80)) / u] };
}
/** v33-1: где на экране окажется карта при масштабе z и камере cam (как applyCam): u — пикселей на единицу, x, y — сдвиг. */
function viewAt(z, cam) {
  const u = W.vw * z / MW, mw = MW * u, mh = MH * u; let x = cam[0] * u - W.vw / 2, y = cam[1] * u - W.vh * FOCUS;
  x = mw <= W.vw ? (mw - W.vw) / 2 : clamp(x, 0, mw - W.vw); y = mh <= W.vh ? (mh - W.vh) / 2 : clamp(y, 0, mh - W.vh);
  return { u, x, y };
}
const goalView = () => W.gv ? { z: W.gv.z, cam: W.gv.cam || W.sprites.hero.p } : { z: W.zMin, cam: [MW / 2, MH / 2] };
/** Показать цели и ждать, пока игрок дойдёт до одной из них. targets: [{id, node, label, sub, locked}]. Возвращает id. */
export function goal({ over = '', text = '', targets }) {
  clearGoal(); goalTargets = targets;
  targets.forEach(t => {
    const p = t.p || N[t.node];
    const m = el(`<button class="wmark${t.locked ? ' locked' : ''}" type="button" style="left:${p[0] / MW * 100}%;top:${p[1] / MH * 100}%"><span class="wring"></span><span class="wflag"><b>${esc(t.label)}</b>${t.sub ? `<small>${esc(t.sub)}</small>` : ''}</span></button>`);
    m._p = p.slice(); // v22: точка цели — для раскладки флажков и окна задания
    if (!t.locked) m.onclick = e => { e.stopPropagation(); go(t) }; else m.disabled = true;
    W.marks.appendChild(m);
  });
  // окно задания: что делать и куда можно пойти
  W.goals = (W.goals || 0) + 1; // подсказка — только в первых двух заданиях, дальше игрок уже знает
  const box = el(`<div class="wtask"><div class="wtop"></div>${over ? `<span class="over">${esc(over)}</span>` : ''}<p>${esc(text)}</p><div class="wgo"></div>${W.goals <= 2 ? '<small>Нажми на цель здесь или на метку на карте — герой пойдёт туда. «Ближе» — рассмотреть героя.</small>' : ''}</div>`);
  targets.filter(t => !t.locked).forEach(t => { const b = el(`<button class="btn wtgt" type="button"><i></i>${esc(t.label)}</button>`); b.onclick = () => go(t); box.querySelector('.wgo').appendChild(b) });
  document.getElementById('ui').appendChild(box); W.taskEl = box;
  // v22: камера плавно отъезжает — видно героя и метки всех вариантов (замечание Златы к v21);
  // v33-1: не вся карта, а «уместить героя и варианты»; влезают в нынешний вид — без отъезда (ляпы §2)
  W.committed = false; W.view.hidden = false;
  W.follow = null; W.free = null; W.gv = fitView(targets); W.camGoal = W.gv.cam ? W.gv.cam.slice() : null;
  const zoom33 = Math.abs(Math.log(W.gv.z / (W.tw?.z1 ?? W.zGoal))) > 0.01; // v33-1
  if (zoom33) zoomTo(W.gv.z, 1.4);
  // v32 (шлифовка): флажки — когда камера доехала, а не во время отъезда (иначе мелькают под значками сверху);
  // слияние v33: ждать, только если камера правда едет (отъезд или сдвиг больше 30 ед.), иначе флажки сразу
  if (zoom33 || (W.camGoal && Math.hypot(W.camGoal[0] - W.cam[0], W.camGoal[1] - W.cam[1]) > 30)) { W.marks.classList.add('wait32'); clearTimeout(W._wait32); W._wait32 = setTimeout(() => W.marks.classList.remove('wait32'), 1350) }
  spreadFlags(); placeTask();
  return new Promise(res => { goalRes = res });
}
async function go(t) {
  if (W.committed || W.runBusy) return; // v33-1: цель выбрана — второй раз не выбирается; свободную ходьбу цель перебивает
  W.committed = true; clearGoal(); W.free = null; W.marks.classList.remove('dim'); // в пути — ничего лишнего на экране
  if (t.run) { // своё действие (идти за шествием, остаться): камера плавно приближается за ~2,4 с (за кем идти — решает t.run)
    W.follow = null; W.camGoal = null; zoomTo(ZOOM, t.zoomDur || 2.4); W.walkN = (W.walkN || 0) + 1;
    W.runBusy = true; try { await t.run() } finally { W.runBusy = false } const r = goalRes; goalRes = null; W.gv = null; return r?.(t.id);
  }
  await walkTo(t.node || t.p, { speed: t.speed, zoom: true }); // камера приближается по ходу пути, к приходу — крупный план
  if (goalRes) { const r = goalRes; goalRes = null; W.gv = null; clearGoal(); r(t.id) }
}

// v22: в обзоре флажки близких целей не наезжают друг на друга, на кольца целей и на героя с меткой «Ты»:
// флажок поднимается выше на длинной ножке или сдвигается вбок (ножка остаётся над кольцом). Всё — в пикселях карты при масштабе u.
// Возвращает { flags: [{ m, lift, dx }], busy: занятые прямоугольники [x0, y0, x1, y1] — герой, кольца, флажки }.
function flagLayout(u) {
  const ms = [...W.marks.children], h = W.sprites.hero, hp = h.p, far = u * MW / W.vw < ZOOM * 0.55;
  const hh = Math.max(h.h * persp(hp[1]) * u, far ? 14 : 0);
  const busy = [[hp[0] * u - 16, hp[1] * u - hh - (far ? 28 : 4), hp[0] * u + 16, hp[1] * u + 4]]; // герой и «Ты» над ним
  const rw = Math.max(u * 17, 18) / 2 + 3, rh = Math.max(u * 6, 7) / 2 + 3;
  ms.forEach(m => busy.push([m._p[0] * u - rw, m._p[1] * u - rh, m._p[0] * u + rw, m._p[1] * u + rh]));
  const hit = (r, q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1];
  // v42-2: высокая стопка → короткие ножки, запасной ряд под кольцами.
  const b0 = Math.max(u * 22, 19), flags = [];
  const view = goalView(), edge = viewAt(view.z, view.cam);
  ms.slice().sort((a, b) => b._p[1] - a._p[1]).forEach(m => { // ниже на карте — первым: его флажок остаётся у кольца
    const w = m.lastChild.offsetWidth, fh = m.lastChild.offsetHeight, x = m._p[0] * u, y = m._p[1] * u;
    let best = null;
    for (const below of [false, true]) {
      for (let lift = 0; lift <= 54 && !best; lift += 6) for (const s of [0, -.22, .22, -.45, .45]) {
        const cx = x + s * w, top = below ? y + b0 + lift : y - b0 - lift - fh;
        const r = [cx - w / 2 - 3, top - 3, cx + w / 2 + 3, top + fh + 3];
        if (r[0] < edge.x || r[2] > edge.x + W.vw || r[1] < edge.y + W.vh * .16 || r[3] > edge.y + W.vh) continue;
        if (!busy.some(q => hit(r, q))) { best = { m, lift, dx: s * w, r, below }; break }
      }
      if (best) break;
    }
    best ||= { m, lift: 0, dx: 0, r: [x - w / 2, y - b0 - fh, x + w / 2, y - b0] };
    busy.push(best.r); flags.push(best);
  });
  return { flags, busy };
}
// раскладка считается для вида выбора цели (v33-1: «герой и варианты», goalView) и при приближении не меняется: флажки не прыгают
function spreadFlags() {
  if (!W?.marks.children.length || !W.vw) return;
  const u = W.vw * goalView().z / MW; // v33-1 (было: W.zMin — вся карта); v32 (шлифовка): слой — по низу флажка на экране: нижний флажок поверх, ножки верхних уходят за него, а не через его текст
  flagLayout(u).flags.forEach(({ m, lift, dx, below }) => { m.classList.toggle('below42', !!below); m.style.setProperty('--lift', lift + 'px'); m.style.setProperty('--dx', dx + 'px'); m.style.zIndex = 3000 + Math.round(m._p[1] - lift / u) });
}
/** v22: окно задания — в тот угол экрана, где в обзоре нет ни героя, ни меток с флажками (по умолчанию — слева вверху). */
function placeTask() {
  const box = W?.taskEl; if (!box || !W.vw) return;
  const g = goalView(), { u, x: vx, y: vy } = viewAt(g.z, g.cam), ox = -vx, oy = -vy; // v33-1: вид выбора цели (было — вся карта по центру экрана)
  const { busy } = flagLayout(u);
  // v42-2: фиксированные 13 % → под реальной строкой значков, с учётом подсказки у лиц.
  const ui = box.parentElement, origin = ui.getBoundingClientRect();
  const top = Math.ceil(Math.max(...[...ui.querySelectorAll('.icons')].map(n => n.getBoundingClientRect().bottom - origin.top), W.vh * .13) + 7);
  const hint = ui.querySelector('.hint34')?.getBoundingClientRect();
  const bw = box.offsetWidth, bh = box.offsetHeight, mx = W.vw * 0.02, bot = W.vh * 0.04;
  const C = [['left', 'top', mx, top], ['left', 'bottom', mx, W.vh - bot - bh], ['right', 'top', W.vw - mx - bw, top], ['right', 'bottom', W.vw - mx - bw, W.vh - bot - bh]];
  let best = null;
  for (const [sx, sy, x, y] of C) {
    if (hint && sx === 'left' && y < hint.bottom - origin.top + 6) continue;
    let a = 0;
    busy.forEach(q => { const w = Math.min(x + bw, q[2] + ox) - Math.max(x, q[0] + ox), h = Math.min(y + bh, q[3] + oy) - Math.max(y, q[1] + oy); if (w > 0 && h > 0) a += w * h + 1e5 });
    if (!best || a < best.a) best = { sx, sy, a };
    if (!a) break;
  }
  box.style.left = box.style.right = box.style.top = box.style.bottom = 'auto'; // 'auto', а не '': иначе остаётся top из CSS и окно тянется
  box.style[best.sx] = '2%'; box.style[best.sy] = best.sy === 'top' ? top + 'px' : '4%'; box.dataset.corner = best.sx + '-' + best.sy;
}
// v33-1 (ляп 4.3): клик — в саму точку (ближайшая проходимая, не дальше ~60 ед.), а не к ближайшему узлу; рядом с кольцом цели — к цели.
// Пока герой идёт сам, метки остаются и нажимаются (цель перебивает путь); цель выбрана (W.committed) — клики не принимаются.
function onMapClick(e) {
  if (!goalRes || W.committed || W.runBusy || W.dragged) return;
  const r = W.map.getBoundingClientRect(), u = r.width / MW;
  const p = [(e.clientX - r.left) / u, (e.clientY - r.top) / u];
  const t = goalTargets.filter(t => !t.locked).map(t => [t, dist(t.p || N[t.node], p)]).filter(([, d]) => d < 14).sort((a, b) => a[1] - b[1])[0]?.[0];
  if (t) return go(t);
  const q = NAV.ready() ? NAV.snap(p) : N[nearest(p)];
  if (dist(q, p) > 60 || (NAV.ready() && NAV.room(q) < 1.5)) return;
  W.marks.classList.add('dim');
  walkTo(q).then(ok => { if (!ok || W.committed) return; W.marks.classList.remove('dim'); if (W.gv) W.gv = { z: W.zGoal, cam: null }; spreadFlags(); placeTask() }); // v22: герой ушёл — флажки и окно задания не должны его закрывать
}

// ---------- v39 (п. 22): ходьба стрелками и W A S D ----------
// Герой идёт, пока игра ждёт цель (goal) и нет окон: шаг ровный — SPEED, только по дорожкам (разметка NAV); у края дорожки
// стоит или скользит вдоль него. Подошёл к цели ближе её кольца — то же, что нажатие на цель (go). Нажатие на цель и на карту работает как раньше.
const KDIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }; // по коду клавиши — работает и в русской раскладке
export const ARROW_CODES = Object.keys(KDIR).filter(k => k.startsWith('Arrow'));
const KEYS39 = new Set(); let kRaf = 0, kLast = 0;
const kBlocked = () => !W || W.el.hidden || !goalRes || W.committed || W.runBusy || !NAV.ready() || !!document.querySelector('#ui .plaque, #ui .talk');
function kStop() {
  if (!W || !W.kwalk) return; W.kwalk = false;
  const h = W.sprites.hero; if (h && h.walking) { h.walking = false; pose(h, h.face, false) }
  W.marks.classList.remove('dim'); if (W.gv) W.gv = { z: W.zGoal, cam: null }; spreadFlags(); placeTask(); // как после хода по нажатию: флажки и окно задания переставить
  if (h) setNode(nearest(h.p));
}
function kStep(ts) {
  kRaf = 0;
  if (!KEYS39.size || kBlocked()) { kLast = 0; kStop(); return }
  const dt = kLast ? Math.min(0.05, (ts - kLast) / 1000) : 0.016; kLast = ts;
  let dx = 0, dy = 0; KEYS39.forEach(c => { dx += KDIR[c][0]; dy += KDIR[c][1] });
  const h = W.sprites.hero;
  if (dx || dy) {
    if (!W.kwalk) { // первый шаг: ход по нажатию (если шёл) отменяется, камера — за героем, крупный план
      W.kwalk = true; h.token = null; W.walkN = (W.walkN || 0) + 1; look(null); W.free = null; W.marks.classList.add('dim');
      if (!W.tw && W.z < ZOOM * 0.98) zoomTo(ZOOM, 1.4);
    }
    const n = Math.hypot(dx, dy), st = SPEED * dt, a0 = Math.atan2(dy, dx); let q = null;
    for (const da of [0, 0.44, -0.44, 0.88, -0.88]) { // прямо; у края — чуть в сторону (скользит вдоль края); дальше 50° не поворачивает
      const a = a0 + da, c = [h.p[0] + Math.cos(a) * st * (da ? 0.8 : 1), h.p[1] + Math.sin(a) * st * (da ? 0.8 : 1)];
      if (NAV.room(c) >= 1.5) { q = c; break }
    }
    if (q) {
      place('hero', q);
      const want = dirOf(dx / n, dy / n, h.walking ? h.face : null);
      if (!h.walking || (want !== h.face && ts - (h.dirT || 0) > 180)) { h.walking = true; h.dirT = ts; pose(h, want, true) }
      const t = goalTargets.find(t => !t.locked && ((((t.p || N[t.node])[0] - q[0]) / 12) ** 2 + (((t.p || N[t.node])[1] - q[1]) / 9) ** 2) < 1);
      if (t) { kLast = 0; kStop(); go(t); return } // подошёл к кольцу цели
    } else if (h.walking) { h.walking = false; pose(h, h.face, false) } // упёрся — стоит лицом к краю
  }
  kRaf = requestAnimationFrame(kStep);
}
window.addEventListener('keydown', e => {
  const d = KDIR[e.code]; if (!d || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return;
  if (kBlocked()) return; e.preventDefault(); KEYS39.add(e.code); if (!kRaf) kRaf = requestAnimationFrame(kStep);
});
window.addEventListener('keyup', e => { KEYS39.delete(e.code) });
window.addEventListener('blur', () => { KEYS39.clear() });
