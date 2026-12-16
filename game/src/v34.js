// v34 (люди и портреты), 16.12.2026 — план работ «внешний вид» §7; решения Златы 16.12 — §5 (Г) и §6.
// 1) «Группы у мест»: у места одна цель на всю кучку людей, дальше все говорят по очереди свои реплики (тексты и порядок — прежние).
// 2) Портреты команды с Drive — рядом с репликами и в трёх лицах у сумки («значки героев»).
// 3) «В диалоге всегда картинки с drive»: у одного человека один рисунок команды; нет портрета — только имя, как было.
// Отдельный файл, как wave4.js: в game.js, stage.js, wave4.js — только короткие вызовы с меткой «// v34 (люди и портреты)».
// Тексты ИИ — data/b.json → _ai_v34. Портреты — assets/b/<имя как на Drive>.webp (tools/v34_portraits.py).
import { Game } from './game.js?v=41';
import { hint41 } from './v41.js?v=41'; // v41
import * as S from './stage.js?v=41';
import * as W from './walk.js?v=41';
import { esc } from './ui.js?v=41';
const P = Game.prototype;
const AI = g => g.B?._ai_v34 || {};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ---------- портреты: имя в реплике → портрет команды ----------
// Drive «Визуал игры»: T23, T30, V01, V02, V05 (жрец), V06, V10 — 13 человек, у каждого _1 спокойный, _2 улыбка, _3 огорчение.
// Без портрета (Злата 16.12: «оставить имя»): старший филы, знаток трагедий, вдова и её сын, канефора, погонщик, горожанка, Каллий, поэты, хор.
export const PT34 = {
  'гость с хиоса': 'T23_4_chios_guest_portrait',
  'знаток театра': 'T23_5_theatre_expert_portrait', 'знаток': 'T23_5_theatre_expert_portrait', // знаток у театра (keys → places.expert)
  'гражданин с верхних рядов': 'T30_1_complainant_portrait', // демос на собрании: в таблице T30 — «крикун из зала» (решение ИИ, на проверку)
  'сосед с верхних рядов': 'T30_1_complainant_portrait', // v34 (люди и портреты): слух на скамьях — тот же гражданин с верхних рядов (Злата 16.12: «пока да»)
  'земледелец из ахарн': 'V01_farmer_portrait', 'сосед-земледелец': 'V01_farmer_portrait',
  'гончар из бутад': 'V01_potter_portrait', 'гончар': 'V01_potter_portrait',
  'ты': 'V01_protagonist_portrait',
  'хорег из лакиад': 'V02_choregos_portrait', 'хорег': 'V02_choregos_portrait',
  'гражданин': 'V06_citizen_portrait', // гражданин в шествии
  'жрец диониса': 'V06_priest_portrait', 'жрец': 'V06_priest_portrait',
  'посланец из бреи': 'V06c_colonial_gift_bearer_portrait',
  'метек': 'V06d_red_cloaked_metic_portrait', 'сосед': 'V06d_red_cloaked_metic_portrait', // «Сосед» у Одеона — тот же метек (лист метека)
  'архонт': 'V10_archon_portrait',
  'глашатай': 'herald_portrait'
};
export const ptOf = who => PT34[String(who || '').trim().toLowerCase().replace(/[:.]$/, '')] || '';
export const ptSrc = (n, mood = 1) => `assets/b/${n}_${mood}.webp`;
const ptImg = (n, cls = 'pt34') => `<img class="${cls}" src="${ptSrc(n)}" alt="" aria-hidden="true" draggable="false">`;

// имя говорящего в облачке, в окне двух реплик, в заголовке окна действия — с портретом слева (stage.js → who34)
S.who34.html = w => { const n = ptOf(w); return `${n ? ptImg(n) : ''}<div class="who">${esc(w)}</div>` };

// ---------- «Группы у мест»: одна цель на кучку ----------
/** Цель для W.goal: метка — в середине кучки ids; герой идёт по дорожкам и встаёт среди них (у ближнего узла, если он в середине),
 *  все поворачиваются к нему, он — к первому говорящему (o.first или ids[0]). */
