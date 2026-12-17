// v35 (финал вида), 16.12.2026 — план работ «внешний вид» §8; Злата 16.12 ~16:35: «в сделать / подумать как сделать, чтобы участники
// диалога не сливались с фоном / проверить накладки текстов на рисунки и вывести финальную версию».
// 1) Огорчённые лица: портрет _3 на неудачных ответах (mood: 3 в game.js; отказ в окне действия — S.who34.sad). Список мест — b.json → _ai_v35.sad.
// 2) Участники диалога не сливаются с фоном: подход — классом на #stage (FIG35 ниже); стили — styles-v35.css.
// 3) Накладки текста на рисунки — правки раскладки в styles-v35.css (метки «накладки»).
// Отдельный файл, как v34.js: в game.js, stage.js, wave4.js — только короткие правки с меткой «// v35».
import * as S from './stage.js?v=42'; /* v42: кэш 41 → 42 */
import { PT34, ptOf, ptSrc } from './v34.js?v=42';
import { esc } from './ui.js?v=42';
import { hook4 } from './vid4.js?v=42'; // v35: доводка места колонки всплывашек

// ---------- 1. портрет у реплики: mood 3 — огорчённый (_3) ----------
// Решение ИИ, на проверку: в «Споре своих» земледелец подписан просто «Земледелец» — это тот же земледелец из Ахарн, портрет тот же.
PT34['земледелец'] = 'V01_farmer_portrait';
const pimg = (n, mood) => `<img class="pt34${mood === 3 ? ' sad35' : ''}" src="${ptSrc(n, mood === 3 ? 3 : 1)}" alt="" aria-hidden="true" draggable="false">`;
S.who34.html = (w, mood = 1) => { const n = ptOf(w); if (n && mood !== 3) new Image().src = ptSrc(n, 3); return `${n ? pimg(n, mood) : ''}<div class="who">${esc(w)}</div>` };
// отказ в окне действия (spots / dragTo): лицо в шапке огорчается, при верном ответе — снова спокойное
S.who34.sad = (box, on) => {
  const i = box?.querySelector('.dhead > .pt34'); if (!i) return;
  i.src = i.src.replace(/_[123]\.webp(\?.*)?$/, on ? '_3.webp' : '_1.webp'); i.classList.toggle('sad35', !!on);
};

// ---------- 2. участники диалога не сливаются с фоном ----------
// Подходы (styles-v35.css), включаются классом на #stage — переключение одной строкой FIG35:
//   f35-line — светлый контур вокруг фигур в разговоре (как наклейка) и мягкая тень;
//   f35-dim  — фон за разговором чуть темнее и тише, под ногами — мягкая тень;
//   f35-spk  — подсветка того, кто говорит сейчас (тёплый ореол), остальные чуть тише.
// Решение ИИ, на проверку (сессия 2, стенд bench2): тонкий светлый контур + приглушение фона — герои отделяются на всех 5 фонах,
// включая вечер и ночь; f35-spk делает слушателей мутными, f35-dim без контура на пёстрых фонах слабее. Другие подходы — кадрами в склейке v35.
// v35 (сессия 4): Злата 16.12 вечер, п. 3 — контур («наклейка») не подходит, «персонажи … должны принадлежать фону»; «свет … мигает» —
// line+dim включались на каждой реплике. Теперь f35-ground: постоянный тон как у фона, тонкий тёмный край, тень под ногами (sh35 ниже), без переключений.
// Было: export const FIG35 = 'f35-line f35-dim';
export const FIG35 = 'f35-ground';
const st = document.getElementById('stage');
const q35 = new URLSearchParams(location.search).get('fig35'); // для сравнения: ?fig35=f35-spk (или «none» — без подхода)
const fig35 = q35 == null ? FIG35 : q35 === 'none' ? '' : q35.replace(/[^a-z0-9 -]/g, '');
st?.classList.add(...fig35.split(/\s+/).filter(Boolean));

