// «Жребий», версия 3 («Смеётся тот, кто понял»): сцены из картинок команды.
// Фон + вырезанные фигуры, реплики внизу, карта праздника, восковая табличка ключей, окно шутки.
import { esc } from './ui.js?v=42'; /* v42: кэш 41 → 42 */
import { timed41, holding41, record41, scene41, short41, len41 } from './v41.js?v=42'; // v41 (время): общий помощник — полоса, замеры
import { place4, remember4, again4, badge4, fix4, toastCol4, pushToast4 } from './vid4.js?v=42'; // v33-4 (вид: окна V22): облачко у говорящего, медальоны, всплывашки столбиком
const A = n => `assets/b/${n}.webp`;
// v34 (люди и портреты): имя говорящего — через хук; src/v34.js ставит перед именем портрет команды (если он есть у этого человека)
export const hook36 = { enter: null }; // v36 (движение и сцены): выход из двери скены / из-за края — src/v36.js
export const who34 = { html: (w, mood) => `<div class="who">${esc(w)}</div>`, sad: (box, on) => {} }; // v35 (финал вида): mood 3 — огорчённый портрет; sad — портрет в шапке окна огорчается при отказе (src/v35.js)
// assets/c — фигуры с обрезанными полями и листы, нарезанные по промежуткам на ровные клетки
// (tools/slice_sheets.py, 14.12). meta: {cols, rows, w, h} для листа, {w, h} для фигуры.
export const META = await fetch('assets/c/meta.json?v=42').then(r => r.json()).catch(() => ({}));
const AC = n => META[n] ? `assets/c/${n}.webp` : A(n);
const ST = () => document.getElementById('stage');
const UI = () => document.getElementById('ui');
const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild };

