// v33-2 (вид: время суток), 16.12.2026, сделано с ИИ (Claude). План внешнего вида §2 строка 2, §4 «Вид-2»; ляпы §1.
// Каждая смена времени суток — одна плавная смена с одной подписью, как «Наутро…»; без пропущенных вечеров и ночей.
// Отдельный файл по образцу wave4.js: обёртки методов Game, в game.js ни строки. Тон — stage.js (tod), вид — styles-vid2.css.
// Подписи — data/b.json → _ai_vid2 (решение ИИ, на проверку). Порядок времени — передача Вид-2 (таблица по главам).
import { Game } from './game.js?v=42'; /* v42: кэш 41 → 42 */
import * as S from './stage.js?v=42';
import * as W from './walk.js?v=42';
import { esc } from './ui.js?v=42';
const P = Game.prototype;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DEF = { evening: 'Вечереет…', dusk: 'Стемнело…', dawn: 'Наутро…', next: 'На другой день…', later: 'Через несколько дней…', after: 'После праздника…' };
const T2 = g => ({ ...DEF, ...(g.B?._ai_vid2 || {}) });
// подписи смен — рукописным шрифтом (--font-hand, Neucha): грузим его сразу при старте, а не на первой подписи —
// иначе первая подпись мелькает чужим шрифтом, а к 75-й секунде соединение со шрифтовым сервером уже обрывается (прогон B)
document.fonts?.load('1em "Neucha"', 'Наутро… Вечереет').catch(() => {});
// с какого времени суток начинается глава — для начала игры и продолжения сохранения (тогда без смены и подписи)
const START = { prologue: 'morning', day1: 'day', day2: 'night', dith: 'morning', evening: 'evening', guesses: 'evening', lot: 'morning', c1: 'morning', brk: 'evening', c2: 'day', c3: 'day', vote: 'day', debrief: 'day' };
/** Плавная смена тона под строкой самой игры (подпись — её строка), без затемнения: через 0,5 с, за 2,6 с. Злата 16.12 13:03:
 *  утро → день «да», и «так же сделать для перехода дня в вечер перед факелом». */
function under(mode, cap) {
  const st = document.getElementById('stage');
  setTimeout(() => { st.dataset.todcap = String(cap || '').slice(0, 40); S.tod(mode, 2600); setTimeout(() => delete st.dataset.todcap, 8000) }, 500);
}
const viaNight = () => S.todNow() === 'night' ? [] : ['night']; // новый день — только через ночь

/** Одна смена времени суток, одна подпись.
 *  soft — мягкая: подпись полосой вверху, тон меняется под ней (steps, потом to), без чёрного.
 *  иначе — затемнение: steps (например, ночь) идут под подписью, потом чёрный; в темноте — тон to сразу и run() (новая глава
 *  начинается под чёрным, окна её не видны), потом проявление. Возвращает то, что вернул run(). */
async function shift(text, { steps = [], to = null, soft = false, run = null } = {}) {
  S.hideTalk();
  const st = document.getElementById('stage'), f = document.createElement('div'), lead = soft || steps.length > 0;
  f.className = 'fadeblk tod33' + (lead ? ' soft33 top33' : ' blk'); f.innerHTML = `<span>${esc(text)}</span>`;
  st.insertBefore(f, document.getElementById('ui'));
  await sleep(40); f.classList.add('on');
  if (lead) { await sleep(700); for (const m of steps) { S.tod(m, 1300); await sleep(1400) } }
  let p = null;
  if (soft) { if (to) { S.tod(to, 1500); await sleep(1600) } else await sleep(400) }
  else {
    if (lead) { f.classList.remove('soft33'); f.classList.add('blk') }
    await sleep(1000); if (to) S.tod(to, 0); p = run ? run() : null; await sleep(1300); f.classList.remove('blk');
  }
  f.classList.remove('on'); await sleep(950); f.remove();
  return p;
}

// ---------- начало игры, меню, продолжение сохранения ----------
const menu0 = P.menu;
P.menu = function (...a) { S.tod('morning', 0); return menu0.apply(this, a) }; // меню — тот же тон, что начало пролога: старт игры без смены
const runFrom0 = P.runFrom;
P.runFrom = function (p, ...a) { S.tod(START[p] || 'day', 0); this._tod33 = p; return runFrom0.call(this, p, ...a) };
const first = g => { const f = g._tod33 === g.phase; g._tod33 = null; return f }; // первая глава прогона — тон уже стоит

