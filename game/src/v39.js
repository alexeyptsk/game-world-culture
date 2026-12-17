// v39 (ответы Златы 16.12 ~23:10–23:12: «шепчут в свои мне нравится, но нужно понимать как это вписывается в целом в путь персонажа»;
// «A классно, главное чтобы это встроилось» — сцена внутри театра; «ещё нужно добавить управление кнопками» — «Стрелки на клавиатуре»), 16.12.2026
// — пп. 21–22 разбора v39 (работа/Злата/2026-12-16_жребий_v39_разбор_v1.md).
// 21) «Свои шепчут вслед» — на карте внутри театра (было: крупный фон theatre_odeon_and_audience, герой подходил к своим лицом к лицу):
//     после «Я?..» открывается карта на театре; герой спускается по проходу между рядами к алтарю, свои (земледелец, гончар, хорег) идут
//     навстречу вверх по другой стороне прохода и проходят мимо; разминулись — оборачиваются вслед, облачка по одному. Окно «Свои шепчут вслед.» + «Иду»;
//     дальше клятва у алтаря (game.js, pLot). Заменяет Game.prototype.whisper из game.js.
// 22) Ходьба стрелками — в walk.js (раздел «v39»); здесь — подсказка «Стрелки — идти» при первом выходе на карту (не на телефоне).
import { Game } from './game.js?v=42'; /* v42: кэш 41 → 42 */
import * as S from './stage.js?v=42';
import * as W from './walk.js?v=42';
import * as NAV from './vid1.js?v=42';
import * as audio from './audio.js?v=42';
import * as ui from './ui.js?v=42';
import { placeWh41 } from './v41.js?v=42'; // v41 (п. 31)
const P = Game.prototype;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const CFG = { lane: 4.2, heroSpeed: 26, npcSpeed: 30, gap: 22, npcBack: 12, whGap: 650, npcDelay: 300, end: [272, 580], look: [284, 538] };

/** Путь: точки pts, сдвинутые вбок на d единиц (встречные идут по разным сторонам прохода), внутри дорожки; → { L, at }. */
function lane(pts, d) {
  const out = [];
  for (let i = 0; i < pts.length; i += 2) {
    const a = pts[Math.max(0, i - 3)], b = pts[Math.min(pts.length - 1, i + 3)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const p = [pts[i][0] - dy / n * d, pts[i][1] + dx / n * d]; out.push(NAV.ready() ? NAV.snap(p, 2) : p);
  }
  const last = pts[pts.length - 1]; out.push(last.slice()); // конец — у алтаря
  const len = [0]; for (let i = 1; i < out.length; i++) len.push(len[i - 1] + dist(out[i - 1], out[i]));
  const L = len[len.length - 1];
  const at = s => {
    s = Math.max(0, Math.min(L, s)); let lo = 0, hi = len.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m }
    const k = len[hi] > len[lo] ? (s - len[lo]) / (len[hi] - len[lo]) : 0;
    return [out[lo][0] + (out[hi][0] - out[lo][0]) * k, out[lo][1] + (out[hi][1] - out[lo][1]) * k];
  };
  return { L, at, pts: out };
}