// ---------- 2б. тень под ногами (v35, сессия 4) — f35-ground ----------
// У каждой стоящей фигуры сцены — овальная тень на земле (.sh35, styles-v35.css). Тени — в начале слоя фигур, под всеми фигурами;
// место — по раскладке фигуры (offsetLeft/offsetTop без transform): тень идёт за фигурой при переходе, но не подпрыгивает с ней (bob, hop).
// Без тени: портреты, руки и предметы, входящие в кадр сверху или сбоку (рука жребия), очень широкие картинки.
// Здесь же — класс dof35 на сцене, когда фон размыт (разговор, --dimf): дальние люди размываются так же (styles-v35.css).
const SH35 = new WeakMap();
function sh35() {
  const bd = document.querySelector('#stage > .bd'), act = bd?.querySelector('.bdact');
  if (act && st?.classList.contains('f35-ground')) {
    const dimf = bd.querySelector('.bdimg')?.style.getPropertyValue('--dimf') || 'none';
    bd.classList.toggle('dof35', dimf !== 'none' && !bd.classList.contains('over'));
    const W = act.clientWidth, H = act.clientHeight, live = new Set();
    for (const a of act.querySelectorAll(':scope > .actor')) {
      if (a.classList.contains('portrait') || !W) continue;
      const w = a.offsetWidth, h = a.offsetHeight, x = a.offsetLeft, y = a.offsetTop + h;
      if (!w || a.offsetTop <= 0 || y > H * 1.02 || w > W * 0.45) continue; // рука сверху, предмет на весь кадр
      if (bd.classList.contains('over') && a.classList.contains('big35')) continue; // v35 (сессия 5): над картой крупные — ниже края кадра (styles-v35.css), ног не видно
      let s = SH35.get(a);
      if (!s || s.parentNode !== act) { s = document.createElement('i'); s.className = 'sh35'; s.setAttribute('aria-hidden', 'true'); SH35.set(a, s); act.prepend(s) }
      live.add(s);
      const cs = getComputedStyle(a), vis = cs.display !== 'none' && cs.visibility !== 'hidden';
      const sw = w * (a.classList.contains('sheet') ? 0.5 : 0.62), sh = Math.max(3, sw * 0.2);
      s.style.left = x + 'px'; s.style.top = (y - sh * 0.55) + 'px'; s.style.width = sw + 'px'; s.style.height = sh + 'px';
      s.style.opacity = vis ? cs.opacity : 0; s.classList.toggle('far35', !a.classList.contains('big35'));
    }
    act.querySelectorAll(':scope > .sh35').forEach(s => live.has(s) || s.remove());
  }
  requestAnimationFrame(sh35);
}
requestAnimationFrame(sh35);

// кто говорит: имя в облачке / в шапке окна → фигура в сцене (по имени листа) — для f35-spk
const SPK35 = [[/^ты\b/i, /protagonist/], [/верхних рядов/i, /spectators/], [/старший|знаток/i, /tribal_elder/], [/земледел/i, /farmer/], [/гончар/i, /potter/],
  [/хорег/i, /choregos/], [/жрец/i, /priest/], [/вдов/i, /widow/], [/сын/i, /son/], [/гость|гражданин|учител/i, /chorus_teacher/], [/посланец/i, /gift_bearer/],
  [/глашатай/i, /herald/], [/канефор/i, /kanephoros/], [/погонщик/i, /drover/], [/метек|сосед/i, /metic/], [/архонт/i, /archon/], [/каллий/i, /kallias/], [/певец|хор\b/i, /chorus/]];
