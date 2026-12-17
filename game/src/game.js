// «Жребий», версия 3: «Смеётся тот, кто понял».
// Дизайн — работа/Злата/2026-12-12_жребий_захватывающая-игра-с-выборами_v2.md.
// Тексты команды — data/b.json (из финальной таблицы), новые тексты с научной сверкой — data/keys.json.
// Картинки — assets/b/ (из исходники/2026-12-13_жребий_картинки-финал/). Сделано с ИИ (Claude) 13.12.2026.
import * as ui from './ui.js?v=42'; /* v42: кэш 41 → 42 */
import * as S from './stage.js?v=42';
import * as audio from './audio.js?v=42';
import * as W from './walk.js?v=42';
import { timed41, download41 } from './v41.js?v=42'; // v41 (время)
// v27 (v27-1, 16.12): волна 1 плана добавок — где был ключ, счётчик шуток, вопрос пролога, три лица у сумки, слова T34 на кнопках, хор «Мира» T21.K1 // бродилка: карта праздника, дорожки (14.12, решение Златы)
const { esc, fmt } = ui;
const SAVE = 'zhrebiy.v3';
const WIDOW = 'V03c_widow_walk_sheet', SON = 'V03c_widows_son_in_chiton_walk_sheet', SON_ARMOR = 'V03c_widows_son_in_armor_walk_sheet'; // v21: линия вдовы (решение Златы 14.12)
const NEIGHBOR = 'V06d_red_cloaked_metic_walk_sheet'; // v24: сосед у Аристофана (день 1); в день 2 этот же человек — метек в шествии
const HERALD = 'V01_herald_walk_sheet', TRAGIC = 'V02_choregos_map_walk_sheet'; // v23: знаток трагедий у Одеона — свободный лист (лист старшего филы уже играет трёх людей, сверка §2.2)
const N_YARD = [452, 309]; // хорег ждёт у ворот своего двора (узел yard), герой встаёт на лестнице (yardS)
const PH = ['prologue', 'day1', 'day2', 'evening', 'guesses', 'lot', 'c1', 'c2', 'c3', 'vote', 'debrief'];
const PH_NAME = { prologue: 'пролог', day1: 'день проагона', day2: 'день шествия', evening: 'вечер', guesses: 'догадки', lot: 'жребий судей', c1: '«Мир»', c2: '«Льстецы»', c3: '«Фратеры»', vote: 'голосование', debrief: 'разбор' };
PH.splice(PH.indexOf('evening'), 0, 'dith'); PH.splice(PH.indexOf('c2'), 0, 'brk'); Object.assign(PH_NAME, { dith: 'хор дифирамба', brk: 'перерыв' }); // v29 (волна 3): T11 хор дифирамба после шествия, T23.0 перерыв после «Мира»
const BRK = true, DROVER = 'V09b_carrier_sack_sheet', SIDE_W29 = { guest: { explain: 'oath', soften: 'demos', joke: null } }; // v29 (волна 3): встречи T23 — в перерыве; погонщик T09.7 — лист носильщика [решение ИИ]; T23.4 — решение Златы 16.12
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
// Листы нарезаны по промежуткам на ровные клетки (assets/c, tools/slice_sheets.py, 14.12):
// ряд 0 — повороты (колонка 2 — лицом, 3 — спиной), ряд 1 — шаг/жест в профиль вправо, ряд 2 — лицом, ряд 3 — спиной.
// Композиция (14.12): окно реплики — нижние ~40 % посередине (x 18–82 %), поэтому крупные фигуры — по бокам
// (x < 18 % и x > 82 %), остальные — дальним планом выше линии 40 %. В шутках сцена — на помосте скены
// (ноги на b ≈ 23 %, взрослый ≈ 25 % кадра, как в готовых кадрах V12a), x ≤ 46 % — левее зоны «положи ключ»
// и окна разбора шутки справа (оно занимает x 52–97 %).
const HERO = { sheet: 'V01_protagonist_walk_sheet', x: 8.5, b: 2, h: 46, id: 'hero', col: 0 }; // v19: смотрит вправо, на собеседника
const R = (n, x, h = 46, o = {}) => ({ sheet: n, x, h, b: 2, ...(x > 50 ? { col: 0, flip: true } : {}), ...o }); // крупно сбоку; справа — лицом к герою (v19)
const far = (n, x, b = 47, h = 18, o = {}) => ({ sheet: n, x, b, h, ...o });      // дальний план выше 40 %
const ON = (n, x, o = {}) => ({ sheet: n, x, b: 23, h: 25, ...o });               // на помосте скены
const gest = (n, x, o = {}) => ON(n, x, { row: 2, play: true, spd: 1.4, ...o });   // жест лицом, 4 кадра
const walkIn = (strip, x, then, o = {}) => ({ strip, x, b: 23, h: 25, from: 104, dur: 2600, then, enter36: 'door', ...o }); // вход по полосе *_left // v36: enter36 — выход из двери скены шагом (src/v36.js), было — «выезд» стоя от правого края
// зрители первого ряда — спиной к нам, по краям кадра (листы V08, V09d; при смехе V08 → V12d_barley_reaction)
const spec = (i, x) => ({ sheet: i % 2 ? 'V09d_female_spectators_sheet' : 'V08_male_spectators_sheet', row: (i * 3) % 4, col: 3, x, b: 0, h: 24, cls: i % 2 ? 'aud' : 'aud m', z: 3 });
const AUD_L = [spec(0, 4.5), spec(1, 12.5)], AUD_R = [spec(2, 87.5), spec(3, 95.5)], AUD = [...AUD_L, ...AUD_R];
// v24: общие места двора хорега и урны жребия (по сетке фонов map_yard и theatre_odeon_and_audience)
const YARD_CIRCLE = { src: 'V02_chorus_in_circle', x: 44, b: 39.5, h: 19, cls: 'still' }, YARD_TRIPOD = { src: 'V19a_tripod_pedestal', x: 34, b: 46, h: 7.5, cls: 'still' };
const LOT_URN = { src: 'V10_lottery_urn', x: 9, b: 0, h: 26, cls: 'still' };
const BEETLE = [1, 2, 3].map(k => ({ src: 'V12a_trygaeus_on_beetle_scene_0' + k, ms: k === 1 ? 2600 : 3000 }));
const sleepS = ms => new Promise(r => setTimeout(r, ms));
// оформление шуток: фон, фигуры и анимация (run возвращает функцию остановки)
const STAGES = {
  barley: { bg: 'V12a_skene_background_03', actors: [{ ...ON('V12c_trygaeus_presentation_sheet', 18), col: 2 }, { ...ON('V12d_trygaeus_slave_barley_sheet', 30), row: 2, col: 0, id: 'barl' }, { src: 'V12c_peace_statue', x: 43, b: 23, h: 30, cls: 'still' }], run: g => g.barley36() }, // v36: было gest(…, { spd: 1.1 }) — рука дёргалась без остановки; теперь бросок раз в ~3 с (src/v36.js)
  prytaneis: { bg: 'V12a_skene_background_02', actors: [gest('V12c_trygaeus_presentation_sheet', 26), { ...ON('V12c_theoria_walk_sheet', 40), row: 1, play: true, from: -6, dur: 2600, then: { row: 2, play: true, spd: 1.6 } }, ...[0, 1].map(r => ({ sheet: 'V12c_council_seated_sheet', row: r, col: 3, x: 5 + r * 8.5, b: 18, h: 20, z: 4 }))] },
  mortar: { bg: 'V12a_skene_background_03', actors: [{ src: 'V12b_war_01', x: 16, b: 23, h: 30, id: 'war', cls: 'still' }, { src: 'V12b_mortar', x: 29, b: 22, h: 14, cls: 'still', z: 2 }, { src: 'V12b_kydoimos_01', x: 42, b: 23, h: 24, id: 'kyd' }], run: g => g.mortarAnim() },
  beetle: { bg: 'V12a_skene_background_01', actors: [], run: () => S.frames(BEETLE, { loop: 0 }) },
  parabasis: { bg: 'V15_skene_background_03', actors: [16, 29, 42].map((x, i) => walkIn('V15_chorus_peace_left', x, { sheet: 'V15_chorus_peace_address_sheet', row: 2, play: true, spd: 1.5 }, { dur: 2000 + i * 500, enter36: 'left' })) },
  hyperbolus: { bg: 'V12a_skene_background_02', actors: [gest('V12c_trygaeus_presentation_sheet', 22), walkIn('V15_chorus_peace_left', 38, { sheet: 'V15_chorus_peace_address_sheet', row: 2, play: true, spd: 1.5 }, { enter36: 'right' })] },
  protagoras: { bg: 'V13_skene_background_03', actors: [walkIn('V13a_protagoras_left', 16, { sheet: 'V13a_protagoras_gesture_sheet', row: 2, play: true, spd: 1.6 }, { enter36: 'left' }), gest('V13b_kallias_welcome_sheet', 29), walkIn('V13a_household_servant_left', 42, { sheet: 'V13a_household_servant_invite_sheet', row: 2, play: true, spd: 1.4 }, { dur: 1600 })] },
  flatterers: { bg: 'V13_skene_background_02', actors: [gest('V13b_kallias_welcome_sheet', 12), ...[1, 2, 3].map((k, i) => walkIn('V13b_flatterer_left_0' + k, 22 + i * 9, { sheet: 'V13b_flatterer_bow_sheet_0' + k, row: 1, play: true, spd: 1.8 }, { dur: 1800 + i * 400, door36: 28.6 })), { ...ON('V13b_escort_servant_walk_sheet', 53), row: 1, play: true, h: 23, id: 'escort' }, { ...ON('V13b_acestor_walk_sheet', 47), row: 1, play: true, h: 23, id: 'acestor' }], run: () => { const t = setTimeout(() => { S.move(S.actor('acestor'), 110, 9000); S.move(S.actor('escort'), 116, 9000) }, 2600); return () => clearTimeout(t) } },
  phratores: { bg: 'V14_skene_background_02', actors: [16, 29, 42].map((x, i) => walkIn('V15_chorus_phraters_left', x, { sheet: 'V15_chorus_phraters_address_sheet', row: 2, play: true, spd: 1.5 }, { dur: 2000 + i * 500, enter36: 'left' })) }
};
// v26: значки у ключей — только по смыслу; монеты у «Дома Каллия», треножник у «Хорегии», чаша у «Прихлебателей» убраны [решение ИИ] (вещи теперь в сумке)
const ICON = { crane: 'V07_crane_beetle', bellerophon: 'V07_crane_beetle', oath: 'V07_judge_tablet' };
// v26: сумка (T33): картинки вещей. У команды нет рисунков списка, факела, корзины и мяса — их значки нарисованы ИИ (SVG) [решение ИИ]
const SVG = (b, vb = '0 0 64 64') => `<svg class="sicon" viewBox="${vb}" aria-hidden="true">${b}</svg>`, INK = 'stroke="#3b2410" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const ITEM_IMG = { cup: 'V07_cup', silver: 'V07_silver_coins', tablet: 'V07_judge_tablet', crane: 'V07_crane_beetle', fragment: 'V07_papyrus_fragment', tripod: 'V07_tripod',
  list: SVG(`<path d="M32 4 18 16M32 4l14 12" fill="none" ${INK}/><rect x="11" y="16" width="42" height="42" rx="3" fill="#efe4c8" ${INK}/>${[25, 32, 39, 46].map(y => `<path d="M17 ${y}h${y % 2 ? 24 : 30}" stroke="#6b4a2a" stroke-width="2"/>`).join('')}<circle cx="32" cy="4.5" r="2" fill="#3b2410"/>`),
  torch: SVG(`<path d="M29 30h6l-2 30h-2z" fill="#8b5a2b" ${INK}/><path d="M26 30h12l-1.5-5h-9z" fill="#6b4a2a" ${INK}/><path d="M32 4c6 7 9 11 7 17-1 3-4 4-7 4s-6-1-7-4c-2-6 1-9 4-13 0 4 1 6 3 7 0-4-1-7 0-11z" fill="#e9a23b" ${INK}/><path d="M32 13c3 4 4 7 3 9s-5 2-6 0 1-5 3-9z" fill="#fbe07a"/>`),
  basket: SVG(`<path d="M10 28h44l-6 26H16z" fill="#c9a26a" ${INK}/><path d="M12 36h40M14 44h36M22 28l2 26M32 28v26M42 28l-2 26" stroke="#8b5a2b" stroke-width="1.8"/><path d="M14 28c0-14 36-14 36 0" fill="none" ${INK}/>${[18, 24, 30, 36, 42, 47].map((x, i) => `<ellipse cx="${x}" cy="${24 - (i % 2) * 2}" rx="2.6" ry="1.6" fill="#e8cf7a" stroke="#8b6a2a" stroke-width="1"/>`).join('')}`),
  meat: SVG(`<ellipse cx="32" cy="46" rx="26" ry="9" fill="#d9b98a" ${INK}/><path d="M16 40c0-10 10-16 20-14 9 2 14 8 12 14-2 5-10 7-17 7s-15-2-15-7z" fill="#b5532f" ${INK}/><path d="M24 36c5-4 13-4 18 0" stroke="#f1c9a0" stroke-width="2" fill="none"/>`) };
const ITEM_SVG32 = { ...ITEM_IMG }; Object.assign(ITEM_IMG, { torch: `<img class="img5" src="${S.asset('V05_torch_sprite')}" alt="">`, basket: `<img class="img5" src="${S.asset('V07_barley_basket')}" alt="">`, meat: `<img class="img5" src="${S.asset('V07_meat')}" alt="">` }); // v33-5 (вид: значки): факел, корзина, мясо — картинки с Drive (V05, V07); SVG ИИ — запасом в ITEM_SVG32; у списка картинки нет — SVG
const BAG_SVG = SVG(`<path d="M24 14c-3-5 0-9 8-9s11 4 8 9" fill="none" ${INK}/><path d="M23 15h18c8 6 13 15 12 25-1 9-8 14-21 14S12 49 11 40c-1-10 4-19 12-25z" fill="#c9a26a" ${INK}/><path d="M23 16c5 2.5 13 2.5 18 0" stroke="#8f3f22" stroke-width="2.4" fill="none"/>`);
const PAP = ['V14a_golden_vessel_01', 'V14a_servant_at_threshold_02', 'V14a_food_bowl_03', 'V14a_aulos_04', 'V14a_fist_coin_05']; // порядок обрывков = порядок значков в заказе V14a
const COMEDY = { peace: { author: 'Аристофан', short: '«Мир»' }, kolakes: { author: 'Эвполид', short: '«Льстецы»' }, phratores: { author: 'Левкон', short: '«Фратеры»' } };
// v27 (v27-1): веса сторон судьи вынесены из sides() — по ним же кивает лицо у сумки (nod), итог считается так же
const SIDE_W = { toast: { all: 'phyle', gods: 'oath' }, yard: { honor: 'phyle', turns: 'demos' }, meat: { share: 'demos' }, silver: { loud: 'demos', stand: 'oath' }, youths: { loud: 'demos', stand: 'phyle' }, oath: ['oath', 'phyle', 'demos'], chorus: { smile: 'demos', still: 'oath', away: 'phyle' } };
const plural = (n, [a, b, c]) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c }; // v27 (v27-1): 1 шутка, 2 шутки, 5 шуток
const WHERE = { prologue: 'в прологе', odeon: 'у Одеона в день проагона', choregos: 'во дворе хорега', procession: 'в шествии, у канефоры', agora: 'на агоре', expert: 'у знатока вечером', theatre: 'в театре перед состязанием', guest: 'у гостя с Хиоса' };

export class Game {
  constructor(D) { this.B = D.b; this.K = D.keys; this.AI = D.b._ai || {}; this.WD = D.b.words || {}; this.reset(); W.setOnMove(n => { this.f.node = n; this.save() }) } // где стоит герой — в сохранении
  reset() { this.f = { keys: [], rumors: [], erased: [], guesses: [], guessTried: {}, choices: {}, jokes: {}, vote: null, after: [], transfer: [], rewrite: [], toast: null, oath: null, yard: null, items: [], news: [], ideas: {}, free: '' }; this.phase = 'prologue' } // v26: items — сумка, news — вести, ideas — «вещь → идея», free — «своими словами»
  save() { try { localStorage.setItem(SAVE, JSON.stringify({ phase: this.phase, f: this.f })) } catch { } }
  load() { try { return JSON.parse(localStorage.getItem(SAVE) || 'null') } catch { return null } }
  clearSave() { try { localStorage.removeItem(SAVE) } catch { } }
  btn(w) { return w ? { options: [{ label: w, value: 'next', primary: true }] } : {} } // v27 (v27-1): слово героя (T34, b.json → words) на кнопке вместо «Дальше»

