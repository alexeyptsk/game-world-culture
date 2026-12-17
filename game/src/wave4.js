// v31 (волна 4 «Ритм и финал», 16.12.2026) — план добавок §2, пункты 4.1–4.3 (4.4 «Рим» не делаем).
// Отдельный файл, чтобы при слиянии с волнами 2 и 3 (git merge-file) не спорить за конец game.js.
// В game.js — только короткие вызовы с меткой «// v31 (волна 4)». Подписи — data/b.json → _ai31, rewrite31.
import { Game } from './game.js?v=42'; /* v42: кэш 41 → 42 */
import * as ui from './ui.js?v=42';
import * as S from './stage.js?v=42';
import * as W from './walk.js?v=42';
import './vid3.js?v=42'; // v33-3 (вид: люди в сценах): подойти к человеку, две фигуры в разговоре, рост
const { esc, fmt } = ui;
const P = Game.prototype;
const A31 = g => g.B?._ai31 || {};
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';

// ---------- 4.1 ритм: справки по «Подробнее», метки по «?» (stage.js), две реплики на экран ----------
const reset0 = P.reset;
P.reset = function (...a) { const r = reset0.apply(this, a); const A = A31(this); S.setV31({ legend: this.B?.legend, more: A.more, less: A.less, q: A.legend_q }); return r };
/** Две реплики в одном окне: a, b — [кто, текст]. Один и тот же говорящий — имя один раз. */
P.pair31 = function (a, b, o = {}) {
  const one = ([who, t, mood], skip) => who && !skip ? `<div class="sp34">${S.who34.html(cap(who), mood)}<div class="say1">${esc(t)}</div></div>` : `<div class="say1">${esc(t)}</div>`; // v34 (люди и портреты): говорящий с портретом — в своём блоке sp34; v35 (финал вида): третий элемент — mood (3 — огорчённый портрет)
  return S.talk({ who: '', text: `<div class="pair31${o.two3 ? ' two3' : ''}">${one(a)}${one(b, b[0] === a[0])}</div>`, ...o }); // v33-3: two3 — говорят двое, обе фигуры справа (окно уже, styles-vid3.css)
};
P.sayPair31 = function (sheet, a, b, o = {}) { if (sheet) W.talkTo(sheet); const { sheet2, ...o2 } = o; if (sheet2 && a[0] !== b[0]) { this.street2(sheet, sheet2); o2.two3 = true } else this.street(sheet); return this.pair31(a, b, o2) }; // v33-3 (вид: люди): говорят двое — видны обе фигуры (o.sheet2)
// реплики массивом (this.lines) — тоже по две на экран
P.lines = async function (arr) {
  for (let i = 0; i < arr.length; i += 2) { const a = arr[i], b = arr[i + 1]; if (b) await this.pair31([a.who, a.text], [b.who, b.text]); else await this.line(a.who, a.text) }
};

// ---------- 4.2 ночь — дорога без лишнего выбора: «Остаться у ворот» убрано (запасом остаётся в game.js) ----------
const walkGoal0 = P.walkGoal;
P.walkGoal = function (o) {
  const t = o?.targets;
  if (t && t.some(x => x.id === 'stay') && t.some(x => x.id === 'follow')) o = { ...o, text: A31(this).night_text || o.text, targets: t.filter(x => x.id !== 'stay') };
  return walkGoal0.call(this, o);
};