// ---------- фон и фигуры ----------
let bd = null;
/* v42-7 (п. 1, 4): сохраняем сами картинки, чтобы при показе не запрашивать их заново. */
const images42 = new Map();
export function image42(name, low = false, sheet = false) {
  const src = sheet ? AC(name) : A(name);
  if (!images42.has(src)) {
    const pic = new Image();
    pic.alt = '';
    pic.decoding = 'sync';
    if (low) pic.fetchPriority = 'low';
    pic.addEventListener('error', () => images42.delete(src), { once: true });
    images42.set(src, pic);
    pic.src = src;
  }
  const pic = images42.get(src);
  if (!low) pic.fetchPriority = 'high';
  return pic;
}
export function ready42(pic) {
  if (pic.complete) return Promise.resolve(pic.naturalWidth > 0);
  return new Promise(resolve => {
    pic.addEventListener('load', () => resolve(true), { once: true });
    pic.addEventListener('error', () => resolve(false), { once: true });
  });
}
/** Ставит фон и фигуры. actors: [{src | sheet, x, b, h, flip, cls, id}] — x и b в % от левого и нижнего края, h — высота в % кадра. */
export function backdrop(bg, actors = [], { dim = 0, tint = '', over = false } = {}) {
  // over — прозрачная сцена поверх карты бродилки (портреты собеседников по бокам)
  if (!bd) { bd = el('<div class="bd"><div class="bdimg"></div><div class="bdtint"></div><div class="bdact"></div></div>'); ST().insertBefore(bd, UI()) }
  const img = bd.querySelector('.bdimg');
  // v42-7: ожидание decode и повторный запрос CSS → замена готовым узлом в один кадр.
  const w = document.querySelector('.world');
  clearTimeout(bd._wt);
  const next = !over && bg ? image42(bg) : null;
  img._next42 = next;
  if (over) {
    if (w) w.hidden = false;
    bd.classList.add('over');
  } else if (next) {
    img.dataset.bg = bg;
    const show = ok => {
      if (img._next42 !== next) return;
      if (ok && img.firstChild !== next) img.replaceChildren(next);
      if (!img.firstChild) return;
      bd.classList.remove('over');
      if (w && !w.hidden) bd._wt = setTimeout(() => {
        if (!bd.classList.contains('over')) w.hidden = true;
      }, 700);
    };
    // Карта остаётся под сценой до начала проявления, в обычной сцене остаётся прежний фон.
    if (next.complete && next.naturalWidth) show(true);
    else ready42(next).then(ok => { if (img._next42 === next) { show(ok); torches33() } });
  }
  // v33-2 (вид: время суток): тон — не от аргумента tint, а от времени суток (tod ниже); заливку даёт styles-vid2.css — одна сила на карте и в сценах.
  // было: bd.querySelector('.bdtint').style.background = tint === 'evening' ? 'rgba(80,30,10,.28)' : tint === 'night' ? 'rgba(10,15,40,.55)' : 'transparent';
  img.style.setProperty('--dimf', dim ? 'blur(1.5px)' : 'none'); // v33-2: одно размытие без затемнения (было blur(dim px) brightness(.8)); на самой картинке: backdrop-filter на слое тона гасил его заливку
  bd.classList.toggle('night', TOD === 'night'); bd.classList.toggle('evening', TOD === 'evening'); bd.dataset.tod = TOD; // v33-2: было от tint; v19: фигуры ночью темнеют
  bd.querySelectorAll('.bdx').forEach(x => x.remove()); bd.classList.remove('memo');
  setActors(actors); torches33(); // v33-2
}
// v33-2 (вид: время суток): одно время суток на всю игру — 'morning' | 'day' | 'evening' | 'night'. Смены ведёт src/vid2.js.
// Явные tint в game.js больше не задают тон: они либо совпадали со временем суток, либо были ошибкой (ляпы §1).
let TOD = 'day';
export const todNow = () => TOD;
/** Поставить время суток; ms — длительность плавной смены тона (0 — сразу). */
export function tod(mode, ms = 1600) {
  TOD = mode || 'day'; const st = ST(); if (!st) return;
  st.style.setProperty('--tod33', ms + 'ms'); st.dataset.tod = TOD;
  if (bd) { bd.classList.toggle('night', TOD === 'night'); bd.classList.toggle('evening', TOD === 'evening'); bd.dataset.tod = TOD; torches33() }
}
// v33-2: «в свете факелов» — у стола хорега вечером и ночью два факела V05_torch_sprite у портика: [x, b, h] в % кадра (места — решение ИИ, на проверку)
const TORCH33 = { map_yard: [[26.7, 51, 10], [53.7, 56, 10]] /* v42: рядом с портиком → на крайних колоннах */ };
function torches33() {
  bd.querySelectorAll('.torch33').forEach(x => x.remove());
  const at = TORCH33[bd.querySelector('.bdimg').dataset.bg];
  if (!at || bd.classList.contains('over') || (TOD !== 'evening' && TOD !== 'night')) return;
  at.forEach(([x, b, h], i) => {
    const n = el(`<div class="bdx torch33"><i class="glow33"></i><img src="${A('V05_torch_sprite')}" alt=""></div>`);
    n.style.left = x + '%'; n.style.bottom = b + '%'; n.style.height = h + '%'; n.querySelector('img').style.animationDelay = `${-i * 0.37}s`;
    bd.insertBefore(n, bd.querySelector('.bdact'));
  });
}
export function setActors(actors = [], box = bd.querySelector('.bdact')) {
  box.innerHTML = '';
  actors.forEach((a, i) => box.appendChild(actorEl(a, i)));
}
export function addActor(a) { const n = actorEl(a, 9); bd.querySelector('.bdact').appendChild(n); return n }
export function actor(id) { return bd?.querySelector(`[data-id="${id}"]`) }
function actorEl(a, i) {
  let n;
  if (a.rope) { n = el('<div class="rope"></div>'); n.style.height = a.h + '%' }
  else if (a.sheet || a.strip) {
    n = el('<div class="actor sheet"></div>'); n.style.height = (a.h || 40) + '%';
    sheetTo(n, a.sheet || a.strip);
    frame(n, { row: a.row || 0, rows: +n.dataset.rows, cols: +n.dataset.cols, col: a.col ?? (a.strip ? 0 : 2), play: a.play ?? !!a.strip, spd: a.spd });
  } else { n = document.createElement('img'); n.className = 'actor'; n.src = AC(a.src); n.alt = ''; n.style.height = (a.h || 40) + '%' }
  n.style.left = (a.x ?? 50) + '%'; n.style.bottom = (a.b ?? 8) + '%';
  if (a.flip) n.classList.add('flip'); if (a.cls) n.classList.add(...a.cls.split(' ')); if (a.id) n.dataset.id = a.id;
  if (a.z) n.style.zIndex = a.z;
  n.style.animationDelay = `${(i % 5) * -0.7}s`;
  if (a.enter36 && hook36.enter) hook36.enter(n, a); // v36: не «выезд» от края, а выход (src/v36.js)
  else if (a.from != null) { const x = a.x ?? 50; n.style.left = a.from + '%'; requestAnimationFrame(() => requestAnimationFrame(() => move(n, x, a.dur || 2200, a.then))) }
  return n;
}
/** Поставить лист name на фигуру: картинка, сетка и соотношение клетки — из meta.json. */
export function sheetTo(n, name) {
  const m = META[name] || { cols: 4, rows: /_left/.test(name) ? 1 : 4, w: 1, h: 1 };
  n.style.backgroundImage = `url("${AC(name)}")`; n.style.backgroundSize = `${m.cols * 100}% ${m.rows * 100}%`;
  n.style.aspectRatio = `${m.w} / ${m.h}`; n.dataset.cols = m.cols; n.dataset.rows = m.rows;
}
/** Кадр листа: ряд row, колонка col; play — ряд проигрывается по кадрам. */
export function frame(n, { row = 0, rows = 4, cols = 4, col = 2, play = false, spd } = {}) {
  n.style.setProperty('--row', `${rows > 1 ? (row / (rows - 1)) * 100 : 0}%`);
  n.classList.toggle('anim', !!play); if (spd) n.style.setProperty('--spd', spd + 's');
  n.style.backgroundPosition = play ? '' : `${cols > 1 ? (col / (cols - 1)) * 100 : 0}% var(--row)`;
}
/** Сменить лист у фигуры (например, ходьба → жест). */
export function swap(n, a) { if (!n) return; if (a.sheet || a.strip) sheetTo(n, a.sheet || a.strip); frame(n, { rows: +n.dataset.rows, cols: +n.dataset.cols, ...a }) }
/** Плавно перевести фигуру в x (%). */
export function move(n, x, ms = 2000, then) {
  if (!n) return; n.style.transition = `left ${ms}ms linear`; n.style.left = x + '%';
  if (then) setTimeout(() => n.isConnected && swap(n, then), ms);
}
export function clearBackdrop() { bd?.remove(); bd = null }

/** Готовые кадры сцены (например, V12a_trygaeus_on_beetle_scene_01–03) поверх фона: плавная смена.
 *  seq — [{src, ms}], loop — с какого кадра повторять (null — остановиться на последнем). Возвращает stop(). */
export function frames(seq, { loop = 0, fade = 900 } = {}) {
  const box = el('<div class="bdx frames"></div>'); bd.insertBefore(box, bd.querySelector('.bdtint'));
  const imgs = seq.map(f => { const i = document.createElement('img'); i.src = A(f.src); i.alt = ''; i.style.transitionDuration = fade + 'ms'; box.appendChild(i); return i });
  let on = true, k = 0; imgs[0].classList.add('on');
  (async () => {
    while (on) {
      await new Promise(r => setTimeout(r, seq[k].ms || 2400)); if (!on) break;
      let nk = k + 1; if (nk >= seq.length) { if (loop == null) break; nk = loop }
      imgs[nk].classList.add('on'); const prev = imgs[k]; setTimeout(() => prev !== imgs[nk] && prev.classList.remove('on'), fade); k = nk;
    }
  })();
  return () => { on = false };
}
/** Кадры-воспоминания (V16): рамки поверх приглушённого фона. panels — [{x, y, w, h, bg, actors, label, tilt}],
 *  x, y, w, h — в % кадра (y — от верха); фигуры внутри — в % рамки. Возвращает элементы рамок. */
