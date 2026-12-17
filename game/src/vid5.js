// v33-5 (вид: предметы, сумка, ячмень, жребий) — 16.12.2026, сделано с ИИ (Claude) по замыслу Златы §2 п. 9, 10, 1 и §8 п. 7,
// ляпы §5, §6, §10. Отдельный файл по образцу wave4.js: методы Game переопределены здесь, старые в game.js оставлены запасом
// (рядом метка «переопределено в vid5.js»). Подписи ИИ — data/b.json → _ai_vid5. Решения ИИ — на проверку (план, §5).
import { Game } from './game.js?v=42'; /* v42: кэш 41 → 42 */
import * as ui from './ui.js?v=42';
import * as S from './stage.js?v=42';
import * as audio from './audio.js?v=42';
import { timed41 } from './v41.js?v=42'; // v41 (время)
const { esc } = ui;
const P = Game.prototype;
const UI = () => document.getElementById('ui');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const A5 = g => g.B?._ai_vid5 || {};

// ---------- сумка: значок «Сумка» в верхней полосе — цель, куда улетает вещь ----------
/** Значок сумки: центр и размер в % от #ui (для цели окна dragTo и полёта вещи). */
function bagIcon5() {
  const b = document.querySelector('.icons.left .icon[aria-label^="Сумка"]') || document.querySelector('.icons.left .icon:nth-child(3)'), u = UI();
  if (!b || !u || !b.getClientRects().length) return null;
  const r = b.getBoundingClientRect(), q = u.getBoundingClientRect();
  return { x: (r.left + r.width / 2 - q.left) / q.width * 100, y: (r.top + r.height / 2 - q.top) / q.height * 100, w: r.width / q.width * 100, h: r.height / q.height * 100 };
}
/** Вещь сама летит в значок сумки: появляется в точке (x, y — % кадра) и улетает. */
function fly5(html, x, y, w, bi) {
  return new Promise(res => {
    const n = document.createElement('div'); n.className = 'fly5'; n.innerHTML = html;
    n.style.left = x + '%'; n.style.top = y + '%'; n.style.width = w + '%'; UI().appendChild(n);
    setTimeout(() => { n.classList.add('go'); n.style.left = bi.x + '%'; n.style.top = bi.y + '%' }, 650);
    setTimeout(() => { n.remove(); res() }, 1350);
  });
}
// Вещи, которыми игрок только что действовал (чаша, мясо, треножник, корзина), летят в сумку сами — одно нажатие на всю цепочку.
// Откуда летят — где вещь стоит в сцене в этот момент (решение ИИ, на проверку).
const AUTO5 = { cup: [36, 60], meat: [50, 58], tripod: [34, 50], basket: [61, 56] };
P.take = async function (id, { x = 62, y = 58, w = 12, over = 'Сумка' } = {}) {
  const I = this.item(id); if (!I || (this.f.items || []).includes(id)) return;
  S.hideTalk();
  const A = A5(this), bi = bagIcon5() || { x: 17, y: 8, w: 5, h: 9 };
  if (AUTO5[id]) {
    const nt41 = ui.notice(esc(I.text), 3600); // v41: текст ждёт нажатия, пока предмет летит в сумку
    await fly5(this.itemHtml(id, false), AUTO5[id][0], AUTO5[id][1], Math.min(w, 10), bi); await nt41; // v41
  } else {
    await S.dragTo({ cls: 'take take5', head: { over, text: esc(I.text), hint: A.take_hint || 'Нажми на вещь — она улетит в сумку.' }, items: [{ id, x, y, w, cls: 'thing', html: this.itemHtml(id) }],
      targets: [{ id: 'bag', x: bi.x, y: bi.y, w: bi.w * 1.5, h: bi.h * 1.5, cls: 'bag bagicon5', label: '' }], notimer: true }); // v41: награда — без полосы
  }
  (this.f.items = this.f.items || []).push(id); audio.tick(440, 0.08); this.badge(); this.save();
  const b = document.querySelector('.icons.left .icon:nth-child(3)'); if (b) { b.classList.remove('got'); void b.offsetWidth; b.classList.add('got') }
};

