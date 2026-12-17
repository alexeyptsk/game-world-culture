// v41 «время» (замечания Златы 16.12 ~23:30–23:50) — пп. 30, 27, 28 разбора v40 (работа/Злата/2026-12-16_жребий_v40_разбор_v1.md).
// Модуль без импортов (его берут stage.js, ui.js, vid4.js, game.js — циклов нет).
// 30) timed41 — ОДИН общий помощник: бегущая полоса по низу экрана (как у шутки в комедиях), длина = 8 с + 0,08 с на знак текста окна
//     и вариантов, не меньше 15 с (решение ИИ, на проверку Златы); на паузе (g.paused) и пока висит окно, которое ждёт нажатия, полоса стоит.
//     Время вышло → окно закрывается само, onMiss отдаёт игре «не успел» (значение по умолчанию; таблица — §14 плана).
// 28) Тот же помощник засекает ответ (от появления окна до ответа, без пауз) и пишет строку в this.f.rt41 — оно сохраняется с игрой;
//     csv41 / download41 собирают таблицу для учителя (в окне итога, кнопка «Скачать таблицу»).
// 27) queue41 — общая очередь окон, которые ждут нажатия (ui.notice, всплывашки ключей): по одному, следующее — после закрытия предыдущего.
const G = () => window.__game;
const UI = () => document.getElementById('ui');
const T41 = () => G()?.B?._v41 || {};
export const PHN41 = { prologue: 'пролог', day1: 'день проагона', day2: 'день шествия', dith: 'хор дифирамба', evening: 'вечер', guesses: 'догадки', lot: 'жребий судей', c1: '«Мир»', brk: 'перерыв', c2: '«Льстецы»', c3: '«Фратеры»', vote: 'голосование', debrief: 'разбор' };
const plain = h => String(h ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
export const plain41 = plain;
export const short41 = (h, n = 90) => { const s = plain(h); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s };

// ---------- п. 30: длина полосы ----------
export const LEN41 = { base: 8, per: 0.08, min: 15 };
export const len41 = text => Math.max(LEN41.min, LEN41.base + LEN41.per * plain(text).length);

// сцена для таблицы: последний заголовок окна (over), который показывали игроку
let scene = '';
export const scene41 = over => { const s = plain(over); if (s) scene = s };

// ---------- ждущие окна: счётчик для остановки полос ----------
let holding = 0;
export const holding41 = () => holding > 0;

// ---------- п. 30 + 28: помощник ----------
const ACTIVE = new Set();
let SEQ = 0;
/** kind: 'реплика' | 'задание' | 'шутка'; text — всё, что читает игрок (для длины); q — вопрос (коротко, для таблицы);
 *  alive() — окно ещё на экране; onMiss() — закрыть окно и отдать «не успел»; bar: false — полоса уже нарисована окном (шутка); sec — своя длина.
 *  Возвращает { stop(ответ), cancel(), spent() }. */
export function timed41({ kind, over = '', q = '', text = '', alive = null, onMiss = null, bar = true, sec = 0, onTick = null }) {
  const g = G(), len = sec || len41(text), id = ++SEQ;
  if (over) scene41(over);
  const sc = plain(over) || scene;
  let left = len, spent = 0, last = performance.now(), done = false, el = null, fill = null;
  if (bar && UI()) { el = document.createElement('div'); el.className = 'tbar41'; el.innerHTML = '<i></i>'; UI().appendChild(el); fill = el.firstChild }
  const rec = (a, miss) => {
    if (!g) return; const f = g.f; if (!f) return; (f.rt41 = f.rt41 || []).push({ ph: PHN41[g.phase] || g.phase || '', sc, k: kind, q: short41(q), a: short41(a, 120), t: Math.round(spent * 10) / 10, m: miss ? 1 : 0 }); g.save?.();
  };
  const end = (silent, a, miss) => {
    if (done) return; done = true; clearInterval(iv); ACTIVE.delete(h); el?.remove();
    if (!silent) rec(a, miss);
  };
  const iv = setInterval(() => {
    const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now;
    if (done) return;
    const stand = g?.paused || holding > 0;
    if (!stand) { left -= dt; spent += dt }
    if (alive && spent > 0.8 && !alive()) return end(true);
    if (fill) { fill.style.width = Math.max(0, left / len * 100) + '%'; el.classList.toggle('low', left < 6); el.classList.toggle('stand', !!stand) }
    onTick?.(left, len);
    if (left <= 0 && !stand) {
      const t41 = T41();
      end(false, t41.miss_a || 'не успел', true);
      try { onMiss?.() } catch (e) { console.error(e) }
      missNote(t41.miss || 'Не успел — идём дальше.');
    }
  }, 100);
  const h = { stop: a => end(false, a, false), cancel: () => end(true), spent: () => spent, touch: () => { left = len }, len, id, get done() { return done } }; // touch — сбросить полосу (поле «своими словами»)
  ACTIVE.add(h);
  return h;
}
/** Записать ответ там, где своя полоса (шутка): время и ответ те же, полоса — окна. */
export function record41({ kind, over, q, a, t, miss }) {
  const g = G(); if (!g?.f) return; let sc = plain(over) || scene; if (kind === 'шутка') sc = sc.split(' · ').slice(0, 2).join(' · '); // v41: у шутки — «комедия · место», без ссылки на источник
  (g.f.rt41 = g.f.rt41 || []).push({ ph: PHN41[g.phase] || g.phase || '', sc, k: kind, q: short41(q), a: short41(a, 120), t: Math.round(t * 10) / 10, m: miss ? 1 : 0 }); g.save?.();
}
function missNote(text) { // короткая пометка «не успел»: сама гаснет, ничего не ждёт
  const u = UI(); if (!u) return; u.querySelector('.miss41')?.remove();
  const n = document.createElement('div'); n.className = 'miss41'; n.setAttribute('role', 'status'); n.textContent = text; u.appendChild(n);
  setTimeout(() => n.classList.add('out'), 2000); setTimeout(() => n.remove(), 2600);
}

// ---------- п. 27: очередь ждущих окон ----------
const Q = []; let cur = null, keyOff = null, wd = 0;
/** open(close) → элемент: строит окно, кладёт на экран, вешает close на нажатие. Промис — когда окно закрыли. */
export function queue41(open) { return new Promise(res => { Q.push({ open, res }); pump() }) }
function pump() {
  if (cur || !Q.length) return;
  const c = cur = Q.shift(); holding++;
  const close = () => {
    if (cur !== c) return; cur = null; holding = Math.max(0, holding - 1); clearInterval(wd); keyOff?.(); keyOff = null;
    const e = c.el; if (e) { e.classList.add('out41'); setTimeout(() => e.remove(), 320) }
    c.res(); setTimeout(pump, 140);
  };
  c.el = c.open(close);
  if (!c.el) return close();
  next42(c.el, close); // v42-2: всё окно → кнопка внутри
  const kd = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } }, ku = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation() } };
  window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true);
  keyOff = () => { window.removeEventListener('keydown', kd, true); setTimeout(() => window.removeEventListener('keyup', ku, true), 400) };
  wd = setInterval(() => { if (!c.el.isConnected) close() }, 400); // окно сняли снаружи — не держать очередь
}
/* v42-2 (п. 44): окно остаётся текстом, закрывает его только кнопка или клавиша. */
function next42(el, close) {
  el.classList.add('wait41');
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'btn primary next42'; b.textContent = 'Дальше';
  b.onclick = e => { e.stopPropagation(); close() };
  el.appendChild(b);
}
export function hint41(el, { life = 0, onClose } = {}) {
  const off = () => {
    window.removeEventListener('keydown', kd, true);
    window.removeEventListener('pointerdown', step, true);
    clearTimeout(tm); el.remove(); onClose?.();
  };
  const kd = e => {
    if (cur) return;
    if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); off() }
    else if (map && /^Arrow|^[wasd]$/i.test(e.key)) off();
  };
  // Подсказка ходьбы по-прежнему уходит с первым шагом.
  const map = el.classList.contains('hint41');
  const step = e => { if (!el.contains(e.target) && e.target.closest('.wtgt, .wmark, .wmap')) off() };
  const tm = life ? setTimeout(off, life) : 0;
  window.addEventListener('keydown', kd, true);
  if (map) window.addEventListener('pointerdown', step, true);
  next42(el, off);
  return off;
}

