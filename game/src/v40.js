// v40 «вид» (замечания Златы 16.12 ~23:30–23:50) — пп. 23, 26 разбора v40 (работа/Злата/2026-12-16_жребий_v40_разбор_v1.md).
// 23) «Свои шепчут вслед»: на скамьях театра сидят зрители (P.crowd40, вызывается из v39.js после героя). Точки скамей — по планкам маски
//     assets/map/walkable_mask.png (скрипт в заметках v40, 79 точек, единицы карты 1600×900). Выбор детерминированный: те же места при каждом показе.
//     Листы сидящих V08_male_spectators_sheet / V09d_female_spectators_sheet: строка — человек, колонка — вид (0 вправо, 1 влево, 2 лицом, 3 спиной).
// 26) Полоса «Путь по игре» сверху: 7 шагов по этапам PH (решение ИИ, на проверку Златы); обновляется по Game.save (на каждом этапе).
//     Подпись — «пилюля» в свободном промежутке между значками слева и справа, подгоняется под ширину.
import { Game } from './game.js?v=42'; /* v42: кэш 41 → 42 */
import * as S from './stage.js?v=42';
import * as W from './walk.js?v=42';
const P = Game.prototype;

// ---------- п. 23: зрители ----------
const SEATS = [[212.3,500.7],[224.5,501],[236.2,501.2],[248.4,502.1],[260.2,502.7],[272.3,503.2],[281.8,503.8],[308,510.9],[319.8,512.8],[330.5,516.6],[301.5,520.1],[313.5,521.8],[325,524.5],[336.6,527.9],[348.3,531.3],[359.4,535.6],[370.2,540.5],[380.5,547.6],[387.3,551.6],[293.4,528.1],[304.8,529.9],[317.2,532.7],[328,535.7],[340.2,539.7],[351.2,544.3],[362,549.8],[370.5,554.2],[216,531.9],[228.1,531.5],[240.3,531.4],[252.1,531.9],[261.6,532.9],[376.4,532.4],[386.7,538.2],[396.4,543.8],[217.5,543],[229.8,542.3],[241.5,542.5],[253.6,543.5],[260.8,545.8],[286.4,545.4],[298,547.9],[309.4,551.1],[320.9,554.5],[332.1,558.9],[342.5,563.3],[351.5,565.4],[328,544.7],[339.5,549.2],[349.8,554.8],[358.6,559.6],[404.8,569.8],[399.7,582.3],[391.4,592.9],[380.9,599.7],[369.9,604.6],[358.8,609.3],[347.7,613.3],[335.8,617],[323.7,619.7],[311.6,622.3],[302.3,623.2],[381.2,572.1],[378.9,583.3],[375.1,590.6],[368.1,578.1],[362.6,587],[355.7,593],[346.2,594.2],[337.5,602.9],[325.9,606.4],[314.6,609.9],[303.1,612.2],[404,599.3],[395.4,609.4],[385.3,615.6],[374.7,620],[362.9,622.3],[350.4,624]];
const C40 = { n: 26, h: 15, fromPath: 14, fromAltar: 14, between: 13, altar: [257, 578], dy: 1.2, seed: 40 };
const SHEETS = ['V08_male_spectators_sheet', 'V09d_female_spectators_sheet'];
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, k = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return dist(p, [a[0] + dx * k, a[1] + dy * k]);
}
const pathDist = (p, pts) => { let m = 1e9; for (let i = 1; i < pts.length; i++) m = Math.min(m, segDist(p, pts[i - 1], pts[i])); return m };
/** Куда смотрит сидящий: к алтарю. Колонка листа: 0 вправо, 1 влево, 2 лицом (к нам), 3 спиной. */
function look40(p) {
  const dx = C40.altar[0] - p[0], dy = C40.altar[1] - p[1];
  if (dy > 0.8 * Math.abs(dx)) return 2; if (-dy > 0.8 * Math.abs(dx)) return 3; return dx < 0 ? 1 : 0;
}
/** Зрители на скамьях: base — путь героя по проходу (точки). Свои и герой проходят мимо — вблизи пути никто не сидит. */
P.crowd40 = function (base) {
  const R = rng(C40.seed), end = base[base.length - 1];
  const ok = SEATS.filter(s => pathDist(s, base) >= C40.fromPath && dist(s, end) >= C40.fromAltar && dist(s, C40.altar) >= C40.fromAltar);
  for (let i = ok.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ok[i], ok[j]] = [ok[j], ok[i]] } // перемешали, детерминированно
  const pick = [];
  for (const s of ok) { if (pick.length >= C40.n) break; if (pick.every(q => dist(q, s) >= C40.between)) pick.push(s) }
  pick.sort((a, b) => a[1] - b[1]); // дальние — первыми (порядок слоёв задаёт y, но так проще читать)
  pick.forEach((s, i) => {
    const sheet = SHEETS[i % 2], row = Math.floor(i / 2) % 4, col = look40(s);
    const f = W.sprite('aud40_' + i, { sheet, at: [s[0], s[1] + C40.dy], face: 'front', h: C40.h, cls: 'crowd40', free: true });
    f.n.style.setProperty('--fx', '0%'); f.n.classList.remove('flip'); S.frame(f.n, { row, col, rows: 4, cols: 4 });
  });
  return pick.length;
};

