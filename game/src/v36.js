// v36 (движение и сцены), 16.12.2026 — замечания Златы к v35 (вечер 16.12), разбор и план — работа/Злата/2026-12-16_жребий_v36_разбор_v1.md.
// 1) Выходы вместо «выездов»: актёры — из двери скены, хор — из-за края помоста; шаг — покачивание (.step36), скорость ≈ 1 рост/с.
// 3) Носильщики серебра — в game.js (ceremonies, // v36). 4) Ячмень — бросок по циклу (barley36). 5) Ступка — продукт летит дугой.
// 6) «Из Фрии» — рука вынимает дощечку из урны (lotDraw36). 7) Порядок — три дощечки по одной (order36). 11) Венок опускается (wreath36).
// Отдельный файл, как v34/v35: в game.js, stage.js, vid5.js, walk.js — только короткие правки с меткой «// v36».
import { Game } from './game.js?v=37';
import * as S from './stage.js?v=37';
import * as audio from './audio.js?v=37';
import { esc } from './ui.js?v=37';
const P = Game.prototype;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BD = () => document.querySelector('#stage > .bd');
const ACT = () => BD()?.querySelector('.bdact');
const lerp = (a, b, t) => a + (b - a) * t;
const eIn = t => t * t, eOut = t => 1 - (1 - t) * (1 - t), eIO = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
/** Кадровая анимация: f(t) с t 0→1 за ms; живёт, пока alive() (сцену не сменили). */
const tw = (ms, f, alive = () => true) => new Promise(res => {
  const t0 = performance.now();
  const step = now => { if (!alive()) return res(false); const t = Math.min(1, (now - t0) / ms); f(t); if (t < 1) requestAnimationFrame(step); else res(true) };
  requestAnimationFrame(step);
});

// ---------- 1. выходы: из двери скены или из-за края помоста ----------
// Двери скены одинаковы на V12a/V13/V14/V15 (_02 занавеси закрыты, _03 открыты): центры x 28,6 / 50 / 71, порог b ≈ 28,5 (замер — разбор, «Замеры»).
const DOORS36 = [28.6, 50, 71];
let q36 = [], qT = 0;
function enter36(n, a) {
  const x = a.x ?? 50, b = a.b ?? 8, h = a.h || 25, side = a.enter36;
  const nx = a.then?.sheet || a.then?.strip, pre = nx ? new Image() : null; // лист жеста — заранее, иначе после прихода фигура на миг пропадает
  if (pre) { pre.src = S.asset(nx); a.pre36 = pre.decode().catch(() => {}) }
  const door = side === 'door';
  const x0 = door ? (a.door36 ?? DOORS36.reduce((m, d) => Math.abs(d - x) < Math.abs(m - x) ? d : m)) : side === 'right' ? 108 : -8;
  const b0 = door ? 28.5 : b;
  n.style.left = x0 + '%'; n.style.bottom = b0 + '%';
  if (door) { n.style.opacity = 0; n.style.scale = '.9' }
  // полоса *_left — жесты лицом влево; на ходу — первый кадр без проигрыша, вправо — отражённый
  S.frame(n, { row: 0, rows: +n.dataset.rows, cols: +n.dataset.cols, col: 0, play: false });
  n.classList.toggle('flip', x > x0);
  const wpx = h * 9 / 16; // рост фигуры в % ширины кадра
  const path = Math.hypot(x - x0, (b - b0) * 9 / 16);
  q36.push({ n, a, x, b, door, path, ms: Math.max(600, Math.round(path / wpx * 1000)) });
  if (!qT) qT = requestAnimationFrame(() => requestAnimationFrame(flush36));
}
function flush36() {
  const list = q36.sort((p, q) => q.path - p.path); q36 = []; qT = 0;
  list.forEach((e, i) => setTimeout(() => walk36(e), i * 650)); // дальний первый — не проходят друг сквозь друга
}
async function walk36({ n, a, x, b, door, ms }) {
  if (!n.isConnected) return;
  if (door) { // проявиться в тёмном проёме двери
    n.style.transition = 'opacity .45s ease-out, scale .45s ease-out'; n.style.opacity = 1; n.style.scale = '1';
    await sleep(470); if (!n.isConnected) return;
  }
  n.classList.add('step36');
  n.style.transition = `left ${ms}ms linear, bottom ${ms}ms linear`; n.style.left = x + '%'; n.style.bottom = b + '%';
  await sleep(ms); if (!n.isConnected) return;
  n.classList.remove('step36'); n.style.transition = ''; n.style.scale = '';
  if (a.pre36) await Promise.race([a.pre36, sleep(1500)]); if (!n.isConnected) return; // сменить позу, когда картинка жеста готова
  n.classList.toggle('flip', !!a.flip);
  if (a.then) S.swap(n, a.then);
}
S.hook36.enter = enter36;