  // ---------- ключи и табличка ----------
  key(id) { return this.K.keys.find(k => k.id === id) }
  rumor(id) { return this.K.rumors.find(r => r.id === id) }
  guess(id) { return this.K.guesses.find(g => g.id === id) }
  // v42-2: выдача без ожидания → пролог может дождаться закрытия окна.
  give(id, quiet = false) { const k = this.key(id); if (!k || this.f.keys.includes(id)) return; const n0 = this.openCount(); this.f.keys.push(id); const d = this.openCount() - n0; // v27 (v27-1): ключ открыл шутку — вспышка «+1 шутка»
    let closed; if (!quiet) { closed = S.keyToast({ ...k, icon: ICON[id], plus: d > 0 && this.AI.jokes_plus ? fmt(plural(d, this.AI.jokes_plus), { n: d }) : '' }); audio.tick(520, 0.08) } this.badge(); return closed }
  /** v27 (v27-1): шутка откроется, если на табличке есть один из её ключей; шутка-догадка — если догадка сложена
   *  или (пока вечер догадок не прошёл) есть оба её ключа. После вечера несложенная догадка уже не откроет шутку. */
  canOpen(j) {
    const f = this.f;
    if (j.guess) { if (f.guesses.includes(j.guess)) return true; if (j.guess in (f.guessTried || {})) return false; const g = this.guess(j.guess); return !!g && g.keys.every(k => f.keys.includes(k)) }
    return (j.keys || []).some(k => f.keys.includes(k));
  }
  openCount() { return (this.K.jokes || []).filter(j => this.canOpen(j)).length }
  /** v27 (v27-1): на табличке — «Шуток откроешь: N из 9» (до голосования) и вопрос из пролога. Подписи — b.json → _ai. */
  tabletExtra() {
    const A = this.AI, f = this.f, J = this.K.jokes || [];
    return { count: A.jokes_count && PH.indexOf(this.phase) < PH.indexOf('vote') ? fmt(A.jokes_count, { n: this.openCount(), all: J.length }) : '',
      ask: f.q && A.prologue_q ? { over: A.prologue_q_over || '', q: A.prologue_q, closed: f.q === 'closed' ? A.prologue_q_closed || '' : '' } : null };
  }
  // v42-2: выдача без ожидания → пролог может дождаться закрытия окна.
  askOpen() { const A = this.AI; if (this.f.q || !A.prologue_q) return; this.f.q = 'open'; this.save(); const closed = S.keyToast({ id: 'q', title: A.prologue_q, reliability: 'вопрос', over: A.prologue_q_toast }); audio.tick(420, 0.06); return closed } // v27 (v27-1)
  // ---------- v27 (v27-1): три лица у сумки — жрец (клятва), земледелец (фила), гражданин с верхних рядов (демос) ----------
  // Кивает тот, к кому склонился поступок (SIDE_W). Без чисел и слов на экране; имена — только для чтения с экрана.
  // Листы — те же, что на собрании (b.json → judge.speakers), кадр «лицом» (ряд 0, колонка 2).
  faces() {
    let box = document.querySelector('.icons.left .faces'); if (box) return box;
    const left = document.querySelector('.icons.left'); if (!left) return null;
    box = document.createElement('div'); box.className = 'faces'; box.hidden = true;
    const SP = this.B.judge?.speakers || {};
    for (const s of ['oath', 'phyle', 'demos']) {
      const P = SP[s]; if (!P?.sheet) continue;
      const d = document.createElement('span'); d.className = 'face ' + s; d.setAttribute('role', 'img'); d.setAttribute('aria-label', P.who || s);
      const h = document.createElement('i'); S.sheetTo(h, P.sheet); S.frame(h, { row: 0, col: 2, rows: +h.dataset.rows, cols: +h.dataset.cols });
      d.appendChild(h); box.appendChild(d);
    }
    left.appendChild(box); return box;
  }
  facesOn() { if (!this.f.faces) { this.f.faces = true; this.save() } this.badge() }
  nod(side) { const n = side && this.faces()?.querySelector('.face.' + side); if (!n) return; this.facesOn(); n.classList.remove('nod'); void n.offsetWidth; n.classList.add('nod'); n.dataset.nods = (+n.dataset.nods || 0) + 1; clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove('nod'), 1900); audio.tick(660, 0.04) }
  /** Все карточки на табличке: ключи, записанные слухи, собранные догадки. */
  cards() {
    const keys = this.f.keys.map(id => this.key(id)).filter(Boolean);
    const rum = this.f.rumors.filter(id => !(this.f.erased || []).includes(id)).map(id => { const r = this.rumor(id); return { id: 'r:' + id, title: r.title || 'Слух', text: r.text, who: r.who, reliability: 'слух' } });
    const gs = this.f.guesses.map(id => { const g = this.guess(id); return { id: 'g:' + id, title: g.title, text: g.right, who: 'твоя догадка', reliability: 'догадка' } });
    return [...keys, ...rum, ...gs];
  }
  badge() {
    const cnt = (n, v) => { const b = document.querySelector(`.icons.left .icon:nth-child(${n})`); if (!b) return; let c = b.querySelector('.cnt'); if (!c) { c = document.createElement('span'); c.className = 'cnt'; b.appendChild(c) } c.textContent = v; c.hidden = !v };
    const f = this.f; cnt(2, this.cards().length + (f.news || []).length); cnt(3, (f.items || []).length); // v26: вести — на табличке; вещи — в сумке
    const fb = this.faces(); if (fb) fb.hidden = !f.faces; // v27 (v27-1): лица у сумки — с возлияния у статуй
  }
  showTablet() { this.paused = true; const p = S.tabletView({ cards: [...this.f.keys.map(id => this.key(id)).filter(Boolean), ...this.cards().filter(c => c.reliability === 'слух')], guesses: this.cards().filter(c => c.reliability === 'догадка'), news: (this.f.news || []).map(n => this.newsCard(n)).filter(Boolean), ...this.tabletExtra(), note: 'Цвет полоски — насколько можно верить: зелёный — надёжно, жёлтый — вероятно, серый — игровая рамка, красный — слух, синий — весть.' }).then(() => { this.paused = false }); if (this._onTablet) { this._tabletClosed = p; this._onTablet('tablet') } return p } // v25: пролог ждёт, пока табличку откроют и закроют

  // ---------- v26: сумка (T33) и вести ----------
  item(id) { return this.B.bag?.items?.[id] }
  itemHtml(id, label = true) { const I = this.item(id) || {}, im = ITEM_IMG[id] || ''; return `<div class="thing">${im.startsWith('<') ? im : `<img src="${S.asset(im)}" alt="">`}${label ? `<span>${esc(I.name || id)}</span>` : ''}</div>` }
  showBag() { const B = this.B.bag || {}; this.paused = true; return S.bagView({ title: B.title || 'Сумка', sub: B.sub || '', empty: B.empty || '', items: (this.f.items || []).map(id => ({ html: this.itemHtml(id, false), text: this.item(id)?.text || '' })) }).then(() => { this.paused = false }) }
  // v33-5: take, throwBarley, barley, orderLot — переопределены в src/vid5.js (здесь — запасом)
  /** Взять вещь в сумку — действием: перетащить вещь в сумку (или нажать вещь, потом сумку). Строка «В сумку: …» — T33 команды. */
  async take(id, { x = 62, y = 58, w = 12, over = 'Сумка' } = {}) {
    const I = this.item(id); if (!I || (this.f.items || []).includes(id)) return;
    S.hideTalk();
    await S.dragTo({ cls: 'take', head: { over, text: esc(I.text), hint: 'Перетащи вещь в сумку — или нажми вещь, потом сумку.' }, items: [{ id, x, y, w, cls: 'thing', html: this.itemHtml(id) }], targets: [{ id: 'bag', x: 17, y: 72, w: 15, h: 30, cls: 'bag', label: 'Сумка', html: BAG_SVG }], notimer: true }); // v41: награда, не выбор — без полосы
    (this.f.items = this.f.items || []).push(id); audio.tick(440, 0.08); this.badge(); this.save();
    const b = document.querySelector('.icons.left .icon:nth-child(3)'); if (b) { b.classList.remove('got'); void b.offsetWidth; b.classList.add('got') }
  }
  newsCard(id) { const N = this.B.widow?.news?.[id]; return N ? { id: 'n:' + id, title: N.title, text: N.text, who: N.who, reliability: 'весть' } : null }
  // v42-2: выдача без ожидания → пролог может дождаться закрытия окна.
  giveNews(id) { const f = this.f; f.news = f.news || []; if (f.news.includes(id) || !this.newsCard(id)) return; f.news.push(id); const closed = S.keyToast({ ...this.newsCard(id), over: 'Весть' }); audio.tick(600, 0.08); this.badge(); this.save(); return closed }
  /** Положить весть на собеседника справа (как ключ гостю). Возвращает id вести (без «n:») или null — «cancel». */
  async newsTo({ over, who, q, to, cancel }) {
    S.hideTalk(); const cs = (this.f.news || []).map(n => this.newsCard(n)).filter(Boolean);
    const r = await S.dragTo({ cls: 'news', head: { pos: 'left', over, who, text: esc(q), hint: cs.length ? 'Что передать? Перетащи весть на собеседника — или нажми весть, потом собеседника.' : 'Передать нечего.' },
      items: cs.map(c => ({ id: c.id, html: S.cardHtml(c), title: [c.title, c.text].join(': ') })), targets: [{ id: 'npc', x: 90, y: 60, w: 18, h: 42, cls: 'npc', label: to }], cancel });
    return r ? r.item.slice(2) : null;
  }

  // ---------- помощники ----------
  /** Разговор на улице — поверх карты: герой крупно слева, собеседник (лист) справа. */
  street(sheet) { if (this._sp === sheet && document.querySelector('.bd.over')) return; this._sp = sheet; S.backdrop(null, [HERO, ...(sheet ? [R(sheet, 91.5)] : [])], { over: true }) }
  async say(sheet, who, text, o = {}) { if (sheet) W.talkTo(sheet); this.street(sheet); return this.line(who, text, o) }
  // v25: ответ ключом — положить карточку с таблички на собеседника справа (как ключ на шутку), а не выбрать в окне. Возвращает id или null.
  async keyTo({ over, who, q, to, cancel }) {
    S.hideTalk(); const cs = this.cards();
    // v42-6: ожидание сразу → сначала добавить стрелки к ряду ключей.
    const answer = S.dragTo({ cls: 'npc', head: { pos: 'left', over, who, text: esc(q), hint: cs.length ? 'Перетащи ключ на собеседника — или нажми ключ, потом собеседника.' : 'На табличке пусто — ответить нечем.' },
      items: cs.map(c => ({ id: c.id, html: S.cardHtml(c), title: [c.title, c.text].filter(Boolean).join(': ') })), targets: [{ id: 'npc', x: 90, y: 60, w: 18, h: 42, cls: 'npc', label: to }], cancel });
    this.keyRow42();
    const r = await answer;
    return r ? r.item : null;
  }
  // v25: разбор — карточки-перевёртыши (лицо — что было у тебя, оборот — как на самом деле), переворачиваются нажатием; «Дальше» — сразу
  async flipPlaque({ over, title = '', pre = '', post = '', cards, cols = 3 }) {
    const html = `${pre}<div class="flips" style="--fc:${cols}">${cards.map(c => `<div class="flip ${c.cls || ''}" role="button" tabindex="0"><div class="fr">${c.front}<small>нажми — перевернуть</small></div><div class="bk">${c.back}</div></div>`).join('')}</div>${post}`;
    const done = ui.plaque({ over, title, html, buttons: [{ label: 'Дальше', primary: true }], side: 'center', wide: true });
    document.querySelectorAll('#ui .plaque .flip').forEach(n => { const t = () => { n.classList.toggle('on'); audio.tick(260, 0.05) }; n.onclick = t; n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t() } } });
    return done;
  }
  /** Цель на карте: герой идёт по дорожке к выбранной метке. */
  async dawn(text, setup) { // v19: затемнение «Наутро…» вместо прыжка в день
    S.hideTalk(); const st = document.getElementById('stage'), f = document.createElement('div');
    f.className = 'fadeblk'; f.innerHTML = `<span>${esc(text)}</span>`; st.insertBefore(f, document.getElementById('ui'));
    await sleep(40); f.classList.add('on'); await sleep(1000); setup?.(); await sleep(1500); f.classList.remove('on'); await sleep(950); f.remove();
  }
  async walkGoal(o) { S.hideTalk(); this._sp = undefined; S.backdrop(null, [], { over: true }); const v = await W.goal(o); W.greet(); return v } // пришёл — стоящие рядом поворачиваются к герою
  /** Открыть карту там, где герой стоит сейчас (после сцены — там же, куда пришёл); def — только для продолжения сохранения. */
  map(tint, def) { return W.open({ at: W.here() ? null : (this.f.node || def), tint }) }
  /** Реплика с разбором тега источника вида «[V в.] текст». */
  note(s) { const m = String(s || '').match(/^\[([^\]]+)\]\s*(.*)$/s); return m ? { tag: m[1], note: m[2] } : { tag: '', note: s || '' } }
  async line(who, text, o = {}) { who = who ? who[0].toUpperCase() + who.slice(1) : ''; return S.talk({ who, text: esc(text), ...o }) }
  async lines(arr) { for (const p of arr) await this.line(p.who, p.text) }
  laugh(strength = 1, arms = false) {
    audio.laugh(strength, 1);
    document.querySelectorAll('.actor.aud').forEach((a, i) => setTimeout(() => {
      a.classList.remove('jump'); void a.offsetWidth; a.classList.add('jump');
      if (arms && a.classList.contains('m')) { const bg = a.style.backgroundImage, ar = a.style.aspectRatio; S.sheetTo(a, 'V12d_barley_reaction_sheet'); setTimeout(() => { if (a.isConnected) { a.style.backgroundImage = bg; a.style.aspectRatio = ar } }, 1800) } // v33-3 (вид: люди): с листом меняется и соотношение клетки — фигуры не сжимаются (ляпы 9.4)
    }, i * 60));
  }
  /** Ступка Войны (V12b): замах → бросок → продукт в ступку ×4 → «пестик!» → руки в боки. */
  mortarAnim() {
    let on = true; const war = () => S.actor('war'), kyd = () => S.actor('kyd');
    const pic = (n, f) => { const w = n(); if (w) w.src = S.asset(f) };
    (async () => {
      while (on) {
        for (const food of ['V12b_leek', 'V12b_garlic', 'V12b_cheese', 'V12b_honey_pot']) {
          pic(war, 'V12b_war_01'); const f = S.addActor({ src: food, x: 20, b: 46, h: 7, cls: 'still go' }); await sleepS(700); if (!on) { f.remove(); break }
          pic(war, 'V12b_war_02'); f.style.left = '29%'; f.style.bottom = '30%'; f.style.transition = 'left .6s ease-in, bottom .6s ease-in, opacity .3s .5s'; f.style.opacity = 0; audio.tick(200, 0.06);
          await sleepS(900); f.remove(); if (!on) break;
        }
        if (!on) break;
        pic(war, 'V12b_war_03'); pic(kyd, 'V12b_kydoimos_02'); await sleepS(2200); if (!on) break;
        pic(war, 'V12b_war_04'); await sleepS(1800); pic(kyd, 'V12b_kydoimos_01');
      }
    })();
    return () => { on = false };
  }
  /** Утро: «воспоминание соседа» (заказ V16) — два кадра в одной картинке поверх приглушённого фона:
   *  слева трагический герой всерьёз висит на нарисованном кране скены, справа пляшут сатиры. */
  morningTragedy() {
    S.backdrop('V16_skene_background_01', [], { tint: 'evening' });
    S.memory([
      { x: 6, y: 4, w: 42, h: 46, bg: 'V16_skene_background_01', tilt: -1.5, label: 'Утром — трагедия: герой на кране, всерьёз', actors: [{ rope: true, x: 43.2, b: 70, h: 9 }, { src: 'V16_tragic_hero', x: 43.2, b: 38, h: 33, cls: 'hang' }] },
      { x: 52, y: 4, w: 42, h: 46, bg: 'V16_skene_background_03', tilt: 1.5, label: 'Потом — сатиры пляшут', actors: [{ sheet: 'V16_satyr_dance_sheet_01', x: 32, b: 21, h: 50, row: 2, play: true, spd: 1.1 }, { sheet: 'V16_satyr_dance_sheet_02', x: 68, b: 21, h: 50, row: 1, play: true, spd: 1.3 }] } // v42: сатиры перед помостом → на настиле
    ]);
    return () => { };
  }

  // ---------- меню ----------
  async menu() {
    ui.clear(); S.hideTalk(); S.backdrop('theatre_acropolis_view', []);
    const saved = this.load(), M = this.B.menu;
    const m = document.createElement('div'); m.className = 'menu';
    m.innerHTML = `<div class="box"><div class="over">${esc(M.subtitle)}</div><h1>${esc(M.title)}</h1><div class="meander"></div>${M.about.map(a => `<p>${esc(a)}</p>`).join('')}<p><b>Смеётся тот, кто понял.</b> На празднике собирай ключи — что узнал и от кого. В театре клади их на шутки. Не всем слухам можно верить.</p><div class="list" id="mb"></div><p class="soft">Мышь или касание. Около 25 минут.</p><p class="soft">Строки комедий — пересказ. Новые тексты сверены с источниками, эксперт ещё не проверял.</p></div>`; // v34 (люди и портреты): убрана фраза «Сделано с ИИ (Claude) по материалам команды.» (Злата 16.12)
    document.getElementById('ui').appendChild(m);
    const mb = m.querySelector('#mb');
    const choice = await new Promise(res => {
      const b = document.createElement('button'); b.className = 'btn primary'; b.textContent = 'Начать'; b.onclick = () => res('new'); mb.appendChild(b);
      if (saved && saved.phase && saved.phase !== 'prologue' && saved.phase !== 'debrief') { const c = document.createElement('button'); c.className = 'btn'; c.textContent = `Продолжить — ${PH_NAME[saved.phase] || saved.phase}`; c.onclick = () => res('cont'); mb.appendChild(c) }
    });
    m.remove(); audio.start();
    if (choice === 'cont') { this.f = saved.f; this.badge(); return this.runFrom(saved.phase) }
    this.reset(); this.clearSave(); this.badge(); return this.runFrom('prologue');
  }
  async runFrom(p) {
    const steps = { prologue: () => this.pPrologue(), day1: () => this.pDay1(), day2: () => this.pDay2(), evening: () => this.pEvening(), guesses: () => this.pGuesses(), lot: () => this.pLot(), c1: () => this.pComedy('peace', 0), c2: () => this.pComedy('kolakes', 1), c3: () => this.pPhratores(), vote: () => this.pVote(), debrief: () => this.pDebrief() };
    Object.assign(steps, { dith: () => this.pDith(), brk: () => this.pBreak() }); // v29 (волна 3)
    for (let i = PH.indexOf(p); i < PH.length; i++) { this.phase = PH[i]; this.save(); await steps[PH[i]](); S.hideTalk(); ui.clear() }
  }

  // ---------- 0. Пролог: жук, хохот ----------
  async pPrologue() {
    const P = this.K.prologue || [];
    // готовые кадры V12a: жук у левой двери → в воздухе → у стрелы крана; дочь у правой двери.
    // Окно реплики — слева: дочь (x ≈ 70 %) и полёт (выше 40 %) видны; первый кадр — без окна.
    S.backdrop(STAGES.beetle.bg, AUD_R);
    const stop = S.frames(BEETLE, { loop: 1 });
    await sleep(2600); this.laugh(1.2);
    const PW = { 1: this.WD.rumor, 3: this.WD.road }; // v27 (v27-1): T34 «Слушаю» на «Слыхал?», «Иду» (строки 488–489)
    for (let i = 0; i < P.length; i++) { await S.talk({ over: i === 0 ? 'Пролог' : '', who: P[i].who || '', text: esc(P[i].text || P[i]), pos: 'left', ...this.btn(PW[i]) }); if (i === 0) this.laugh(0.8); if (i === 1) { S.hideTalk(); await this.askOpen() } } // v42-2: вопрос поверх реплики → отдельный шаг
    stop(); S.hideTalk();
    S.backdrop('theatre_acropolis_view', [HERO]);
    // panorama[1] (Клеон и Брасид погибли) уже сказан в прологе — не повторяем
    await this.line('', this.B.panorama[0], { over: 'Афины' });
    S.hideTalk(); // v42-2: перекрывающиеся реплики и ключи → по одному до нажатия
    for (const id of ['cleon', 'brasidas', 'crane']) await this.give(id);
    // v25: вместо кнопки «Посмотреть табличку» — сама табличка слева вверху зовёт нажать на неё; открыл и закрыл — дальше («Дальше» — запасная)
    const ic = document.querySelector('.icons.left .icon:nth-child(2)'); ic?.classList.add('call');
    const tv = await Promise.race([this.line('', 'Ключи — то, что ты узнал, и от кого. Они на восковой табличке: она мигает слева вверху — нажми на неё. Ключи пригодятся в театре.'), new Promise(r => { this._onTablet = r })]);
    ic?.classList.remove('call'); this._onTablet = null;
    if (tv === 'tablet') { S.hideTalk(); await this._tabletClosed }
    // фила и список кандидатов
    const Ph = this.B.phyle;
    // бродилка: от ворот по дорожке к статуям героев, где собирается фила
    W.open({ at: 'gate', tint: 'morning' }); W.clearNpcs();
    // фила ждёт полукругом у статуй героев (место героя — узел statues)
    // v20: полукруг шире и ниже — говорящий стоит сбоку от героя, разговор виден в профиль, а не со спины
    // v33-3 (вид: люди): кто говорит вдвоём, тот и стоит рядом — земледелец с гончаром слева, старший и хорег справа (решение ИИ, на проверку)
    W.sprite('farmer', { sheet: 'V01_farmer_walk_sheet', at: [1003, 259], face: 'right' });
    W.sprite('potter', { sheet: 'V01_potter_walk_sheet', at: [996, 271], face: 'right' });
    W.sprite('elder', { sheet: 'V03c_tribal_elder_walk_sheet', at: [1047, 249], face: 'left' });
    W.sprite('choregos', { sheet: 'V02_choregos_walk_sheet', at: [1060, 263], face: 'left' });
    if (this.B.widow) W.sprite('widow', { sheet: WIDOW, at: [1092, 248], face: 'back' }); // v21: у статуи Ойнея читает список
    W.sprite('amb1', { sheet: 'V09b_carrier_sack_sheet', at: 'agoraE' }); W.stroll('amb1', ['agoraE', 'agora', 'agoraW'], { pause: 2500 }); // живой фон
    await this.walkGoal({ over: 'Утро · Афины', text: 'Твоя фила собирается у статуй героев, давших имена филам. Иди к своим.', targets: [this.toGroup34(['elder', 'farmer', 'potter', 'choregos'], 'Статуи героев', 'сбор филы', { as: 'phyle' })] }); // v34 (люди и портреты): «Группы у мест» — одна цель на всю кучку своих, герой встаёт среди них // v33-3: было — метка на старшем
    W.faceTo('hero', 'elder');
    // v42-3: окно → облачко у говорящего
    await this.own42('elder', 'Старший филы', Ph.elder, this.btn(Ph.answer || this.WD.answer)); // v27 (v27-1): ответ героя «Из Фрии» — словом на кнопке (T34, строка 491), подпись «Ты: …» больше не нужна
    // v34 (люди и портреты): дальше все из кучки говорят по очереди, подходить к каждому не нужно (было v33-3: meet3 к земледельцу и к хорегу)
    // v42-3: пара → по одному на карте
    await this.own42('farmer', 'Земледелец из Ахарн', Ph.farmer);
    await this.own42('potter', 'Гончар из Бутад', Ph.potter);
    // v42-3: окно → облачко у говорящего
    await this.own42('choregos', 'Хорег из Лакиад', Ph.choregos, this.note(Ph.note));
    await this.demesScheme(); // v29 (волна 3): T03 — схема «город / побережье / равнина»
    await this.libation(); // v26: T04 — возлияние со здравицей у статуй героев (строки 32–39), чаша в сумку
    const C = this.K.candidates;
    if (C) await this.say(null, C.who || '', C.text, this.note(C.note));
    // v21: T07 — вдова из Ахарн у статуи Ойнея (строки таблицы 54–58). Статуи героев стоят на агоре, поэтому
    // фраза земледельца на церемонии («Его мать ты встретил на агоре») верна в обеих ветках дня шествия.
    const Wd = this.B.widow; if (!Wd) return;
    await this.walkGoal({ over: 'Утро · Афины', text: 'У статуи Ойнея, героя вашей филы, женщина в тёмном плаще читает список. Подойди к ней.', targets: [this.toPerson3('widow', 'Женщина у статуи Ойнея', '', { as: 'w' })] }); // v33-3: метка на ней, оба лицом друг к другу
    await this.sayPair31(WIDOW, ['Вдова из Ахарн', Wd.t07[0]], ['Вдова из Ахарн', Wd.t07[1]], this.note(Wd.t07_note)); // v31 (волна 4, 4.1): две реплики на экран
    await this.say(WIDOW, 'Вдова из Ахарн', Wd.t07[2], this.btn(this.WD.widow)); // v27 (v27-1): снова «Найду» — слово на кнопке (T34, строка 493)
    this.f.widow = true; this.save(); // ключ вдове не даётся: в материалах не решено [не подтверждено]
    S.hideTalk(); await this.giveNews('ask'); // v42-2: пауза → ждём закрытия вести. // v26: просьба вдовы — весть (решение Златы 15.12 «вестями, если это достоверно»)
    await this.take('list', { over: 'Утро · у статуи Ойнея' }); // v26: T33.list (строка 60 «Получение»)
  }

  // v26: T04 — возлияние со здравицей (строки 32–39). Выбор не кнопкой, а действием: куда обращаешь чашу —
  // к статуям героев («Дионису и Ойнею»), к своим («За Ойнеиду — во всём!») или молча к земле у ног [решение ИИ: как взгляд в клятве T15].
  // Сцена — агора со статуями героев (справа вверху), фила стоит на площади, старший — крупно справа.
  async libation() {
    const L = this.B.libation; if (!L) return;
    await this.facesOn(); // v42-2: подсказка вместе с репликой → перед ней. // v27 (v27-1): с первого поступка у сумки — три лица
    S.hideTalk(); this._sp = undefined;
    // v42-3: спиной → лицом к герою
    S.backdrop('map_agora', [HERO, far('V01_farmer_walk_sheet', 52, 34, 20, { row: 0, col: 0, flip: true, id: 'farmer' }), far('V01_potter_walk_sheet', 60, 34, 20, { row: 0, col: 0, flip: true, id: 'potter' }), far('V02_choregos_walk_sheet', 68, 34, 20, { row: 0, col: 0, flip: true, id: 'choregos' }), R('V03c_tribal_elder_walk_sheet', 91.5, 46, { id: 'elder' })], { dim: 1 });
    // v42-3: окно → облачко у говорящего
    await this.own42('elder', 'Старший филы', L.elder, { over: 'Утро · у статуй героев', pos: 'left' });
    S.hideTalk();
    const r = await S.dragTo({ cls: 'cup', head: { pos: 'left', over: 'Утро · у статуй героев', text: esc('Старший возлил и передал чашу тебе.'), hint: 'Куда обратишь чашу? Перетащи её — или нажми чашу, потом место.' }, // текст задания — ИИ
      items: [{ id: 'cup', x: 24, y: 62, w: 9, cls: 'thing', html: `<div class="thing"><img src="${S.asset('V07_cup')}" alt=""><span>Чаша</span></div>` }],
      targets: [{ id: 'gods', x: 72, y: 22, w: 22, h: 26, label: L.options.gods }, { id: 'all', x: 60, y: 58, w: 26, h: 26, label: L.options.all }, { id: 'silent', x: 30, y: 88, w: 16, h: 14, label: L.options.silent }], miss: { item: 'cup', target: 'silent' } }); // v41: не успел — молча
    const t = r.target; this.f.toast = t; this.save(); this.nod(SIDE_W.toast[t]); // v27 (v27-1)
    if (t === 'all') await ui.notice(esc(`Ты: «${L.options.all}»`), 2600); // v41: ждёт нажатия
    // v35 (сессия 5, 21-й скрин Златы — «герой просто поменялся после чаши, так быть не должно»): сцену не перестраиваем — старший остаётся справа,
    // свои — в той же кучке; отвечает тот, кто стоит в кучке (облачко — к нему). Было: this.libSpeaker3?.(who) — крупно справа вставал отвечающий (ляпы 7.1).
    // v42-3: окно → облачко у говорящего
    const [who, text] = L.react[t]; await this.own42({ all: 'farmer', gods: 'choregos', silent: 'elder' }[t], who, text, { pos: 'left' });
    await this.line('', 'Чаша обходит своих и возвращается к тебе.', { pos: 'left' }); // подпись — ИИ
    await this.take('cup', { over: 'Утро · у статуй героев', x: 36, y: 56 }); // T33.cup (строка 39) // v26: x/y — чаша не на головах филы; «статуи» — не на старшем справа
    this._sp = undefined; S.backdrop(null, [], { over: true });
  }

  // v26: T10 — жертва и доля мяса (строки 80–87). Действие: блюдо передать соседу, взять себе кусок получше или «Отказаться» (кнопка).
  // Отклики — земледелец / гончар / хорег, говорящий встаёт справа. Как делили мясо, в исследовании команды не разобрано (вопрос к Наталье, строка 82) — метка.
  // Доля в сумку — только если взял [решение ИИ].
  async meatShare() {
    const M = this.B.meat; if (!M) return;
    S.hideTalk(); this._sp = undefined;
    // v42-3: безымянная фигура → сосед
    const set = right => S.backdrop('map_temple', [HERO, far('V06_priest_walk_sheet', 40, 30, 14, { row: 2 }), R(right, 91.5, 46, { id: 'neighbor' })], { dim: 1 });
    set('V01_farmer_walk_sheet');
    const r = await S.dragTo({ cls: 'meat', head: { over: 'Шествие · после жертвы', who: 'Жрец Диониса', text: esc(M.priest), tag: 'не подтверждено', note: 'Как делили мясо после жертвы, в исследовании команды не разобрано.', hint: 'Возьми свою долю: передай блюдо соседу или оставь себе кусок получше. Перетащи блюдо — или нажми его, потом соседа или себя.' }, // подсказка — ИИ
      items: [{ id: 'meat', x: 50, y: 58, w: 10, cls: 'thing', html: `<div class="thing">${ITEM_IMG.meat}<span>Блюдо с мясом</span></div>` }], // подпись блюда — ИИ
      targets: [{ id: 'share', x: 90, y: 60, w: 18, h: 42, cls: 'npc', label: M.options.share }, { id: 'best', x: 9, y: 60, w: 16, h: 44, label: M.options.best }], cancel: M.options.cancel });
    const t = r ? r.target : 'cancel'; this.f.choices.meat = t; this.save(); this.nod(SIDE_W.meat[t]); // v27 (v27-1)
    const [who, text] = M.react[t];
    if (t !== 'share') set(t === 'best' ? 'V01_potter_walk_sheet' : 'V02_choregos_walk_sheet');
    // v42-3: окно → облачко у говорящего
    await this.own42('neighbor', who, text, { pos: 'left' });
    if (t === 'share' && M.share_cap) await this.line('', M.share_cap, { pos: 'left' });
    if (t !== 'cancel') await this.take('meat', { over: 'Шествие · после жертвы' }); // T33.meat (строка 87)
  }

  // v26: T12 — места в театре (строки 93–96). Найти, где сидят свои: нажать место на скамьях. Неверное место — короткий пересказ справки T12.3 [ИИ].
  // Места — по сетке фона theatre_acropolis_view (скамьи слева, орхестра с алтарём в середине); земледелец машет со своих скамей.
  async seats() {
    const T = this.B.theatre; if (!T) return;
    S.hideTalk(); this._sp = undefined;
    // v42-3: безымянная фигура → земледелец
    S.backdrop('theatre_acropolis_view', [far('V01_farmer_walk_sheet', 30, 14, 15, { row: 0, col: 2, id: 'farmer' })]); // v33-3 (вид: люди): стоит лицом, а не «идёт на месте» (ляпы 11.3) — кадра «машет» в листе нет // v26 (v26-5): выше — подпись места не закрывает земледельца
    await S.spots({ cls: 'seats', head: { pos: 'right', over: 'Театр Диониса · перед состязанием', text: 'Где сядешь? Найди на склоне своих.', hint: 'Нажми место на скамьях.' }, // задание — ИИ
      check: id => id === 'own' || ({ front: 'Не сюда: в первом ряду сидит жрец Диониса.', council: 'Не сюда: у Совета свой сектор.' }[id]), spots: [ // пересказ T12.3 — ИИ
        { id: 'front', x: 25, y: 69, w: 24, h: 7, label: 'Первый ряд' }, /* v26 (v26-6): y 70 → 69 — рамка не заходит на «Где машет земледелец» */ { id: 'council', x: 16, y: 49, w: 20, h: 11, label: 'Сектор Совета' }, { id: 'own', x: 30, y: 81.5, w: 20, h: 17, cls: 'lbot', label: this.B._ai_vid3?.seats_label || 'Где земледелец' }] }); /* v33-3: в текстах сцены он не машет — метка «Где земледелец» (Злата 16.12: «если в текстах — машет, оставить, иначе заменить») */
    // v42-3: окно → облачко у говорящего
    await this.own42('farmer', 'Земледелец из Ахарн', T.farmer, { pos: 'right', ...this.note(T.note1) });
    for (const n of [T.note2, T.note3].filter(Boolean)) { const m = this.note(n); await S.talk({ over: 'Справка', text: `${m.tag ? `<span class="badge">${esc(m.tag)}</span> ` : ''}${esc(m.note)}`, pos: 'right' }) }
  }

  // ---------- 1. День проагона: Одеон или двор хорега ----------
  async pDay1() {
    this.map('', 'statues'); W.clearNpcs();
    W.sprite('herald', { sheet: HERALD, at: [755, 335], face: 'front' });      // у ступеней Одеона, в середине (v24: на мостовой, не на ступенях)
    W.sprite('choregos', { sheet: 'V02_choregos_walk_sheet', at: N_YARD, face: 'front' });     // у ворот своего двора
    W.sprite('amb1', { sheet: 'V09d_citizen_woman_walk_sheet', at: 'agora' }); W.stroll('amb1', ['agora', 'agoraE', 'ae2'], { pause: 2200 });
    // v26: T02.4 (строки 21–22) — хорег зовёт во двор до развилки [решение ИИ: в плане — с проагона; здесь — до выбора, чтобы сохранить развилку из дизайна v2 Златы 12.12]
    const Y0 = this.B.yard;
    // v33-3 (вид: люди): не зовёт издалека — приглашение звучит, когда герой подошёл к нему у ворот (ниже, в ветке «двор»)
    const v = await this.walkGoal({ over: 'День первый · 8 элафеболиона', text: Y0?.invite ? this.B._ai_vid3?.day1_text || 'Хорег зовёт во двор, а у Одеона поэты показывают, что поставят. На оба места не успеть. Что узнаешь там, пригодится в театре.' : 'Куда пойти? На оба места не успеть. Что узнаешь там, пригодится в театре.', targets: [ // v26: текст задания — ИИ
      { id: 'odeon', node: 'odeon', p: [755, 335], label: 'Одеон', sub: 'поэты показывают, что поставят' }, // v33-3: метка — на глашатае, герой встаёт прямо перед ним
      { ...this.toPerson3('choregos', '', '', { gap: 13 }), label: 'Двор хорега', sub: Y0?.invite_btn ? `«${Y0.invite_btn}» — хор Ойнеиды собирается` : 'хор Ойнеиды на репетиции' },
      { id: 'agora', node: 'agora', label: 'Агора', sub: 'завтра', locked: true }] });
    this.f.choices.day1 = v; this.save();
    if (v === 'odeon') {
      // v23: проагон — на карте (замечание Златы 14.12 «всё ещё в основном текст и кнопки»): поэты стоят на площадке перед Одеоном,
      // рядом с каждым — фигура его хора (Ц8: подпись команды «рядом с каждым поэтом стоят его актёры и хор»). Герой сам подходит,
      // к кому хочет; ключ «Беллерофонт» — только у знатока трагедий («заметил сам», сверка §3.5). «Уйти» — после двух подходов (решение ИИ).
      const O = this.B.odeon, OD = this.K.places?.odeon || [];
      const PO = [
        { id: 'aristophanes', name: 'Аристофан', c: 'peace', sheet: 'V01_aristophanes_walk_sheet', at: [739, 342], ch: 'V15_chorus_peace_address_sheet', cat: [744, 335], node: 'od_ar' },
        { id: 'eupolis', name: 'Эвполид', c: 'kolakes', sheet: 'V01_eupolis_walk_sheet', at: [761, 344], ch: 'V15_chorus_flatterers_address_sheet', cat: [767, 336], node: 'od_eu' },
        { id: 'leucon', name: 'Левкон', c: 'phratores', sheet: 'V01_leucon_walk_sheet', at: [779, 343], ch: 'V15_chorus_phraters_address_sheet', cat: [783, 333], node: 'od_le' }];
      PO.forEach(p => { W.sprite('ch_' + p.id, { sheet: p.ch, at: p.cat, face: 'front' }); W.sprite(p.id, { sheet: p.sheet, at: p.at, face: 'front' }) });
      W.sprite('tragic', { sheet: TRAGIC, at: [778, 360], face: 'left' }); // v24: в стороне, у дороги (не у прилавка)
      W.closeUp(6.4); // v24: камера ближе на время проагона — фигуры крупнее
      W.faceTo('hero', 'herald'); W.faceTo('herald', 'hero'); // v33-3: подошёл к глашатаю — лицом друг к другу
      await this.say(HERALD, 'Глашатай', O.herald, this.note(O.notes[1]));
      await this.say(null, '', O.caption, { tag: 'возможно', note: 'Игровая сцена: что на проагоне выходили и комики, источники не сообщают.' });
      const seen = new Set();
      for (; ;) {
        const T = PO.filter(p => !seen.has(p.id)).map(p => ({ id: p.id, node: p.node, label: p.name, sub: COMEDY[p.c].short }));
        if (!seen.has('tragic')) T.push({ id: 'tragic', node: 'od_ex', label: 'Знаток трагедий', sub: 'стоит в стороне' });
        if (!T.length) break;
        if (seen.size >= 2) T.push({ id: 'leave', node: 'a5', label: 'Уйти', sub: 'хватит на сегодня' });
        // тексты задания — ИИ
        const t = await this.walkGoal({ over: 'День первый · проагон в Одеоне', text: seen.size ? 'Кого ещё послушать?' : 'Поэты стоят перед Одеоном, рядом с каждым — его хор. Подойди к тому, кого хочешь услышать. Знаток трагедий стоит в стороне.', targets: T });
        if (t === 'leave') break;
        seen.add(t);
        if (t === 'tragic') { await this.say(TRAGIC, 'Знаток трагедий', OD[1]?.text || ''); S.hideTalk(); await this.give('bellerophon'); continue } // v42-6: задание поверх ключа → после закрытия
        const p = PO.find(q => q.id === t);
        this.street(HERALD); W.faceTo('hero', p.id); W.faceTo(p.id, 'hero'); // глашатай называет поэта, к которому ты подошёл (T02.2)
        await this.line('Глашатай', O.poets[p.id], p.id === 'leucon' ? this.note(O.notes[0]) : {});
        if (p.id === 'aristophanes' && OD[2]) { W.sprite('neighbor', { sheet: NEIGHBOR, at: [750, 355], face: 'left' }); await this.say(NEIGHBOR, 'Сосед', OD[2].text) } // v24: у соседа есть фигура (лист метека — решение ИИ)
      }
      W.remove('neighbor'); W.closeUp(); // v24: камера — обратно к обычному масштабу
    } else {
      const Y = this.B.yard;
      // v42-3: окно → облачко у говорящего
      if (Y0?.invite) { await this.own42('choregos', 'Хорег из Лакиад', Y0.invite, { over: 'День первый · 8 элафеболиона' }); S.hideTalk(); this._sp = undefined } // v33-3: приглашение — когда подошёл
      // v42-3: безымянная фигура → хозяин
      S.backdrop('map_yard', [HERO, far('V02_chorus_teacher_gesture_sheet', 33.5, 46.5, 9.6, { row: 2, play: true, spd: 1.8 }), YARD_CIRCLE, far('V02_aulet_play_sheet', 55.5, 43, 9.7, { row: 2, play: true, spd: 1 }), far('V06a_kanephoros_walk_sheet', 58, 47.5, 9.2), { src: 'V02_choregos', id: 'host', x: 92, b: 2, h: 48 }], { dim: 2 }); // v24: все на полу двора (b 40–50, x 26–60), в масштабе колонн портика; не на ступенях и не у стены с гербом // v23 (Ц7): дочь-канефора с корзиной — во дворе, о ней говорит хорег
      // v42-3: пара → по одному
      for (const text of Y.choregos.slice(0, 2)) await this.own42('host', 'Хорег из Лакиад', text);
      // v26: вместо кнопок — мешочек серебра (V07) положить туда, куда, по-твоему, ему идти: хору, соседу в его черёд или себе.
      // Это метафора ответа на вопрос хорега [решение ИИ]; подписи мест — варианты команды (T05, строки 43–47).
      S.hideTalk();
      const yo = await S.dragTo({ cls: 'coins', head: { pos: 'left', who: 'Хорег из Лакиад', text: esc('А ты бы как рассудил?'), hint: 'Куда, по-твоему, идти серебру хорега? Перетащи мешочек — или нажми его, потом место.' },
        items: [{ id: 'coins', x: 66, y: 64, w: 9, cls: 'thing', html: `<div class="thing"><img src="${S.asset('V07_silver_coins')}" alt=""><span>Серебро хорега</span></div>` }],
        targets: [{ id: 'honor', x: 44, y: 52, w: 19, h: 22, label: Y.options.honor }, { id: 'turns', x: 79, y: 33, w: 20, h: 18, label: Y.options.turns }, { id: 'self', x: 9, y: 72, w: 15, h: 44, label: Y.options.self }] });
      const o = yo?.target || null; // v41: не успел — серебро никуда не легло
      this.f.yard = o; if (o) this.nod(SIDE_W.yard[o]); // v27 (v27-1)
      // v42-3: окно → облачко у говорящего
      await this.own42('host', 'Хорег из Лакиад', o ? Y.reply[o] : (this.B._v41?.yard_miss || 'Не торопись, подумай ещё.'), { ...(o ? this.note(Y.note) : {}), mood: o === 'self' ? 3 : 1 }); // v35 (финал вида): «серебро на себя» — хорег не согласен, огорчённый портрет
      // реплики хорега из keys.json повторяют тексты команды: оставляем «награда — честь» (если игрок не выбрал её сам) и певца хора
      // v42-3: пара → хорег, затем певец
      const lines = this.K.places?.choregos || [];
      if (lines[1] && o !== 'honor') await this.own42('host', lines[1].who, lines[1].text);
      if (lines[2]) await this.line(lines[2].who, lines[2].text);
      this.give('choregia'); await sleep(350); this.give('flatterers');
      // v42-3: окно → облачко у говорящего
      await this.own42('host', 'Хорег из Лакиад', Y.kanephoros);
      // v26: T06 (строки 51–52) — найти дочь хорега во дворе (нажать фигуру), вместо кнопки «Увижу её». Места — по фигурам сцены выше; «Не она.» — ИИ
      S.hideTalk();
      await S.spots({ cls: 'kan', head: { pos: 'left', over: 'Двор хорега', who: 'Хорег из Лакиад', text: esc('Видишь мою дочь?'), hint: 'Найди во дворе дочь хорега с корзиной — нажми на неё.' }, // вопрос и подсказка — ИИ // v35 (финал вида): «Не она» — лицо хорега огорчается (stage.js who34.sad)
        check: id => id === 'kan' || 'Не она. Ищи девушку с корзиной.', spots: [
          { id: 'teacher', x: 33.5, y: 48.7, w: 5.5, h: 11, title: 'Учитель хора' }, { id: 'chorus', x: 44, y: 51, w: 11, h: 20, title: 'Хор' },
          { id: 'aulet', x: 54.6, y: 52.3, w: 3.8, h: 10.5, title: 'Авлет' }, { id: 'kan', x: 58.8, y: 47.9, w: 4.2, h: 10, title: 'Канефора' }] });
      await ui.notice(esc(`Ты: «${Y.kanephoros_btn || 'Увижу её'}»`), 2600); // v41: ждёт нажатия
    }
  }

  // ---------- 2. День шествия: за канефорой или на агоре ----------
  async pDay2() {
    // ночь: статую Диониса вносят в город (V05; тексты T08.1–T08.3, строки таблицы 62–64)
    // колонна с факелами входит в ворота и идёт по дороге мимо героя (бродилка)
    // герой сам выходит к дороге у ворот — оттуда, где был днём (Одеон или двор хорега)
    this.map('night', 'a1'); W.clearNpcs(); this._sp = undefined;
    await this.walkGoal({ over: 'Ночь перед шествием', text: 'У ворот шумят: в город вносят статую Диониса. Выйди к дороге.', targets: [{ id: 'n', node: 'a1', label: 'Дорога у ворот' }] });
    W.sprite('farmer', { sheet: 'V01_farmer_walk_sheet', at: 'a2', face: 'left' }); W.walkPath('farmer', [[474, 418]], { speed: 40, face: 'left' }); W.face('hero', 'left');
    // колонна выходит из ворот и идёт строем по дороге к театру: факелы — статуя — факелы
    const COL = [['t1', 'V05_torchbearer_walk_sheet_01', 19], ['t2', 'V05_torchbearer_walk_sheet_02', 19], ['st', 'V05_dionysus_statue_bearers_walk_sheet', 22], ['t3', 'V05_torchbearer_walk_sheet_01', 19], ['t4', 'V05_torchbearer_walk_sheet_02', 19]];
    COL.forEach(([id, sheet, h]) => W.sprite(id, { sheet, h, at: 'gate', cls: 'gone' }));
    W.follow('st'); // камера идёт за статуей: колонна не уходит из кадра
    // v19 (замечание Златы «почему ночью нельзя пойти с шествием?»): колонна идёт к театру, герой может пойти следом
    const night = W.march(COL.map(c => c[0]), ['gate', 'g1', 'j1', 'd1', 'bend', 'd2', 'd3', 'd4', 'd5', 'd6'], { speed: 26, gap: [24, 32, 32, 24], from: 0, hideBefore: true });
    await this.line('', 'В темноте один факел за другим освещает лицо Диониса: его статую вносят в Афины.', { over: 'Ночь перед шествием', ...this.btn(this.WD.night), tag: 'реконстр./поздн.', note: 'О факельном шествии говорят надписи II–I вв. до н. э. (IG II² 1006 и др.). Время и путь перенесения статуи в 421 г. восстановлены предположительно.' });
    await this.take('torch', { over: 'Ночь перед шествием' }); // v26: T33.torch (строка 65)
    await this.meet3('farmer', 'Земледелец из Ахарн', { over: 'Ночь перед шествием', text: this.B._ai_vid3?.night_farmer }); // v33-3: подходишь сам
    // v42-3: окно → облачко у говорящего
    await this.own42('farmer', 'Земледелец из Ахарн', 'Говорят, когда Пегас из Элевфер привёл к нам Диониса, наши сперва бога не приняли. А нынче гляди, сколько вышло встречать!');
    const nv = await this.walkGoal({ over: 'Ночь перед шествием', text: 'Факелы уносят статую к театру. Пойдёшь следом?', targets: [
      { id: 'follow', node: 'd4', p: night.tr.at(night.tr.L - 56), label: 'Идти за статуей', sub: 'к театру', run: async () => { W.follow('st'); await W.trail('hero', ['j1', 'd1', 'bend', 'd2', 'd3', 'd4', 'd5', 'd6'], night, { join: 'j1', gap: 26 }) } },
      { id: 'stay', node: 'a1', label: 'Остаться у ворот', sub: 'до утра', run: async () => { W.face('hero', 'left'); await sleep(1500) } }] });
    this.f.choices.night = nv; this.save();
    if (nv === 'follow') {
      // у театра: статую ставят у орхестры (текст ИИ по IG II² 1006, сверка командой — в состоянии сборки v3)
      S.backdrop('theatre_wooden_skene', [HERO, far('V05_torchbearer_walk_sheet_01', 43.5, 46, 13), far('V05_dionysus_statue_bearers_walk_sheet', 53.5, 47.5, 16), far('V05_torchbearer_walk_sheet_02', 63.5, 46, 13)], { tint: 'night' });
      await this.line('', 'Статую ставят у театра: в дни состязаний бог будет смотреть комедии вместе с афинянами.', { over: 'Ночь · театр Диониса', tag: 'реконстр./поздн.', note: 'Надписи II в. до н. э. (IG II² 1006) говорят, что статую вносили в театр с факелами. Как было в 421 г., неизвестно.' });
      S.hideTalk();
    }
    // v42: затемнение → рассвет на карте второго дня (шествие на дороге к святилищу, на агоре — горожане)
    const PW = ['d2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12', 'd13', 'd14', 'd15', 'd16', 'temple'];
    // v23: в колонне — и хорег, и земледелец; между ними место героя (slot). Колонна стоит дальше по дороге, чтобы хвост был на ней
    const GAP = 20, PROC = ['kan', 'gift', 'metic', 'choregos', 'slot', 'farmer', 'cit']; // v26: T09.5 — за земледельцем идёт гражданин (лист старшего филы)
    let ptr, lead = 6 * GAP + 30, onRoad = false; // v26: колонна на одного длиннее
    await this.dawn('Наутро…', () => {
      S.backdrop(null, [], { over: true }); W.look(null); W.clearNpcs(); W.setTint('morning');
      // шествие стоит строем на дороге к святилищу; если герой уже стоит на этой дороге (пришёл ночью за статуей) — шествие впереди него
      ptr = W.track(PW); const hs = W.project(ptr, 'hero');
      if (hs != null && hs > 2) { onRoad = true; lead = Math.max(lead, hs + 6 * GAP + 16) } // v26
      [['kan', 'V06a_kanephoros_walk_sheet'], ['gift', 'V06c_colonial_gift_bearer_walk_sheet'], ['metic', 'V06d_red_cloaked_metic_walk_sheet'], ['choregos', 'V02_choregos_walk_sheet'], ['farmer', 'V01_farmer_walk_sheet'], ['cit', 'V03c_tribal_elder_walk_sheet']].forEach(([id, sheet]) => W.sprite(id, { sheet, at: 'd2' }));
      W.lineUp(PROC, ptr, lead, GAP);
      if (this.B.drover) W.sprite('drover', { sheet: DROVER, at: ptr.at(Math.min(lead + GAP, ptr.L - 4)) }); // v29 (волна 3): T09.7 погонщик впереди канефоры
      W.sprite('citizen', { sheet: 'V09d_citizen_woman_walk_sheet', at: [968, 311], face: 'right' }); // v20: на площади; v21: лист сына в хитоне занят сыном вдовы — здесь горожанка // v34 (люди и портреты): стоит с гончаром (было [926, 315]) — группа у места (решение ИИ, на проверку)
      W.sprite('potter', { sheet: 'V01_potter_walk_sheet', at: [1002, 300], face: 'left' });
    });
    const sAt = i => lead - i * GAP; // где на дороге стоит i-й в колонне
    // v23: герой идёт по дороге шествия к точке s — вперёд или назад вдоль колонны
    const toS = async s => {
      let hs = W.project(ptr, 'hero', 14); if (hs == null) { await W.walkTo('d2', { zoom: true }); hs = 0 }
      const d = s > hs ? 5 : -5, pts = []; for (let k = hs + d; d > 0 ? k < s : k > s; k += d) pts.push(ptr.at(k)); pts.push(ptr.at(s));
      await W.walkPath('hero', pts, { speed: 70 }); W.faceTo('hero', 'kan');
    };
    // герой встал на своё место (между хорегом и земляком), и все идут строем по дороге к святилищу
    const goProc = () => W.column(['kan', 'gift', 'metic', 'choregos', 'hero', 'farmer', 'cit'], ptr, { speed: 95, gap: GAP, from: lead, to: ptr.L - 4 });
    const v = await this.walkGoal({ over: 'День второй · шествие и жертва', text: 'Шествие идёт к святилищу Диониса, а на агоре толкуют о делах города. Куда пойти?', targets: [
      onRoad ? { id: 'procession', node: 'd2', p: ptr.at(sAt(5)), label: 'За канефорой', sub: KAN37(this), run: () => sleep(400) } : { id: 'procession', node: 'd2', label: 'За канефорой', sub: KAN37(this) }, // v37 (п. 15б): было «шествие к жертвеннику»
      { id: 'agora', node: 'agora', label: 'Агора', sub: 'Совет, пританы, разговоры о богачах', run: () => this.passBy37(ptr, lead, GAP) }, // v37 (п. 15а): шествие проходит мимо по дороге (src/v37.js)
      { id: 'odeon', node: 'odeon', label: 'Одеон', sub: 'вчера', locked: true }] });
    this.f.choices.day2 = v; this.save();
    if (v === 'procession') {
      const P = this.B.procession, PR = this.K.places?.procession || [];
      // v23: «Найди своё место в шествии» (T09, строки таблицы 67–74): земляк машет — там твоё место; по желанию — хорег и посланец из Бреи
      const seen = new Set();
      for (; ;) {
        const T = [{ id: 'farmer', node: 'd2', p: ptr.at(sAt(5)), label: 'Земледелец машет', sub: 'там твои', run: () => toS(sAt(4)) }];
        if (!seen.has('choregos')) T.push({ id: 'choregos', node: 'd2', p: ptr.at(sAt(3)), label: 'Хорег из Лакиад', sub: 'в плаще хорега', run: () => toS(sAt(4)) });
        if (!seen.has('brea')) T.push({ id: 'brea', node: 'd2', p: ptr.at(sAt(1)), label: 'Посланец с даром', sub: 'из союзного города', run: () => toS(sAt(1) - GAP / 2) });
        const dS = Math.min(lead + GAP, ptr.L - 4); if (this.B.drover && !seen.has('drover')) T.push({ id: 'drover', node: 'd2', p: ptr.at(dS), label: 'Погонщик', sub: this.B._ai29?.drover_sub || '', run: () => toS(dS - GAP / 2) }); // v29 (волна 3)
        const t = await this.walkGoal({ over: 'День второй · шествие', text: P.task, targets: T });
        seen.add(t);
        if (t === 'drover') { await this.say(DROVER, 'Погонщик', this.B.drover.text); continue } // v29 (волна 3): T09.7, строка 75
        if (t === 'brea') await this.say('V06c_colonial_gift_bearer_walk_sheet', 'Посланец из Бреи', P.brea, this.note(P.note));
        // v42-3: окно → облачко у говорящего
        else if (t === 'choregos') await this.own42('choregos', 'Хорег из Лакиад', P.choregos);
        // v42-3: пара → по одному в шествии
        else {
          if (P.citizen) await this.own42('cit', 'Гражданин', P.citizen);
          await this.own42('farmer', 'Земледелец из Ахарн', P.farmer); break;
        }
      }
      S.hideTalk(); this._sp = undefined; S.backdrop(null, [], { over: true });
      if (this.B.drover) W.column(['drover'], ptr, { speed: 95, from: Math.min(lead + GAP, ptr.L - 4), to: ptr.L - 1 }); // v29 (волна 3): погонщик с быком уходит вперёд
      await goProc(); W.settle();
      S.backdrop('map_temple', [far('V01_protagonist_walk_sheet', 54.5, 22, 15, { id: 'hero', col: 0 }), far('V06a_kanephoros_walk_sheet', 62, 29, 13.5, { row: 1, flip: true, play: true, spd: 1.2, from: 104, dur: 3400, then: { row: 0, col: 0, play: false } }), far('V06c_colonial_gift_bearer_walk_sheet', 69.5, 28, 14, { row: 1, flip: true, play: true, from: 108, dur: 3000, then: { row: 0, col: 0, play: false } }), far('V06d_red_cloaked_metic_walk_sheet', 77, 27, 14.2, { row: 1, flip: true, play: true, from: 112, dur: 2000, then: { row: 0, col: 0, play: false } }), R('V06_priest_walk_sheet', 91.5)], { dim: 1 }); // v19: на полу портика, у колонн
      await this.pair31(['Жрец Диониса', P.priest], ['Канефора', P.kanephoros], { pos: 'left' }); // v24: окно слева — шествие видно // v31 (волна 4, 4.1): две реплики на экран
      if (this.f.choices.day1 === 'choregos') await this.line('Канефора', P.recognize, { pos: 'left', ...this.btn(this.WD.recognize) }); // v27 (v27-1): «Узнаю» (T34, строка 495)
      if (PR[1]) await this.pair31(['Метек', P.metic], [PR[1].who, PR[1].text], { ...this.note(P.note), pos: 'left' }); // v32 (шлифовка): две реплики на экран
      else await this.line('Метек', P.metic, { ...this.note(P.note), pos: 'left' }); // жрец: «каждый возьмёт горсть ячменя из корзины и бросит»
      await this.throwBarley(); // v23: бросок ячменя — ключ за действие
      await sleep(900); await this.take('basket', { over: 'Шествие · у жертвенника' }); // пауза: всплывашка ключа «Ячмень» уходит // v26: T33.basket (строка 78)
      await this.meatShare();
      await this.toTheatre42(); // v42: сразу хор → путь по карте
    } else {
      // агора: подходишь к собеседникам по очереди
      const AG = { 'гражданин': ['V09d_citizen_woman_walk_sheet', 'agora', 'Горожанка', 'citizen'], 'гончар': ['V01_potter_walk_sheet', 'agoraE', 'Гончар из Бутад', 'potter'] }; // v33-3: + id фигуры
      const L = this.K.places?.agora || [];
      const G34 = L.map(x => (AG[x.who] || [])[3]).filter(Boolean); // v34 (люди и портреты): «Группы у мест» — одна цель на тех, кто стоит вместе
      if (G34.length) await this.walkGoal({ over: 'Агора', text: this.B._ai_v34?.agora_text || 'Горожанка и гончар беседуют на площади. Подойди к ним.', targets: [this.toGroup34(G34, this.B._ai_v34?.agora_label || 'Горожанка и гончар', '', { as: 'ag' })] }); // v34
      for (let i = 0; i < L.length; i++) {
        const a = AG[L[i].who] || [null, null];
        // v34 (люди и портреты): было v33-3 — meet3 к каждому по очереди; теперь оба уже рядом, говорят по очереди
        if (!a[3] && i > 0 && a[1]) await this.walkGoal({ over: 'Агора', text: `${a[2]} машет тебе рукой.`, targets: [{ id: 'n', node: a[1], label: a[2] }] }); // v34: запасной путь — если человека нет на карте
        // v42-3: окно → облачко у говорящего
        if (a[3] === 'potter') {
          S.backdrop(null, [], { over: true }); this._sp = undefined;
          await this.own42('potter', a[2], L[i].text);
        } else await this.say(a[0], a[2] || L[i].who, L[i].text);
      }
      S.hideTalk(); await this.give('council'); // v42-6: метка под ключом → после закрытия
      // v23: к дому Каллия — дойти самому, ключ — по приходу; у дверей Каллий встречает гостей. Место дома на карте выбрано ИИ [не подтверждено]
      const kc = W.sprite('kallias', { sheet: 'V13b_kallias_welcome_sheet', at: [1170, 289], face: 'left' });
      await this.walkGoal({ over: 'Агора', text: 'Гончар показал на дом Каллия. Сходи посмотреть.', targets: [{ id: 'k', node: 'kallias', label: 'Дом Каллия', sub: 'богач, у него гостят софисты' }] });
      S.frame(kc.n, { row: 2, rows: +kc.n.dataset.rows, cols: +kc.n.dataset.cols, play: true, spd: 1.4 }); // жест встречи
      await this.say('V13b_kallias_welcome_sheet', '', 'У дверей своего дома Каллий встречает гостей. Это о нём говорил гончар: у него живут софисты.'); // текст ИИ
      this.give('kallias');
    }
  }

  // ---------- 3. Вечер: знаток или гость с Хиоса ----------
  async pEvening() {
    this.map('evening', 'd16'); W.clearNpcs();
    W.sprite('expert', { sheet: 'V03c_tribal_elder_walk_sheet', at: [326, 505], face: 'left' });        // на дороге к театру; v20: сбоку от героя — смотрят друг на друга, а не в спину
    W.sprite('guest', { sheet: 'V02_chorus_teacher_gesture_sheet', at: [445, 553], face: 'left' }); // на дороге шествия; v20: сбоку от героя // решение Златы 16.12: гость с Хиоса — рисунок учителя хора (тот же лист, что у «Гражданина» в шествии); был V06c (посланец из Бреи); свой лист гостя — запросить у визуала
    const v = await this.walkGoal({ over: 'Вечер перед состязанием', text: this.B._ai_vid3?.evening_text || 'У театра горят факелы. Знаток театра зовёт к себе, а гость с Хиоса машет из толпы. На обоих времени не хватит.', targets: [ // v33-3: никто не зовёт издалека — подходишь сам, метка на человеке
      { ...this.toPerson3('expert', 'Знаток театра', 'расскажет о поэтах'), id: 'expert' }, { ...this.toPerson3('guest', 'Гость с Хиоса', 'не всё понимает'), id: 'guest' }] });
    W.faceTo('hero', v); W.faceTo(v, 'hero');
    this.f.choices.evening = v; this.save();
    if (v === 'expert') { for (const p of this.K.places?.expert || []) await this.say('V03c_tribal_elder_walk_sheet', p.who, p.text); this.give('hyperbolus'); return }
    this.street('V02_chorus_teacher_gesture_sheet'); // решение Златы 16.12: гость с Хиоса — рисунок учителя хора (тот же лист, что у «Гражданина» в шествии); был V06c (посланец из Бреи); свой лист гостя — запросить у визуала
    const G = this.K.places?.guest || [];
    for (const g of G) {
      if (!g.asks) { await this.line(g.who || 'Гость с Хиоса', g.text); continue }
      // v25: ключ кладут гостю (перетащить или нажать ключ, потом гостя), а не выбирают в окне
      // v42-6: строчная буква в данных → прописная в подписи.
      const pick = await this.keyTo({ over: 'Гость с Хиоса спрашивает · ответь ключом', who: g.who ? g.who[0].toUpperCase() + g.who.slice(1) : 'Гость с Хиоса', q: g.text, to: 'Гостю', cancel: 'Не знаю, что сказать' });
      const ok = pick === g.answerKey;
      this.f.choices.guest = ok;
      if (ok) { const rw = g.reward || 'Теперь понимаю!'; await this.line(/^Гость:/.test(rw) ? '' : g.who || 'Гость с Хиоса', rw); if (g.rewardKey) this.give(g.rewardKey) }
      else await this.line(g.who || 'Гость с Хиоса', g.fail || 'Гость пожимает плечами: объяснение его не убедило.', { mood: 3 }); // v35 (финал вида): огорчённый портрет
    }
  }

  // ---------- 4. Догадки: два ключа — один вывод, проверка пачкой ----------
  async pGuesses() {
    this.map('evening', 'd1'); W.clearNpcs();
    await this.walkGoal({ over: 'Вечер', text: 'Пора к театру: завтра с рассветом начнутся комедии.', targets: [{ id: 't', node: 'theatre', label: 'Театр Диониса', sub: 'разложить ключи' }] });
    S.backdrop('theatre_rear_view', [HERO], { dim: 3 });
    // v25 (замечание Златы 14.12, «много тестовости»): вместо «Что из этого следует?» с тремя ответами — ключ кладут на ключ.
    // Пара складывается — на табличке появляется догадка с выводом; не та пара — табличка не складывается (тряска и подсказка).
    const GS = this.K.guesses || [], f = this.f, q = t => /^«.*»$/.test(t) ? t : `«${t}»`;
    const can = GS.filter(g => g.keys.every(k => f.keys.includes(k))), miss = GS.filter(g => !can.includes(g));
    for (const g of miss) { // догадки без ключа — как раньше: строкой, где взять недостающий
      const titles = g.keys.map(k => q(this.key(k)?.title || k)).join(' + ');
      const m = g.keys.filter(k => !f.keys.includes(k)).map(k => `«${this.key(k)?.title}» — ${WHERE[this.key(k)?.where] || ''}`);
      await this.line('', `${titles}: не хватает ключа. ${m.join('; ')}.`, { over: `Табличка · догадка «${g.title}»`, note: 'Эту догадку можно будет собрать при следующей игре.' });
    }
    S.hideTalk(); // v42-5: последняя реплика под воском → закрыта до появления задания
    if (!can.length) return;
    f.guessWrong = f.guessWrong || 0; const done = can.filter(g => f.guesses.includes(g.id));
    const pairOf = (a, b) => can.find(g => g.keys.includes(a) && g.keys.includes(b) && a !== b);
    for (; ;) {
      const used = done.flatMap(g => g.keys), all = done.length === can.length;
      const items = [...done.map(g => ({ id: 'g:' + g.id, fixed: true, cls: 'gdone', html: S.cardHtml({ id: 'g:' + g.id, title: `Догадка «${g.title}»`, text: g.right, who: g.keys.map(k => this.key(k)?.title).join(' + '), reliability: 'догадка' }) })),
        ...f.keys.filter(k => !used.includes(k)).map(k => this.key(k)).filter(Boolean).map(c => ({ id: c.id, html: S.cardHtml(c), title: [c.title, c.text].filter(Boolean).join(': ') }))];
      const r = await S.dragTo({ cls: 'guess', area: 'wax', targets: 'items', items, cancel: all ? 'Готово — к театру' : 'Хватит — к театру',
        head: { over: `Табличка · догадки · сложено ${done.length} из ${can.length}`, text: all ? 'Все догадки сложены. В театре они помогут понять шутки.' : 'Некоторые ключи складываются по два — получается догадка. Положи ключ на ключ.', hint: 'Перетащи один ключ на другой — или нажми два ключа по очереди.' },
        check: (a, b) => { if (pairOf(a, b)) return true; f.guessWrong++; return `Не складывается: ${q(this.key(a)?.title || a)} и ${q(this.key(b)?.title || b)} — про разное.` } });
      if (!r) break;
      const g = pairOf(r.item, r.target); if (!g || done.includes(g)) continue;
      done.push(g); if (!f.guesses.includes(g.id)) f.guesses.push(g.id); f.guessTried[g.id] = true;
      audio.tick(320, 0.08); // v42-5: одновременно с новой шапкой → дождаться закрытия карточки
      const toast42 = S.keyToast({ id: 'g:' + g.id, title: `Догадка «${g.title}»`, who: 'два ключа', reliability: 'догадка' }); this.badge(); this.save(); await toast42;
    }
    can.forEach(g => { if (!(g.id in f.guessTried)) f.guessTried[g.id] = false });
  }

  // ---------- 5. Жребий судей, клятва, порядок ----------
  async pLot() {
    const L = this.B.lot, O = this.B.oath, Or = this.B.order;
    await this.seats(); // v26: T12 — места в театре (строки 93–96)
    await this.ceremonies();
    // v23: жребий судей — рука архонта опускается в урну Ойнеиды и вынимает табличку с твоим демом (как жребий порядка, orderLot)
    S.backdrop('V10b_lottery_table_empty_v38', []); // v38: стол без нарисованной руки (рука — одна, движущаяся); было V10a_lottery_hand_in_urn // v33-5 (вид: жребий): готовая сцена V10a «рука в урне» вместо урны и отдельной руки; было — theatre_odeon_and_audience + LOT_URN + V10_hand_01 + V10_archon (ляпы 10.3)
    await this.line('', L.cap, { over: 'Театр Диониса · перед состязанием' });
    const box = document.createElement('div'); box.className = 'order3'; document.getElementById('ui').appendChild(box);
    const draw = (async () => {
      const h = S.actor('hand'); if (!h) { await this.lotDraw36(box, this.B.phyle.answer); return } // v36: рука архонта вынимает дощечку из урны (src/v36.js); было — надпись просто всплывала // v33-5: на V10a рука уже в урне — табличка с филой появляется
      await sleep(400); h.style.bottom = '20%'; await sleep(900); // v24: рука опускается в урну
      h.src = S.asset('V10_hand_02'); audio.tick(260, 0.1); await sleep(1000);
      h.src = S.asset('V10_hand_03'); h.style.left = '36%'; h.style.bottom = '56%'; await sleep(800);
      box.insertAdjacentHTML('beforeend', `<div class="tablet">${esc(this.B.phyle.answer)}</div>`); audio.tick(320, 0.1);
    })();
    await this.line('Архонт', L.archon);
    await draw;
    const parts = L.result.split('\n').map(s => s.replace(/<[^>]+>\s*/g, ''));
    if (parts[1]) await this.pair31(['', parts[0]], ['Архонт', parts[1]], { ...this.note(L.note), ...this.btn(L.me || this.WD.me) }); // v32 (шлифовка): две реплики на экран
    else await this.line('', parts[0], { ...this.note(L.note), ...this.btn(L.me || this.WD.me) }); // v27 (v27-1): снова «Я?..» — слово на кнопке (T34, строка 499)
    await this.whisper(); // v29 (волна 3): T14.3 — свои шепчут вслед (строки 119–121)
    // v42-3: окно → облачко у говорящего
    if (this.f.toast === 'all' && this.B.libation?.t14) await this.own42('farmer', 'Земледелец из Ахарн', this.B.libation.t14); // v26: T14.4 (строка 122) — помнит здравицу «во всём»
    W.clearNpcs(); // v39: свои стояли на карте у скамей (сцена «шепчут вслед» в театре, src/v39.js) — теперь уходят
    box.remove();
    // v26: клятва — не кнопки, а взгляд: нажать, куда смотришь, пока клянёшься (алтарь на орхестре, свои на скамьях, верхние ряды).
    // Места на фоне выбраны ИИ: алтаря на рисунке нет, зона «алтарь» — посреди орхестры [решение ИИ]
    const opts = O.options.split(' / ');
    S.backdrop('theatre_odeon_and_audience', [{ src: 'V10_archon', x: 90.5, b: 2, h: 52, flip: true }], { dim: 1 }); S.hideTalk();
    const vv = await S.spots({ cls: 'oath', head: { over: O.q, who: 'Архонт', text: esc(O.archon), hint: 'Ты держишь табличку судьи. Нажми, куда смотришь, пока клянёшься.' },
      spots: [{ id: 0, x: 50, y: 54, w: 13, h: 15, label: opts[0] }, { id: 1, x: 22, y: 66, w: 19, h: 20, label: opts[1] }, { id: 2, x: 37, y: 41, w: 26, h: 11, label: opts[2] }] });
    const v = vv == null ? null : +vv; // v41: не успел — взгляд не записан
    this.f.oath = v; if (v != null) this.nod(SIDE_W.oath[v]); await this.line('', O.replies[v ?? 0], { ...this.note(O.note), pos: 'left', ...this.btn(this.WD.oath) }); // v27 (v27-1): кивок и «Клянусь» (T34, строка 501)
    this.give('oath');
    await this.take('tablet', { over: 'Театр Диониса · клятва' }); // v26: T33.tablet (строка 133)
    await this.orderLot(Or); // строка «Порядок в игре…» — внутри orderLot (раньше звучала дважды)
  }

  // ---------- церемонии перед состязанием (V09; тексты T13.1, T13.2, T13.2a, T13.3 — строки таблицы 98, 102, 104, 108) ----------
  async ceremonies() {
    const bg = 'V16_skene_background_03'; // v42-5: три реплики внизу → над группами на настиле
    // v42: группы у края → по центру настила, зрители остаются перед сценой.
    S.backdrop(bg, [{ src: 'V09a_strategoi_01', x: 50, b: 19, h: 20, id: 'str', cls: 'still' }, ...AUD_L]);
    let k = 0; const iv = setInterval(() => { const n = S.actor('str'); if (n) n.src = S.asset(`V09a_strategoi_0${(++k % 2) + 1}`) }, 1100);
    await this.line('', 'Стратеги выходят перед собравшимися и льют вино в честь Диониса.', { over: 'Театр Диониса · церемонии', pos: 'platform42', ...this.btn(this.WD.strategoi) }); // v27 (v27-1): «Смотрю» (T34, строка 498)
    clearInterval(iv);
    const car = (n, x, i) => ({ sheet: n, row: 1, play: true, x, from: -8 - i * 10, dur: Math.round((x + 8 + i * 10) / (27 * 9 / 16) * 1000), b: 21, h: 23, then: { row: 0, col: 1, play: false } }); // v36: было from 50–66 и 6 с на 8–19 % — ноги «топтались», после прихода шли дальше // идут по орхестре вправо, к серебру; окно реплики слева // v42: за краем → на помосте вместе с целями
    S.backdrop(bg, [car('V09b_carrier_vessel_sheet', 59, 0), car('V09b_carrier_sack_sheet', 50, 1), car('V09b_carrier_vessel_sheet', 41, 2), car('V09b_carrier_sack_sheet', 32, 3), { src: 'V09c_silver_vessel', x: 68, b: 21, h: 15, cls: 'still' }, ...AUD_L]);
    const SV = this.B.silver || {};
    await this.line('', 'На орхестру выносят серебро, оставшееся от дани союзных городов.', { ...this.note(SV.note), pos: 'platform42' }); // v26: справка команды (строка 107)
    // v26 (T13.2a): как встречаешь — действием: крикнуть, глядя на серебро; встать со скамьи; или остаться сидеть (кнопка). Отклики — строки 104–106
    const sv = await this.react(SV.q, [{ id: 'loud', x: 65, y: 69, w: 15, h: 24, label: 'Приветствовать громко' }, { id: 'stand', x: 8.5, y: 86, w: 15, h: 26, label: 'Встать молча' }], 'Остаться сидеть', 'Нажми на серебро — приветствовать громко, на скамью — встать молча.'); // v42: за краем → на помосте вместе с целями
    this.f.choices.silver = sv; this.save(); this.nod(SIDE_W.silver[sv]); // v27 (v27-1)
    // v42-3: голос со скамей → виден говорящий
    if (SV.react?.[sv]) {
      S.addActor(R(sv === 'stand' ? 'V01_farmer_walk_sheet' : 'V01_potter_walk_sheet', 90, 34, { id: 'own' }));
      await this.own42('own', ...SV.react[sv]);
    }
    await this.take('silver', { over: 'Театр Диониса · церемонии', x: 60, y: 60 }); // v26: T33.silver (строка 113)
    // v21 (T13.3, строки 100–111): юноши входят строем по одному (V09e, листы 01–05), последним — сын вдовы: встаёт слева с краю
    // v42-3: отдельный выход сына → общий строй
    const Wd = this.B.widow, met = !!(this.f.widow && Wd); // v42-4: строка v41, потерянная в v42-3
    const YS = [1, 2, 3, 4, 5].map(k => 'V09e_armored_youth_walk_sheet_0' + k).concat(SON_ARMOR), XS = [67.5, 60.5, 53.5, 46.5, 39.5, 32.5]; // v42: за краем → на помосте вместе с целями
    const son37 = this.youths37(bg, YS, XS, [AUD_L[0]]);
    // фраза про мать — только тому, кто встретил вдову (старое сохранение — без неё)
    await this.line('', met ? Wd.t13_cap : 'В доспехах выходят сыновья павших.', { ...(Wd ? this.note(Wd.t13_note) : { tag: 'IV в.', note: 'Выход сирот в доспехах описывает Эсхин (3.154).' }), pos: 'platform42' });
    if (!met) return;
    // v26 (решение Златы 15.12): сына в строю игрок находит сам — нажать на юношу; не тот — «Не он» (текст ИИ)
    S.hideTalk(); await son37; let miss = 0; // v37: искать — когда сын встал
    // v42-3: место → слова вдовы и взгляд сына
    const found41 = await S.spots({ cls: 'find', head: { pos: 'right', over: 'Театр Диониса · сыновья павших', text: `${esc(this.B._v37?.son_task || 'Вдова просила посмотреть, как её сын.')} Кто из юношей повернулся к скамьям в поисках матери?`, hint: 'Нажми на юношу, которого ищешь.' },
      spots: XS.map((x, i) => ({ id: i === 5 ? 'son' : 'y' + i, x, y: 67.5, w: 6.5, h: 23, cls: 'fig', title: 'Юноша в доспехах' })), // v42: за краем → на помосте вместе с целями
      // v42-3: место → взгляд
      check: id => id === 'son' || (miss++, 'Не он. Погляди, кто смотрит на скамьи.') });
    this.f.choices.sonMiss = miss; if (found41) this.giveNews('seen'); // v41: не успел — вести нет
    await sleep(1200);
    // v26: как встречаешь — действием: окликнуть сына (громко), встать со скамьи, остаться сидеть (кнопка). Отклики — строки 109–111
    const v = await this.react(Wd.t13_q, [{ id: 'loud', x: XS[5], y: 67.5, w: 7, h: 23, label: 'Окликнуть' }, { id: 'stand', x: 4.5, y: 88, w: 9, h: 24, label: 'Встать молча' }], 'Остаться сидеть', 'Нажми на сына — приветствовать громко, на скамью — встать молча.', 'right'); // v42: за краем → на помосте вместе с целями
    this.f.choices.youths = v; this.save(); this.nod(SIDE_W.youths[v]); // v27 (v27-1)
    // v42-3: голос со скамей → виден говорящий
    S.addActor(R(v === 'stand' ? 'V02_choregos_walk_sheet' : 'V01_farmer_walk_sheet', 90, 34, { id: 'own' }));
    await this.own42('own', v === 'stand' ? 'Хорег из Лакиад' : 'Земледелец из Ахарн', Wd.t13_react[v]);
  }
  /** v26: «Как встречаешь?» (T13) действием: места в кадре + кнопка «ничего не делать» (её значение — 'sit'). */
  async react(q, places, stay, hint, pos = 'left') { S.hideTalk(); return (await S.spots({ cls: 'react', head: { pos, text: esc(q), hint }, spots: places, cancel: stay })) || 'sit' }
  // ---------- жребий порядка: рука V10 вынимает три таблички ---------- // v33-5: переопределено в src/vid5.js (V10a → V10b)
  async orderLot(Or) {
    S.backdrop('theatre_odeon_and_audience', [LOT_URN, { src: 'V10_hand_01', x: 11, b: 31, h: 20, id: 'hand', cls: 'still go', z: 5 }], { dim: 2 }); // v24: урна — передний план слева
    const box = document.createElement('div'); box.className = 'order3'; document.getElementById('ui').appendChild(box);
    const run = (async () => {
      for (const t of ['«Мир»', '«Льстецы»', '«Фратеры»']) {
        const h = S.actor('hand'); if (!h) return;
        h.src = S.asset('V10_hand_01'); h.style.left = '11%'; h.style.bottom = '31%'; await sleep(900); // v24: над горлом урны
        h.src = S.asset('V10_hand_02'); audio.tick(260, 0.1); h.style.bottom = '20%'; await sleep(1000);
        h.src = S.asset('V10_hand_03'); h.style.left = '36%'; h.style.bottom = '56%'; box.insertAdjacentHTML('beforeend', `<div class="tablet">${t}</div>`); await sleep(700);
      }
    })();
    await this.line('', Or.cap, { ...this.note(Or.note), ...this.btn(this.WD.order) }); // v27 (v27-1): «Жду» (T34, строка 502)
    await run;
    await this.line('', 'Порядок в игре — «Мир», «Льстецы», «Фратеры». Настоящий порядок 421 года неизвестен: его решал жребий.', { tag: 'неизвестно', note: 'Вероятно, по одной комедии в день, после трагедий.' });
    box.remove();
  }

  // ---------- утро: слух соседа ----------
  // Все три слуха сбивают на шутках «Мира», поэтому звучат утром перед первой комедией
  // (в дизайне — по слуху каждое утро; тогда слухи 2 и 3 приходили бы уже после «Мира» и не могли бы подвести).
  async rumorMorning(day) {
    if (day !== 0) return;
    const RU = this.K.rumors || [], who = ['V01_potter_walk_sheet', 'V03c_tribal_elder_walk_sheet', 'V06d_red_cloaked_metic_walk_sheet'];
    // v26 (T23.3, строки 259–260): гончар угощает со своего узелка (V09f) — взять горсть нажатием или отказаться
    const NU = BRK ? null : this.B.nuts; // v29 (волна 3): орехи — в перерыве T23.0
    if (NU) {
      S.backdrop('theatre_odeon_and_audience', [HERO, { src: 'V09f_snack_bundle', x: 82, b: 2, h: 9, cls: 'still' }, R('V01_potter_walk_sheet', 92, 46, { col: 0, flip: true })]);
      await this.line('Гончар из Бутад', NU.potter, { over: 'Утро · скамьи театра', ...this.note(NU.note) }); S.hideTalk();
      const nv = await S.spots({ cls: 'nuts', head: { text: 'Гончар развязал узелок на скамье.', hint: 'Нажми на узелок — взять горсть.' }, spots: [{ id: 'take', x: 82, y: 93, w: 10, h: 12, label: 'Взять горсть' }], cancel: 'Не брать' });
      this.f.choices.nuts = nv === 'take'; this.save(); if (nv) { audio.tick(380, 0.06); await ui.notice(esc('Орехи хрустят: ты берёшь горсть с узелка гончара.'), 2400) /* v41: ждёт нажатия */ } // текст ИИ
    }
    for (let i = 0; i < RU.length; i++) {
      const r = RU[i];
      S.backdrop('theatre_odeon_and_audience', [HERO, { src: 'V09f_snack_bundle', x: 82, b: 2, h: 9, cls: 'still' }, (/верхних рядов/i.test(r.who || '') ? R(this.B.judge.speakers.demos.sheet, 91.5, 34, { row: 3 }) : R(who[i % 3], 92, 46, { col: 0, flip: true }))]); // v34 (люди и портреты): «сосед с верхних рядов» — тот же гражданин с верхних рядов, что на собрании (Злата 16.12 «пока да»): сидящий зритель V08 (ряд 3, как на собрании) и портрет T30_1 вместо листа старшего — решение ИИ, на проверку
      // v25: вместо кнопок «Записать / Не записывать» — слух перетаскивают на восковую табличку или отмахиваются от него
      S.hideTalk();
      const d = await S.dragTo({ cls: 'rumor', head: { over: `Утро · слухи на скамьях · ${i + 1} из ${RU.length}`, who: r.who ? r.who[0].toUpperCase() + r.who.slice(1) : '', text: 'Сосед по скамье наклоняется к тебе и шепчет.', hint: 'Запишешь слух на табличку — перетащи его туда. Не веришь — перетащи «мимо ушей».' },
        items: [{ id: 'r', x: 50, y: 76, w: 44, cls: 'rbubble', html: `<div class="kcard rumor"><b>«${esc(r.text)}»</b><span class="kwho">${esc(r.who || '')} · <i>слух</i></span></div>` }],
        targets: [{ id: 'wax', x: 30, y: 42, w: 22, h: 28, cls: 'wax', label: 'Записать на табличку' }, { id: 'away', x: 70, y: 42, w: 22, h: 28, cls: 'away', label: 'Мимо ушей' }], miss: { item: 'r', target: 'away' } }); // v41
      const v = d.target === 'wax' ? 'y' : 'n';
      this.f.choices['rumor' + i] = v === 'y';
      if (v === 'y' && !this.f.rumors.includes(r.id)) { this.f.rumors.push(r.id);
        // v42-7: следующая цель под слухом → ждём закрытия карточки.
        await S.keyToast({ id: 'r:' + r.id, title: r.title || 'Слух', who: r.who, reliability: 'слух' }); this.badge() }
    }
  }

  // ---------- 6–7. Комедии: окна шуток ----------
  jokeText(j) {
    const F = this.B.jokes_final, keys = j.keys || [], g = j.guess ? this.guess(j.guess) : null, gk = g ? g.keys : [];
    let fin = null;
    if (j.comedy === 'peace') fin = keys.includes('barley') ? F.barley : keys.includes('council') ? F.prytaneis : gk.includes('cleon') ? F.mortar : gk.includes('crane') ? F.beetle : null;
    if (j.comedy === 'kolakes') fin = keys.includes('kallias') ? F.protagoras : keys.includes('flatterers') ? F.flatterers : null;
    return { line: fin?.line || j.line, explain: fin?.explain || j.explain, note: fin?.note || '' };
  }
  stageFor(j) {
    const keys = j.keys || [], g = j.guess ? this.guess(j.guess) : null, gk = g ? g.keys : [];
    if (j.comedy === 'kolakes') return keys.includes('kallias') ? STAGES.protagoras : STAGES.flatterers;
    if (j.comedy === 'phratores') return STAGES.phratores;
    if (keys.includes('barley')) return STAGES.barley; if (keys.includes('council')) return STAGES.prytaneis;
    if (gk.includes('cleon')) return STAGES.mortar; if (gk.includes('crane')) return STAGES.beetle;
    if (keys.includes('cleon')) return STAGES.parabasis; return STAGES.hyperbolus;
  }
  async pComedy(id, idx) {
    await this.rumorMorning(idx);
    const c = COMEDY[id], jokes = (this.K.jokes || []).filter(j => j.comedy === id);
    const stopT = this.morningTragedy();
    await this.line('', this.B.days[idx], { over: `${['Первая', 'Вторая', 'Третья'][idx]} комедия · ${c.author}, ${c.short}`, ...this.note(this.B.days_note[1]) });
    if (idx === 0 && this.B.expert_morning && !BRK) await this.line('Знаток театра', this.B.expert_morning.text, this.note(this.B.expert_morning.note)); // v29 (волна 3): при BRK — встреча в перерыве; v26: T23.2 (строки 257–258), пока видны кадры утра
    stopT(); S.backdrop(id === 'peace' ? 'V12a_skene_background_01' : 'V13_skene_background_02', AUD);
    if (id === 'kolakes') await this.line('', 'Пьеса дошла только во фрагментах, сцены собраны из них.', { tag: this.B.kolakes_badge });
    for (const j of jokes) await this.joke(j);
    if (id === 'peace') { // v27 (v27-1): после «Мира» — текст команды T21.K1 (строка 224) со справкой K1 (строка 234); «Облака» (keys.json → chorusAddress) — запасом, не удалены
      const C = this.B.chorus, ch = this.K.chorusAddress;
      if (C?.peace) await this.chorusAddress('peace', C.peace, this.note(C.peace_note));
      else if (ch) await this.chorusAddress('peace', ch.text, { tag: ch.tag, note: ch.note || '' });
    } else { const C = this.B.chorus; await this.chorusAddress(id, C[id], this.note(C.note)) } // v26: T21.K2 — хор «Льстецов» (строка 225)
    await this.waxNote(id); if (idx === 1) await this.phyleDispute(); // v28 (волна 2): T22 заметка на воске, T24 спор своих
    // v30 (слияние): временный вызов v28TempBreak убран — гостя и знатока (T23.4–5) зовёт перерыв T23.0 волны 3 (brkMeet)
    S.backdrop('theatre_wooden_skene', [], { tint: 'evening' });
  }
  /** v26 (T21, строки 224–233): хор поворачивается к судьям — реплика, отклик судьи действием (улыбнуться хору, смотреть в табличку,
   *  отвернуться к скамьям) и «камера на сопернике». Какой соперник смотрит после какого хора — решение ИИ (каждый поэт по разу). */
  async chorusAddress(id, text, note = {}) {
    const CH = { peace: 'peace', kolakes: 'flatterers', phratores: 'phraters' }[id], C = this.B.chorus || {};
    S.backdrop('V15_skene_background_03', [...[56, 69, 82].map((x, i) => walkIn(`V15_chorus_${CH}_left`, x, { sheet: `V15_chorus_${CH}_address_sheet`, row: 2, play: true, spd: 1.5 }, { dur: 1800 + i * 400, b: 23, h: 26, enter36: 'right' })), AUD_L[0], { src: 'V07_judge_tablet', x: 30, b: 3, h: 12, cls: 'still' }]); // табличка судьи в руке — для «не подать виду»
    await this.line('Хор', String(text).replace(/^<Хор>\s*/, ''), { over: 'Хор обращается к судьям', ...note, pos: 'left' });
    if (!C.react) return;
    const op = (C.options || '').split(' / ');
    S.hideTalk(); await sleep(300);
    const r = await S.spots({ cls: 'chorus', head: { pos: 'left', text: 'Хор смотрит на судей — и на тебя. Что ты сделаешь?', hint: 'Нажми на хор — улыбнуться ему, на табличку — не подать виду, на скамью — отвернуться к своим.' },
      spots: [{ id: 'smile', x: 69, y: 65, w: 36, h: 26, label: op[0] }, { id: 'still', x: 30, y: 84, w: 12, h: 14, label: op[1], html: '' }, { id: 'away', x: 6.5, y: 88, w: 11, h: 24, label: op[2] }], miss: 'still' }); // v41: не успел — не подал виду // текст задания — ИИ // v32 (шлифовка): было x 4.5, w 9 — подпись «Отвернуться» уходила за левый край
    (this.f.choices.chorus = this.f.choices.chorus || {})[id] = r; this.save(); this.nod(SIDE_W.chorus[r]); // v27 (v27-1)
    await this.line('', C.react[r], { pos: 'left' });
    const RV = { peace: ['leucon', 'V01_leucon_walk_sheet', 'Левкон'], kolakes: ['aristophanes', 'V01_aristophanes_walk_sheet', 'Аристофан'], phratores: ['eupolis', 'V01_eupolis_walk_sheet', 'Эвполид'] }[id];
    if (RV && C.rival?.[RV[0]]) { S.backdrop('theatre_odeon_and_audience', [R(RV[1], 91.5, 46, { col: 0, flip: true })], { dim: 1 }); await this.line('', C.rival[RV[0]], { over: `Камера — на сопернике · ${RV[2]}` }) }
  }
  async joke(j) {
    const st = this.stageFor(j), T = this.jokeText(j), c = COMEDY[j.comedy];
    S.backdrop(st.bg, st.actors); // зрители появятся после окна шутки (ряд карточек закрывает низ кадра)
    const stopA = st.run ? st.run(this) : null;
    S.hideTalk();
    // v42-5: научная ссылка в заголовке → примечание в разборе, запись для учителя прежняя
    // v42-7: номера строк и издание → «Источник», для журнала сохраняем полный over.
    const ref42 = j.source?.replace(/[;,]?\s*финальн.*$/i, '') || '';
    const fragment42 = ref42.match(/фр\.\s*(\d+)/i);
    const heading42 = `${c.short} · ${j.title}` + (fragment42 ? ` · Фрагмент ${fragment42[1]}` : '');
    const res = await S.jokeWindow({ heading42, over: `${c.short} · ${j.title}${j.source ? ' · ' + j.source.replace(/[;,]?\s*финальн.*$/i, '') : ''}`, quote: T.line, cards: this.cards(), sec: this.K.jokeSec || 35, paused: () => this.paused });
    stopA?.(); AUD_L.forEach(a => S.addActor(a));
    // оценка
    const right = j.guess ? res === 'g:' + j.guess : (j.keys || []).includes(res);
    const rid = res.startsWith?.('r:') ? res.slice(2) : null;
    const misled = rid && this.rumor(rid)?.misleads === j.id;
    let verdict, cls;
    if (res === 'timeout') { verdict = 'Зал смеётся без тебя: время шутки прошло.'; cls = 'no'; this.laugh(1) }
    else if (right) { verdict = 'Понял! Ты смеёшься вместе с залом.'; cls = 'ok'; this.laugh(1.3) }
    else if (rid) { verdict = misled ? 'Ты засмеялся один. Сосед косится: «Ты чего?» Слух подвёл.' : 'Слух сюда не подходит — зал смеётся над другим.'; cls = 'no'; audio.tick(140, 0.1) }
    else { verdict = 'Не то: зал смеётся над другим.'; cls = 'no'; this.laugh(0.7) }
    this.f.jokes[j.id] = { ok: right, used: res, misled: !!misled }; this.save();
    if (misled) { await S.eraseCard({ id: res, title: this.rumor(rid).title || 'Слух', text: this.rumor(rid).text, who: this.rumor(rid).who, reliability: 'слух' }); (f => { f.erased = f.erased || []; f.erased.push(rid) })(this.f); this.badge() }
    if (right && j.id && (j.keys || []).includes('barley')) { await this.barley(); this.laugh(1, true) } // v33-5 (вид: ячмень): после неверного ответа ловля не начинается
    const kw = k => `«${this.key(k)?.title}» — ${WHERE[this.key(k)?.where] || ''}`; // v27 (v27-1): при промахе — где был ключ, как в разборе
    const need = j.guess ? `догадка «${this.guess(j.guess)?.title}» (${(this.guess(j.guess)?.keys || []).map(kw).join(' + ')})` : (j.keys || []).map(kw).join(' или ');
    const qDone = j.id === 'beetle' && this.f.q === 'open' && this.AI.prologue_q_closed; if (qDone) { this.f.q = 'closed'; this.save() } // v27 (v27-1): вопрос из пролога закрыт (и при промахе — ответ в «Что под шуткой»)
    const html = `<p class="verdict ${cls}">${esc(verdict)}</p>${qDone ? `<p class="qclosed">${esc(this.AI.prologue_q_closed)}</p>` : ''}${right ? '' : `<p class="need">Открывает: ${esc(need)}.</p>`}${j.react ? `<p><i>${esc(j.react)}</i></p>` : ''}<div class="card idea"><b>Что под шуткой</b><span>${esc(T.explain)}</span>${j.idea ? `<span class="tag">${esc(j.idea)}</span>` : ''}</div>${T.note ? (n => `<p class="soft">${n.tag ? `<span class="badge">${esc(n.tag)}</span> ` : ''}${esc(n.note)}</p>`)(this.note(T.note)) : ''}`;
    await ui.plaque({ over: `${c.short} · ${j.title}`, html: html + (ref42 ? `<details class="soft"><summary>Источник</summary>${esc(ref42.replaceAll('K–A', 'Kassel–Austin'))}</details>` : ''), buttons: [{ label: 'Дальше', primary: true }], side: 'right' });
    ui.clear();
    if (st === STAGES.beetle) await this.take('crane', { over: `${c.short} · после сцены` }); // v26: T33.crane (строка 156 — после сцены с жуком)
  }
  // v33-5: throwBarley и barley — переопределены в src/vid5.js (корзина V07, ловля легче)
  /** v23: бросок ячменя у жертвенника (T09, places.procession[1]) — взять горсть из корзины канефоры и бросить на жертвенник:
   *  перетащить или нажать корзину, потом жертвенник; зёрна V12d летят к огню. Ключ «Ячмень» — за действие. Тексты подсказок — ИИ. */
  throwBarley() {
    S.hideTalk();
    return new Promise(res => {
      const box = document.createElement('div'); box.className = 'throw';
      box.innerHTML = `<div class="thint">Возьми горсть ячменя из корзины канефоры и брось на жертвенник.</div><button class="tbasket" type="button" aria-label="Корзина канефоры"><span>Корзина</span></button><button class="taltar" type="button" aria-label="Жертвенник"><span>Жертвенник</span></button>`;
      document.getElementById('ui').appendChild(box);
      const bk = box.querySelector('.tbasket'), al = box.querySelector('.taltar'), hint = box.querySelector('.thint');
      let held = false, drag = null, done = false;
      const inAltar = (x, y) => { const r = al.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom };
      const cleanup = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up) };
      const fly = (x, y) => { // горсть летит в огонь: четыре зерна V12d
        if (done) return; done = true; cleanup(); bk.classList.remove('sel');
        const st = box.getBoundingClientRect(), a = al.getBoundingClientRect();
        for (let i = 0; i < 4; i++) {
          const g = document.createElement('img'); g.className = 'tgrain'; g.alt = ''; g.src = S.asset('V12d_barley_0' + (i + 1));
          g.style.left = (x - st.left + (i - 1.5) * 8) + 'px'; g.style.top = (y - st.top) + 'px'; box.appendChild(g);
          setTimeout(() => { g.style.left = (a.left + a.width * (0.3 + 0.13 * i) - st.left) + 'px'; g.style.top = (a.top + a.height * 0.4 - st.top) + 'px'; g.style.opacity = 0 }, 40 + i * 90);
        }
        audio.tick(300, 0.08); hint.textContent = 'Зёрна летят в огонь. Теперь и ты в обряде.';
        setTimeout(() => { box.remove(); this.give('barley'); res() }, 1600);
      };
      const mv = e => {
        if (!drag) return;
        if (!drag.g && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) { drag.g = document.createElement('img'); drag.g.className = 'thand'; drag.g.alt = ''; drag.g.src = S.asset('V12d_barley_02'); document.body.appendChild(drag.g) }
        if (drag.g) { drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px'; al.classList.toggle('over', inAltar(e.clientX, e.clientY)) }
      };
      const up = e => {
        if (!drag) return; const d = drag; drag = null;
        if (!d.g) { held = true; bk.classList.add('sel'); hint.textContent = 'Горсть в руке. Теперь нажми на жертвенник.'; return }
        d.g.remove(); al.classList.remove('over'); if (inAltar(e.clientX, e.clientY)) fly(e.clientX, e.clientY);
      };
      bk.addEventListener('pointerdown', e => { e.preventDefault(); drag = { x0: e.clientX, y0: e.clientY, g: null } });
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      al.onclick = () => { if (!held) { hint.textContent = 'Сначала возьми горсть из корзины канефоры.'; return } const b = bk.getBoundingClientRect(); fly(b.left + b.width / 2, b.top + b.height / 2) };
    });
  }
  /** Ячмень летит в зал — поймать зерно. */
  barley() {
    const T = this.B.barley_game;
    return new Promise(res => {
      const box = document.createElement('div'); box.className = 'barley'; box.innerHTML = `<div class="bl">${esc(T.go)}</div>`;
      document.getElementById('ui').appendChild(box); let caught = false;
      for (let i = 0; i < 14; i++) {
        const g = document.createElement('button'); g.className = 'grain'; g.setAttribute('aria-label', 'Зерно');
        g.style.background = `url(assets/b/V12d_barley_0${1 + (i % 4)}.webp) center/contain no-repeat`; g.style.border = 'none';
        g.style.left = (15 + Math.random() * 70) + '%'; g.style.animationDelay = (i * 0.17) + 's'; g.style.animationDuration = (1.6 + Math.random() * 0.8) + 's';
        g.onclick = () => { if (caught) return; caught = true; g.classList.add('got'); audio.tick(420, 0.1); setTimeout(() => { box.remove(); ui.notice(esc(T.ok), 2600).then(() => res()) }, 500) };
        box.appendChild(g);
      }
      setTimeout(() => { if (!caught) { caught = true; box.remove(); ui.notice(esc(T.miss), 2600).then(() => res()) } }, 4800);
    });
  }

  // ---------- 8. «Фратеры»: один обрывок открывается ----------
  async pPhratores() {
    await this.rumorMorning(2);
    const P = this.B.phratores, c = COMEDY.phratores, jokes = (this.K.jokes || []).filter(j => j.comedy === 'phratores');
    const stopT = this.morningTragedy();
    await this.line('', this.B.days[2], { over: `Третья комедия · ${c.author}, ${c.short}` });
    stopT(); S.backdrop('V14_skene_background_01', AUD);
    await this.line('', P.poet, this.note(P.note));
    for (const j of jokes) await this.joke(j);
    { const C = this.B.chorus; if (C?.phratores) await this.chorusAddress('phratores', C.phratores, this.note(C.note)) } // v26: T21.K3 (строка 226)
    const opened = jokes.some(j => this.f.jokes[j.id]?.ok);
    // v25: обрывки свёрнуты — игрок разворачивает каждый нажатием; понятый ключом помечен, «Дальше» — когда развёрнуты все
    const html = `<p>От пьесы дошли около пяти коротких обрывков. Разверни каждый: один — о Гиперболе — можно понять ключом, над остальными зал смеётся, а мы уже не узнаем почему.</p><div class="papyri">${P.fragments.map((fr, i) => `<div class="papyrus rolled ${i === 0 ? (opened ? 'open' : '') : 'shut lost'}" role="button" tabindex="0" style="--pap:url(assets/b/${PAP[i]}.webp)"><b>${esc(fr.text)}</b><small>${esc(fr.cap)}</small>${i === 0 ? (opened ? '<span class="pk">понято ключом «Гипербол — новый вождь»</span>' : '<span class="pk no">понять помог бы ключ «Гипербол — новый вождь»</span>') : '<span class="pk no">зал смеётся, а почему — не узнаем</span>'}</div>`).join('')}</div><p class="soft">${esc(P.after)}</p><p class="soft">${esc(P.note2)}</p>`;
    const done = ui.plaque({ over: '«Фратеры» · обрывки', html, buttons: [{ label: 'Дальше', primary: true }], side: 'center', wide: true });
    const pl = document.querySelector('#ui .plaque'), nx = pl?.querySelector('.acts .btn');
    if (nx) { nx.disabled = true; nx.title = 'Сначала разверни все обрывки' }
    pl?.querySelectorAll('.papyrus.rolled').forEach(n => { const open = () => { if (!n.classList.contains('rolled')) return; n.classList.remove('rolled'); audio.tick(240, 0.06); if (nx && !pl.querySelector('.papyrus.rolled')) nx.disabled = false }; n.onclick = open; n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open() } } });
    await done; ui.clear();
    // v26: T20 (строки 215–219) — тема пьесы: положить обрывок на одну из трёх догадок; ответ — T20.6
    const TH = P.theme;
    if (TH) {
      S.hideTalk();
      const r = await S.dragTo({ cls: 'theme', head: { over: '«Фратеры» · догадка', text: esc(TH.q), hint: 'Перетащи обрывок на тему — или нажми обрывок, потом тему.' },
        items: [{ id: 'frag', x: 50, y: 76, w: 10, cls: 'thing', html: `<div class="thing"><img src="${S.asset('V07_papyrus_fragment')}" alt=""><span>Обрывки</span></div>` }],
        targets: ['A', 'B', 'C'].map((k, i) => ({ id: k, x: 20 + i * 27, y: 42, w: 24, h: 24, cls: 'idea', label: TH.options[k] })) }); // v26: левее — третья тема не на знатоке справа
      const k = r?.target; if (k) { this.f.choices.phrTheme = k; this.save();
        await this.line('', TH.answer[k], { over: `«Фратеры» · ${TH.options[k]}` }) } // v41: не успел — темы нет
    }
    await this.take('fragment', { over: '«Фратеры» · обрывки' }); // v26: T33.fragment (строка 222)
    await this.waxNote('phratores'); // v28 (волна 2): T22
  }

  // ---------- 9. Голос, разговор после голосования, урны, оглашение ----------
  async pVote() {
    const V = this.B.vote, A = this.B.announce, f = this.f;
    // v25 (замечание Златы 14.12: «зачем сначала выбирается табличка, а потом кладётся одна?»): три таблички лежат на столе,
    // игрок перекладывает одну в урну — это и есть голос. Фон — стол без нарисованных табличек (правка ИИ над V10b команды).
    S.hideTalk(); S.backdrop('V10b_lottery_table_empty_v38', []); // v38: стол без руки
    const opts = [['peace', 'Аристофан', '«Мир»'], ['kolakes', 'Эвполид', '«Льстецы»'], ['phratores', 'Левкон', '«Фратеры»']], VY = [51.8, 66, 81.6]; // места нарисованных табличек
    const stopChant = await this.crowdPressure(); S.hideTalk(); S.backdrop('V10b_lottery_table_empty_v38', []); await this.voteNotesV28(); // v38: стол без руки
    // v28 (волна 2): T25 давление зала — скандирование слышно и в окне голоса
    const vn = this.note(V.note);
    const vr = await S.dragTo({ cls: 'vote', head: { pos: 'right', over: 'Голосование', text: this.voteHeadV28(V), note: vn.note, tag: vn.tag, hint: 'Переложи одну табличку в урну — это и есть твой голос. Можно нажать табличку, потом урну.' },
      items: opts.map(([id, a, t], i) => ({ id, x: 61, y: VY[i], w: 28, cls: 'vtab', html: `${esc(t)}<small>${esc(a)}</small>` })),
      targets: [{ id: 'urn', x: 21, y: 52, w: 30, h: 52, cls: 'urn', label: 'Урна судей' }] });
    f.vote = vr ? vr.item : null; audio.tick(200, 0.1); this.save(); this.nod(this.voteSide()); // v27 (v27-1) // v41: не успел — голос не засчитан (null)
    stopChant(); // v28 (волна 2)
    // разговор после голосования: доводы — только с таблички; v25: ключ кладут гончару, а не выбирают в окне
    S.backdrop('theatre_odeon_and_audience', [HERO, R('V01_potter_walk_sheet', 91.5, 46, { col: 0, flip: true })]);
    for (const q of this.K.afterVote || []) {
      const qq = q.qByVote?.[f.vote] || q.q; // v23 (Ц3): первый вопрос — свой под каждый голос (решение Златы 14.12)
      const id = await this.keyTo({ over: 'Гончар из Бутад спрашивает · ответь ключом', who: 'Гончар из Бутад', q: qq, to: 'Гончару', cancel: 'Промолчать' });
      const base = id?.startsWith('g:') ? this.guess(id.slice(2))?.keys || [] : [id];
      const good = !!id && (q.keys || []).some(k => base.includes(k));
      f.after.push(good);
      await this.line('Гончар из Бутад', good ? 'Вот это довод! Значит, ты не просто так смеялся.' : id ? 'Хм. Это про другое. Не убедил.' : 'Молчишь? Ну, табличка твоя.', { mood: good ? 1 : 3 }); // v35 (финал вида): «Не убедил» / «Молчишь?» — огорчённый портрет
    }
    // v25: отдельное окно «Опусти в урну» убрано — табличка уже в урне; дальше архонт вынимает пять из десяти
    S.hideTalk();
    // урны: 10 табличек, вынимают 5
    S.backdrop('theatre_odeon_and_audience', [{ src: 'V10_lottery_urn', x: 66, b: 8, h: 40, cls: 'still' }, { src: 'V10_archon', x: 90.5, b: 2, h: 52, flip: true }]); // окно урны — слева
    const winner = 'kolakes', ids = ['kolakes', 'peace', 'phratores'], title = id => COMEDY[id].short;
    const drawnMine = !!f.vote && Math.random() < 0.5, drawn = []; // v41: без голоса — своей таблички в урне нет
    if (drawnMine) drawn.push({ v: f.vote, mine: true });
    let w = drawn.filter(d => d.v === winner).length;
    while (drawn.length < 5) { const need = 3 - w, slots = 5 - drawn.length; if (need >= slots) { drawn.push({ v: winner }); w++ } else { const v = ids[Math.floor(Math.random() * 3)]; if (v !== winner && drawn.filter(d => d.v === v).length + 1 >= 3) continue; drawn.push({ v }); if (v === winner) w++ } }
    const order = shuffle(drawn);
    const p = ui.plaqueEl({ over: 'Урна судей', html: `<p>${esc(V.urn)}</p><div class="tablets" id="tb"></div><div id="res"></div><p class="soft">${esc(this.note(V.note2).note)}</p>`, side: 'left' });
    const tb = p.querySelector('#tb');
    for (const d of order) { await sleep(800); audio.tick(180 + Math.random() * 60); tb.insertAdjacentHTML('beforeend', `<div class="tablet${d.mine ? ' mine' : ''}">${esc(title(d.v))}${d.mine ? '<small>твоя табличка</small>' : ''}</div>`) }
    p.querySelector('#res').innerHTML = `<p><b>${esc(!f.vote ? (this.B._v41?.vote_none || 'Твоей таблички в урне нет: голос не засчитан.') : drawnMine ? V.drawn : V.not_drawn)}</b></p>`; // v41
    const b = document.createElement('button'); b.className = 'btn primary'; b.textContent = 'Слушать глашатая'; p.querySelector('.acts').appendChild(b);
    await new Promise(r => b.onclick = r); ui.clear();
    f.drawnMine = drawnMine;
    // венчание: Эвполид на орхестре (дальний план, выше окна реплики), венок над головой; портреты соперников — рамками по бокам
    S.backdrop('theatre_wooden_skene', [{ sheet: HERALD, row: 0, col: 2, x: 36, b: 44, h: 14, id: 'her36' }, { src: 'V01_eupolis', x: 52, b: 44, h: 15, id: 'eup' }]); // v36: говорит глашатай — он на орхестре; висящего венка нет (было: портреты соперников + V18_ivy_wreath над Эвполидом — «три венка»)
    this.laugh(1.4);
    await this.line('Глашатай', A.herald, { ...this.note(A.note), ...this.btn(this.WD.herald) }); // v27 (v27-1): «Слушаю» (T34, строка 503)
    this.wreath36(); // v36: плющевый венок опускается на голову Эвполида (src/v36.js)
    await this.line('', A.cap, this.note(A.note2));
    S.addActor({ src: 'V18_aristophanes_disappointed', x: 9.5, b: 3, h: 34, cls: 'still portrait' }); S.addActor({ src: 'V18_leucon_forced_smile', x: 90.5, b: 3, h: 34, cls: 'still portrait' }); // v36: соперники — на своей реплике
    await this.line('', `${A.aristophanes} ${A.leucon}`);
    await this.komos(); // v28 (волна 2): T28 комос
    // вечер: из театра по дорожке к дому хорега
    S.hideTalk(); W.open({ at: 'theatre', tint: 'evening' }); W.clearNpcs();
    W.sprite('choregos', { sheet: 'V02_choregos_walk_sheet', at: N_YARD, face: 'front' });
    const Wd = this.B.widow, wid = !!(f.widow && Wd); let y = 'go';
    if (wid && !f.brk) { // v29 (волна 3): сын у ворот — только для сохранений до перерыва T23.0; v21: T23.1 (строки 251–255) — сын вдовы, уже в хитоне, стоит на дороге у ворот; встреча — по выбору
      W.sprite('son', { sheet: SON, at: [328, 425], face: 'right' });
      y = await this.walkGoal({ over: 'Вечер после состязания', text: 'Хорег из Лакиад зовёт хор и друзей к столу. А у ворот стоит сын вдовы из Ахарн — уже без доспехов.', targets: [{ id: 'son', node: 'g1', label: 'Сын вдовы', sub: 'у ворот' }, { id: 'y', node: 'yardS', label: 'Двор хорега', sub: 'стол хорега' }] });
      if (y === 'son') {
        // v26: не кнопки-реплики, а весть: положить на сына «Просьбу вдовы» или «Сын в строю» (тексты вопросов — строки 253, 255)
        this.street(SON); W.faceTo('hero', 'son');
        const nw = await this.newsTo({ over: 'Вечер · у ворот', who: '', q: Wd.t23_cap, to: 'Сыну вдовы', cancel: 'Пройти мимо' });
        if (nw) {
          const a = nw === 'ask' ? 0 : 1;
          await ui.notice(esc(`Ты: «${Wd.t23_ask[a]}»`), 2600); // v41: ждёт нажатия
          await this.say(SON, 'Сын вдовы', Wd.t23_son[a]);
          f.choices.son = a === 0 ? 'mother' : 'saw'; this.giveNews('words'); this.save();
        }
      }
    }
    if (y !== 'y') await this.walkGoal({ over: 'Вечер после состязания', text: 'Хорег из Лакиад зовёт хор и друзей к столу.', targets: [{ id: 'y', node: 'yardS', label: 'Двор хорега', sub: 'стол хорега' }] });
    // вечер: стол хорега (V19b, T29.2 — строка таблицы 355), чей-то треножник вдали (V19a)
    // v42-3: безымянная фигура → хозяин
    S.backdrop('map_yard', [HERO, YARD_CIRCLE, YARD_TRIPOD, { src: 'V19b_choregos_toast', id: 'host', x: 92, b: 2, h: 48 }], { tint: 'evening', dim: 1 }); // v24: хор и треножник — на полу двора
    await this.echoTable(); // v29 (волна 3): отклики без слов — блюдо, хорег сперва к хору
    const TB = this.B.table || {};
    // v42-3: окно → облачко у говорящего
    await this.own42('host', 'Хорег из Лакиад', TB.toast || 'Чаши на стол! У кого после песни ещё осталось дыхание, пусть зовёт остальных.', { over: 'Вечер · стол хорега', tag: 'V в.', note: 'Хорег обязан был угостить хор (Аристофан, «Ахарняне», 1154–1155).' });
    // v42-3: окно → облачко у говорящего
    if (TB.toast2) await this.own42('host', 'Хорег из Лакиад', TB.toast2); // v26: T29.2, вторая реплика (строка 356)
    if (this.f.dith?.win) await this.tripodWin(); // v29 (волна 3): T29.1 — треножник Ойнеиды
    if (TB.far && !this.f.dith?.win) { // v29: только при поражении хора; v26: T29.3 — чужой треножник вдали: нажать на него, потом — в сумку (строки 357, 360, 483)
      S.hideTalk();
      await S.spots({ cls: 'tripod', head: { pos: 'left', over: 'Вечер · стол хорега', text: 'Вдали в свете факелов что-то блестит.', hint: 'Нажми на то, что блестит вдали.' }, spots: [{ id: 'tripod', x: 34, y: 50, w: 7, h: 11, label: 'Треножник' }] }); // текст задания — ИИ
      await this.line('', TB.far, { pos: 'left' });
      await this.take('tripod', { over: 'Вечер · стол хорега', x: 60, y: 56 });
      // v42-3: окно → облачко у говорящего
      await this.own42('host', 'Хорег из Лакиад', TB.next);
      // «За Ойнеиду!» (строка 359) — не кнопка: поднести свою чашу к чаше хорега (V19b) [решение ИИ]
      S.hideTalk();
      await S.dragTo({ cls: 'toast', head: { pos: 'left', over: 'Вечер · стол хорега', text: esc(`${TB.btn}`), hint: 'Подними чашу: перетащи её к чаше хорега — или нажми чашу, потом хорега.' },
        items: [{ id: 'cup', x: 58, y: 66, w: 9, cls: 'thing', html: `<div class="thing"><img src="${S.asset('V07_cup')}" alt=""><span>Твоя чаша</span></div>` }], targets: [{ id: 'npc', x: 90, y: 58, w: 18, h: 44, cls: 'npc', label: TB.btn }] });
      audio.tick(520, 0.08); await ui.notice(esc(`«${TB.btn}»`), 2000); // v41: ждёт нажатия
    }
    if (!wid) return;
    // v21: T28.3–4 (строки 339–349) — к столу подходит вдова; ответы зависят от того, говорил ли герой с сыном
    S.backdrop('map_yard', [HERO, YARD_CIRCLE, YARD_TRIPOD, { sheet: WIDOW, x: 91.5, b: 2, h: 46, row: 1, flip: true, play: true, from: 112, dur: 1600, then: { row: 0, col: 0, play: false } }], { tint: 'evening', dim: 1 });
    S.hideTalk(); await sleep(1700);
    const met = !!f.choices.son, L = met ? Wd.t28_met : Wd.t28_missed;
    // v26: ответ вдове — весть, а не кнопка: «Слова сына» → передать слова; «Сын в строю» → рассказать, как видел.
    // Кнопка — сказать коротко (последняя реплика из строк 345 / 349). Реплики и ответы вдовы — строки 340–350
    const nw = await this.newsTo({ over: 'Вечер · стол хорега', who: 'Вдова из Ахарн', q: Wd.t28_q, to: 'Вдове', cancel: L[L.length - 1][0] });
    const i = nw === 'words' ? 1 : nw === 'seen' || nw === 'ask' ? 0 : L.length - 1;
    await ui.notice(esc(`Ты: «${L[i][0]}»`), 2600); // v41: ждёт нажатия
    await this.line('Вдова из Ахарн', L[i][1]);
    f.choices.widowTold = (met ? 'met' : 'missed') + i; this.save();
  }

  // ---------- v26: разбор вещей из сумки (T31.2) ----------
  async itemIdeas() {
    const B = this.B.bag, f = this.f; if (!B) return;
    const have = shuffle((f.items || []).filter(id => B.items[id])).slice(0, 3); f.ideas = {}; // три вещи из полученных — случайно [решение ИИ]
    for (let n = 0; n < have.length; n++) {
      const id = have[n], I = B.items[id], ord = shuffle([0, 1, 2, 3]); let tries = 0; ui.clear();
      const pos = [[57, 44], [83, 44], [57, 76], [83, 76]];
      const ri41 = await S.dragTo({ cls: 'idea', head: { pos: 'left', over: `Разбор · 3 из 8 · вещь → идея · ${n + 1} из ${have.length}`, text: esc(B.q), hint: 'Положи вещь на идею, которую она открывает: перетащи или нажми вещь, потом идею.' },
        items: [{ id, x: 22, y: 64, w: 15, cls: 'thing', html: this.itemHtml(id) }],
        targets: ord.map((k, i) => ({ id: String(k), x: pos[i][0], y: pos[i][1], w: 24, h: 26, cls: 'idea', label: I.ideas[k] })),
        check: (_, t) => { tries++; if (+t === I.right) return true; return `Не то. ${B.hint}` } });
      if (!ri41) { f.ideas[id] = null; this.save(); continue } // v41: не успел — идея не названа
      f.ideas[id] = tries; this.save(); audio.tick(320, 0.08);
      await ui.notice(esc(tries === 1 ? 'Верно — с первого раза.' : `Верно — с попытки ${tries}.`), 1800); // v41: ждёт нажатия
    }
    // v26 (v26-7, решение Златы 15.12): поле «своими словами» (строки 401–402) перенесено к вопросу T31.5 — шаг «Как я судил» (judgeStep);
    // если блока judge нет — остаётся здесь, как было
    if (this.B.judge) return;
    ui.clear();
    const p = ui.plaque({ over: 'Разбор · 3 из 8 · своими словами', html: `<p>${esc(B.q)}</p><textarea class="free" rows="3" maxlength="400" placeholder="${esc(B.free)}"></textarea><p class="soft">${esc(B.hint)}</p>`, buttons: [{ label: 'Дальше', primary: true }], side: 'center', wide: true });
    const ta = document.querySelector('#ui .plaque textarea.free'); ta?.focus({ preventScroll: true });
    await p; f.free = (ta?.value || '').trim(); this.save();
  }
  /** v26: строки итога для учителя — вещи, «своими словами» (шаблон команды, строки 466–467), вдова и выборы поступков. */
  teacherV26() {
    const f = this.f, B = this.B.bag || {}, ch = f.choices || {}, out = [];
    const ia = Object.entries(f.ideas || {}).map(([id, t]) => `${(n => n[0].toLowerCase() + n.slice(1))(B.items?.[id]?.name || id)} — ${t == null ? 'не успел' : t === 1 ? 'верно сразу' : `верно с попытки ${t}`}`).join('; ');
    out.push(`Сумка: ${(f.items || []).length} из ${Object.keys(B.items || {}).length}`);
    out.push(fmt(B.line_items || 'Артефакты: {items_and_answers}', { items_and_answers: ia || '—' }));
    out.push(fmt(B.line_free || 'Своими словами: {free_text}', { free_text: f.free || '—' }));
    const RE = { loud: 'громко', stand: 'встал молча', sit: 'остался сидеть' }, CR = { smile: 'улыбнулся', still: 'не подал виду', away: 'отвернулся' };
    const yard = { honor: 'хору — «честь стоит денег»', turns: 'соседу — «каждый в свой черёд»', self: 'себе' }[f.yard];
    const toast = { all: 'здравица «За Ойнеиду — во всём!»', gods: 'возлияние «Дионису и Ойнею»', silent: 'возлил молча' }[f.toast], meat = { share: 'взял кусок и передал блюдо', best: 'выбрал кусок получше себе', cancel: 'отказался' }[ch.meat]; // v26: T04, T10
    out.push(`Поступки: ${[toast && `у статуй — ${toast}`, meat && `доля мяса — ${meat}`,yard && `серебро хорега — ${yard}`, ch.silver && `дань — ${RE[ch.silver]}`, ch.youths && `сыновья павших — ${RE[ch.youths]}`, f.oath != null && `клятва — ${(this.B.oath.options.split(' / ')[f.oath] || '').toLowerCase()}`, ch.chorus && `хоры — ${Object.values(ch.chorus).map(v => CR[v]).join(', ')}`].filter(Boolean).join('; ') || '—'}`);
    if (f.widow) out.push(`Вдова: ${ch.son ? 'сына нашёл в строю и поговорил с ним' : (f.news || []).includes('seen') ? 'сына нашёл в строю, не поговорил' : 'сына не искал'}${ch.sonMiss ? ` (ошибок при поиске: ${ch.sonMiss})` : ''}; вдове — ${(t => t ? ((/^met/.test(t) ? ['рассказал, как видел', 'передал слова сына', 'сказал коротко'] : ['рассказал, как видел', 'ободрил'])[+t.slice(-1)] || '—') : '—')(String(ch.widowTold || ''))}`);
    // v26 (v26-7): стороны судьи, участие и собрание (T30, T31.3–T31.4) [решение ИИ: формулировки строк]
    const J = this.B.judge; if (J) {
      const SD = { oath: 'клятва', phyle: 'фила', demos: 'демос' }, w = this.sides(), P = this.participation(), A = ch.assembly;
      out.push(`Стороны: клятва ${w.oath}, фила ${w.phyle}, демос ${w.demos} → в портрете: ${SD[this.sideMax(w)]}`);
      out.push(`Участие: ${{ high: 'высокое', mid: 'среднее', low: 'низкое' }[P.level]} (${P.k} из ${P.n})`);
      if (A && J.speakers[A.who]) out.push(`Собрание: говорил ${(s => s[0].toLowerCase() + s.slice(1))(J.speakers[A.who].who)}; ответ — табличка ${(J.places[A.answer] || '').toLowerCase()} (${SD[A.answer]})`);
    }
    return out;
  }
  // ---------- v26 (v26-7): три стороны судьи — клятва, фила, демос (план команды, строка 362) ----------
  // Веса — решение ИИ по таблице §2 предложения v26 «концовки и выборы» (принято Златой 15.12): поступок даёт 1 одной стороне или никому.
  sides() {
    const f = this.f, ch = f.choices || {}, w = { oath: 0, phyle: 0, demos: 0 }, add = s => { if (s) w[s]++ };
    // v27 (v27-1): карты весов — в SIDE_W (вверху файла), значения прежние
    add(SIDE_W.toast[f.toast]);                                    // T04 здравица у статуй
    add(SIDE_W.yard[f.yard]);                                      // T05 серебро хорега
    add(SIDE_W.meat[ch.meat]);                                     // T10 доля мяса
    add(SIDE_W.silver[ch.silver]);                                 // T13.2 серебро союзников
    add(SIDE_W.youths[ch.youths]);                                 // T13.3 сыновья павших
    add(SIDE_W.oath[f.oath]);                                      // T15 взгляд при клятве
    Object.values(ch.chorus || {}).forEach(v => add(SIDE_W.chorus[v])); // T21 обращения хоров; v26 (v26-7): «отвернуться к своим» — фила (решение Златы 16.12: «по сюжету так лучше»)
    add(this.voteSide());                                          // голос
    add(SIDE_W28.dispute[ch.dispute]); add(SIDE_W28.guest[ch.guestAnswer]); // v28 (волна 2): T24 спор своих, T23.4 гость
    return w;
  }
  /** Голос: за комедию с наибольшей долей понятых шуток (доля > 0) — клятва; иначе за «Мир» (зал смеётся на всех его шутках) — демос; иначе — фила [решение ИИ, передача v6 §3]. */
  voteSide() {
    const f = this.f, J = this.K.jokes || []; if (!f.vote) return null;
    const sh = {}; for (const c of Object.keys(COMEDY)) { const js = J.filter(j => j.comedy === c); sh[c] = js.length ? js.filter(j => f.jokes?.[j.id]?.ok).length / js.length : 0 }
    const top = Math.max(...Object.values(sh));
    if (top > 0 && sh[f.vote] === top) return 'oath';
    return f.vote === 'peace' ? 'demos' : 'phyle';
  }
  /** На собрание приходит сторона с наименьшим весом (при равенстве — «фила, демос, клятва»); портрет — наибольший вес (при равенстве — «клятва, демос, фила»), чтобы при равных весах они не совпали [решение ИИ]. */
  sideMin(w) { return ['phyle', 'demos', 'oath'].reduce((a, s) => w[s] < w[a] ? s : a) }
  sideMax(w) { return ['oath', 'demos', 'phyle'].reduce((a, s) => w[s] > w[a] ? s : a) }
  /** T31.3 — участие: доля поступков «сделал», а не «остался в стороне», из возможных в этом прохождении. ≥ 2/3 — высокое, ≥ 1/3 — среднее [решение ИИ: ветки разной длины, поэтому доля, а не порог 9/5]. */
  participation() {
    const f = this.f, ch = f.choices || {}, a = [];
    if (f.toast) a.push(f.toast !== 'silent');
    if (f.yard) a.push(f.yard !== 'self');
    if (ch.meat) a.push(ch.meat !== 'cancel');
    if (ch.silver) a.push(ch.silver !== 'sit');
    if (ch.youths) a.push(ch.youths !== 'sit');
    Object.values(ch.chorus || {}).forEach(v => a.push(v === 'smile'));
    if (ch.nuts != null) a.push(!!ch.nuts);
    if (f.widow) a.push(!!ch.son);
    const k = a.filter(Boolean).length, n = a.length, r = n ? k / n : 0;
    return { k, n, level: r >= 2 / 3 ? 'high' : r >= 1 / 3 ? 'mid' : 'low' };
  }
  // ---------- v26 (v26-7): собрание T30 (строки 362–396) — перед разбором. Говорит сторона с наименьшим весом; ответ — действием ----------
  async assembly() {
    const J = this.B.judge, f = this.f, w = this.sides(), who = this.sideMin(w), P = J.speakers[who];
    // гражданин с верхних рядов — сидящий зритель V08 (ряд 0): садится рядом на скамью [решение ИИ: своего листа у него нет]
    // v42-3: земледелец стоит → подходит
    const fig = who === 'demos' ? R(P.sheet, 91.5, 34, { row: 3 }) : R(P.sheet, 91.5, 46, who === 'phyle' ? { x: 93, id: 'farmer' } : {}); // v34 (люди и портреты): ряд 3 (кудрявый бородач) — ближе всех к портрету T30_1; было: ряд 0 (лысый старик) — решение ИИ, на проверку
    S.backdrop('theatre_odeon_and_audience', [HERO, fig], { dim: 1 });
    const L32 = [['', fmt(J.intro, { who_intro: P.who_intro })]]; // текст ИИ
    if (who === 'phyle') { // указание v3 (строка 362): у земледельца — вставка о здравице, при взгляде «на своих» — ещё одна, потом вопрос
      if (P.toast?.[f.toast]) L32.push([P.who, P.toast[f.toast], f.toast === 'silent' ? 3 : 1]); // v35 (финал вида): упрёк «ни слова не сказал» — огорчённый портрет
      if (f.oath === 1 && P.oath_own) L32.push([P.who, P.oath_own]);
    }
    L32.push([P.who, P.q, who === 'demos' ? 3 : 1]); // v35 (финал вида): упрёк верхних рядов («ты хоть считался…») — огорчённый портрет
    // v42-3: пары → земледелец говорит по одному
    if (who === 'phyle') {
      await this.steps42({ farmer: 82 });
      await this.line('', L32[0][1], { over: 'Театр Диониса · перед собранием' });
      for (const [name, text, mood] of L32.slice(1)) await this.own42('farmer', name, text, { mood });
    } else for (let i = 0; i < L32.length; i += 2) { const o32 = { over: 'Театр Диониса · перед собранием' }; if (L32[i + 1]) await this.pair31(L32[i], L32[i + 1], o32); else await this.line(L32[i][0], L32[i][1], { ...o32, mood: L32[i][2] }) } // v32 (шлифовка): две реплики на экран // v35: mood
    // ответ — не кнопка: положить табличку судьи к алтарю, к своим или к верхним рядам (места — как при клятве, pLot) [решение ИИ]
    S.hideTalk();
    const r = await S.dragTo({ cls: 'judge', head: { over: 'Театр Диониса · ответь действием', who: P.who, text: esc(P.q), hint: J.drop_hint, mood: who === 'demos' ? 3 : 1 }, // v35 (финал вида): тот же упрёк — тот же портрет
      items: [{ id: 'tablet', x: 66, y: 74, w: 10, cls: 'thing', html: `<div class="thing"><img src="${S.asset('V07_judge_tablet')}" alt=""><span>${esc(J.tablet)}</span></div>` }],
      targets: [{ id: 'oath', x: 50, y: 54, w: 13, h: 15, label: J.places.oath }, { id: 'phyle', x: 24, y: 66, w: 17, h: 20, label: J.places.phyle }, { id: 'demos', x: 37, y: 41, w: 26, h: 11, label: J.places.demos }] });
    const a = r?.target || who; audio.tick(320, 0.08);
    f.choices.assembly = { who, answer: a, w }; this.save();
    await this.line('', `Ты: «${J.answers[a]}»`, this.note(J.note)); // T30.2 (строки 393–395) и справка T30.3 (396)
  }
  // ---------- v26 (v26-7): разбор «Как я судил» — T31.3 участие, T31.4 сторона, T31.5 вопрос + поле «Своими словами» (перенесено из «вещь → идея») ----------
  async judgeStep() { // v42-5: общая прокрутка → прокручивается текст над полем
    const J = this.B.judge, B = this.B.bag || {}, f = this.f; if (!J) return;
    const w = this.sides(), P = this.participation(), top = this.sideMax(w);
    ui.clear();
    const p = ui.plaque({ over: 'Разбор · 6 из 8 · как я судил', title: J.title, html: `<div class="judgeme"><div class="reason42"><p>${esc(J.part[P.level])}</p><p>${esc(J.side[top])}</p><p class="soft">${esc(fmt(J.sides_line, w))}</p><p><b>${esc(J.q)}</b></p></div><textarea class="free" rows="2" maxlength="400" placeholder="${esc(B.free || 'Своими словами')}"></textarea><p class="soft">${esc(J.free_hint)}</p></div>`, buttons: [{ label: 'Дальше', primary: true }], side: 'center', wide: true });
    const ta = document.querySelector('#ui .plaque textarea.free'); ta?.focus({ preventScroll: true });
    // v26 (v26-7): поле в 2 строки — при «низком» участии подпись не уходила под кнопку (кадр B)
    const T41 = timed41({ kind: 'задание', over: 'Разбор · 6 из 8 · как я судил', q: J.q, sec: 90, alive: () => !!ta?.isConnected, onMiss: () => document.querySelector('#ui .plaque .acts .btn.primary')?.click() }); // v41: текст не теряется — «Дальше» нажмётся сам
    ta?.addEventListener('input', () => T41.touch());
    await p; T41.stop('своими словами'); f.free = (ta?.value || '').trim(); f.choices.portrait = { level: P.level, k: P.k, n: P.n, side: top }; this.save();
  }
  // ---------- 10. Разбор ----------
  // ===== v29 (волна 3): своя фила и праздник — T11 хор дифирамба, T23.0 перерыв, T03 схема, T09.7 погонщик, T14.3 шёпот, T29.1 треножник, отклики у стола =====
  // Тексты команды — b.json (dith, brk, demes, whisper, drover, tripod_win — с номерами строк CSV); подписи ИИ — b.json → _ai29.
  ai29(k) { return this.B._ai29?.[k] || '' }
  /** T11 (строки 89–91): хор Ойнеиды поёт дифирамб — ритм «знак у черты» (механика архива v2). Победа — 6 точных шагов из 8. */
  async pDith() {
    const D = this.B.dith, f = this.f; if (!D) return;
    const over = this.ai29('dith_over');
    S.backdrop('theatre_wooden_skene', [{ ...YARD_CIRCLE, x: 47, b: 44, h: 17, id: 'ch29' }, ...AUD]);
    await this.line('', D.cap, { over, ...this.note(D.note) });
    await this.line('', `${this.ai29('dith_intro')} ${this.ai29('dith_how')}`, { over });
    S.hideTalk();
    const hits = await this.rhythm29(8), win = hits >= 6;
    f.dith = { hits, win }; this.save(); if (hits >= 4) this.nod('phyle'); // кивок своих — как part(1) в v2 [решение ИИ]
    audio.tick(win ? 660 : 220, 0.1);
    await this.line('', win ? D.win : D.lose, { over, ...this.btn(win ? D.hear : D.exhale) }); // слова S08 «Слышу» / «Выдыхаю» (строки 496–497)
  }
  /** Ритм: знак едет к черте (75 %); нажать пробел, Enter или «Шаг», когда знак у черты (±0,09 такта). Возвращает число точных шагов. */
  rhythm29(n) {
    return new Promise(res => {
      const box = document.createElement('div'); box.className = 'rhythm';
      box.innerHTML = `<div class="lane"><div class="line"></div><div class="mark"></div></div><button class="btn primary step">${esc(this.ai29('dith_step') || 'Шаг')}</button><div class="cnt"></div>`;
      document.getElementById('ui').appendChild(box);
      const mark = box.querySelector('.mark'), cnt = box.querySelector('.cnt'), period = 1150, t0 = performance.now(); let beat = 0, hits = 0, hitThis = false;
      const hop = () => { const c = S.actor('ch29'); if (!c) return; c.classList.remove('hop29'); void c.offsetWidth; c.classList.add('hop29') };
      const press = () => {
        if (hitThis) return; hitThis = true;
        const d = Math.abs(((performance.now() - t0) % period) / period - 0.75);
        if (d < 0.09) { hits++; hop(); audio.tick(330, 0.1); box.classList.add('ok'); setTimeout(() => box.classList.remove('ok'), 180) }
        else { audio.tick(140, 0.08); box.classList.add('miss'); setTimeout(() => box.classList.remove('miss'), 180) }
      };
      const key = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); press() } };
      window.addEventListener('keydown', key, true); box.querySelector('.step').onclick = press;
      const iv = setInterval(() => {
        const el = performance.now() - t0, b = Math.floor(el / period), ph = (el % period) / period;
        if (b !== beat) { beat = b; hitThis = false }
        if (beat >= n) { clearInterval(iv); window.removeEventListener('keydown', key, true); box.remove(); return res(hits) }
        mark.style.left = (ph * 100) + '%'; cnt.textContent = fmt(this.ai29('dith_cnt'), { b: beat + 1, n, h: hits });
      }, 16);
    });
  }
  /** T23.0 (строки 250–251): перерыв после «Мира» — две встречи из пяти на карте у театра (без таймера). */
  async pBreak() {
    const Bk = this.B.brk, f = this.f; if (!BRK || !Bk) return;
    const over = this.ai29('brk_over'), who = this.B._ai29?.brk_who || {};
    f.brk = f.brk || []; f.brkPass = f.brkPass || []; this.save();
    // v42-7: фоновая попытка загрузки портрета → ждём обе картинки до реплики.
    const sheet42 = S.image42(HERALD, false, true);
    await Promise.all([S.ready42(S.image42('herald_portrait_1')), S.ready42(sheet42)]);
    S.backdrop('theatre_wooden_skene', [R(HERALD, 91.5, 46, { id: 'breakHerald42' })], { tint: 'evening' });
    if (sheet42.naturalWidth) S.actor('breakHerald42').appendChild(sheet42);
    await this.line('Глашатай', Bk.herald, { over });
    S.hideTalk(); W.open({ at: 'theatre', tint: 'evening' }); W.clearNpcs(); this._sp = undefined;
    const P = { son: [SON, [356, 428], 'g1'], morning: ['V03c_tribal_elder_walk_sheet', [326, 505], 'bend'], potter: ['V01_potter_walk_sheet', [390, 522], 'd2'], guest: ['V02_chorus_teacher_gesture_sheet', [445, 553], 'd3'], quiz: [TRAGIC, [380, 468], 'd1'] }; // решение Златы 16.12: гость с Хиоса — рисунок учителя хора (тот же лист, что у «Гражданина» в шествии); был V06c (посланец из Бреи); свой лист гостя — запросить у визуала
    const ids = Object.keys(P).filter(id => id === 'son' ? !!(f.widow && this.B.widow) : id === 'potter' ? !!this.B.nuts : id === 'morning' ? !!this.B.expert_morning : true);
    ids.forEach(id => W.sprite(id, { sheet: P[id][0], at: P[id][1], face: 'left' }));
    for (; ;) {
      const left = ids.filter(id => !f.brk.includes(id) && !f.brkPass.includes(id));
      if (f.brk.length >= 2 || !left.length) break;
      const t = await this.walkGoal({ over: `${over} · ${fmt(Bk.count, { n: f.brk.length })}`, text: Bk.cap, targets: left.map(id => ({ id, node: P[id][2], label: who[id]?.[0] || id, sub: left.length > 4 ? '' : (who[id]?.[1] || '') })) }); // v29 (волна 3): при пяти целях флажки в одну строку — иначе стопка уходит под значки сверху
      W.faceTo('hero', t); W.faceTo(t, 'hero');
      const met = await this.brkMeet(t);
      (met === false ? f.brkPass : f.brk).push(t); this.save();
    }
    S.hideTalk(); this._sp = undefined; S.backdrop(null, [], { over: true });
    await this.line('', this.ai29('brk_done'), { over: `${over} · ${fmt(Bk.count, { n: f.brk.length })}` });
  }
  /** Одна встреча перерыва. false — герой прошёл мимо (встреча не в счёт). */
  async brkMeet(id) {
    const f = this.f, over = this.ai29('brk_over');
    if (id === 'son') { // T23.1 (строки 252–256) — как у ворот в pVote (v26)
      const Wd = this.B.widow; this.street(SON); W.faceTo('hero', 'son');
      const nw = await this.newsTo({ over, who: '', q: Wd.t23_cap, to: 'Сыну вдовы', cancel: 'Пройти мимо' });
      if (!nw) return false;
      const a = nw === 'ask' ? 0 : 1;
      await ui.notice(esc(`Ты: «${Wd.t23_ask[a]}»`), 2600); // v41: ждёт нажатия
      await this.say(SON, 'Сын вдовы', Wd.t23_son[a]);
      f.choices.son = a === 0 ? 'mother' : 'saw'; this.giveNews('words'); this.save(); return true;
    }
    if (id === 'morning') { const E = this.B.expert_morning; await this.say('V03c_tribal_elder_walk_sheet', 'Знаток театра', E.text, { over, ...this.note(E.note) }); return true } // T23.2 (строки 257–258)
    if (id === 'potter') { // T23.3 (строки 259–260) — орехи, как утром в v26
      const NU = this.B.nuts;
      // v42-3: скачок с карты → встреча у узелка
      await this.potter42('theatre_odeon_and_audience', HERO, [{ src: 'V09f_snack_bundle', x: 82, b: 2, h: 9, cls: 'still', z: 3 }]);
      // v42-3: окно → облачко у говорящего
      await this.own42('potter3', 'Гончар из Бутад', NU.potter, { over: `${over} · скамьи театра`, ...this.note(NU.note) }); S.hideTalk();
      const nv = await S.spots({ cls: 'nuts', head: { text: esc(this.ai29('brk_nuts')), hint: 'Нажми на узелок — взять горсть.' }, spots: [{ id: 'take', x: 82, y: 93, w: 10, h: 12, label: 'Взять горсть' }], cancel: 'Не брать' });
      f.choices.nuts = nv === 'take'; this.save(); if (nv) { audio.tick(380, 0.06); await ui.notice(esc('Орехи хрустят: ты берёшь горсть с узелка гончара.'), 2400) /* v41: ждёт нажатия */ }
      return true;
    }
    if (id === 'guest') { if (this.guestTalk) await this.guestTalk('peace'); else await this.brkGuest(); return true } // T23.4.K1 — при слиянии работает функция волны 2
    if (id === 'quiz') { if (this.expertAsk) await this.expertAsk(); else await this.brkQuiz(); return true } // T23.5a — при слиянии работает функция волны 2
    return true;
  }
  /** Запасная T23.4.K1 (строки 261–267, справка 282) — до слияния с волной 2 (guestTalk). Стороны — SIDE_W29 (решение Златы 16.12). */
  async brkGuest() {
    const G = this.B.brk?.guest, f = this.f, over = this.ai29('brk_over'); if (!G || f.choices.guestAnswer) return;
    this.street('V02_chorus_teacher_gesture_sheet'); // решение Златы 16.12: гость с Хиоса — рисунок учителя хора (тот же лист, что у «Гражданина» в шествии); был V06c (посланец из Бреи); свой лист гостя — запросить у визуала
    const a = await this.line('Гость с Хиоса', G.q, { over, options: G.opts.map(o => ({ label: o.say, value: o.id })) });
    const o = G.opts.find(x => x.id === a) || G.opts[0];
    f.choices.guestAnswer = o.id; this.save(); this.nod(SIDE_W29.guest[o.id]);
    await this.line('Гость с Хиоса', o.reply, { over, ...this.note(G.note), mood: o.id === 'joke' ? 3 : 1 }); // v35 (финал вида): «Ещё чего!» — огорчённый портрет
  }
  /** Запасная T23.5a (строки 283–286) — до слияния с волной 2 (expertAsk). */
  async brkQuiz() {
    const Q = this.B.brk?.quiz, f = this.f, over = this.ai29('brk_over'); if (!Q || f.choices.expertAsk) return;
    this.street(TRAGIC); W.talkTo(TRAGIC);
    const a = await this.line('Знаток трагедий', Q.q, { over, options: Q.opts.map(t => ({ label: t, value: t })) });
    const ok = a === Q.right; f.choices.expertAsk = { q: 'a', ok }; this.save(); audio.tick(ok ? 520 : 180, 0.08);
    await this.line('Знаток трагедий', `${this.ai29(ok ? 'quiz_ok' : 'quiz_no')} ${Q.reply}`, { over });
  }
  /** T03 (строка 29): Ойнеида собрана из трёх частей — город, побережье, равнина. Нажать свою (Фрия — побережье). */
  async demesScheme() {
    const D = this.B.demes, A = this.B._ai29 || {}; if (!D) return;
    S.hideTalk(); this._sp = undefined; S.backdrop('map_agora', [], { dim: 2 });
    const P = { city: [50, 46], coast: [27, 73], plain: [73, 73] }, C = [50, 60]; // v29 (волна 3): схема ниже окна вопроса — оно закрывало «город»
    const box = document.createElement('div'); box.className = 'demes29';
    box.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${Object.values(P).map(([x, y]) => `<line x1="${C[0]}" y1="${C[1]}" x2="${x}" y2="${y}"/>`).join('')}</svg><div class="dm29" style="left:${C[0]}%;top:${C[1]}%">Ойнеида</div>${Object.entries(P).map(([id, [x, y]]) => `<div class="dp29 ${id}" style="left:${x}%;top:${y}%"><b>${esc(D[id])}</b><small></small></div>`).join('')}`;
    document.getElementById('ui').appendChild(box);
    await S.spots({ cls: 'demes', head: { pos: 'left', over: 'Утро · у статуй героев', text: esc(A.demes_q || ''), hint: A.demes_hint || '' }, spots: Object.entries(P).map(([id, [x, y]]) => ({ id, x, y, w: 21, h: 14, title: D[id] })), check: id => id === 'coast' || A.demes_no || false });
    box.querySelectorAll('.dp29').forEach(n => { const id = n.classList[1]; n.querySelector('small').textContent = A.demes_who?.[id] || ''; n.classList.toggle('me', id === 'coast') });
    box.classList.add('done'); audio.tick(520, 0.06);
    await this.line('', A.demes_cap || '', { over: 'Утро · у статуй героев' });
    box.remove(); S.hideTalk();
  }
  /** T14.3 (строки 119–121): по дороге к местам судей свои шепчут вслед — облачка над земледельцем, гончаром и хорегом; кнопка «Иду» (строка 500). */
  async whisper() { // v39: заменён на P.whisper в src/v39.js (сцена на карте внутри театра); этот вариант (крупный фон) в игре не вызывается
    const Wh = this.B.whisper; if (!Wh) return;
    const o3 = document.querySelector('#ui .order3'); if (o3) o3.style.visibility = 'hidden';
    S.hideTalk();
    const F = [['farmer', 'V01_farmer_walk_sheet', 52], ['potter', 'V01_potter_walk_sheet', 70], ['choregos', 'V02_choregos_walk_sheet', 88]]; // v36: как в «Споре своих» (DISP28) — одна раскладка для всех подходов к своим; было 72/82/92 мелко // v33-3 (вид: люди): было 56/71/86 на высоте 22 — стояли среди нарисованной толпы (Злата 16.12: «исправить если возможно»)
    S.backdrop('theatre_odeon_and_audience', [HERO, ...F.map(([id, sh, x]) => R(sh, x, 46, { col: 0, flip: true, id: 'wh' + id }))]); // v36: крупно, как в «Споре своих» (было far(…, 8, 28) с размытием) // v33-3: все на траве перед толпой, справа от окна реплики, один рост (28)
    await this.approach3('whfarmer', this.B._ai_vid3?.whisper_label || 'Свои', { text: this.B._ai_vid3?.whisper_text, enter: true }); // v33-3: подходишь к своим сам
    const bs = [];
    for (const [id, , x] of F) {
      await sleep(700);
      const b = document.createElement('div'); b.className = 'wh29'; b.style.left = x + '%'; b.style.bottom = (id === 'potter' ? 58 : 50) + '%'; /* v36: фигуры крупнее — облачка выше */ b.textContent = Wh[id] || ''; /* v33-3: облачко над головой (фигуры ниже); среднее выше — соседние не наползают */ // v35: среднее 50 → 55 (прогон B v34: облачко гончара наползало на облачко хорега)
      document.getElementById('ui').appendChild(b); bs.push(b); audio.tick(300, 0.03);
    }
    await sleep(500);
    await this.line('', this.ai29('whisper_cap'), { pos: 'left', ...this.btn(Wh.go) });
    S.hideTalk(); bs.forEach(b => b.remove()); if (o3) o3.style.visibility = '';
  }
  /** Отклики без слов у стола хорега: блюдо, от которого отказался (T10), и хорег, который сперва смотрит на хор (серебро — себе, T05). */
  async echoTable() {
    const f = this.f, box = document.querySelector('.bd .bdact'); if (!box) return;
    if (f.choices.meat === 'cancel') { const d = document.createElement('div'); d.className = 'dish29'; d.innerHTML = ITEM_IMG.meat; box.appendChild(d) }
    if (f.yard === 'self') {
      const c = box.querySelector('img.actor[src*="V02_chorus_in_circle"]'); if (!c) return;
      c.classList.add('glow29', 'hop29'); await sleep(1600); c.classList.remove('glow29');
    }
  }
  /** T29.1 (строки 353–354): хор Ойнеиды победил — нажать на треножник двора, прочесть надпись, взять в сумку, поднять чашу. */
  async tripodWin() {
    const T = this.B.tripod_win, TB = this.B.table || {}, ov = 'Вечер · стол хорега'; if (!T) return;
    S.hideTalk();
    await S.spots({ cls: 'tripod win29', head: { pos: 'left', over: ov, text: esc(this.ai29('tripod_q')), hint: this.ai29('tripod_hint') }, spots: [{ id: 'tripod', x: 34, y: 50, w: 7, h: 11, label: 'Треножник' }] });
    const n = this.note(T.note);
    // v42-6: надпись слева → в центре, шифр корпуса → в примечании.
    const source = 'IG I³ 960';
    const note = n.note.replace(source, 'афинская надпись');
    await ui.plaque({ over: this.ai29('tripod_over'), side: 'center', html: `<p class="ins29">${esc(T.text)}</p><div class="soft note">${n.tag ? `<span class="badge">${esc(n.tag)}</span> ` : ''}${esc(note)}</div><details class="soft"><summary>Источник</summary>${esc(source)}</details>`, buttons: [{ label: 'Дальше', primary: true }] });
    ui.clear();
    const I = this.item('tripod'); if (I?.text_win) I.text = I.text_win; // строка «В сумку» при победе (строка 483 → text_win)
    await this.take('tripod', { over: ov, x: 60, y: 56 });
    S.hideTalk();
    await S.dragTo({ cls: 'toast', head: { pos: 'left', over: ov, text: esc(`${TB.btn}`), hint: 'Подними чашу: перетащи её к чаше хорега — или нажми чашу, потом хорега.' },
      items: [{ id: 'cup', x: 58, y: 66, w: 9, cls: 'thing', html: `<div class="thing"><img src="${S.asset('V07_cup')}" alt=""><span>Твоя чаша</span></div>` }], targets: [{ id: 'npc', x: 90, y: 58, w: 18, h: 44, cls: 'npc', label: TB.btn }] });
    audio.tick(520, 0.08); await ui.notice(esc(`«${TB.btn}»`), 2000); // v41: ждёт нажатия
  }
  // ===== конец v29 (волна 3) =====
  async pDebrief() {
    const f = this.f, K = this.K, B = this.B.debrief; this.phase = 'debrief'; this.save();
    if (this.B.judge && !f.choices.assembly) { await this.assembly(); S.hideTalk(); ui.clear() } // v26 (v26-7): собрание T30 — перед разбором
    S.backdrop('theatre_olive_hills', [], { dim: 3 });
    // 1. слухи
    if ((K.rumors || []).length) {
      await this.flipPlaque({ over: 'Разбор · 1 из 8 · слухи', title: 'Кто ошибся и почему', cols: K.rumors.length, post: '<p class="soft">Слухи в игре — выдуманные ошибки персонажей. Переверни карточку — там, как было на самом деле.</p>',
        cards: K.rumors.map(r => ({ cls: f.rumors.includes(r.id) ? '' : 'ok', front: `<b>${f.rumors.includes(r.id) ? 'Ты записал' : 'Ты не записал'}</b><span>«${esc(r.text)}»</span><span class="soft">${esc(r.who)}</span>`, back: `<span>${esc(r.refute)}</span>` })) });
    }
    // 2. шутки → идеи
    const J = K.jokes || []; const nOk = J.filter(j => f.jokes[j.id]?.ok).length;
    // v25: каждая шутка — карточка: лицо «✓ / · комедия: шутка», оборот — идея эпохи и ключ, которого не хватило
    const jcards = J.map(j => { const r = f.jokes[j.id], ok = r?.ok; const need = j.guess ? `догадка «${this.guess(j.guess)?.title}» (${this.guess(j.guess)?.keys.map(k => `«${this.key(k)?.title}» — ${WHERE[this.key(k)?.where] || ''}`).join(', ')})` : (j.keys || []).map(k => `«${this.key(k)?.title}» — ${WHERE[this.key(k)?.where] || ''}`).join('; '); return { cls: ok ? 'idea' : '', front: `<b>${ok ? '✓' : '·'} ${esc(COMEDY[j.comedy].short)}</b><span>${esc(j.title)}</span>`, back: `<span>${esc(j.idea || '')}</span>${ok ? '' : `<span class="soft">Ключ: ${esc(need)}</span>`}` } });
    await this.flipPlaque({ over: `Разбор · 2 из 8 · понято шуток: ${nOk} из ${J.length}`, title: 'Табличка → идеи эпохи', cols: 3, pre: `<p>${esc(f.vote ? fmt(this.B.debrief.compare, { vote: COMEDY[f.vote]?.short.replace(/[«»]/g, '') || '—' }) : (this.B._v41?.compare_none || 'Твоей таблички в урне не было. На Дионисиях 421 года первое место получили «Льстецы» Эвполида.'))}</p>`, cards: jcards }); // v41: голос не засчитан — своя строка
    // 3. v26 (T31.2, строки 400–443): три вещи из сумки — каждую положить на идею, которую она открывает; потом «своими словами»
    await this.itemIdeas();
    // 4. что переписать
    const RW = K.rewrite;
    if (RW) {
      // v25: не выбрать три карточки в окне, а перенести три строки на новый свиток; остальные выцветают
      ui.clear();
      const pick = await S.dragTo({ cls: 'rewrite', area: 'wax left', n: 3, head: { over: 'Разбор · 4 из 8 · что переписать', text: 'Ты переписчик. Папируса хватит на три строки. Что сохранить для потомков?', hint: 'Перенеси три строки на новый свиток — перетащи или нажми строку, потом свиток.' },
        items: RW.cards.map(c => ({ id: c.id, cls: 'rwline', html: S.cardHtml({ id: c.id, title: c.text, text: '', who: '', reliability: 'игровая рамка' }, { mini: true }) })),
        targets: [{ id: 'scroll', x: 74, y: 60, w: 40, h: 66, cls: 'scroll', label: 'Новый свиток для потомков' }] });
      f.rewrite = (pick || []).map(x => x.item);
      await this.rewriteTruth31(RW, B); // v31 (волна 4, 4.2): сколько твоих строк дошло + твоя тема «Фратеров»
    }
    // 4. перенос
    const TR = K.transfer || []; f.transfer = [];
    for (let i = 0; i < TR.length; i++) {
      const t = TR[i];
      // v23: перенос — как в театре: положить ключ на сцену (перетащить или нажать), без таймера
      const cards = shuffle(t.options).map(o => { const k = this.key(o.key); return k ? { ...k, id: o.key } : { id: o.key, title: o.text, text: '', reliability: 'игровая рамка' } });
      ui.clear(); // прошлая плашка («Что дошло на самом деле», вердикт) не должна оставаться под окном
      const v = await S.jokeWindow({ over: `Разбор · 5 из 8 · перенос ${i + 1} из ${TR.length} · ${t.q}`, quote: t.line, src: t.source, hint: 'Какой ключ с праздника открывает эту сцену? Перетащи карточку на сцену или нажми на неё.', cards, sec: 'auto' }); // v41: полоса времени (было sec: 0)
      const ok = v === t.right; f.transfer.push(ok);
      await ui.plaque({ over: `Перенос ${i + 1}`, html: `<p class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Верно' : v === 'timeout' ? 'Не успел' : 'Не тот ключ'}</p><p>${esc(t.why)}</p>`, buttons: [{ label: 'Дальше', primary: true }], side: 'center' });
    }
    // 6. v26 (v26-7): как я судил — T31.3–T31.5 и «своими словами»
    await this.judgeStep();
    // 7. контекст
    ui.clear(); // v25: две карточки-перевёртыша вместо сплошного текста
    await this.flipPlaque({ over: 'Разбор · 7 из 8 · после праздника', title: 'Что было дальше', cols: 2, cards: [
      // v26: если было возлияние у статуй (T04) — вопрос о нём (строка 451, «во дворе» → «у статуй героев» [правка ИИ]) и твоя здравица
      { front: '<b>Что стало с миром</b>', back: `<span>${esc(f.toast && B.peace_toast ? B.peace_toast : B.peace)}</span>${f.toast && this.B.libation ? `<span>${f.toast === 'silent' ? 'Ты возлил молча.' : esc(`Твоя здравица: «${this.B.libation.options[f.toast]}»`)}</span>` : ''}<span class="soft">${esc(B.peace_src)}</span>` },
      { front: '<b>Что стало с праздником</b>', back: `<span>${esc(B.festival)}</span><span class="soft">${esc(B.festival_src)}</span>` },
      // v26: T31.6 (строки 455–458) — Аристотель о смешном и Платон о театрократии
      ...(B.aristotle ? [{ front: '<b>Почему смешно безобразное</b>', back: `<span>${esc(B.aristotle)}</span><span class="soft">${esc(B.aristotle_src)}</span>` }] : []),
      ...(B.plato ? [{ front: '<b>Чья власть в театре</b>', back: `<span>${esc(B.plato)}</span>${this.afterNote31()}<span class="soft">${esc(B.plato_src)}</span>` }] : [])] }); // v31 (волна 4, 4.2): + твой ответ на собрании
    await this.festMap31(); // v31 (волна 4, 4.3): карта праздника — где был, сколько ключей за этот путь
    // 6. итог для учителя
    const nk = f.keys.length, nKeys = (K.keys || []).length;
    const tr = f.transfer.filter(Boolean).length;
    const rumorsKept = f.rumors.length, rumorsAll = (K.rumors || []).length;
    const txt = [`«Жребий» · итог игрока · ${new Date().toLocaleDateString('ru-RU')}`,
      `Выборы мест: ${{ odeon: 'Одеон', choregos: 'двор хорега' }[f.choices.day1] || '—'}; ${{ procession: 'шествие', agora: 'агора' }[f.choices.day2] || '—'}; ${{ expert: 'знаток', guest: 'гость с Хиоса' }[f.choices.evening] || '—'}`,
      `Ключи: ${nk} из ${nKeys}`,
      `Слухи: записал ${rumorsKept} из ${rumorsAll} (все слухи — ложные)`,
      `Догадки: сложил ${f.guesses.length} из ${(K.guesses || []).length} (неверных пар: ${f.guessWrong || 0})`, // v25: догадки складывают ключ на ключ
      `Понятые шутки: ${nOk} из ${J.length}`,
      `Голос: ${COMEDY[f.vote]?.short || 'не засчитан (не успел)'} (победили «Льстецы»)`, // v41
      `Доводы после голосования: ${f.after.filter(Boolean).length} из ${f.after.length}`,
      `Перенос: ${tr} из ${TR.length}`,
      ...this.teacherV26(), ...this.teacherV28()].join('\n'); // v28 (волна 2)
    for (; ;) {
      const v = await ui.plaque({ over: 'Разбор · 8 из 8 · итог для учителя', html: `<pre class="teacher">${esc(txt)}</pre><p class="soft">Отправь этот итог учителю.</p>`, buttons: [{ label: B.copy, value: 'copy' }, { label: this.B._v41?.csv || 'Скачать таблицу', value: 'csv' }, ...this.otherBtn31(), { label: 'Сыграть снова', value: 'again', primary: true }], side: 'center' }); // v31 (волна 4, 4.3): + «Сыграть другим путём»
      if (v === 'csv') { try { download41(); ui.notice(esc(this.B._v41?.csv_done || 'Таблица ответов сохранена в загрузки.'), 2200, { wait: false }) } catch { ui.notice('Скачать не удалось.', 2200, { wait: false }) } continue } // v41: таблица скорости ответов — для учителя
      if (v !== 'copy') { this._other31 = v === 'other31'; break } // v31 (волна 4, 4.3)
      try { await navigator.clipboard.writeText(txt); ui.notice(esc(B.copied), 2200, { wait: false }) } catch { ui.notice('Скопировать не удалось — выделите текст вручную.', 2200, { wait: false }) } // v41: служебное — гаснет само
    }
    this.clearSave(); this.reset(); this.badge(); return this.menu();
  }
}