export function memory(panels) {
  bd.classList.add('memo');
  return panels.map(p => {
    const m = el(`<div class="bdx mem" style="left:${p.x}%;top:${p.y}%;width:${p.w}%;height:${p.h}%;--tilt:${p.tilt || 0}deg"><div class="mimg" style="background-image:url('${A(p.bg)}')"></div><div class="mact"></div>${p.label ? `<div class="mlbl">${esc(p.label)}</div>` : ''}</div>`);
    bd.appendChild(m); setActors(p.actors || [], m.querySelector('.mact')); return m;
  });
}

// ---------- реплики ----------
let line = null;
/** Реплика внизу кадра. Возвращает value выбранной кнопки. */
export function talk({ who = '', text = '', options = null, note = '', tag = '', over = '', pos = '', mood = 1 }) { // v41: options.length > 1 — полоса времени; def: true у варианта — «не успел» (иначе первый)
  scene41(over);
  const tid41 = ++talkSeq41; // v35 (финал вида): mood 3 — огорчённый портрет (неудачный ответ)
  return new Promise(res => {
    if (!line || !line.isConnected) { line = el('<div class="talk b4" role="dialog"></div>'); UI().appendChild(line) } // v33-4: облачко V22
    // v42-7: длинная пара у правого края → между собеседниками.
    line.classList.toggle('assembly42', over === 'Театр Диониса · перед собранием');
    line.classList.toggle('platform42', pos === 'platform42'); // v42-5: внизу → над помостом
    line.classList.toggle('left', pos === 'left'); line.classList.toggle('right', pos === 'right');
    const opts = options && options.length ? options : [{ label: 'Дальше', value: 'next', primary: true }];
    line.innerHTML = `${over ? `<div class="over">${esc(over)}</div>` : ''}${who ? who34.html(who, mood) : ''}<div class="say">${text}</div>${note ? noteHtml31(note, tag) : ''}<div class="acts"></div><i class="tail4" aria-hidden="true"></i>`; // v31 (волна 4, 4.1): справка — по «Подробнее» // v33-4: хвостик облачка // v34 (люди и портреты): имя — через who34 (портрет)
    // v42-7: в перерыве используем уже загруженный портрет, без пустой рамки.
    if (actor('breakHerald42') && who === 'Глашатай') {
      const portrait = image42('herald_portrait_1');
      portrait.className = 'pt34';
      portrait.draggable = false;
      const slot = line.querySelector('.pt34');
      if (portrait.naturalWidth) slot?.replaceWith(portrait);
      else slot?.remove();
    }
    line.classList.toggle('info4', !who && /^справка/i.test(over)); fix4(line); // v33-4: «Справка» — свиток info_panel; метки в тексте — медальоны
    wireNote31(line);
    line.classList.remove('pop'); void line.offsetWidth; line.classList.add('pop');
    const acts = line.querySelector('.acts');
    acts.classList.add(opts.length > 1 ? 'many4' : 'one4'); // v33-4: ответы — choice_button, одна кнопка («Дальше», реакция) — reaction_button
    // v42-6: все одиночные кнопки → отдельно помечаем «Дальше» для ждущих окон.
    if (opts.length === 1 && opts[0].label === 'Дальше') acts.classList.add('continue42');
    let T41 = null; delete line.dataset.t41; line.classList.remove('missed41');
    opts.forEach(o => { const b = document.createElement('button'); b.className = 'btn' + (o.primary ? ' primary' : ''); b.innerHTML = o.html || esc(o.label); b.onclick = () => { T41?.stop(short41(o.label ?? o.html)); b.classList.add('sel4'); acts.querySelectorAll('button').forEach(x => x.disabled = true); res(o.value ?? o.label) }; acts.appendChild(b) }); // v33-4: sel4 — выбранная/нажатая
    line.scrollTop = 0; // v42-5: прокрутка прежней справки → начало новой реплики
    place4(line, who, pos); remember4(line, who, pos); // v33-4: облачко — у говорящего
    if (opts.length > 1) { // v41 (время, п. 30): выбор реплики — полоса по низу; вышло — вариант по умолчанию
      const me = line, d = opts.find(o => o.def) || opts[0]; me.dataset.t41 = String(tid41);
      T41 = timed41({ kind: 'реплика', over, q: text, text: me.textContent, alive: () => me.isConnected && me.dataset.t41 === String(tid41), onMiss: () => { acts.querySelectorAll('button').forEach(x => x.disabled = true); me.classList.add('missed41'); res(d.value ?? d.label) } });
    }
    setTimeout(() => acts.querySelector('button')?.focus({ preventScroll: true }), 60);
  });
}
export function hideTalk() { line?.remove(); line = null }
let talkSeq41 = 0; // v41
// v31 (волна 4, 4.1): справки свёрнуты — кнопка «Подробнее»; метка с «?» — расшифровка (T35, строки 509–514 → b.json legend)
let V31 = { legend: {}, more: 'Подробнее', less: 'Свернуть', q: 'Что значит метка' };
export function setV31(o = {}) { V31 = { ...V31, ...o, legend: o.legend || V31.legend } }
function noteHtml31(note, tag) { // v33-4: метка — медальоны V22 (badge4), строка — полоса reference_panel, «Подробнее» — свиток info_panel
  const dec = String(tag || '').split('/').map(t => t.trim()).filter(Boolean).map(t => V31.legend[`[${t}]`]).filter(Boolean);
  return `<div class="soft note n31">${tag ? `<span class="badge b4" title="${esc(tag)}">${badge4(tag)}</span>${dec.length ? `<button type="button" class="q31" aria-label="${esc(V31.q)}" title="${esc(V31.q)}">?</button><span class="leg31" hidden>${esc(dec.join(' · '))}</span>` : ''} ` : ''}<button type="button" class="more31" aria-expanded="false">${esc(V31.more)}</button><span class="ntext31" hidden>${esc(note)}</span></div>`;
}
function wireNote31(box) {
  const n = box.querySelector('.n31'); if (!n) return;
  const q = n.querySelector('.q31'), lg = n.querySelector('.leg31'), m = n.querySelector('.more31'), t = n.querySelector('.ntext31');
  if (q) q.onclick = () => { lg.hidden = !lg.hidden; again4() }; // v33-4: облачко выросло — переставить
  if (m) m.onclick = () => { t.hidden = !t.hidden; m.textContent = t.hidden ? V31.more : V31.less; m.setAttribute('aria-expanded', String(!t.hidden)); again4() };
}

