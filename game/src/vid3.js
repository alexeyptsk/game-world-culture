// v33-3 (вид: люди в сценах), 16.12.2026 — план работ «внешний вид» §2, строка 3; замысел §2 п. 2, 5, 7; ляпы §3, §7, §9, §11.
// Решение Златы: «ко всем подходить» — разговор начинается, когда герой подошёл; никто не зовёт издалека.
// В разговоре оба видны и смотрят друг на друга. Отдельный файл, как wave4.js: в game.js — только короткие вызовы с меткой «// v33-3».
// Подписи ИИ — data/b.json → _ai_vid3.
import { Game } from './game.js?v=42'; /* v42: кэш 41 → 42 */
import * as S from './stage.js?v=42';
import * as W from './walk.js?v=42';
const P = Game.prototype;
const AI3 = g => g.B?._ai_vid3 || {};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ---------- карта: подойти к человеку ----------
/** Герой идёт по дорожкам к ближнему к человеку узлу, потом встаёт рядом с ним сбоку; оба поворачиваются друг к другу. */
export async function walkUp(id, gap = 15) {
  const p = W.posOf(id); if (!p) return;
  const k = W.nearest(p), h0 = W.posOf('hero');
  if (dist(h0, p) > gap + 30) await W.walkTo(k); // далеко — сперва по дорожкам
  const h = W.posOf('hero'), side = h[0] <= p[0] ? -1 : 1, q = [p[0] + side * gap, p[1] + 1];
  if (dist(h, q) > 2) await W.walkPath('hero', [q], { speed: 34 }); // последние шаги — к человеку, шагом
  W.settle(); W.faceTo('hero', id); W.faceTo(id, 'hero');
}
/** Цель «подойти» для W.goal: метка на самом человеке (id фигуры на карте). */
P.toPerson3 = function (id, label, sub = '', o = {}) {
  const p = W.posOf(id) || [0, 0];
  return { id: o.as || id, node: W.nearest(p), p, label, sub, run: () => walkUp(id, o.gap) };
};
/** Подойти к человеку на карте и только потом говорить. Обзор всей карты не нужен: человек рядом (ляпы §2 — решает Вид-1). */
P.meet3 = async function (id, label, { over = '', text = '', sub = '', gap } = {}) {
  if (!W.posOf(id)) return;
  S.hideTalk(); this._sp = undefined; S.backdrop(null, [], { over: true });
  const pr = W.goal({ over, text: text || AI3(this).meet_text || 'Подойди поговорить.', targets: [this.toPerson3(id, label, sub, { gap })] });
  W.overview(false); // v33-3: камера остаётся у героя
  [350, 1100].forEach(t => setTimeout(fitTask3, t)); // v33-3: угол окна задания считался для обзора — пересчитать для крупного плана
  return pr;
};
/** v33-3: окно задания — в угол, где на экране нет ни героя, ни метки (камера у героя, а не обзор всей карты). */
function fitTask3() {
  const box = document.querySelector('.wtask'); if (!box) return;
  const R = e => e.getBoundingClientRect(), hit = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const ui = R(box.offsetParent || document.body), hb = document.querySelector('.wfig[data-id=hero] .wbody');
  const busy = [...document.querySelectorAll('.wmark .wflag, .wmark .wring')].map(R); if (hb) busy.push(R(hb));
  const bw = box.offsetWidth, bh = box.offsetHeight, mx = ui.width * 0.02;
  const C = [['left', 'top', mx, ui.height * 0.13], ['left', 'bottom', mx, ui.height * 0.96 - bh], ['right', 'top', ui.width - mx - bw, ui.height * 0.13], ['right', 'bottom', ui.width - mx - bw, ui.height * 0.96 - bh]];
  const cost = ([, , x, y]) => busy.reduce((a, q) => a + hit({ left: ui.left + x, right: ui.left + x + bw, top: ui.top + y, bottom: ui.top + y + bh }, q), 0);
  const cur = C.find(c => box.dataset.corner === c[0] + '-' + c[1]) || C[0];
  if (!cost(cur)) return;
  const best = C.map(c => [cost(c), c]).sort((a, b) => a[0] - b[0])[0][1];
  box.style.left = box.style.right = box.style.top = box.style.bottom = 'auto';
  box.style[best[0]] = '2%'; box.style[best[1]] = best[1] === 'top' ? '13%' : '4%'; box.dataset.corner = best[0] + '-' + best[1];
}