// ===== v28 (волна 2 «Судья под давлением», ночь 16.12.2026, сделано с ИИ — Claude) =====
// План — работа/Злата/2026-12-16_жребий_план-добавок-и-удержания_v1.md §2 (волна 2); передача — 2026-12-16_жребий_v28_передача_v1.md.
// Тексты команды — b.json → wax, guest28, expert28, dispute, crowd, komos (номера строк CSV — в _note); короткие подписи ИИ — b.json → _ai_v28.
const SIDE_W28 = { dispute: { farmer: 'phyle', potter: 'phyle', choregos: 'phyle', self: 'oath' }, guest: { explain: 'oath', soften: 'demos', joke: null } }; // T24 «кивнуть своим» — фила, «под клятвой» — клятва [решение ИИ]; T23.4 — решение Златы 16.12
const KAN37 = g => g.B._v37?.kan_sub || 'дочь хорега во главе шествия'; // v37 (п. 15б): подпись метки «За канефорой» (текст одобрен Златой 16.12)
const DISP28 = { farmer: ['V01_farmer_walk_sheet', 'Земледелец', 52], potter: ['V01_potter_walk_sheet', 'Гончар', 70], choregos: ['V02_choregos_walk_sheet', 'Хорег', 88] };
const bare28 = s => String(s || '').replace(/[«»]/g, '');
Object.assign(Game.prototype, {
  ai28(k) { return (this.B._ai_v28 || {})[k] || '' },
  /** Реплика героя карточкой: положить свои слова на собеседника справа (как ключ). opts — [{id, text}]; возвращает id. */
  // v42-3: общий вопрос → возможна привязка к фигуре
  async sayTo({ over, who, q, to, opts, note, speaker = null, miss = null }) { // v41: miss — id реплики, если время вышло
    S.hideTalk(); const n = this.note(note);
    // v42-3: сразу ждём ответ → сначала привязываем вопрос
    const task = S.dragTo({ cls: 'npc v28say', head: { pos: 'left', over, who, text: esc(q), note: n.note, tag: n.tag, hint: this.ai28('say_hint') },
      items: opts.map(o => ({ id: o.id, html: `<div class="v28line">${esc(o.text)}</div>`, title: o.text })), targets: [{ id: 'npc', x: speaker ? 84 : 90, y: 60, w: 18, h: 42, cls: 'npc', label: to }], miss: miss == null ? null : { item: miss, target: 'npc' } });
    // v42-3: общий вопрос → облачко у гончара
    const r = speaker ? await this.bubble42(speaker, q, task, document.querySelector('.v28say .dhead')) : await task;
    audio.tick(320, 0.06); return r ? r.item : null; // v41
  },
  /** T22: заметка на воске после комедии — одна строка из трёх (смешнее / острее / лучше сделано). */
  async waxNote(cid) {
    const X = this.B.wax?.[cid], f = this.f; if (!X) return; f.notes = f.notes || {}; f.seen28 = f.seen28 || {}; f.seen28[cid] = 1;
    if (f.notes[cid]) return;
    const first = !Object.keys(f.notes).length, n = first ? this.note(this.B.wax.note) : {};
    S.hideTalk();
    const r = await S.dragTo({ cls: 'v28wax', head: { over: `${this.ai28('wax_over')} · ${COMEDY[cid].short}`, text: esc(this.B.wax.q), note: n.note, tag: n.tag, hint: this.ai28('wax_hint') },
      items: ['laugh', 'bite', 'craft'].map(k => ({ id: k, html: `<div class="v28line">${esc(X[k])}</div>`, title: X[k] })),
      targets: [{ id: 'wax', x: 50, y: 50, w: 22, h: 30, cls: 'v28tab', html: `<img src="${S.asset('V07_judge_tablet')}" alt="">`, label: this.ai28('wax_target') }] });
    if (!r) return; // v41: не успел — заметки нет
    f.notes[cid] = r.item; audio.tick(260, 0.06); this.save();
  },
  /** T24: спор своих после второй комедии — реплики трёх, кивок одному (или «под клятвой»), потом — чьи слова остались в голове. */
  async phyleDispute() {
    const D = this.B.dispute, f = this.f; if (!D || f.choices.dispute) return;
    const L37 = this.disp37 || { h: 46, b: 2, y: 62, th: 40 }; // v37 (п. 14): все ниже — облачко двух реплик над головами (src/v37.js); было рост 46, низ 2
    // v42-3: стоят → подходят
    const figs = Object.entries(DISP28).map(([id, [sh, , x]]) => R(sh, x + 5, L37.h, { id, b: L37.b })); // v33-3 (вид: люди): 40 → 46 — свои ростом как герой (ляпы 9.3)
    S.backdrop('theatre_odeon_and_audience', [{ ...HERO, h: L37.h, b: L37.b }, ...figs], { tint: 'evening' }); // v37: герой того же роста
    // v42-3: «Подойти: Свои» → свои подходят сами
    await this.steps42(Object.fromEntries(Object.entries(DISP28).map(([id, [, , x]]) => [id, x])));
    await this.line('', D.cap, { over: this.ai28('dispute_over') });
    const said = { farmer: D.seen.farmer, potter: D.seen.potter, choregos: D.wait.choregos }; // видели «Мир» и «Льстецов», ждут «Фратеров»
    // v42-3: пара и хорег → три облачка по очереди
    for (const [id, text] of Object.entries(said)) await this.own42(id, DISP28[id][1], text, { over: this.ai28('dispute_over') });

    S.hideTalk();
    const T = [...Object.entries(DISP28).map(([id, [, who, x]]) => ({ id, x, y: L37.y, w: 14, h: L37.th, cls: 'npc', label: D.nod[id][0] })), { id: 'self', x: 10, y: L37.y, w: 16, h: L37.th, cls: 'npc', label: D.nod.self[0] }]; // v37: места — по новым фигурам (было y 62, h 40)
    const r = await S.dragTo({ cls: 'v28dispute', head: { over: this.ai28('dispute_over'), text: esc(D.cap), hint: this.ai28('dispute_hint') },
      items: [{ id: 'tablet', x: 32, y: 80, w: 9, cls: 'thing', html: `<div class="thing"><img src="${S.asset('V07_judge_tablet')}" alt=""><span>Табличка</span></div>` }], targets: T, miss: { item: 'tablet', target: 'self' } }); // v41: не успел — «под клятвой»
    const k = r.target; f.choices.dispute = k; this.save(); this.nod(SIDE_W28.dispute[k]);
    // v42-3: ответ в окне → у того, кто отвечает
    const reply = k === 'self' ? 'choregos' : k;
    await this.own42(reply, DISP28[reply][1], D.nod[k][1], { over: this.ai28('dispute_over') });
    S.hideTalk();
    const h = await S.spots({ cls: 'v28head', head: { over: this.ai28('head_over'), text: esc(D.head_q) },
      spots: [...Object.entries(DISP28).map(([id, [, , x]]) => ({ id, x, y: L37.y, w: 15, h: L37.th, label: D.head[id] })), { id: 'own', x: 10, y: L37.y, w: 17, h: L37.th, label: D.head.own }] }); // v37: места — по новым фигурам // v28: места — по центру фигур (как цели спора)
    f.choices.inHead = h; this.save();
  },
  /** T25: давление зала перед голосованием. Скандируют «Льстецов», если у игрока лучше всего понята не их комедия, иначе — случайную из двух других [решение ИИ, как в v2].
   *  Возвращает stop(): скандирование слышно и во время голосования. */
  async crowdPressure() {
    const C = this.B.crowd, f = this.f; if (!C) return () => { };
    const J = this.K.jokes || [], sh = {}; for (const c of Object.keys(COMEDY)) { const js = J.filter(j => j.comedy === c); sh[c] = js.length ? js.filter(j => f.jokes?.[j.id]?.ok).length / js.length : 0 }
    const best = Object.keys(sh).sort((a, b) => sh[b] - sh[a])[0];
    const crowd = f.crowd || (best !== 'kolakes' ? 'kolakes' : ['peace', 'phratores'][Math.floor(Math.random() * 2)]); f.crowd = crowd; this.save();
    const name = bare28(COMEDY[crowd].short), st = document.getElementById('stage');
    S.backdrop('theatre_odeon_and_audience', AUD); st.classList.add('v28chanting');
    const chip = document.createElement('div'); chip.className = 'v28chant'; chip.innerHTML = `<small>${esc(this.ai28('chant_over'))}</small>${esc(name)}!`; st.appendChild(chip);
    let on = true; const tick = () => { if (!on) return; audio.tick(140, 0.05); setTimeout(tick, 520) }; tick();
    this.laugh(0.6);
    await this.line('', fmt(C.cap, { crowd: name }), { over: this.ai28('chant_over'), ...this.note(C.note) });
    return () => { on = false; st.classList.remove('v28chanting'); chip.classList.add('out'); setTimeout(() => chip.remove(), 600) };
  },
  /** Текст окна голосования: при трёх заметках — строка 316 вместо «ключи с праздника». Сами заметки — репликой до окна (voteNotesV28),
   *  иначе окно вырастает и закрывает таблички (прогон A 16.12). */
  voteHeadV28(V) {
    const N = this.f.notes || {}, X = this.B.wax;
    return esc(X && Object.keys(N).length >= 3 ? `${X.three} ${V.q}` : `${V.tablet} ${V.q}`);
  },
  async voteNotesV28() {
    const N = this.f.notes || {}, X = this.B.wax, ids = ['peace', 'kolakes', 'phratores'].filter(c => N[c]); if (!X || ids.length < 3) return;
    await S.talk({ over: 'Голосование', text: `${esc(X.three)}<div class="v28notes">${ids.map((c, i) => `<div class="${i === 0 ? 'v28worn' : ''}"><b>${esc(COMEDY[c].short)}</b> ${esc(X[c][N[c]])}</div>`).join('')}</div>` });
    S.hideTalk();
  },
  /** T23.4: гость с Хиоса спрашивает о только что сыгранной комедии. Повторно не вызывается. */
  async guestTalk(cid) {
    const G = this.B.guest28?.[cid], f = this.f; if (!G || f.choices.guestAnswer || f.choices.guestMiss) return; // v41: + не успел
    S.backdrop('theatre_odeon_and_audience', [HERO, R('V02_chorus_teacher_gesture_sheet', 91.5)]); // решение Златы 16.12: гость с Хиоса — рисунок учителя хора (тот же лист, что у «Гражданина» в шествии); был V06c (посланец из Бреи); свой лист гостя — запросить у визуала
    const a = await this.sayTo({ over: this.ai28('guest_over'), who: 'Гость с Хиоса', q: G.q, to: 'Гостю', opts: ['explain', 'soften', 'joke'].map(id => ({ id, text: G[id][0] })) });
    if (a == null) { f.choices.guestMiss = 1; this.save(); await this.line('Гость с Хиоса', this.B._v41?.guest_miss || 'Ну, как знаешь.', { over: this.ai28('guest_over') }); return } // v41: не успел
    f.choices.guestAnswer = a; f.choices.guestK = cid; this.save(); this.nod(SIDE_W28.guest[a]);
    await this.line('Гость с Хиоса', G[a][1], { over: this.ai28('guest_over'), ...this.note(this.B.guest28.note), mood: a === 'joke' ? 3 : 1 }); // v35 (финал вида): шутка не понравилась — огорчённый портрет
  },
  /** T23.5: знаток с вопросом — a, если «Мир» уже сыгран, иначе b. Повторно не вызывается. */
  async expertAsk() { // v30 (слияние): знаток трагедий (лист TRAGIC) — лист V03c утром уже у «Знатока театра» (T23.2)
    const E = this.B.expert28, f = this.f; if (!E || f.choices.expertAsk) return;
    const q = (f.seen28?.peace || PH.indexOf(this.phase) > PH.indexOf('c1')) ? 'a' : 'b', X = E[q];
    S.backdrop('theatre_odeon_and_audience', [HERO, R(TRAGIC, 91.5)]);
    const a = await this.sayTo({ over: this.ai28('expert_over'), who: 'Знаток трагедий', q: X.q, to: 'Знатоку', opts: X.options.map((t, i) => ({ id: String(i), text: t })), miss: '-1' }); // v41
    const ok = X.options[+a] === X.right, mis41 = a === '-1'; f.choices.expertAsk = { q, ok, miss: mis41 }; // v41: не успел — «не ответил» this.save(); audio.tick(ok ? 520 : 180, 0.08);
    await this.line('Знаток трагедий', `${mis41 ? (this.B._v41?.expert_miss || 'Не успел? Ничего.') : ok ? this.ai28('ok') : this.ai28('no')}. ${X.reply}`, { over: this.ai28('expert_over'), ...(q === 'b' ? this.note(E.note) : {}) });
  },
  /** ВРЕМЕННО до слияния с волной 3: встречи T23.4–T23.5 вызывает перерыв T23.0 волны 3 — при слиянии вызов из pComedy убрать. */
  async v28TempBreak(cid) { await this.guestTalk(cid); await this.expertAsk() },
  /** T28: комос — факельщики, авлет, гончар спрашивает о голосе. */
  async komos() {
    const K = this.B.komos, f = this.f; if (!K || f.choices.komos) return;
    // v35 (сессия 5, скрин 20 Златы — «два комплекта npc друг на друге»): фон с нарисованными зрителями + люди шествия поверх них.
    // Было: S.backdrop('theatre_odeon_and_audience', [HERO, far(torch_01, 30), far(aulet, 45), far(torch_02, 60), potter3], …)
    // Теперь — тот же театр без нарисованной толпы (theatre_wooden_skene, зрители разошлись в шествие), шествие — на орхестре.
    // v42-3: въезд и «Подойти» → встреча в кадре
    await this.potter42('theatre_wooden_skene', HERO, [far('V05_torchbearer_walk_sheet_01', 38, 44, 16), far('V02_aulet_play_sheet', 49, 43, 16), far('V05_torchbearer_walk_sheet_02', 60, 44, 16)]);

    const name = bare28(COMEDY[f.vote]?.short || '');
    // v42-3: окно → облачко у говорящего
    const a = await this.sayTo({ over: this.ai28('komos_over'), who: 'Гончар из Бутад', q: K.q, speaker: 'potter3', to: 'Гончару', opts: [...(f.vote ? [{ id: 'vote', text: fmt(K.vote, { vote: name }) }] : []), { id: 'remember', text: K.remember[0] }, { id: 'secret', text: K.secret[0] }], miss: 'secret' }); // v41: не успел — промолчал; голос не засчитан — варианта «назвать табличку» нет
    f.choices.komos = a; this.save();
    const rep = a === 'vote' ? (f.vote === 'kolakes' ? K.kolakes : this.ai28('potter_' + f.vote)) : K[a][1];
    // v42-3: окно → облачко у говорящего
    await this.own42('potter3', 'Гончар из Бутад', rep, { over: this.ai28('komos_over'), mood: a === 'secret' ? 3 : 1 }); // v35 (финал вида): «тайна таблички» — огорчённый портрет
  },
  /** Строки итога для учителя (волна 2). */
  teacherV28() {
    const f = this.f, ch = f.choices || {}, out = [], X = this.B.wax || {}, KN = { laugh: 'смешнее всего', bite: 'острее всего', craft: 'лучше всего сделано' };
    const nt = Object.entries(f.notes || {}).map(([c, k]) => `${COMEDY[c]?.short} — ${KN[k] || k}`);
    if (nt.length) out.push(`Заметки на воске: ${nt.join('; ')}`);
    if (ch.guestAnswer) out.push(`Гостю с Хиоса (о комедии ${COMEDY[ch.guestK]?.short}): ${{ explain: 'объяснил', soften: 'смягчил', joke: 'отшутился' }[ch.guestAnswer]}`);
    if (ch.expertAsk) out.push(`Вопрос знатока: ${ch.expertAsk.miss ? 'не успел ответить' : ch.expertAsk.ok ? 'ответил верно' : 'ответил неверно'}`); // v41
    if (ch.dispute) out.push(`Спор своих: ${ch.dispute === 'self' ? '«под клятвой, решу сам»' : 'кивнул — ' + DISP28[ch.dispute][1].toLowerCase()}; в голове — ${ch.inHead === 'own' ? 'свои мысли' : (DISP28[ch.inHead]?.[1] || '—').toLowerCase()}`);
    if (f.crowd) out.push(`Зал скандировал «${bare28(COMEDY[f.crowd].short)}»; ${!f.vote ? 'голос не засчитан (не успел)' : f.vote === f.crowd ? 'голос совпал с залом' : 'голос не совпал с залом'}`); // v41
    return out;
  },
});