// ---------- 4. ячмень: стоит → зачерпнул → бросок (горсть дугой в зал) → стоит; период ≈ 3 с ----------
// Ряд 2 листа V12d_trygaeus_slave_barley_sheet: кол. 0 стоит, 1 зачерпнул, 2 бросок, 3 рука назад.
P.barley36 = function () {
  let on = true; const n = () => S.actor('barl');
  const col = c => { const k = n(); if (k) S.frame(k, { row: 2, rows: +k.dataset.rows, cols: +k.dataset.cols, col: c, play: false }) };
  (async () => {
    await sleep(900);
    while (on) {
      col(1); await sleep(380); if (!on) break;
      col(2); grains36(); audio.tick(420, 0.04); await sleep(520); if (!on) break;
      col(3); await sleep(320); if (!on) break;
      col(0); await sleep(1700);
    }
  })();
  return () => { on = false };
};
function grains36() {
  const act = ACT(); if (!act) return;
  for (let i = 0; i < 6; i++) {
    const g = S.addActor({ src: 'V12d_barley_0' + (1 + (i % 4)), x: 33.7, b: 36.8, h: 2.2, cls: 'still g36' });
    const x1 = 36 + Math.random() * 30, b1 = -8 - Math.random() * 6, top = 44 + Math.random() * 8, sc = 3 + Math.random() * 2, rot = (Math.random() < .5 ? -1 : 1) * 540 * (0.6 + Math.random() * 0.4);
    const ms = 1000 + Math.random() * 300, dl = i * 40;
    setTimeout(() => tw(ms, t => {
      // дуга: x — равномерно, высота — парабола через вершину top
      const bx = lerp(33.7, x1, t), by = (1 - t) * (1 - t) * 36.8 + 2 * (1 - t) * t * (2 * top - (36.8 + b1) / 2) + t * t * b1;
      g.style.left = bx + '%'; g.style.bottom = by + '%'; g.style.scale = String(lerp(1, sc, eIn(t))); g.style.rotate = (rot * t) + 'deg';
    }, () => g.isConnected).then(() => g.remove()), dl);
  }
}

// ---------- 5. ступка: продукт летит из руки Войны дугой и падает за край ступки ----------
// Замер: поднятая рука V12b_war_01 ≈ (20,7; 45,5), ступка V12b_mortar x 29 b 22 h 14 (z 2) — верх b 36, зев x 26–32.
P.mortarAnim = function () {
  let on = true; const war = () => S.actor('war'), kyd = () => S.actor('kyd');
  const pic = (n, f) => { const w = n(); if (w) w.src = S.asset(f) };
  const mortar = () => [...(ACT()?.querySelectorAll('.actor') || [])].find(a => /V12b_mortar/.test(a.src || ''));
  (async () => {
    while (on) {
      for (const food of ['V12b_leek', 'V12b_garlic', 'V12b_cheese', 'V12b_honey_pot']) {
        if (!ACT()) { on = false; break }
        pic(war, 'V12b_war_01'); const f = S.addActor({ src: food, x: 20.7, b: 42, h: 7, cls: 'still f36' }); await sleep(700); if (!on) { f.remove(); break }
        pic(war, 'V12b_war_02'); audio.tick(200, 0.05);
        let hit = false;
        await tw(650, t => {
          const up = t < .45, k = up ? eOut(t / .45) : eIn((t - .45) / .55);
          const x = up ? lerp(20.7, 25.5, k) : lerp(25.5, 29, k), y = up ? lerp(42, 49, k) : lerp(49, 27, k);
          f.style.left = x + '%'; f.style.bottom = y + '%'; f.style.rotate = (200 * t) + 'deg';
          if (!hit && t > .86) { hit = true; const m = mortar(); if (m) m.animate([{ translate: '0 0' }, { translate: '0 3%' }, { translate: '0 0' }], { duration: 220, easing: 'ease-out' }); audio.tick(140, 0.08) }
        }, () => on && f.isConnected);
        f.remove(); if (!on) break; await sleep(250); if (!on) break; // после смены сцены — не добавлять продукт в новый кадр
      }
      if (!on) break;
      pic(war, 'V12b_war_03'); pic(kyd, 'V12b_kydoimos_02'); await sleep(2200); if (!on) break;
      pic(war, 'V12b_war_04'); await sleep(1800); pic(kyd, 'V12b_kydoimos_01');
    }
  })();
  return () => { on = false };
};