// ---------- карта праздника ----------
/** Карта: places [{id, x, y, label, sub, locked}] — x, y в % карты. Возвращает id. */
export function mapPick({ over, title, text, places }) {
  hideTalk(); backdrop('map', []);
  return new Promise(res => {
    const box = el(`<div class="mappick"><div class="mhead"><div class="over">${esc(over)}</div><h2>${esc(title)}</h2><p>${esc(text)}</p></div></div>`);
    places.forEach(p => {
      const m = el(`<button class="pin${p.locked ? ' locked' : ''}" style="left:${p.x}%;top:${p.y}%"><span class="dot"></span><span class="lbl"><b>${esc(p.label)}</b>${p.sub ? `<small>${esc(p.sub)}</small>` : ''}</span></button>`);
      if (!p.locked) m.onclick = () => { box.remove(); res(p.id) }; else m.disabled = true;
      box.appendChild(m);
    });
    UI().appendChild(box);
  });
}

// ---------- значки табличек ----------
export const REL = { 'надёжно': 'ok', 'вероятно': 'mid', 'игровая рамка': 'game', 'слух': 'rumor', 'догадка': 'guess', 'весть': 'news', 'вопрос': 'ask' }; // v26: весть — то, что передают людям (не ключ к шутке) // v27 (v27-1): вопрос из пролога
export function cardHtml(c, { mini = false } = {}) {
  const rel = c.reliability || 'надёжно';
  return `<div class="kcard ${REL[rel] || ''}${mini ? ' mini' : ''}" data-id="${esc(c.id)}"><b>${esc(c.title)}</b>${mini ? '' : `<span class="ktext">${esc(c.text)}</span>`}<span class="kwho">${esc(c.who || '')}${c.who ? ' · ' : ''}<i>${esc(rel)}</i></span></div>`;
}
/** Всплывашка «ключ на табличку». */
export function keyToast(c) {
  const t = el(`<div class="ktoast">${c.icon ? `<img class="kicon" src="${A(c.icon)}" alt="">` : c.iconHtml || ''}<div><span class="over">${esc(c.over || 'На табличку')}</span>${cardHtml(c, { mini: true })}${c.plus ? `<span class="plus">${esc(c.plus)}</span>` : ''}</div></div>`); // v26: over — «Весть», «В сумку» // v27 (v27-1): plus — вспышка «+1 шутка»
  return pushToast4(t, 2600); // v41: промис — когда всплывашку закрыли (ждёт нажатия) // v33-4: всплывашки — одной колонкой, не друг на друге (было: UI().appendChild(t); dodge32(t)); v33-4 (6-я сессия): по очереди, если колонка ушла бы за низ экрана (было: toastCol4().appendChild(t), out 2600, remove 3200)
}
// v32 (шлифовка): несколько ключей сразу — столбиком; открыто окно с шапкой — всплывашка ниже шапки
// препятствия — шапка открытого окна и всплывашки, появившиеся раньше этой
function dodge32(t) {
  const u = UI().getBoundingClientRect(), hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const obs = [...UI().querySelectorAll('.dragto .dhead'), ...[...UI().querySelectorAll('.ktoast:not(.out)')].filter(x => x !== t && (x.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING))].filter(x => x.getClientRects().length);
  for (let k = 0; k < 8; k++) {
    const r = t.getBoundingClientRect(), o = obs.map(x => x.getBoundingClientRect()).find(q => hit(r, q));
    if (!o) return; t.style.top = (o.bottom - u.top + 8) + 'px';
  }
}
/** v32 (шлифовка): открылось окно действия — всплывашки ключей и строка-всплывашка переезжают под его шапку, а не лежат на ней. */
export function redodge32() {
  const ts = [...UI().querySelectorAll('.ktoast:not(.out), .notice')].filter(t => !t.closest('.toasts4')); ts.forEach(t => { t.style.top = '' }); ts.forEach(dodge32); // v33-4 (слияние): всплывашки в колонке Вид-4 (.toasts4) не трогаем — колонку под шапку опускает colTop4
}
/** Окно с табличкой: все карточки. */
/** v27 (v27-1): count — «Шуток откроешь: N из 9» в шапке; ask — вопрос из пролога { over, q, closed } карточкой сверху. */
export function tabletView({ cards, guesses = [], news = [], title = 'Восковая табличка', note = '', count = '', ask = null }) {
  return new Promise(res => {
    const box = el(`<div class="tabletview"><div class="wax"><div class="over">${esc(title)} · ключей: ${cards.length}${count ? ` · <b class="jcount">${esc(count)}</b>` : ''}</div>${ask ? `<div class="askcard${ask.closed ? ' closed' : ''}"><span class="over">${esc(ask.over)}</span><b>${esc(ask.q)}</b>${ask.closed ? `<span class="soft">${esc(ask.closed)}</span>` : ''}</div>` : ''}${note ? `<p class="soft">${esc(note)}</p>` : ''}<div class="kgrid">${cards.length ? cards.map(c => cardHtml(c)).join('') : '<p>Пока пусто. Ключи появятся, когда ты что-то узнаешь на празднике.</p>'}</div>${guesses.length ? `<div class="over">Догадки</div><div class="kgrid">${guesses.map(c => cardHtml(c)).join('')}</div>` : ''}${news.length ? `<div class="over">Вести — их передают людям, к шуткам они не подходят</div><div class="kgrid">${news.map(c => cardHtml(c)).join('')}</div>` : ''}</div><div class="acts"><button class="btn primary">Закрыть</button></div></div>`); // v26: вести вдовы и сына
    box.querySelector('button').onclick = () => { box.remove(); res() };
    UI().appendChild(box);
  });
}