P.toGroup34 = function (ids, label, sub = '', o = {}) {
  const ps = ids.map(id => W.posOf(id)).filter(Boolean);
  if (!ps.length) return this.toPerson3 ? this.toPerson3(ids[0], label, sub, { as: o.as }) : { id: o.as || ids[0], node: 'gate', label, sub };
  const c = [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
  const k = W.nearest(c), at = dist(W.N[k], c) <= (o.snap ?? 14) ? W.N[k].slice() : c;
  return { id: o.as || ids[0], node: k, p: c, label, sub, run: async () => {
    if (dist(W.posOf('hero'), at) > 30) await W.walkTo(k); // далеко — сперва по дорожкам
    if (dist(W.posOf('hero'), at) > 2) await W.walkPath('hero', [at], { speed: 34 }); // последние шаги — шагом, в середину кучки
    W.settle(); ids.forEach(id => W.faceTo(id, 'hero')); W.faceTo('hero', o.first || ids[0]);
  } };
};

// ---------- три лица у сумки («значки героев»): портреты, подпись, пояснение, улыбка при кивке ----------
// Решение ИИ, на проверку: лица — портреты _1; при кивке — улыбка _2 и слово стороны под лицом (как в judge.sides_line);
// подпись «кто · сторона» — при наведении и касании; при первом появлении — короткое пояснение (_ai_v34.faces_hint).
const SIDE34 = { oath: ['V06_priest_portrait', 'клятва'], phyle: ['V01_farmer_portrait', 'фила'], demos: ['T30_1_complainant_portrait', 'демос'] };
const sideOf = d => Object.keys(SIDE34).find(s => d.classList.contains(s));
const faces0 = P.faces;
P.faces = function () {
  const box = faces0.call(this); if (!box || box.dataset.v34) return box;
  box.dataset.v34 = '1';
  const SP = this.B.judge?.speakers || {}, A = AI(this);
  box.querySelectorAll('.face').forEach(d => {
    const s = sideOf(d), [n, w0] = SIDE34[s] || []; if (!n) return;
    const who = SP[s]?.who || '', word = A.sides?.[s] || w0;
    d.querySelector('i')?.remove(); // был кадр листа ходьбы — теперь портрет команды
    d.insertAdjacentHTML('beforeend', `${ptImg(n)}<b class="w34" aria-hidden="true">${esc(word)}</b><span class="tip34" aria-hidden="true">${esc(who)}<br>${esc(word)}</span>`);
    d.setAttribute('role', 'button'); d.tabIndex = 0; d.setAttribute('aria-label', `${who} · ${word}`);
    new Image().src = ptSrc(n, 2); // улыбка — заранее, чтобы при кивке не мигало
    const show = e => { e?.stopPropagation(); box.querySelectorAll('.face.show34').forEach(x => x !== d && x.classList.remove('show34')); d.classList.add('show34'); clearTimeout(d._t34); d._t34 = setTimeout(() => d.classList.remove('show34'), 2600) };
    d.addEventListener('click', show); d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(e) } });
  });
  return box;
};
const nod0 = P.nod;
P.nod = function (side) {
  nod0.call(this, side);
  const d = side && document.querySelector('.icons.left .faces .face.' + side), img = d?.querySelector('.pt34'); if (!img) return;
  const n = SIDE34[side][0]; img.src = ptSrc(n, 2); clearTimeout(d._t34n); d._t34n = setTimeout(() => { img.src = ptSrc(n, 1) }, 1900);
};
const facesOn0 = P.facesOn;
P.facesOn = function () {
  facesOn0.call(this);
  if (this.f.faces34) return;
  const box = this.faces(), txt = AI(this).faces_hint; if (!box || box.hidden || !txt) return;
  this.f.faces34 = true; this.save();
  box.querySelector('.hint34')?.remove();
  const h = document.createElement('div'); h.className = 'hint34'; h.setAttribute('role', 'note'); h.innerHTML = `<p>${esc(txt)}</p>`;
  const off = () => { h.classList.add('out34'); setTimeout(() => h.remove(), 450) };
  h.addEventListener('click', e => { e.stopPropagation(); off() });
  box.appendChild(h); hint41(h); // v41 (время, п. 27): подсказка у лиц — до нажатия или первого шага (было: 9 с)
};