// ---------- бросок ячменя у жертвенника: корзина V07_barley_basket, одно нажатие ----------
/** Нажать на корзину канефоры (или на жертвенник) — горсть летит в огонь; перетащить корзину к жертвеннику — тоже можно. */
P.throwBarley = function () {
  S.hideTalk(); const A = A5(this);
  return new Promise(res => {
    const box = document.createElement('div'); box.className = 'throw throw5';
    box.innerHTML = `<div class="thint">${esc(A.throw_hint || 'Нажми на корзину канефоры — горсть ячменя полетит на жертвенник.')}</div><button class="tbasket" type="button" aria-label="Корзина канефоры"><img src="${S.asset('V07_barley_basket')}" alt=""><span>${esc(A.basket || 'Корзина')}</span></button><button class="taltar" type="button" aria-label="Жертвенник"><span>${esc(A.altar || 'Жертвенник')}</span></button>`;
    UI().appendChild(box);
    const bk = box.querySelector('.tbasket'), al = box.querySelector('.taltar'), hint = box.querySelector('.thint');
    let drag = null, done = false, T41 = null; // v41
    const inAltar = (x, y) => { const r = al.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom };
    const cleanup = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up) };
    const fromBasket = () => { const b = bk.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height * 0.35] };
    const fly = (x, y) => { // горсть летит в огонь: четыре зерна V12d
      if (done) return; done = true; cleanup(); bk.classList.add('sel'); T41?.stop('бросил горсть на жертвенник'); // v41
      const st = box.getBoundingClientRect(), a = al.getBoundingClientRect();
      for (let i = 0; i < 4; i++) {
        const g = document.createElement('img'); g.className = 'tgrain'; g.alt = ''; g.src = S.asset('V12d_barley_0' + (i + 1));
        g.style.left = (x - st.left + (i - 1.5) * 8) + 'px'; g.style.top = (y - st.top) + 'px'; box.appendChild(g);
        setTimeout(() => { g.style.left = (a.left + a.width * (0.3 + 0.13 * i) - st.left) + 'px'; g.style.top = (a.top + a.height * 0.4 - st.top) + 'px'; g.style.opacity = 0 }, 40 + i * 90);
      }
      audio.tick(300, 0.08); al.classList.add('lit'); hint.textContent = A.throw_done || 'Зёрна летят в огонь. Теперь и ты в обряде.';
      setTimeout(() => { box.remove(); this.give('barley'); res() }, 1600);
    };
    const mv = e => {
      if (!drag) return;
      if (!drag.g && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) { drag.g = document.createElement('img'); drag.g.className = 'thand'; drag.g.alt = ''; drag.g.src = S.asset('V12d_barley_02'); document.body.appendChild(drag.g) }
      if (drag.g) { drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px'; al.classList.toggle('over', inAltar(e.clientX, e.clientY)) }
    };
    const up = e => {
      if (!drag) return; const d = drag; drag = null;
      if (!d.g) return fly(...fromBasket()); // нажатие без переноса — сразу бросок
      d.g.remove(); al.classList.remove('over');
      if (inAltar(e.clientX, e.clientY)) fly(e.clientX, e.clientY); else hint.textContent = A.throw_miss || 'Брось на жертвенник — или просто нажми на корзину.';
    };
    bk.addEventListener('pointerdown', e => { e.preventDefault(); drag = { x0: e.clientX, y0: e.clientY, g: null } });
    bk.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fly(...fromBasket()) } });
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    al.onclick = () => fly(...fromBasket());
    T41 = timed41({ kind: 'задание', over: 'Шествие · жертвенник', q: A.throw_hint || 'Нажми на корзину — горсть на жертвенник', text: box.textContent, alive: () => box.isConnected, onMiss: () => { if (done) return; done = true; cleanup(); box.querySelectorAll('.thand').forEach(g => g.remove()); document.querySelectorAll('body > .thand').forEach(g => g.remove()); box.remove(); res() } }); // v41: не успел — ячмень не брошен, ключ не выдан
  });
};