/** T14.3 (строки 119–121), v39: свои шепчут вслед — на карте, внутри театра. */
P.whisper = async function () {
  const Wh = this.B.whisper; if (!Wh) return;
  const V = this.B._v39 || {};
  const o3 = document.querySelector('#ui .order3'); if (o3) o3.style.visibility = 'hidden';
  S.hideTalk(); S.backdrop(null, [], { over: true }); // как walkGoal: сцена стола тает, под ней — карта
  W.open({ at: 'theatre', tint: 'morning' }); W.clearNpcs(); W.face('hero', 'front'); W.closeUp(4.6, 0.01); W.look(CFG.look);
  const F = [['farmer', 'V01_farmer_walk_sheet'], ['potter', 'V01_potter_walk_sheet'], ['choregos', 'V02_choregos_walk_sheet']];
  const end = NAV.ready() ? NAV.snap(CFG.end, 3) : CFG.end;
  const base = W.track(['theatre', end]).pts;
  const heroTr = lane(base, CFG.lane), npcTr = lane(base.slice().reverse(), CFG.lane);
  const gaps = [CFG.gap, CFG.gap], from = gaps[0] + gaps[1];
  F.forEach(([id, sh], i) => W.sprite(id, { sheet: sh, at: npcTr.at(from - i * CFG.gap), face: 'back', cls: 'own41' /* v41 (п. 31): свои — тёмный контур, чуть крупнее зрителей */ })); // свои стоят внизу, у орхестры
  W.sprite('hero', { sheet: 'V01_protagonist_walk_sheet', at: heroTr.at(0), face: 'front' }); W.look(CFG.look);
  this.crowd40?.(base); // v40: зрители на скамьях (src/v40.js)
  await sleep(900);
  // начало спуска — «Иду» или любая стрелка
  let off = () => {};
  const key = new Promise(res => { const h = e => { if (W.ARROW_CODES.includes(e.code)) { e.preventDefault(); res() } }; addEventListener('keydown', h); off = () => removeEventListener('keydown', h) });
  await Promise.race([this.line('', V.start_cap || 'Тебе вниз по проходу, к алтарю. Свои пойдут навстречу — наверх, к скамьям.', { over: 'Театр Диониса · утро', pos: 'left', ...this.btn(Wh.go) }), key]);
  off(); S.hideTalk();
  // герой спускается, свои идут навстречу и проходят мимо
  const heroP = W.column(['hero'], heroTr, { speed: CFG.heroSpeed, from: 0, face: 'front' });
  await sleep(CFG.npcDelay);
  const npcP = W.column(F.map(f => f[0]), npcTr, { speed: CFG.npcSpeed, gap: gaps, from, to: npcTr.L - CFG.npcBack, face: null });
  await npcP; // дошли до скамей — разминулись
  const bubbles = [], ui_ = document.getElementById('ui');
  const mk = (id, text, side) => { const b = document.createElement('div'); b.className = 'wh39 ' + side; b.textContent = text; ui_.appendChild(b); bubbles.push({ id, b }); return b };
  let stop = false;
  const place = () => { // облачко сбоку от головы своего; хвостик к нему
    const ur = ui_.getBoundingClientRect();
    placeWh41(bubbles, ui_, F.map(f => f[0])); // v41 (п. 31): облачко над головой своего — не закрывает его, другого своего и соседнее облачко (было: низ облачка на 18 % роста — закрывало голову)
    if (!stop) requestAnimationFrame(place);
  };
  requestAnimationFrame(place);
  F.forEach(([id]) => W.faceTo(id, 'hero')); // оборачиваются вслед
  const turn = setInterval(() => F.forEach(([id]) => W.faceTo(id, 'hero')), 150); // герой идёт — взгляд за ним
  const SIDE = { farmer: 'lf', potter: 'rt', choregos: 'lf' };
  for (const [id] of F) { await sleep(CFG.whGap); const b = mk(id, (Wh[id] || '').replace(/[.!]?$/, '…'), SIDE[id]); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('on'))); audio.tick(300, 0.03) }
  await heroP; // герой у алтаря
  await sleep(500);
  await this.line('', this.ai29('whisper_cap'), { pos: 'left', ...this.btn(Wh.go) });
  S.hideTalk(); clearInterval(turn); stop = true; bubbles.forEach(o => o.b.remove()); W.settle(); // NPC остаются на карте до реплики земледельца — их убирает pLot
  if (o3) o3.style.visibility = '';
};

/** Подсказка «Стрелки — идти» — один раз, при первом выходе на карту с целью; на телефоне (касание) не показывается. */
const wg = P.walkGoal; let hinted = false;
P.walkGoal = function (o) {
  if (!hinted && !matchMedia('(pointer:coarse)').matches) { hinted = true; setTimeout(() => document.querySelector('.wtask') && ui.notice(this.B._v39?.keys_hint || 'Стрелки — идти', 4200, { hint: true }) /* v42-2: запоздалая подсказка → только при открытом задании */, 1200) }
  return wg.call(this, o);
};