// ---------- п. 26: полоса «Путь по игре» ----------
const STEPS = [
  { n: 'Пролог', ph: ['prologue'] }, { n: 'Проагон', ph: ['day1'] }, { n: 'Шествие', ph: ['day2'] },
  { n: 'Вечер', ph: ['dith', 'evening', 'guesses'] }, { n: 'Жребий', ph: ['lot'] },
  { n: 'Комедии', ph: ['c1', 'brk', 'c2', 'c3'] }, { n: 'Итоги', ph: ['vote', 'debrief'] },
];
let cur40 = null;
function bar40() {
  let b = document.querySelector('#ui .path40'); if (b) return b;
  b = document.createElement('div'); b.className = 'path40'; b.setAttribute('role', 'progressbar'); b.setAttribute('aria-label', 'Путь по игре');
  b.setAttribute('aria-valuemin', '1'); b.setAttribute('aria-valuemax', String(STEPS.length));
  b.innerHTML = '<div class="segs">' + STEPS.map(() => '<i><b></b></i>').join('') + '</div><span class="cap" aria-hidden="true"></span>';
  document.getElementById('ui').appendChild(b); return b;
}
/** Подпись — по центру свободного промежутка между значками слева и справа (и кнопкой «Вся карта»); не влезает — короче, совсем не влезает — прячем. */
function fitCap40() {
  const b = document.querySelector('#ui .path40'); if (!b || !cur40) return;
  const cap = b.querySelector('.cap'), L = document.querySelector('#ui .icons.left'), R = document.querySelector('#ui .icons.right'), V = document.querySelector('#stage .wview');
  if (!L || !R) return;
  const u = document.getElementById('ui').getBoundingClientRect(), l = L.getBoundingClientRect(), r = R.getBoundingClientRect();
  const v = V && !V.hidden && V.offsetWidth ? V.getBoundingClientRect() : null;
  const x0 = l.right + 10, x1 = Math.min(r.left, v ? v.left : 1e9) - 10, room = x1 - x0;
  // v40: строка-всплывашка («Ты: …», «В сумку: …») — в тот же промежуток, а не на лица у сумки (прогон A v40: на 800×450 закрывала третье лицо); тесно — как было
  const st = document.getElementById('stage');
  if (room >= u.width * 0.28) { st.style.setProperty('--nx40', (x0 + room / 2 - u.left) + 'px'); st.style.setProperty('--nw40', room + 'px') } else { st.style.removeProperty('--nx40'); st.style.removeProperty('--nw40') }
  const { i, n } = cur40, k = `${i + 1} из ${STEPS.length}`, name = STEPS[i].n;
  const variants = [`Путь по игре · ${name} (${k})`, `${name} · ${k}`, k];
  cap.classList.remove('nofit'); cap.style.left = '0px';
  let fit = false;
  for (const t of variants) { cap.textContent = t; if (cap.offsetWidth <= room) { fit = true; break } }
  cap.classList.toggle('nofit', !fit);
  cap.style.left = (x0 + (room - cap.offsetWidth) / 2 - u.left) + 'px';
  cap.style.top = (l.top - u.top + (l.height - cap.offsetHeight) / 2) + 'px';
}
P.path40 = function () {
  const ph = this.phase, i = STEPS.findIndex(s => s.ph.includes(ph)); if (i < 0) return;
  const g = STEPS[i].ph, part = (g.indexOf(ph) + 0.5) / g.length;
  const b = bar40(); cur40 = { i, ph };
  b.setAttribute('aria-valuenow', String(i + 1)); b.setAttribute('aria-valuetext', `${STEPS[i].n}, шаг ${i + 1} из ${STEPS.length}`);
  [...b.querySelectorAll('.segs > i')].forEach((s, j) => {
    s.className = j < i ? 'done' : j === i ? 'now' : '';
    s.firstElementChild.style.width = (j < i ? 100 : j === i ? Math.round(part * 100) : 0) + '%';
  });
  fitCap40();
};
const save0 = P.save;
P.save = function () { save0.call(this); if (this.phase !== this._ph40) { this._ph40 = this.phase; this.path40() } };
addEventListener('resize', () => fitCap40());
setInterval(() => { const b = document.querySelector('#ui .path40'); if (!b && cur40 && document.getElementById('ui')) { const g = window.__game; if (g) g.path40() } else fitCap40() }, 500); // значки растут (лица), «Вся карта» появляется — подпись подстраивается