// ---------- ячмень в зал: ловля легче ----------
// Ловится в момент нажатия (pointerdown), зерно крупнее (кнопка ~4×3 em) и медленнее (3,4–4,4 с на весь экран), 12 зёрен через 0,55 с;
// нажатие мимо — кружок «мимо»; пауза (меню, табличка, сумка) останавливает зёрна и время. Насколько легче — решение ИИ, на проверку.
P.barley = function () {
  const T = this.B.barley_game, A = A5(this), g = this;
  return new Promise(res => {
    const box = document.createElement('div'); box.className = 'barley barley5'; box.innerHTML = `<div class="bl">${esc(T.go)}</div>`;
    UI().appendChild(box);
    const N = 12, GAP = 0.55, DMIN = 3.4, DMAX = 4.4, END = (N - 1) * GAP + DMAX + 0.3;
    let done = false, t = 0, last = performance.now();
    const finish = ok => {
      if (done) return; done = true; clearInterval(iv);
      setTimeout(() => { box.remove(); ui.notice(esc(ok ? T.ok : T.miss), 2600).then(() => res()) }, ok ? 650 : 0) // v41: ждёт нажатия;
    };
    const xs = Array.from({ length: N }, (_, i) => 14 + ((i * 41) % 72)); // разбросаны по ширине, без наложений подряд
    for (let i = 0; i < N; i++) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'grain5'; b.setAttribute('aria-label', A.grain || 'Зерно');
      b.innerHTML = `<img src="${S.asset('V12d_barley_0' + (1 + i % 4))}" alt="">`;
      b.style.left = (xs[i] + (Math.random() * 6 - 3)) + '%'; b.style.animationDelay = (i * GAP) + 's'; b.style.animationDuration = (DMIN + Math.random() * (DMAX - DMIN)) + 's';
      const take = () => { if (done) return; b.classList.add('got'); audio.tick(420, 0.1); finish(true) };
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); take() });
      b.addEventListener('click', e => { if (e.detail === 0) take() }); // с клавиатуры
      box.appendChild(b);
    }
    box.addEventListener('pointerdown', e => { // промах виден: кружок «мимо» там, где нажал
      if (done || e.target.closest('.grain5')) return;
      const r = box.getBoundingClientRect(), m = document.createElement('div'); m.className = 'miss5'; m.textContent = A.miss || 'мимо';
      m.style.left = (e.clientX - r.left) + 'px'; m.style.top = (e.clientY - r.top) + 'px'; box.appendChild(m); setTimeout(() => m.remove(), 900);
    });
    const iv = setInterval(() => { // время идёт только без паузы
      const now = performance.now(), p = !!g.paused; box.classList.toggle('paused', p);
      if (!p) t += (now - last) / 1000; last = now;
      if (t >= END) finish(false);
    }, 100);
  });
};

// ---------- жребий порядка: V10a (рука в урне) → V10b (три таблички на столе) ----------
// Места табличек на V10b_lottery_three_tablets (1600×900), в % кадра: центр x и y каждой — измерены по картинке.
const TAB5 = [[60.3, 49.5], [60.5, 63.5], [60.5, 79]];
P.orderLot = async function (Or) {
  S.backdrop('V10b_lottery_table_empty_v38', []); // v38: стол без нарисованной руки; было V10a_lottery_hand_in_urn
  await this.line('', Or.cap, { ...this.note(Or.note), ...this.btn(this.WD.order) }); // «Жду» (T34, строка 502)
  S.hideTalk();
  const box = document.createElement('div'); box.className = 'order5'; UI().appendChild(box);
  audio.tick(260, 0.1); await sleep(700);
  await this.order36(box, ['«Мир»', '«Льстецы»', '«Фратеры»']); // v36: рука вынимает три дощечки по одной (src/v36.js); было:
  //   S.backdrop('V10b_lottery_three_tablets', []); await sleep(600);
  //   for (const [i, t] of ['«Мир»', '«Льстецы»', '«Фратеры»'].entries()) {
  //     box.insertAdjacentHTML('beforeend', `<div class="lab5" style="left:${TAB5[i][0]}%;top:${TAB5[i][1]}%">${esc(t)}</div>`); audio.tick(300 + i * 20, 0.08); await sleep(800);
  //   }
  await this.line('', 'Порядок в игре — «Мир», «Льстецы», «Фратеры». Настоящий порядок 421 года неизвестен: его решал жребий.', { tag: 'неизвестно', note: 'Вероятно, по одной комедии в день, после трагедий.', pos: 'left' });
  box.remove();
};