// v26: сумка (T33, строки таблицы 484–486): что ты унёс с праздника — картинка вещи и строка «В сумку: …»
// v33-5 (вид: сумка): своё окно — кожаная рамка и картинка V07_bag в шапке (стиль — styles-vid5.css); классы tabletview bagview оставлены
export function bagView({ title, sub, empty, items }) {
  return new Promise(res => {
    const box = el(`<div class="tabletview bagview"><div class="wax"><div class="bhead5"><img class="bag5" src="${A('V07_bag')}" alt=""><div class="over">${esc(title)} · ${esc(sub)} · вещей: ${items.length}</div></div><div class="bgrid">${items.length ? items.map(i => `<div class="bitem">${i.html}<span>${esc(i.text)}</span></div>`).join('') : `<p>${esc(empty)}</p>`}</div></div><div class="acts"><button class="btn primary">Закрыть</button></div></div>`);
    box.querySelector('button').onclick = () => { box.remove(); res() };
    UI().appendChild(box);
  });
}
/** v26: действие в кадре вместо кнопок выбора — нажать на место сцены (на кого посмотреть, кого окликнуть, что взять).
 *  spots [{id, x, y, w, h, label, cls}] — в % кадра (x, y — центр). check(id) → true или строка-отказ: место гаснет, подсказка
 *  становится красной. cancel — кнопка «ничего не делать» (вернёт null). cls — класс окна (по нему его узнаёт play_check). */
export function spots({ head = {}, spots: list, check = null, cancel = null, cls = '', miss = null, sec = 0 }) { // v41: miss — что вернуть, если время вышло (по умолчанию null, как у «cancel»)
  return new Promise(res => {
    let T41 = null;
    // v32 (шлифовка): было — всплывашки гасли при открытии окна (на деле не гасли: класс out перебивала анимация появления); теперь они переезжают под шапку окна (redodge32)
    const box = el(`<div class="dragto spots ${esc(cls)}"><div class="dhead${head.pos ? ' ' + head.pos : ''}">${head.over ? `<div class="over">${esc(head.over)}</div>` : ''}${head.who ? who34.html(head.who, head.mood) : ''}${head.text ? `<div class="say">${head.text}</div>` : ''}${head.note ? `<div class="soft note">${head.tag ? `<span class="badge">${esc(head.tag)}</span> ` : ''}${esc(head.note)}</div>` : ''}<div class="dhint soft">${esc(head.hint || '')}</div><div class="acts"></div></div></div>`); // v34 (люди и портреты): имя — через who34 (портрет)
    const hint = box.querySelector('.dhint'), acts = box.querySelector('.acts'); let done = false;
    const finish = v => { if (done) return; done = true; T41?.stop(lab41(list.find(p => p.id === v), v)); setTimeout(() => { box.remove(); res(v) }, 380) };
    list.forEach(p => {
      const b = el(`<button type="button" class="spot ${p.cls || ''}" data-id="${esc(p.id)}" style="left:${p.x}%;top:${p.y}%;width:${p.w}%;height:${p.h}%"><span class="dlabel">${esc(p.label || '')}</span></button>`);
      if (p.title) b.setAttribute('aria-label', p.title);
      b.onclick = () => {
        if (done || b.classList.contains('off')) return;
        const r = check ? check(p.id) : true;
        if (r !== true) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no', 'off'); if (typeof r === 'string') { hint.textContent = r; hint.classList.add('bad') } who34.sad(box, true); return } // v35: отказ — лицо в шапке огорчается
        b.classList.add('hit'); hint.classList.remove('bad'); who34.sad(box, false); finish(p.id);
      };
      box.appendChild(b);
    });
    if (cancel) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = cancel; b.onclick = () => { if (!done) { done = true; T41?.stop(cancel); box.remove(); res(null) } }; acts.appendChild(b) }
    UI().appendChild(box); redodge32(); // v32 (шлифовка)
    T41 = timed41({ kind: 'задание', over: head.over, q: head.text || head.over, text: box.textContent, sec, alive: () => box.isConnected, onMiss: () => { if (done) return; done = true; box.remove(); res(miss) } }); // v41 (время, п. 30)
  });
}
const lab41 = (p, id) => p ? short41(p.label || p.title || p.id, 60) : String(id ?? ''); // v41: подпись места для таблицы ответов