// ---------- п. 31: «шепчут вслед» — облачки у голов своих ----------
/** v42-5: над головой → сбоку. Следим за фигурами и камерой каждый кадр. */
export function placeWh41(bubbles, ui, ownIds, actor = null) { // v42-3: только карта → можно передать фигуру крупного плана
  const ur = ui.getBoundingClientRect(), base = parseFloat(getComputedStyle(document.getElementById('stage') || ui).getPropertyValue('--base')) || 14;
  const heads = ownIds.map(id => { const r = (actor || document.querySelector(`#stage [data-id="${id}"] .wbody`))?.getBoundingClientRect(); return r ? { id, cx: (r.left + r.right) / 2 - ur.left, l: r.left - ur.left, r: r.right - ur.left, t: r.top - ur.top, hb: r.top + r.height * 0.42 - ur.top } : null }).filter(Boolean);
  // v42-5: тесная стопка → выноски сбоку, с зазором от значков и лиц.
  const top0 = Math.max(ur.height * .16, base * 3.75 + ur.height * .025);
  const gap = Math.max(7, base * .55), placed = [];
  const crowd = [...document.querySelectorAll('.world [data-id^="aud40_"] .wbody')].map(n => {
    const r = n.getBoundingClientRect();
    return { l: r.left - ur.left, r: r.right - ur.left, t: r.top - ur.top, hb: r.top + r.height * .42 - ur.top };
  });
  for (const { id, b } of bubbles) {
    const h = heads.find(o => o.id === id); if (!h) continue;
    const bw = b.offsetWidth, bh = b.offsetHeight;
    const cy = Math.max(top0 + bh / 2, (h.t + h.hb) / 2);
    let best;
    for (let d = 0; d < ur.height && (!best || d < best.cost); d += gap) {
      for (const y of [cy - d, cy + d]) for (const left of [id !== 'potter', id === 'potter']) {
        const x = left ? h.l - gap - bw : h.r + gap;
        const t = y - bh / 2;
        if (x < gap || x + bw > ur.width - gap || t < top0 || t + bh > ur.height - gap) continue;
        const hits = o => x < o.r + gap - .1 && x + bw > o.l - gap + .1 && t < o.hb + gap && t + bh > o.t - gap;
        if (heads.some(hits) || placed.some(hits)) continue;
        const cost = d + crowd.filter(hits).length * gap * 4;
        if (!best || cost < best.cost) best = { left, l: x, r: x + bw, t, hb: t + bh, cost };
      }
    }
    if (!best) continue;
    placed.push(best);
    b.classList.add('aside42');
    b.classList.toggle('lf', best.left); b.classList.toggle('rt', !best.left);
    b.style.left = best.l + 'px'; b.style.top = best.t + 'px';
    b.style.setProperty('--tipY42', Math.max(9, Math.min(bh - 9, (h.t + h.hb) / 2 - best.t)) + 'px');
  }
}

// ---------- п. 28: таблица для учителя ----------
const HEAD = ['№', 'этап', 'сцена', 'тип', 'вопрос', 'ответ', 'время, с', 'не успел'];
const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s };
export function csv41(f = G()?.f) {
  const rows = (f?.rt41 || []).map((r, i) => [i + 1, r.ph, r.sc, r.k, r.q, r.a, String(r.t).replace('.', ','), r.m ? 'да' : '']);
  return '﻿' + [HEAD, ...rows].map(r => r.map(cell).join(';')).join('\r\n') + '\r\n';
}
export const stamp41 = (d = new Date()) => { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}` };
export function download41() {
  const blob = new Blob([csv41()], { type: 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = `жребий_ответы_${stamp41()}.csv`; a.style.display = 'none'; document.body.appendChild(a); a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url) }, 1500);
  return a.download;
}
