// v33-4 (вид: окна и кнопки V22, один шрифт). Сделано с ИИ 16.12.2026.
// 1) Облачко реплики (V22_speech_bubble) встаёт у говорящего, хвостик — к нему, фигуры по возможности не закрывает
//    (решение ИИ, на проверку). Говорящего ищем по имени среди фигур сцены (.bd .actor) и карты (.world .wfig).
// 2) Метки источника «[V в.]», «[IV в.]», «[реконстр.]»… — медальоны V22_reliability_* и штамп V22_reconstruction_stamp.
// 3) Всплывашки ключей — столбиком в одной колонке (не ложатся друг на друга).
import { queue41 } from './v41.js?v=42'; // v41 (время): очередь окон, которые ждут нажатия /* v42: кэш 41 → 42 */
const B = n => `assets/b/${n}.webp`;
const UI = () => document.getElementById('ui');
export const hook4 = { col: null }; // v35: доводка места колонки всплывашек (src/v35.js)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- кто говорит: имя → кусочки имени листа/картинки фигуры (порядок важен: сначала точнее) ----------
const WHO4 = [
  [/^ты\b|^я\b/, ['protagonist']],
  [/сын вдовы/, ['widows_son']],
  [/вдов/, ['widow_walk', 'widow']],
  [/земледел/, ['farmer']],
  [/гончар/, ['potter']],
  [/знаток трагед/, ['tragic', 'choregos_map']],
  [/хорег/, ['choregos_walk', 'v02_choregos.', 'choregos_toast', 'choregos']],
  [/знаток театра|старш/, ['theatre_expert', 'tribal_elder']],
  [/сосед|метек/, ['metic']],
  [/глашата/, ['herald']],
  [/погонщик|носильщик/, ['carrier']],
  [/гость/, ['chios', 'guest', 'chorus_teacher', 'colonial_gift_bearer']], [/посланец/, ['colonial_gift_bearer']], // v33-4 (слияние): гость с Хиоса — лист учителя хора (решение Златы 16.12), посланец из Бреи — V06c
  [/жрец/, ['priest']],
  [/канефор|дочь хорега/, ['kanephoros']],
  [/архонт/, ['archon']],
  [/жалобщик/, ['complainant']],
  [/гражданин|зрител/, ['citizen', 'spectators']],
  [/аристофан/, ['aristophanes']], [/евпол/, ['eupolis']], [/левкон/, ['leucon']],
  [/каллий/, ['kallias']], [/протагор/, ['protagoras']], [/акестор/, ['acestor']], [/льстец/, ['flatterer']],
  [/учитель хора|хородидаскал/, ['chorus_teacher']], [/авлет/, ['aulet']], [/^хор\b|хор /, ['chorus']],
  [/тригей/, ['trygaeus']], [/слуг|раб\b/, ['servant', 'slave']], [/стратег/, ['strategoi']], [/факелоносец|факельщик/, ['torchbearer']],
];
function figName(n) {
  const img = n.tagName === 'IMG' ? n : n.querySelector('img');
  return `${n.dataset.id || ''} ${img?.getAttribute('src') || ''} ${n.style.backgroundImage || ''} ${n.querySelector('.wbody')?.style.backgroundImage || ''}`.toLowerCase();
}
function visible(n) {
  const r = n.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null;
  for (let e = n; e && e.id !== 'stage'; e = e.parentElement) { if (e.hidden) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.15) return null }
  return r;
}
/** Фигуры на экране: [{n, r, name, hero}] — в координатах #ui. */
function figures() {
  const u = UI().getBoundingClientRect(), out = [];
  document.querySelectorAll('.bd .bdact > .actor, .bd .bdact > img, .world .wfig:not(.crowd40)').forEach(n => { // v40: зрители на скамьях — не препятствие облачку
    const r = visible(n); if (!r) return;
    const name = figName(n), x0 = Math.max(r.left, u.left) - u.left, x1 = Math.min(r.right, u.right) - u.left, y0 = Math.max(r.top, u.top) - u.top, y1 = Math.min(r.bottom, u.bottom) - u.top;
    if (x1 - x0 < 4 || y1 - y0 < 4) return;
    out.push({ n, name, hero: /protagonist|(^| )hero /.test(name) || n.dataset.id === 'hero', r: { l: x0, t: y0, r: x1, b: y1, w: x1 - x0, h: y1 - y0, cx: (r.left + r.right) / 2 - u.left, top: r.top - u.top } });
  });
  return out;
}
function findSpeaker(who, figs) {
  const w = String(who || '').toLowerCase().trim(); if (!w) return null;
  const row = WHO4.find(([re]) => re.test(w)); if (!row) return null;
  const hero = figs.find(f => f.hero);
  for (const key of row[1]) {
    const m = figs.filter(f => f.name.includes(key) && (key === 'protagonist' || !f.hero));
    if (m.length) return hero && m.length > 1 ? m.sort((a, b) => Math.abs(a.r.cx - hero.r.cx) - Math.abs(b.r.cx - hero.r.cx))[0] : m[0];
  }
  return null;
}
const inter = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