// ---------- окно шутки ----------
/** Игрок кладёт карточку на сцену: перетаскиванием или нажатием. Возвращает id карточки или 'timeout'. */
// v42-2: sec = 0 — без таймера, auto — расчёт v41 для переноса. hint, drop — подписи, src — источник.
/* v42-2 (п. 41, 45): карточка отвечает сразу, сцена принимает перенос. */
// v42-5: единая строка → отдельный заголовок на экране
export function jokeWindow({ over, heading42, quote, cards, sec, paused = () => false, onTick, hint = '', drop: dropLabel = '', src = '' }) {
  return new Promise(res => {
    const box = el(`<div class="joke"><div class="jq"><div class="over">${esc(heading42 || over)}</div><div class="quote">${esc(quote)}</div>${src ? `<div class="soft jsrc">${esc(src)}</div>` : ''}<div class="jhint soft">${esc(hint || 'Что из твоей таблички объясняет, над чем смеётся зал? Перетащи карточку на сцену или нажми на неё.')}</div></div><div class="drop"><span>${esc(dropLabel || 'Положи ключ сюда')}</span></div><div class="dock"></div>${sec ? '<div class="jbar"><div class="jfill"></div></div>' : ''}</div>`);
    const dock = box.querySelector('.dock'), drop = box.querySelector('.drop'), fill = box.querySelector('.jfill');
    if (!cards.length) dock.innerHTML = '<p class="empty">На табличке пусто. Остаётся смотреть, как смеются другие.</p>';
    let done = false, spent41 = 0; scene41(over); // v41: замер — тем же помощником, полоса шутки — прежняя (sec — как было)
    const finish = v => {
      if (done) return;
      done = true; clearInterval(iv);
      if (v !== undefined) record41({ kind: 'шутка', over, q: quote, a: v === 'timeout' ? 'не успел' : (cards.find(c => c.id === v)?.title || v), t: spent41, miss: v === 'timeout' });
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      cancel();
      if (v === 'timeout') { box.remove(); res(v); return }
      // v42-2: подтверждение → короткая подсветка после остановки таймера и записи ответа.
      box.classList.add('answered42');
      setTimeout(() => { box.remove(); res(v) }, 260);
    };
    let drag = null;
    const cancel = () => {
      drag?.ghost?.remove(); drag?.n.classList.remove('lift');
      drag = null; drop.classList.remove('over');
    };
    const pick = n => {
      if (done) return;
      n.classList.add('sel'); finish(n._answer42);
    };
    cards.forEach(c => {
      const n = el(cardHtml(c)); n.title = [c.title, c.text].filter(Boolean).join(': '); dock.appendChild(n);
      n._answer42 = c.id; n.tabIndex = 0; n.setAttribute('role', 'button');
      n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n) } };
      n.onclick = e => { if (e.detail === 0) pick(n) };
      n.addEventListener('pointerdown', e => { if (done || drag || e.button !== 0) return; e.preventDefault(); drag = { n, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, ghost: null } });
    });
    const mv = e => {
      if (!drag || e.pointerId !== drag.pointer) return; const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.ghost && Math.hypot(dx, dy) > 8) { drag.ghost = drag.n.cloneNode(true); drag.ghost.classList.add('ghost'); document.body.appendChild(drag.ghost); drag.n.classList.add('lift') }
      if (drag.ghost) { drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; const r = drop.getBoundingClientRect(); drop.classList.toggle('over', e.clientY < r.bottom && e.clientY > r.top && e.clientX > r.left && e.clientX < r.right) }
    };
    const up = e => {
      if (!drag || e.pointerId !== drag.pointer) return;
      const d = drag, r = drop.getBoundingClientRect();
      cancel();
      if (!d.ghost || (e.clientY < r.bottom && e.clientY > r.top && e.clientX > r.left && e.clientX < r.right)) pick(d.n);
    };
    // колесо мыши листает ряд карточек вбок; подсказка, если карточки не помещаются
    dock.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { dock.scrollLeft += e.deltaY; e.preventDefault() } }, { passive: false });
    // v42-2: абсолютная надпись поверх сцены → соседняя ячейка сетки.
    const more = el('<div class="more" hidden>ещё карточки →</div>');
    const update = () => { more.hidden = dock.scrollLeft + dock.clientWidth >= dock.scrollWidth - 4 };
    dock.addEventListener('scroll', update);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    if (sec === 'auto') sec = len41(box.textContent); // v41: перенос в разборе (было без таймера) — длина по тексту окна
    let left = sec, last = performance.now();
    const iv = setInterval(() => { const now = performance.now(), stand = paused() || holding41(); if (!stand) { spent41 += (now - last) / 1000; if (sec) left -= (now - last) / 1000 } last = now; if (!sec) return; fill.style.width = Math.max(0, left / sec * 100) + '%'; fill.classList.toggle('low', left < 6); onTick?.(left); if (left <= 0) finish('timeout') }, 100);
    if (!dropLabel) drop.firstElementChild.textContent = 'Сцена · перетащи ключ сюда'; // v42-2: новая подпись после расчёта времени v41
    box.appendChild(more); UI().appendChild(box); requestAnimationFrame(update);
  });
}

// ---------- выбор карточек (догадки, перенос, разговор после голосования, «что переписать») ----------
/** Выбрать n карточек из списка. Возвращает массив id. */
export function pickCards({ over, title, html = '', cards, n = 1, button = 'Готово', cancel = null, miss = null, sec = 0 }) { // v41: miss — что вернуть, если время вышло
  return new Promise(res => {
    let T41 = null;
    const box = el(`<div class="picker"><div class="body"><div class="over">${esc(over)}</div>${title ? `<h2>${esc(title)}</h2>` : ''}${html}<div class="kgrid"></div></div><div class="acts"></div></div>`);
    const grid = box.querySelector('.kgrid'), acts = box.querySelector('.acts'), sel = [];
    const ok = document.createElement('button'); ok.className = 'btn primary'; ok.textContent = button; ok.disabled = true; acts.appendChild(ok);
    if (cancel) { const c = document.createElement('button'); c.className = 'btn'; c.textContent = cancel; c.onclick = () => { T41?.stop(cancel); box.remove(); res(null) }; acts.appendChild(c) }
    cards.forEach(c => {
      const k = el(cardHtml(c)); grid.appendChild(k);
      k.onclick = () => { const i = sel.indexOf(c.id); if (i >= 0) sel.splice(i, 1); else { if (sel.length >= n) sel.shift(); sel.push(c.id) } grid.querySelectorAll('.kcard').forEach(x => x.classList.toggle('sel', sel.includes(x.dataset.id))); ok.disabled = sel.length !== n };
    });
    if (!cards.length) grid.innerHTML = '<p class="soft">Подходящих карточек нет.</p>';
    ok.onclick = () => { T41?.stop(sel.map(id => short41(cards.find(c => c.id === id)?.title || id, 40)).join(' + ')); box.remove(); res(sel.slice()) };
    UI().appendChild(box);
    T41 = timed41({ kind: 'задание', over, q: title || over, text: box.textContent, sec, alive: () => box.isConnected, onMiss: () => { box.remove(); res(miss) } }); // v41 (время, п. 30)
  });
}

/** Табличка: слой воска 01→04 закрывает надпись (V17). */
export function eraseCard(c, text = 'Стираешь слух с таблички.') {
  return new Promise(res => {
    const box = el(`<div class="erase"><div class="wt"><div class="wf">${cardHtml(c)}<div class="wl"></div></div></div><p>${esc(text)}</p></div>`);
    UI().appendChild(box); const wl = box.querySelector('.wl'); let k = 0;
    const iv = setInterval(() => { k++; if (k <= 4) wl.style.backgroundImage = `url("${A('V17_erase_0' + k)}")`; else { clearInterval(iv); setTimeout(() => { box.remove(); res() }, 500) } }, 520);
  });
}