// ---------- 6–7. рука вынимает дощечку из урны (фон V10b_lottery_table_empty) ----------
// Зев урны: центр (25,4; 31,2), полуоси 10,3 × 4,3 % кадра; передний край горла — нижняя половина эллипса.
// Слой .lot36: дощечка внутри .lc36 обрезана по переднему краю горла (ниже — «внутри урны»); рука V10_hand_02 повёрнута, рукав уходит за верх кадра.
const URN36 = { cx: 25.4, cy: 31.2, rx: 10.3, ry: 4.3 };
function clip36() {
  const { cx, cy, rx, ry } = URN36, pts = ['0% 0%', '100% 0%', '100% 100%', `${cx + rx}% 100%`, `${cx + rx}% ${cy}%`];
  for (let k = 1; k < 16; k++) { const a = Math.PI * k / 16; pts.push(`${(cx + rx * Math.cos(a)).toFixed(2)}% ${(cy + ry * Math.sin(a)).toFixed(2)}%`) }
  pts.push(`${cx - rx}% ${cy}%`, `${cx - rx}% 100%`, '0% 100%');
  return `polygon(${pts.join(',')})`;
}
function layer36() {
  const act = ACT(); if (!act) return null;
  const L = document.createElement('div'); L.className = 'lot36'; L.setAttribute('aria-hidden', 'true');
  L.innerHTML = `<div class="lc36" style="clip-path:${clip36()}"><div class="lt36"><span></span></div></div><img class="lh36" src="${S.asset('V10_hand_02')}" alt="" draggable="false">`;
  act.appendChild(L); return L;
}
/** Вынуть дощечку и перенести в to = {cx, cy, w, h, rot} (px в системе .bd); text — надпись, проявляется в конце переноса. */
async function pull36(L, to, { text = '', font = 0 } = {}) {
  const bd = BD(); if (!bd || !L) return;
  const W = bd.clientWidth, H = bd.clientHeight, alive = () => L.isConnected;
  const t = L.querySelector('.lt36'), lc = L.querySelector('.lc36'), hand = L.querySelector('.lh36'), sp = t.querySelector('span');
  const len0 = 0.08 * W, th0 = len0 / (438 / 144), x0 = URN36.cx / 100 * W;
  hand.style.height = (0.35 * H) + 'px';
  let st = { x: x0, y: 0.411 * H, w: len0, h: th0, r: 90 };
  const put = s => { t.style.left = (s.x - s.w / 2) + 'px'; t.style.top = (s.y - s.h / 2) + 'px'; t.style.width = s.w + 'px'; t.style.height = s.h + 'px'; t.style.rotate = s.r + 'deg' };
  // щепоть: у верхнего конца дощечки стоймя → у середины верхнего края, когда лежит
  const grip = (s, k) => { const a = s.r * Math.PI / 180, lx = -s.w / 2 * k, ly = -s.h / 2 * (1 - k); return { x: s.x + lx * Math.cos(a) - ly * Math.sin(a), y: s.y + lx * Math.sin(a) + ly * Math.cos(a) } };
  const hd = (p) => { hand.style.left = p.x + 'px'; hand.style.top = p.y + 'px' };
  put(st); sp.textContent = ''; t.style.opacity = 1; lc.style.clipPath = clip36();
  // 1) рука сверху к верхнему концу дощечки
  const g0 = grip(st, 1), hy0 = -0.2 * H; hd({ x: g0.x, y: hy0 });
  await tw(550, k => hd({ x: g0.x, y: lerp(hy0, g0.y, eOut(k)) }), alive); if (!alive()) return;
  audio.tick(260, 0.08);
  // 2) дощечка стоймя поднимается из горла
  const y1 = 0.268 * H;
  await tw(650, k => { st = { ...st, y: lerp(0.411 * H, y1, eIO(k)) }; put(st); hd(grip(st, 1)) }, alive); if (!alive()) return;
  lc.style.clipPath = 'none';
  // 3) перенос: поворот, рост; надпись проявляется в последние 40 %
  const s1 = { ...st }, fnt = font || to.h * 0.42;
  await tw(800, k => {
    const e = eIO(k); st = { x: lerp(s1.x, to.cx, e), y: lerp(s1.y, to.cy, e), w: lerp(s1.w, to.w, e), h: lerp(s1.h, to.h, e), r: lerp(s1.r, to.rot || 0, e) };
    put(st); hd(grip(st, 1 - e));
    if (text) { sp.textContent = text; sp.style.opacity = Math.max(0, (k - .6) / .4); sp.style.fontSize = (fnt * st.h / to.h) + 'px' }
  }, alive); if (!alive()) return;
  audio.tick(320, 0.1);
  // 4) рука уходит вверх за кадр
  const g1 = grip(st, 0);
  await tw(450, k => hd({ x: g1.x, y: lerp(g1.y, -0.6 * H, eIn(k)) }), alive);
}
const rel36 = (el) => { const r = el.getBoundingClientRect(), b = BD().getBoundingClientRect(); return { cx: r.left - b.left + r.width / 2, cy: r.top - b.top + r.height / 2, w: r.width, h: r.height } };