/** Поставить облачко box у говорящего who. pos — прежняя подсказка «left/right» (для слов рассказчика). */
export function place4(box, who, pos = '') {
  const u = UI().getBoundingClientRect(), W = u.width, H = u.height; if (!W) return;
  const figs = figures();
  // две реплики в одном окне (pair31, who пустой) — оба говорящих: облачко их обходит, хвостик не ставим (он указал бы только на одного)
  const names = who ? [who] : [...box.querySelectorAll('.pair31 .who')].map(n => n.textContent);
  const sps = [...new Set(names.map(n => findSpeaker(n, figs)).filter(Boolean))], sp = who ? sps[0] || null : null;
  box.classList.toggle('narr4', !sp);
  const many = box.querySelectorAll('.acts .btn').length > 1;
  const open = box.querySelector('.ntext31:not([hidden])'); // раскрыто «Подробнее» — облачко шире, иначе вырастает на весь экран и наезжает на кнопки сверху (3-я сессия)
  const wr = open ? 0.6 : sp ? (many ? 0.46 : 0.42) : (many ? 0.5 : 0.52);
  box.style.width = Math.round(W * wr) + 'px'; box.style.left = '0px'; box.style.top = '0px';
  // v42-5: обычный хвостик остаётся снаружи, прокрутка нужна только длинной реплике.
  box.classList.remove('long42');
  box.classList.toggle('long42', box.offsetHeight > H * .935 - parseFloat(getComputedStyle(box).fontSize) * 3.75);
  const w = box.offsetWidth, h = box.offsetHeight, k = (parseFloat(getComputedStyle(document.getElementById('stage')).fontSize) || 16) * 0.02; // как --k4 в styles-vid4.css
  const tailH = 58 * k, m = W * 0.015, top0 = Math.max(H * .15, H * .025 + k * 50 * 3.75); // v42-5: край сцены → ниже значков
  // что нельзя закрывать: фигуры (говорящий и герой — вдвое важнее), значки сверху, окно задания, кнопка «Вся карта»
  const obst = figs.map(f => ({ ...f.r, wt: sps.includes(f) || f.hero ? 4 : 1 }));
  // v33-4 (5-я сессия): «Вся карта» (.wview) живёт в .world, не в #ui — прежний селектор её не находил (кадр note31-open: облачко закрывало кнопку);
  // + подписи табличек жребия порядка Вид-5 (.order5 .lab5): облачко рассказчика заходило на «Фратеры» (запрос Вид-5)
  // v33-4 (6-я сессия): + окошко «Ты: …» (.notice) и всплывашки ключей — облачко на них не ложится (кадры A 060 и 308)
  document.querySelectorAll('#ui .icons, #ui .path40 .cap, #ui .wtask, #stage .wview, #ui .task, #ui .timer, #ui .order3 .tablet, #ui .order5 .lab5, #ui .notice, #ui .toasts4 .ktoast:not(.out)').forEach(n => { const r = visible(n); if (r) obst.push({ l: r.left - u.left, t: r.top - u.top, r: r.right - u.left, b: r.bottom - u.top, wt: 3 }) }); // v33-4 (вид: окна V22): + табличка жребия «Из Фрии» (наезжала на облачко архонта, 4-я сессия)
  // v40: + подпись полосы «Путь по игре» (#ui .path40 .cap) — в обоих списках; v33-4 (вид: окна V22): строка значков сверху — облачко не заходит на неё (раскрытое «Подробнее» закрывало «Вся карта», 4-я сессия)
  const hud = [...document.querySelectorAll('#ui .icons, #ui .path40 .cap, #stage .wview, #ui .notice')].map(visible).filter(Boolean).map(r => ({ l: r.left - u.left, r: r.right - u.left, b: r.bottom - u.top + H * 0.012 }));
  // v35 (финал вида, накладки): голова и плечи крупной фигуры (выше 30 % кадра) — отдельное препятствие с большим весом: прогон B v35-1 —
  // облачко хорега, вдовы, «Спора своих» ложилось краем на голову говорящего (доля закрытой фигуры мала, штраф не срабатывал)
  figs.forEach(f => { const fh = f.r.b - f.r.top; if (fh < H * 0.3) return; const fw = f.r.r - f.r.l;
    obst.push({ l: f.r.l + fw * 0.22, r: f.r.r - fw * 0.22, t: Math.max(0, f.r.top + fh * 0.04), b: f.r.top + fh * 0.42, wt: sps.includes(f) || f.hero ? 10 : 6 }) });
  obst.forEach(o => { o.a = Math.max(1, (o.r - o.l) * (o.b - o.t)) }); // штраф — доля закрытой фигуры (маленького героя вдали закрыть так же плохо, как большого)
  const cand = [];
  if (sp) {
    const P = { x: sp.r.cx, y: Math.max(sp.r.top + sp.r.h * 0.02, top0 + h + tailH) };
    const headY = sp.r.top + sp.r.h * 0.03;
    for (const f of [0.5, 0.25, 0.75, 0.12, 0.88]) cand.push({ x: P.x - w * f, y: headY - tailH - h });
    // сбоку от говорящего, на уровне головы (если над головой мало места)
    cand.push({ x: sp.r.r + m * 0.5, y: Math.min(H - h - m, sp.r.top + sp.r.h * 0.12) - h * 0.55 });
    cand.push({ x: sp.r.l - w - m * 0.5, y: Math.min(H - h - m, sp.r.top + sp.r.h * 0.12) - h * 0.55 });
    for (const yy of [top0, H * 0.14]) for (const f of [0.5, 0.2, 0.8]) cand.push({ x: P.x - w * f, y: yy });
  } else if (sps.length) {
    const cx = sps.reduce((a, f) => a + f.r.cx, 0) / sps.length;
    for (const y of [top0, H * 0.14, H - h - H * 0.03]) for (const f of [0.5, 0.2, 0.8]) cand.push({ x: cx - w * f, y });
    for (const y of [top0, H - h - H * 0.03]) for (const x of [W * 0.025, W - w - W * 0.025]) cand.push({ x, y });
  } else {
    const xs = pos === 'left' ? [W * 0.025, (W - w) / 2, W - w - W * 0.025] : pos === 'right' ? [W - w - W * 0.025, (W - w) / 2, W * 0.025] : [(W - w) / 2, W * 0.025, W - w - W * 0.025];
    for (const y of [H - h - H * 0.03, H * 0.13, H * 0.2, H * 0.3]) for (const x of xs) cand.push({ x, y }); // слова рассказчика — внизу, как было (в кадрах-картинках главное посередине)
  }
  let best = null;
  cand.forEach((c, i) => {
    const x = Math.max(m, Math.min(W - w - m, c.x)); let y = Math.max(top0, Math.min(H - h - m - (sp ? tailH : 0), c.y));
    for (const q of hud) if (x < q.r && x + w > q.l && y < q.b && q.b + h + m <= H) y = q.b; // v33-4: ниже строки значков, если по ширине задевает её и снизу хватает места
    const R = { l: x, t: y, r: x + w, b: y + h + (sp ? tailH * 0.6 : 0) };
    let s = obst.reduce((a, o) => a + inter(R, o) / o.a * o.wt, 0);
    s += Math.hypot(x - c.x, y - c.y) / W * 0.6 + i * 0.004; // сдвинули от желаемого места — чуть хуже
    if (sp && y + h > sp.r.top + sp.r.h * 0.5 && (x + w < sp.r.l || x > sp.r.r) === false) s += 0.5;
    if (!best || s < best.s) best = { s, x, y };
  });
  box.style.left = Math.round(best.x) + 'px'; box.style.top = Math.round(best.y) + 'px';
  const tail = box.querySelector('.tail4');
  if (sp && tail) {
    // кончик хвостика — над головой говорящего (насколько позволяет край облачка), наклон — к нему
    const tipX = Math.max(best.x + 154 * k, Math.min(best.x + w - 193 * k, sp.r.cx)); // хвостик — на ровном низе облачка, не на скруглённом углу (срез 100 + кусок 54/93)
    tail.style.left = (tipX - best.x) + 'px';
    const dy = Math.max(10, sp.r.top - (best.y + h + tailH)), dx = sp.r.cx - tipX;
    const above = best.y + h <= sp.r.top + sp.r.h * 0.15;
    tail.hidden = false;
    tail.style.setProperty('--skew', `${Math.max(-40, Math.min(40, (above ? -1 : -1) * Math.atan2(dx, dy + tailH) * 180 / Math.PI))}deg`);
    // v35 (сессия 5, замечание Златы п. 2, скрин 02): облачко сбоку от говорящего и низом ниже его лица — хвостик снизу смотрел в грудь.
    // Тогда хвостик — на боковом крае облачка, на уровне лица, и смотрит в лицо (тот же кусок картинки, повёрнутый на 90°).
    const faceY = sp.r.top + sp.r.h * 0.09, side = best.y + h + tailH * 0.5 > faceY + sp.r.h * 0.04 ? (best.x + w <= sp.r.cx ? 'r' : best.x >= sp.r.cx ? 'l' : '') : '';
    tail.classList.toggle('side4', !!side); tail.style.top = ''; tail.style.transform = '';
    if (side) {
      const y0 = Math.max(h * 0.3, Math.min(h - 70 * k, faceY - best.y)), px = side === 'r' ? w - 32 * k : 32 * k; // корень — на 32 внутрь от края, как у нижнего (top: 100% − 32)
      const dxs = Math.max(20, side === 'r' ? sp.r.cx - (best.x + px) : best.x + px - sp.r.cx), dys = faceY - (best.y + y0);
      const a = Math.max(-40, Math.min(40, Math.atan2(side === 'r' ? -dys : dys, dxs) * 180 / Math.PI));
      tail.style.left = px + 'px'; tail.style.top = y0 + 'px';
      tail.style.left = (2 * px - tail.offsetLeft - 54 * k) + 'px'; // облачко — сетка: left хвостика отсчитывается от текста, а не от края рамки (замер 16.12: +отступ слева)
      tail.style.transform = `rotate(${side === 'r' ? -90 : 90}deg) skewX(${a}deg)`;
    }
    box.dataset.who4 = sp.name.split(' ')[0] || '1';
  } else if (tail) { tail.hidden = true; delete box.dataset.who4 }
  // v33-4 (7-я сессия): облачко легло туда, где стоят всплывашки, — колонка отходит под/над облачко (итоговые A 294,5 с, B 75,0 и 251,9 с: «Весть» лежала на облачке)
  const c4 = UI().querySelector('.toasts4'); if (c4 && c4.children.length) colTop4(c4, box);
}
let lastTalk = null, againT = 0;
/** Запомнить облачко: при смене размера окна, догрузке фигур или «Подробнее» — переставить. */
export function remember4(box, who, pos) {
  lastTalk = { box, who, pos }; clearTimeout(againT);
  againT = setTimeout(() => again4(), 320); // фигуры могли догрузиться или дойти до места
}
export function again4() { const t = lastTalk; if (t && t.box.isConnected) place4(t.box, t.who, t.pos) }
window.addEventListener('resize', () => requestAnimationFrame(again4));