const sheetOf = n => n.style.backgroundImage || n.getAttribute('src') || '';
function mark35() {
  const ui = document.getElementById('ui'), bd = document.querySelector('#stage > .bd'); if (!ui || !bd) return;
  const acts = [...bd.querySelectorAll('.bdact .actor')]; acts.forEach(a => { a.classList.remove('spk35'); a.classList.toggle('big35', parseFloat(a.style.height) >= 30) }); // big35 — крупные фигуры разговора
  const names = [...ui.querySelectorAll(':scope > .talk .who, :scope > .dragto .dhead .who')].map(e => e.textContent.trim());
  const say = ui.querySelector(':scope > .talk .say')?.textContent.trim() || '';
  if (!names.length && /^[«"]?Ты[:,]/.test(say)) names.push('Ты');
  for (const w of names) {
    const re = SPK35.find(([k]) => k.test(w))?.[1];
    let a = re && acts.find(n => re.test(sheetOf(n)));
    if (!a && bd.classList.contains('over') && !/^ты\b/i.test(w)) a = acts.filter(n => parseFloat(n.style.left) > 50).pop(); // разговор на улице: собеседник справа
    a?.classList.add('spk35');
  }
}
let raf35 = 0;
const mo35 = new MutationObserver(() => { cancelAnimationFrame(raf35); raf35 = requestAnimationFrame(mark35) });
const ui35 = document.getElementById('ui'); if (ui35) mo35.observe(ui35, { childList: true, subtree: true });
const st35 = document.getElementById('stage'); if (st35) new MutationObserver(() => { cancelAnimationFrame(raf35); raf35 = requestAnimationFrame(mark35) }).observe(st35, { childList: true });

// ---------- 3. накладки: окна не ложатся на строку значков сверху (v35, сессия 2) ----------
// Прогон B v34: 44 наложения, почти все — шапка окна действия (.dhead), строка-всплывашка (.notice), восковая табличка (.tabletview)
// и окна разбора (.plaque) поверх строки значков (пауза, сумка, табличка, лица у сумки) или значков справа (звук, весь экран).
// Окно сначала сдвигается вбок в промежуток между значками (если помещается, при надобности — чуть уже), иначе опускается под них.
// Сдвиг — свойством translate (не трогает transform и анимации окон); высота при опускании урезается, чтобы низ окна не уходил за экран.
const HUD35 = ':scope > .dragto > .dhead, :scope > .notice, :scope > .tabletview, :scope > .plaque';
const hit35 = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
const ar35 = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); // v35 (сессия 5): площадь перекрытия
// что нельзя закрыть сдвинутым окном: поле таблички, цели и карточки окна действия, облачко, другие окна (прогон B v35-1: шапка «Разбор · 4 из 8»,
// опущенная под значки, легла на первую строку карточек — карточку нельзя было нажать)
const KEEP35 = ':scope > .dragto .dwax, :scope > .dragto .dtarget, :scope > .dragto .ditem, :scope > .dragto .dock, :scope > .talk, :scope > .plaque, :scope > .dragto > .dhead, :scope > .wtask, :scope > .order5 .lab5';
function box35(e) { const op = (e.offsetParent || e.parentElement).getBoundingClientRect(), r = e.getBoundingClientRect(), t = op.top + e.offsetTop; return { left: r.left, right: r.right, top: t, bottom: t + e.offsetHeight } } // по вертикали — без анимации появления (rise)
function hud35() {
  const ui = document.getElementById('ui'); if (!ui) return;
  const u = ui.getBoundingClientRect(), W = u.width, H = u.height; if (!W) return;
  const ic = [...ui.querySelectorAll(':scope > .icons.left, :scope > .icons.right')].filter(n => n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden');
  const L = ic.find(n => n.classList.contains('left'))?.getBoundingClientRect(), R = ic.find(n => n.classList.contains('right'))?.getBoundingClientRect();
  const m = W * 0.012, icB = Math.max(L?.bottom || 0, R?.bottom || 0) + m, onIc = b => (L && hit35(b, L)) || (R && hit35(b, R));
  const els = [...ui.querySelectorAll(HUD35)];
  for (const e of els) { if (e.dataset.w35) { e.style.width = e.dataset.w35 === '-' ? '' : e.dataset.w35; delete e.dataset.w35 } e.style.translate = ''; if (e.dataset.mh35 != null) { e.style.maxHeight = e.dataset.mh35; delete e.dataset.mh35 } }
  for (const e of els) {
    if (!e.getClientRects().length) continue;
    const r = box35(e); if (!onIc(r)) continue;
    const keep = [...ui.querySelectorAll(KEEP35)].filter(k => k !== e && !k.contains(e) && !e.contains(k) && k.getClientRects().length).map(k => k.getBoundingClientRect());
    // v35 (сессия 5): прогон A снова застрял на «Шествие · после жертвы» — шапка жреца и до сдвига задевала блюдо краем, поэтому сдвиг вниз
    // считался можно и закрыл блюдо целиком (робот хватал шапку). Теперь сдвиг нельзя, если закрывает больше, чем было.
    // Было: keep.every(k => hit35(r, k) || !hit35(b, k))
    const ok = b => !onIc(b) && keep.every(k => ar35(b, k) <= ar35(r, k) + 1); // не на значках и не закрывает больше прежнего
    const gl = (L ? L.right : u.left) + m, gr = (R ? R.left : u.right) - m, gw = gr - gl;
    // 1) вбок, в промежуток между значками (при надобности — уже, до ширины промежутка)
    if (!e.classList.contains('tabletview') && gw >= W * 0.5) {
      let w = r.right - r.left;
      if (w > gw) { e.dataset.w35 = e.style.width || '-'; e.style.width = Math.floor(gw) + 'px'; w = e.getBoundingClientRect().width }
      if (w <= gw + 0.5) {
        const r1 = box35(e), x = Math.min(Math.max(r1.left, gl), gr - w), dx = Math.round(x - r1.left);
        e.style.translate = dx + 'px 0';
        if (ok({ left: r1.left + dx, right: r1.right + dx, top: r1.top, bottom: r1.bottom })) continue;
        e.style.translate = '';
      }
      if (e.dataset.w35) { e.style.width = e.dataset.w35 === '-' ? '' : e.dataset.w35; delete e.dataset.w35 }
    }
    // 2) вниз, под значки; низ — не дальше прежнего или края экрана; нельзя (закрыло бы поле, карточки, облачко) — остаётся как было
    const dy = Math.ceil(icB - r.top); if (dy <= 0) continue;
    const bottomMax = Math.max(r.bottom, u.bottom - H * 0.02), h2 = Math.min(r.bottom - r.top, bottomMax - r.top - dy);
    if (h2 < (r.bottom - r.top) * 0.75 || !ok({ left: r.left, right: r.right, top: r.top + dy, bottom: r.top + dy + h2 })) continue;
    e.dataset.mh35 = e.style.maxHeight;
    if (h2 < r.bottom - r.top) e.style.maxHeight = Math.floor(h2) + 'px';
    e.style.translate = `0 ${dy}px`;
  }
}
const ui35h = document.getElementById('ui');
if (ui35h) new MutationObserver(hud35).observe(ui35h, { childList: true, subtree: true }); // сразу, до перерисовки: всплывашки (ui.notice, колонка Вид-4) мерят окно уже сдвинутым
// v35 (сессия 4): прогон A застревал на «Шествие · после жертвы» — шапку жреца опускало под значки, пока картинка блюда ещё грузилась
// (блюдо было низким — одна подпись); картинка догружалась, блюдо вырастало вверх и оказывалось под шапкой: нажатие попадало в шапку.
// Пересчёт после загрузки каждой картинки в окнах (load не всплывает — ловим на погружении).
if (ui35h) ui35h.addEventListener('load', () => requestAnimationFrame(hud35), true);
addEventListener('resize', () => requestAnimationFrame(hud35));

// ---------- 3б. накладки: всплывашки ключей не ложатся на лица (v35, сессия 2) ----------
// Прогон B v35-1: колонка всплывашек справа (под облачком) ложилась на голову того, кто стоит справа (хорег, вдова, архонт, старший, метек).
// Колонку ставит vid4.js (colTop4); здесь — доводка: если там закрыто лицо, облачко или цель окна, пробуем другие места (справа/слева × высоты).
hook4.col = (c, box) => {
  const ui = document.getElementById('ui'), u = ui?.getBoundingClientRect(); if (!u || !u.width) return;
  const W = u.width, H = u.height, top0 = parseFloat(c.style.top) || H * 0.12, need = Math.max(c.offsetHeight, H * 0.22), cw = W * 0.26;
  const rel = r => ({ l: r.left - u.left, r: r.right - u.left, t: r.top - u.top, b: r.bottom - u.top });
  const faces = [...document.querySelectorAll('.bd .bdact > .actor, .bd .bdact > img')].filter(n => n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden')
    .map(n => rel(n.getBoundingClientRect())).filter(r => r.b - r.t >= H * 0.3).map(r => { const w = r.r - r.l, h = r.b - r.t; return { l: r.l + w * 0.22, r: r.r - w * 0.22, t: r.t + h * 0.04, b: r.t + h * 0.45, wt: 3 } });
  const obs = [...faces];
  ui.querySelectorAll(':scope > .talk, :scope > .dragto > .dhead, :scope > .dragto .dtarget, :scope > .dragto .ditem, :scope > .dragto .dwax, :scope > .icons, :scope > .notice, :scope > .plaque')
    .forEach(n => { if (n.getClientRects().length && (n === box || getComputedStyle(n).visibility !== 'hidden')) obs.push({ ...rel(n.getBoundingClientRect()), wt: n.matches('.talk, .dhead, .icons, .plaque') ? 2 : 1, txt: n.matches('.talk, .dhead, .plaque') }) });
  if (box && !obs.some(o => o.wt === 2 && Math.abs(o.t - (box.getBoundingClientRect().top - u.top)) < 1)) obs.push({ ...rel(box.getBoundingClientRect()), wt: 2, txt: true });
  // v35 (сессия 3): прогон B v35-2 — колонка, уходя с лица, ложилась на текст шапки окна («Весть» на «Утро · у статуи Ойнея», «Догадка» на «Готово»;
  // в v34 такого не было). Текст окна, облачка, разбора — запрет, если прежнее место (под шапкой) его не задевало; + места ниже лиц (на туловище)
  const txt = obs.filter(o => o.txt), onTxt = R => txt.some(o => Math.min(R.r, o.r) - Math.max(R.l, o.l) > 2 && Math.min(R.b, o.b) - Math.max(R.t, o.t) > 2);
  const free0 = !onTxt({ l: W - W * 0.025 - cw, r: W - W * 0.025, t: top0, b: top0 + need });
  const xr = W - W * 0.025 - cw, xl = W * 0.025, icB = Math.max(0, ...[...ui.querySelectorAll(':scope > .icons')].map(n => n.getBoundingClientRect().bottom - u.top)) + H * 0.02;
  const tops = [top0, icB, ...obs.filter(o => o.wt === 2 && o.t > H * 0.05).map(o => o.b + 6), ...obs.filter(o => o.wt === 2).map(o => o.t - 6 - need), ...faces.map(o => o.b + 6)]; // v35 (сессия 3): + ниже лиц
  const score = (x, y) => { if (y < icB - 1 || y + need > H * 0.98) return Infinity; const R = { l: x, r: x + cw, t: y, b: y + need }; if (free0 && onTxt(R)) return Infinity; // v35 (сессия 3)
    return obs.reduce((a, o) => { const w = Math.min(R.r, o.r) - Math.max(R.l, o.l), h = Math.min(R.b, o.b) - Math.max(R.t, o.t); return a + (w > 0 && h > 0 ? w * h / Math.max(1, Math.min((o.r - o.l) * (o.b - o.t), cw * need)) * o.wt : 0) }, 0) };
  const s0 = score(xr, top0); if (s0 < 0.05) { c.style.left = ''; c.style.right = ''; return } // на прежнем месте ничего не закрыто
  let best = { s: s0 - 0.05, x: xr, y: top0 }; // прежнее место — чуть предпочтительнее
  for (const x of [xr, xl]) for (const y of tops) { const s = score(x, y) + Math.abs(y - top0) / H * 0.1 + (x === xl ? 0.08 : 0); if (s < best.s) best = { s, x, y } }
  c.style.top = Math.round(best.y) + 'px';
  if (best.x === xl) { c.style.right = 'auto'; c.style.left = '2.5%' } else { c.style.left = ''; c.style.right = '' }
};