/** Обёртка начала главы: fn(go, ...аргументы главы), go() — сама глава. */
function chapter(name, fn) {
  const o = P[name];
  P[name] = function (...a) { const go = () => o.apply(this, a); return first(this) ? go() : fn.call(this, go, ...a) };
}
chapter('pDay1', function (go) { return shift(T2(this).later, { to: 'day', run: go }) }); // пролог (утро) → «Через несколько дней…» → день проагона
chapter('pDay2', async function (go) { await shift(T2(this).dusk, { soft: true, steps: ['evening'], to: 'night' }); return go() }); // день → вечер → ночь
chapter('pEvening', function (go) { if (S.todNow() !== 'evening') under('evening', 'Вечер перед состязанием'); return go() }); // «У театра горят факелы» — день → вечер плавно, без затемнения (Злата 16.12)
chapter('pLot', function (go) { return shift(T2(this).dawn, { steps: viaNight(), to: 'morning', run: go }) }); // вечер догадок → ночь → утро жребия
chapter('pComedy', function (go, id, idx) { return idx ? shift(T2(this).next, { steps: viaNight(), to: 'day', run: go }) : go() }); // вторая комедия — новый день
chapter('pBreak', async function (go) { await shift(T2(this).evening, { soft: true, to: 'evening' }); return go() }); // «Представления окончены!»
chapter('pPhratores', function (go) { return shift(T2(this).next, { steps: viaNight(), to: 'day', run: go }) }); // третья комедия — новый день
chapter('pDebrief', function (go) { return shift(T2(this).after, { steps: viaNight(), to: 'day', run: go }) }); // стол хорега → ночь → собрание днём

// v42 (33): смена под чёрным экраном → видимый рассвет на карте за те же 3,3 секунды.
P.dawn = async function (text, setup) {
  S.hideTalk();
  setup?.();
  // v42-5: короткое обычное утро → розовый рассвет после шествия и плавный день
  const stage = document.getElementById('stage');
  stage.classList.add('dawn42');
  try {
    await shift(T2(this).dawn || text, { soft: true, to: 'morning' });
    await sleep(2200);
  } finally {
    S.tod('day', 1800);
    setTimeout(() => stage.classList.remove('dawn42'), 1850);
  }
};

// ---------- внутри глав ----------
// первая комедия: утро слухов → день под строкой игры «С утра ты смотрел трагедии… а теперь…» (подпись — сама строка; без затемнения)
const mt0 = P.morningTragedy;
P.morningTragedy = function (...a) {
  const r = mt0.apply(this, a);
  if (S.todNow() === 'morning') {
    under('day', this.B.days?.[0]);
  }
  return r;
};
// спор своих («третья — завтра») — вечером: «Вечереет…» перед ним
for (const name of ['phyleDispute']) {
  const o = P[name];
  P[name] = async function (...a) { if (S.todNow() !== 'evening') await shift(T2(this).evening, { soft: true, to: 'evening' }); return o.apply(this, a) };
}
const komos0 = P.komos;
P.komos = function (...a) { if (S.todNow() !== 'evening') under('evening', 'Комос · после оглашения'); return komos0.apply(this, a) }; // факельщики — день → вечер плавно (Злата 16.12)
// вечер перед состязанием: «У театра горят факелы» — два факела V05_torch_sprite у театра на карте (места — решение ИИ, на проверку).
// id с «amb» — живой фон: карта не поворачивает их к герою; clearNpcs убирает. От узла theatre, чтобы не зависеть от координат Вид-1.
const wg0 = P.walkGoal;
P.walkGoal = function (...a) {
  if (this.phase === 'evening' && W.N?.theatre) {
    const [x, y] = W.N.theatre;
    [[-24, -5], [26, 9]].forEach(([dx, dy], i) => { const s = W.sprite('amb_torch33_' + i, { src: '../b/V05_torch_sprite', at: [x + dx, y + dy], h: 12, cls: 'torch33' }); s.n.style.animationDelay = `${-i * 0.37}s` });
  }
  return wg0.apply(this, a);
};