// ---------- разговор поверх карты: оба видны и смотрят друг на друга ----------
const HERO = { sheet: 'V01_protagonist_walk_sheet', x: 8.5, b: 2, h: 46, id: 'hero', col: 0 };
const RIGHT = (sheet, x) => ({ sheet, x, h: 46, b: 2, col: 0, flip: true });
/** Как street(), но говорящих двое: оба справа, лицом к герою (ляпы 7.2). */
P.street2 = function (sheet, sheet2) {
  const key = sheet + '|' + sheet2;
  if (this._sp === key && document.querySelector('.bd.over')) return; this._sp = key;
  S.backdrop(null, [HERO, RIGHT(sheet2, 83), RIGHT(sheet, 93)], { over: true }); // окно реплики при этом уже (.two3): 18–76 % экрана, обе фигуры справа видны
};
/** Возлияние (ляпы 7.1): отвечает не старший — крупно справа встаёт тот, кто говорит, старший уходит к своим в ряд. */
const LIB3 = { 'Старший филы': 'V03c_tribal_elder_walk_sheet', 'Земледелец из Ахарн': 'V01_farmer_walk_sheet', 'Гончар из Бутад': 'V01_potter_walk_sheet', 'Хорег из Лакиад': 'V02_choregos_walk_sheet' };
P.libSpeaker3 = function (who) {
  const sh = LIB3[who]; if (!sh || sh === LIB3['Старший филы']) return;
  const row = Object.values(LIB3).filter(s => s !== sh).map((s, i) => ({ sheet: s, x: 52 + i * 8, b: 34, h: 20, row: 2 }));
  S.backdrop('map_agora', [HERO, ...row, RIGHT(sh, 91.5)], { dim: 1 });
};

// ---------- сцены: подойти нажатием на фигуру ----------
/** В сцене (S.backdrop) на человеке id — кольцо; нажал его или кнопку «Подойти» — герой (actor 'hero') идёт к нему шагом
 *  по кадрам листа, встаёт рядом лицом к нему; тот поворачивается к герою. Разговор — после. */
P.approach3 = function (id, label, { over = '', text = '', gap = 13, face = true, enter = false } = {}) {
  // enter — герой входит в кадр слева и встаёт на своё место сцены (раскладка сцены не меняется); иначе — шагает к человеку
  const n = S.actor(id), h = S.actor('hero'); if (!n || !h) return Promise.resolve();
  S.hideTalk();
  const nx = parseFloat(n.style.left), hx = parseFloat(h.style.left), right = nx > hx;
  if (enter) { h.style.transition = 'none'; h.style.left = '-12%' } // пока не подошёл — героя в кадре нет
  const ring = document.createElement('button'); ring.type = 'button'; ring.className = 'ring3'; ring.setAttribute('aria-label', label);
  ring.style.left = n.style.left; ring.style.bottom = n.style.bottom; ring.style.height = n.style.height;
  ring.innerHTML = `<span class="flag3"><b>${esc(label)}</b></span>`;
  n.parentNode.appendChild(ring);
  const box = document.createElement('div'); box.className = 'ask3';
  box.innerHTML = `${over ? `<span class="over">${esc(over)}</span>` : ''}<p>${esc(text || AI3(this).approach_text || 'Подойди поговорить.')}</p><div class="acts"><button class="btn" type="button">${esc(AI3(this).approach_btn || 'Подойти')}: ${esc(label)}</button></div>`;
  document.getElementById('ui').appendChild(box);
  return new Promise(res => {
    const go = async () => {
      ring.remove(); box.remove();
      const x0 = enter ? -12 : hx, tx = enter ? hx : right ? nx - gap : nx + gap, ms = Math.max(500, Math.abs(tx - x0) * 45);
      if (Math.abs(tx - x0) > 1) {
        h.classList.toggle('flip', !right);
        S.swap(h, { row: 1, play: true, spd: 0.62 }); // шаг — ряд 1 листа героя
        S.move(h, tx, ms); await sleep(ms);
      }
      S.swap(h, { row: 0, col: 0, play: false }); h.classList.toggle('flip', !right); // стоит профилем к собеседнику
      if (face && n.classList.contains('sheet')) { S.swap(n, { row: 0, col: 0, play: false }); n.classList.toggle('flip', right) } // и тот — к герою
      res();
    };
    ring.onclick = go; box.querySelector('.btn').onclick = go;
  });
};

// ---------- рост (замысел §2 п. 5; ляпы 9.3) ----------
// Листы нарезаны «по самому высокому кадру» — в клетке все во весь рост (замер: 0,95–0,99 клетки у всех листов).
// На карте у всех один рост PH — взрослые равны. Детей в игре сейчас нет: дочери Тригея (V12a_daughter_*) не выставлены;
// канефора с корзиной на голове уже ниже взрослых (~на 12 % без корзины); сын вдовы — эфеб, рост взрослый.
// Поэтому таблица роста не нужна; правятся места, где в сцене у взрослых разная высота (спор своих — 9.3).