// ---------- метки источника → медальоны V22 ----------
const REL4 = [
  [/^реконстр/, 'stamp'],
  [/^V\s*в\.?$/, ['V22_reliability_5th_century']],
  [/^IV\s*в\.?$/, ['V22_reliability_4th_century']],
  [/V\s*[–-]\s*IV/, ['V22_reliability_5th_century', 'V22_reliability_4th_century']],
  [/^спорн/, ['V22_reliability_disputed']],
  [/^поздн/, ['V22_reliability_late_source']],
  [/^неизвест|^не подтвержд/, ['V22_reliability_unknown']],
];
/** «V в./реконстр.» → медальоны и штамп; подпись словами остаётся рядом (её читают, значок — подсказка глазу). */
export function badge4(tag) {
  const parts = String(tag || '').split('/').map(t => t.trim()).filter(Boolean);
  return parts.map(p => {
    const r = REL4.find(([re]) => re.test(p));
    if (!r) return `<span class="rel4 plain4">${esc(p)}</span>`;
    if (r[1] === 'stamp') return `<span class="rel4 stamp4" title="${esc(p)}">реконструкция</span>`;
    return `<span class="rel4">${r[1].map(n => `<img src="${B(n)}" alt="">`).join('')}<span>${esc(p)}</span></span>`;
  }).join('');
}
export function fix4(root) {
  root.querySelectorAll?.('.badge:not(.b4)').forEach(b => { const t = b.textContent.replace(/^\[|\]$/g, '').trim(); if (!t) return; b.classList.add('b4'); b.title = t; b.innerHTML = badge4(t) });
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && fix4(n.classList?.contains('badge') ? (n.parentElement || n) : n))))
  .observe(document.getElementById('ui') || document.body, { childList: true, subtree: true });