// ---------- v25: действие вместо выбора (замечание Златы 14.12: «мало интерактивов, много тестовости») ----------
/** Перетащить предмет на цель — или нажать предмет, потом цель. Сделано с ИИ (Claude) 14.12.
 *  head: { over, who, text (готовый html), hint, note, tag, pos: ''|'left'|'right' } — подпись сверху.
 *  items: [{ id, html, x, y, w, cls, fixed, title }] — x, y (центр), w в % кадра; без x — в ряд внизу (area 'dock')
 *         или на восковую табличку посередине (area 'wax'; 'wax left' — табличка слева).
 *  targets: [{ id, x, y, w, h, label, html, cls }] — зоны в % кадра; targets: 'items' — класть предмет на другой предмет.
 *  check(item, target) → true | строка (отказ: предмет возвращается, строка — под подписью).
 *  n — сколько предметов положить (n > 1: положенные остаются в цели, остальные потом выцветают).
 *  cancel — кнопка «ничего не класть» (вернёт null). cls — класс окна (по нему его узнаёт play_check).
 *  Возвращает { item, target } (n = 1), массив таких (n > 1) или null. */
export function dragTo({ head = {}, items, targets, area = 'dock', check = null, n = 1, cancel = null, cls = '', miss = null, sec = 0, notimer = false }) { // v41: miss — что вернуть, если время вышло
  return new Promise(res => {
    let T41 = null;
    // v32 (шлифовка): было `.ktoast` → out (v26: «всплывашка гаснет, чтобы не закрывать окно действия») — теперь всплывашки переезжают под шапку окна (redodge32)
    const pair = targets === 'items';
    // v42-7: перенос последней цифры → счётчик целиком на одной строке, over для журнала прежний.
    const title42 = esc(head.over || '').replace(/· \d+ из \d+$/, '<span style="white-space:nowrap">$&</span>');
    const box = el(`<div class="dragto ${esc(cls)}"><div class="dhead${head.pos ? ' ' + head.pos : ''}">${head.over ? `<div class="over">${title42}</div>` : ''}${head.who ? who34.html(head.who, head.mood) : ''}${head.text ? `<div class="say">${head.text}</div>` : ''}${head.note ? `<div class="soft note">${head.tag ? `<span class="badge">${esc(head.tag)}</span> ` : ''}${esc(head.note)}</div>` : ''}<div class="dhint soft">${esc(head.hint || '')}</div><div class="acts"></div></div>${area.startsWith('wax') ? `<div class="dwax ${area.slice(3).trim()}"></div>` : ''}<div class="dock"></div></div>`); // v34 (люди и портреты): имя — через who34 (портрет)
    const dock = box.querySelector(area.startsWith('wax') ? '.dwax' : '.dock'), hint = box.querySelector('.dhint'), acts = box.querySelector('.acts');
    const node = id => box.querySelector(`.ditem[data-id="${CSS.escape(id)}"]`);
    items.forEach(it => {
      const n = el(`<div class="ditem${it.x != null ? ' placed' : ''}${it.fixed ? ' fixed' : ''} ${it.cls || ''}" data-id="${esc(it.id)}">${it.html}</div>`);
      if (it.title) n.title = it.title;
      if (!it.fixed) { n.tabIndex = 0; n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!n.classList.contains('used')) tap(it.id) } }) }
      if (it.x != null) { n.style.left = it.x + '%'; n.style.top = it.y + '%'; if (it.w) n.style.width = it.w + '%'; box.appendChild(n) } else dock.appendChild(n);
      if (!it.fixed) n.addEventListener('pointerdown', e => { if (n.classList.contains('used')) return; e.preventDefault(); drag = { id: it.id, n, x0: e.clientX, y0: e.clientY, ghost: null } });
    });
    const T = pair ? [] : targets.map(t => {
      const n = el(`<div class="dtarget ${t.cls || ''}" data-id="${esc(t.id)}" style="left:${t.x}%;top:${t.y}%;width:${t.w}%;height:${t.h}%">${t.html || ''}<span class="dlabel">${esc(t.label || '')}</span><div class="dlist"></div></div>`);
      n.addEventListener('click', () => { if (sel) accept(sel, t.id) }); n.tabIndex = 0; n.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && sel) { e.preventDefault(); accept(sel, t.id) } });
      box.appendChild(n); return n;
    });
    if (cancel) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = cancel; b.onclick = () => { T41?.stop(cancel); finish(null) }; acts.appendChild(b) }
    let drag = null, sel = null, done = false; const got = [];
    // v33-5 (вид: предметы): один подвижный предмет — одно нажатие. Цель одна (tap1): нажал на предмет — он летит в цель.
    // Целей несколько (pre): предмет уже в руке, нажатие на цель — положить. Перетаскивание остаётся запасным способом.
    const mov5 = pair || n !== 1 ? [] : items.filter(it => !it.fixed), one5 = mov5.length === 1 ? (T.length === 1 ? 'tap1' : T.length > 1 ? 'pre' : '') : '';
    if (one5) { box.classList.add(one5); head.hint = (head.hint || '').replace(/Перетащи[^.]*?—\s*или нажми[^.]*\.?$/, one5 === 'tap1' ? 'Нажми на предмет — или перетащи его.' : 'Нажми на место — или перетащи туда.'); hint.textContent = head.hint }
    const finish = v => { if (done) return; done = true; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); box.remove(); res(v) };
    const inside = (r, x, y) => x > r.left && x < r.right && y > r.top && y < r.bottom;
    const hit = (x, y, id) => pair
      ? [...box.querySelectorAll('.ditem:not(.fixed):not(.used)')].find(k => k.dataset.id !== id && inside(k.getBoundingClientRect(), x, y))
      : T.find(t => inside(t.getBoundingClientRect(), x, y));
    const mark = (t) => { box.querySelectorAll('.hov').forEach(k => k !== t && k.classList.remove('hov')); t?.classList.add('hov') }; // v25: не .over — так называются подписи
    const mv = e => {
      if (!drag) return; const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.ghost && Math.hypot(dx, dy) > 8) { const r = drag.n.getBoundingClientRect(); drag.ghost = drag.n.cloneNode(true); drag.ghost.classList.add('dghost'); drag.ghost.classList.remove('sel', 'placed'); drag.ghost.style.width = r.width + 'px'; drag.ghost.style.height = r.height + 'px'; document.body.appendChild(drag.ghost); drag.n.classList.add('lift'); unsel() }
      if (drag.ghost) { drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; mark(hit(e.clientX, e.clientY, drag.id)) }
    };
    const up = e => {
      if (!drag) return; const d = drag; drag = null;
      if (!d.ghost) { tap(d.id); return }
      const t = hit(e.clientX, e.clientY, d.id); mark(null);
      if (t) accept(d.id, t.dataset.id, d.ghost);
      else { back(d.ghost, d.n) }
    };
    const back = (g, n) => { const r = n.getBoundingClientRect(); g.style.transition = 'left .25s, top .25s'; g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.top + r.height / 2) + 'px'; setTimeout(() => { g.remove(); n.classList.remove('lift'); if (one5 === 'pre' && !done) pre5() }, 260) }; // v33-5: брошенный мимо предмет снова в руке
    const pre5 = () => { if (done) return; sel = mov5[0].id; node(sel)?.classList.add('sel'); box.classList.add('armed') }; // v33-5: предмет в руке, подсказка не меняется
    const hint0 = head.hint || ''; const unsel = () => { sel = null; box.classList.remove('armed'); if (!hint.classList.contains('bad')) hint.textContent = hint0; box.querySelectorAll('.ditem.sel').forEach(k => k.classList.remove('sel')) };
    const tap = id => {
      if (one5 === 'tap1') return accept(id, T[0].dataset.id); // v33-5: одно нажатие — предмет летит в единственную цель
      if (one5 === 'pre' && sel === id) return; // v33-5: предмет уже в руке — нажатие на него ничего не сбрасывает
      if (sel === id) return unsel();
      if (pair && sel) return accept(sel, id);
      unsel(); sel = id; node(id)?.classList.add('sel'); box.classList.add('armed'); hint.classList.remove('bad'); hint.textContent = pair ? 'Теперь нажми второй ключ — тот, с которым он сложится.' : 'Теперь нажми, куда положить.';
    };
    const accept = (id, tid, ghost = null) => {
      const r = check ? check(id, tid) : true;
      const it = node(id), tg = pair ? node(tid) : T.find(t => t.dataset.id === tid);
      unsel();
      if (r !== true) {
        if (ghost) back(ghost, it); [it, tg].forEach(k => { if (!k) return; k.classList.remove('no'); void k.offsetWidth; k.classList.add('no') });
        hint.textContent = typeof r === 'string' ? r : hint.textContent; hint.classList.add('bad'); who34.sad(box, true); if (one5 === 'pre') pre5(); return; // v35: отказ — лицо в шапке огорчается // v33-5: после отказа предмет снова в руке
      }
      hint.classList.remove('bad'); who34.sad(box, false); // v35
      // полёт в цель: призрак (или копия предмета) уменьшается и исчезает в цели
      const g = ghost || (() => { const rr = it.getBoundingClientRect(), c = it.cloneNode(true); c.classList.add('dghost'); c.classList.remove('sel', 'placed'); c.style.width = rr.width + 'px'; c.style.height = rr.height + 'px'; c.style.left = (rr.left + rr.width / 2) + 'px'; c.style.top = (rr.top + rr.height / 2) + 'px'; document.body.appendChild(c); return c })();
      const tr = tg.getBoundingClientRect(); void g.offsetWidth;
      g.style.transition = 'left .38s ease-in, top .38s ease-in, transform .38s ease-in, opacity .3s .12s';
      g.style.left = (tr.left + tr.width / 2) + 'px'; g.style.top = (tr.top + tr.height / 2) + 'px'; g.style.transform = 'translate(-50%,-50%) scale(.35)'; g.style.opacity = 0;
      it.classList.add('used'); it.classList.remove('lift');
      setTimeout(() => g.remove(), 420);
      got.push({ item: id, target: tid });
      if (n === 1) { T41?.stop(ans41(it, tg)); return setTimeout(() => finish(got[0]), 430) } // v41: ответ принят — время остановлено сразу
      const li = tg.querySelector('.dlist'); if (li) li.insertAdjacentHTML('beforeend', `<div class="dline">${it.innerHTML}</div>`);
      if (got.length >= n) { T41?.stop(got.map(x => short41(nm41(node(x.item)) || x.item, 40)).join(' + ')); setTimeout(() => box.querySelectorAll('.ditem:not(.used)').forEach(k => k.classList.add('faded')), 450); setTimeout(() => finish(got.slice()), 1700) }
    };
    dock.addEventListener('wheel', e => { if (dock.classList.contains('dock') && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { dock.scrollLeft += e.deltaY; e.preventDefault() } }, { passive: false });
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    if (one5 === 'pre') pre5(); // v33-5
    UI().appendChild(box); redodge32(); // v32 (шлифовка)
    if (!notimer) T41 = timed41({ kind: 'задание', over: head.over, q: head.text || head.over, text: box.textContent, sec, alive: () => box.isConnected, onMiss: () => { if (done) return; box.querySelectorAll('.dghost').forEach(g => g.remove()); finish(miss === null && n > 1 ? got.slice() : miss) } }); // v41 (время, п. 30): n > 1 — «успел перенести» столько, сколько перенёс
  });
}
const nm41 = it => (it?.querySelector?.('.kcard > b, b')?.textContent || it?.textContent || it?.dataset?.id || ''); // v41: у ключа-карточки в таблицу идёт только название (не название+текст)
const ans41 = (it, tg) => short41(nm41(it) + (tg ? ' → ' + (tg.querySelector('.dlabel')?.textContent || nm41(tg) || tg.dataset.id) : ''), 90); // v41: ответ для таблицы

export { AC as asset };