// п. 6: «Из Фрии» — после подписи архонт вынимает дощечку, надпись — на самой дощечке
P.lotDraw36 = async function (box, text) {
  await sleep(500);
  S.backdrop('V10b_lottery_table_empty', []); await sleep(450);
  box.insertAdjacentHTML('beforeend', `<div class="tablet" style="visibility:hidden">${esc(text)}</div>`);
  const tab = box.lastElementChild, L = layer36();
  if (L && BD()) await pull36(L, { ...rel36(tab), rot: 0 }, { text, font: parseFloat(getComputedStyle(tab).fontSize) });
  tab.style.visibility = ''; L?.remove();
};

// п. 7: порядок — рука вынимает три дощечки по одной и кладёт на стол, на места нарисованных; под конец фон — «три дощечки»
const ORD36 = [{ c: [61.2, 52.75], w: 27.8, h: 11.5, lab: [61.2, 51.8] }, { c: [61.1, 66.65], w: 29, h: 11.9, lab: [61.1, 65.9] }, { c: [61.75, 81.85], w: 31.9, h: 11.7, lab: [61.7, 81.0] }];
P.order36 = async function (box, titles) {
  S.backdrop('V10b_lottery_table_empty', []); await sleep(450);
  const bd = BD(); if (!bd) return;
  const W = bd.clientWidth, H = bd.clientHeight, laid = [];
  for (const [i, t] of titles.entries()) {
    const o = ORD36[i], L = layer36(); if (!L) break;
    await pull36(L, { cx: o.c[0] / 100 * W, cy: o.c[1] / 100 * H, w: o.w / 100 * W, h: o.h / 100 * H, rot: 0 });
    L.querySelector('.lh36')?.remove(); laid.push(L);
    box.insertAdjacentHTML('beforeend', `<div class="lab5 l36" style="left:${o.lab[0]}%;top:${o.lab[1]}%">${esc(t)}</div>`); audio.tick(300 + i * 20, 0.08);
    await sleep(350);
  }
  // нарисованные дощечки проявляются поверх (под тоном времени суток), потом становятся фоном
  const img = bd.querySelector('.bdimg'), ov = document.createElement('div'); ov.className = 'bdimg bdx36';
  ov.style.backgroundImage = `url("assets/b/V10b_lottery_three_tablets.webp")`; ov.style.opacity = 0;
  img.after(ov); await sleep(30); ov.style.transition = 'opacity .4s'; ov.style.opacity = 1; await sleep(450);
  img.style.backgroundImage = ov.style.backgroundImage; img.dataset.bg = 'V10b_lottery_three_tablets';
  ov.remove(); laid.forEach(L => L.remove());
};

// ---------- 11. венчание: плющевый венок опускается на голову Эвполида ----------
P.wreath36 = async function () {
  const e = S.actor('eup'); if (!e) return;
  const w = S.addActor({ src: 'V18_ivy_wreath', x: parseFloat(e.style.left), b: 72, h: 3.4, cls: 'still', z: 5, id: 'wr36' });
  w.style.opacity = 0; audio.tick(300, 0.05);
  await tw(1500, k => { w.style.opacity = Math.min(1, k * 3); w.style.bottom = lerp(72, 55.5, eIO(k)) + '%' }, () => w.isConnected);
  audio.tick(380, 0.08); this.laugh?.(0.8);
};