// ---------- 4.2 разбор с последствиями ----------
/** «Что дошло на самом деле»: сколько твоих строк дошло + твоя тема «Фратеров» рядом с «не знает никто». */
P.rewriteTruth31 = function (RW, B) {
  const f = this.f, A = A31(this), R = this.B.rewrite31 || {}, C = R.came || {};
  const mine = (f.rewrite || []).map(id => RW.cards.find(c => c.id === id)).filter(Boolean);
  const n = mine.filter(c => C[c.id]?.ok).length;
  const list = mine.length ? `<p><b>${esc(fmt(A.rw_head, { n, all: mine.length }))}</b></p><ul class="rw31">${mine.map(c => { const ok = !!C[c.id]?.ok, why = C[c.id]?.why; return `<li class="${ok ? 'ok' : 'no'}"><span class="mk">${ok ? '✓' : '✗'}</span>${esc(c.text)} <span class="soft">— ${esc(why || (ok ? A.rw_yes : A.rw_no))}</span></li>` }).join('')}</ul>` : '';
  const TH = this.B.phratores?.theme, k = f.choices.phrTheme;
  const phr = TH && k && TH.options?.[k] ? `<p class="phr31">${esc(fmt(A.phr_mine, { theme: TH.options[k] }))} <b>${esc(R.phr_unknown || '')}</b></p>` : '';
  // v42-2: привязка к необязательным спискам → метка на обязательном абзаце для размеров окна.
  return ui.plaque({ over: 'Что дошло на самом деле', html: `${list}${phr}<p class="truth42">${esc(RW.truth)}</p><p><b>Победа ≠ память.</b></p><p class="soft">${esc(B.fragments)}</p>`, buttons: [{ label: 'Дальше', primary: true }], side: 'center', wide: true });
};
/** «Что было дальше», карточка «Чья власть в театре» (Платон о театрократии): + твой ответ на собрании (T30). */
P.afterNote31 = function () {
  const J = this.B.judge, a = this.f.choices.assembly, A = A31(this); if (!J || !a || !J.answers?.[a.answer]) return '';
  return `<span class="after31">${esc(fmt(A.after_a2, { a: J.answers[a.answer] }))}</span>`;
};

// ---------- 4.3 карта праздника: где был, где нет, сколько там ключей; «ключи N из M за этот путь» ----------
const ROWS31 = [['prologue', ['prologue']], ['day1', ['odeon', 'choregos']], ['day2', ['procession', 'agora']], ['evening', ['expert', 'guest']], ['theatre', ['theatre']]];
P.festMap31 = function () {
  const f = this.f, A = A31(this), keys = this.K.keys || [], ch = f.choices || {};
  const known = new Set(ROWS31.flatMap(r => r[1]));
  const been = id => id === 'prologue' || id === 'theatre' || [ch.day1, ch.day2, ch.evening].includes(id);
  const onPath = k => !known.has(k.where) || been(k.where); // ключ с новым местом (после слияния волн) считаем общим
  const got = new Set(f.keys || []);
  const pathKeys = keys.filter(onPath), N = pathKeys.filter(k => got.has(k.id)).length;
  const routes = ROWS31.reduce((m, r) => m * r[1].length, 1);
  const cell = id => { const all = keys.filter(k => k.where === id), g = all.filter(k => got.has(k.id)).length, b = been(id);
    return `<div class="fm31 ${b ? 'here' : 'not'}" title="${esc(b ? A.map_here : A.map_not)}"><b>${b ? '✓ ' : ''}${esc((A.map_places || {})[id] || id)}</b><small class="k">${esc(all.length ? fmt(A.map_keys, { got: g, all: all.length }) : A.map_none)}</small></div>` };
  const html = `<div class="fmap31">${ROWS31.map(([r, ids]) => `<div class="fr31"><span class="rh">${esc((A.map_rows || {})[r] || r)}</span><div class="cells c${ids.length}">${ids.map(cell).join('')}</div></div>`).join('')}</div><p class="total31"><b>${esc(fmt(A.map_total, { n: N, all: pathKeys.length }))}</b></p><p class="soft">${esc(A.map_legend || '')} ${esc(fmt(A.map_routes, { n: routes }))} ${esc(A.map_hint)}</p>`;
  ui.clear();
  return ui.plaque({ over: A.map_over, title: A.map_title, html, buttons: [{ label: A.next || 'Дальше', primary: true }], side: 'center', wide: true });
};
/** Кнопка на итоге для учителя «Сыграть другим путём» — УБРАНА (решение Златы 16.12: «оставить только снова»). Код — запасом: вернуть = OTHER31 = true. */
const OTHER31 = false;
P.otherBtn31 = function () { return OTHER31 ? [{ label: A31(this).other || 'Сыграть другим путём', value: 'other31' }] : [] };
const menu0 = P.menu;
P.menu = function (...a) {
  if (this._other31) { this._other31 = false; ui.clear(); S.hideTalk(); this.reset(); this.clearSave(); this.badge(); return this.runFrom('prologue') }
  return menu0.apply(this, a);
};