// v33-4 (вид: окна V22): табличка жребия появляется посреди реплики архонта — переставить облачко, чтобы её не закрывать (4-я сессия)
// v33-4 (5-я сессия): табличка въезжает анимацией rise (.45 s, с прозрачности 0) — в первом кадре она «невидима» и препятствием не считалась;
// переставить ещё раз, когда анимация кончилась. + подписи табличек Вид-5 (.lab5)
new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.classList?.contains('tablet') && n.parentElement?.classList.contains('order3') || n.classList?.contains('lab5'))))) { requestAnimationFrame(() => again4()); setTimeout(again4, 520) } })
  .observe(document.getElementById('ui') || document.body, { childList: true, subtree: true });

// ---------- всплывашки ключей — одна колонка ----------
export function toastCol4() {
  let c = UI().querySelector('.toasts4'); if (!c) { c = document.createElement('div'); c.className = 'toasts4'; UI().appendChild(c) }
  colTop4(c);
  return c;
}
// открыто окно с шапкой сверху — колонка ниже шапки
function colTop4(c, box = null) { // v33-4 (7-я сессия): box — облачко, которое только что поставил place4 (ещё проявляется — visible() его не видит)
  const dh = [...document.querySelectorAll('.dragto .dhead')].find(d => d.getClientRects().length), u = UI().getBoundingClientRect();
  let top = dh ? dh.getBoundingClientRect().bottom - u.top + 6 : u.height * 0.12;
  // v33-4 (6-я сессия): облачко реплики там, где встала бы колонка, — колонка под облачком (кадр A 308: «Весть» лежала на облачке земледельца),
  // если под ним хватает места хотя бы на одну всплывашку; иначе — над облачком; иначе как было
  const tk = [...document.querySelectorAll('#ui .talk')].map(n => { const r = visible(n) || (n === box ? n.getBoundingClientRect() : null); if (!r) return null; const t = n.querySelector('.tail4:not([hidden])'), tr = t && (visible(t) || (n === box ? t.getBoundingClientRect() : null)); return { l: r.left - u.left, r: r.right - u.left, t: r.top - u.top, b: Math.max(r.bottom, tr ? tr.bottom : 0) - u.top } }).find(Boolean);
  if (tk) {
    const cl = u.width * (1 - 0.025 - 0.26), need = Math.max(c.offsetHeight, u.height * 0.22);
    if (tk.r > cl && tk.t < top + need && tk.b > top) {
      if (tk.b + 6 + u.height * 0.22 < u.height) top = tk.b + 6;
      else if (tk.t - 6 - need > u.height * 0.11) top = tk.t - 6 - need;
    }
  }
  c.style.top = top + 'px';
  hook4.col?.(c, box); // v35 (финал вида, накладки): колонка не ложится на лица крупных фигур — src/v35.js
}
// v33-4 (6-я сессия): очередь всплывашек — новая ждёт, пока уйдёт старшая, если иначе ушла бы за низ экрана (кадр A 010: три ключа пролога разом, третий — за краем)
const q4 = [];
// v33-4 (7-я сессия): + новая ждёт, если легла бы на облачко реплики (пролог: вторая/третья всплывашка ~1 с лежала на углу прошлой реплики, кадр A 007)
function onTalk4(t) {
  const a = t.getBoundingClientRect();
  return [...document.querySelectorAll('#ui .talk')].some(n => { const b = visible(n); return b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top });
}
// v41 (время, п. 27): всплывашка ключа ждёт нажатия, по одной — общая очередь с ui.notice (было: столбиком, гасла через life = 2,6 с)
export function pushToast4(t, life = 2600) { return queue41(() => { toastCol4().appendChild(t); return t }) }
function pump4() {
  while (q4.length) {
    const c = toastCol4(), { t, life } = q4[0], u = UI().getBoundingClientRect();
    c.appendChild(t);
    if ([...c.children].some(x => x !== t) && (t.getBoundingClientRect().bottom > u.bottom - u.height * 0.02 || onTalk4(t))) { t.remove(); return } // подождёт: pump4 снова — когда старшая уйдёт
    q4.shift();
    setTimeout(() => t.classList.add('out'), life); setTimeout(() => { t.remove(); pump4() }, life + 600);
  }
}
// окно действия открылось уже после всплывашки — опустить колонку под его шапку (3-я сессия: «Весть» наезжала на текст окна)
new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.classList?.contains('dragto') || n.querySelector?.('.dhead'))))) { const c = UI().querySelector('.toasts4'); if (c) requestAnimationFrame(() => colTop4(c)) } })
  .observe(document.getElementById('ui') || document.body, { childList: true, subtree: true });
