// v42 (32): после доли мяса сразу хор → путь от святилища к театру.
import { Game } from './game.js?v=42';
import * as S from './stage.js?v=42';
import * as W from './walk.js?v=42';

Game.prototype.toTheatre42 = async function () {
  S.hideTalk();
  this._sp = undefined;
  this.map('day', 'temple');
  W.clearNpcs();
  await W.walkTo('theatre', { zoom: true });
};

/* v42-3 (п. 39): свои говорят по одному, как после жребия */
// v42-5: общая раскладка шёпота → привязка одной реплики к голове

const P42 = Game.prototype;
const pause42 = ms => new Promise(resolve => setTimeout(resolve, ms));

// Оставляем штатные кнопки, портрет, справку и обработку ответа в окне.
// Вверх к голове переносим только слова. На карте камера ещё может двигаться.
P42.bubble42 = async function (id, text, wait, box) {
  const ui = document.getElementById('ui');
  const actor = S.actor(id) || document.querySelector(`.world [data-id="${id}"] .wbody`);
  if (!actor || !box) return wait;
  const start = actor.getBoundingClientRect(), bounds = ui.getBoundingClientRect();
  if (start.right < bounds.left || start.left > bounds.right || start.bottom < bounds.top || start.top > bounds.bottom) return wait;
  const b = document.createElement('div');
  b.className = 'wh39 own42';
  b.appendChild(document.createElement('span')).textContent = text;
  ui.appendChild(b);
  box.classList.add('words42');
  // v42-7: в споре и во дворе оставляем нижний край герою, на церемониях — лица над настилом.
  const raised = box.classList.contains('talk') && (id === 'host' || ['hero', 'farmer', 'potter', 'choregos'].every(key => S.actor(key)));
  box.classList.toggle('raised42', !!raised);
  const ceremony = id === 'own' && document.querySelector('.bdimg')?.dataset.bg === 'V16_skene_background_03';
  const place = () => {
    const u = ui.getBoundingClientRect(), r = actor.getBoundingClientRect();
    // v42-5: фиксированный потолок 59 % → нижний край прямо над головой.
    const cx = (r.left + r.right) / 2 - u.left, head = r.top - u.top;
    box.classList.toggle('right42', cx < u.width / 2);
    const safe = Math.max(u.height * .16, (ui.querySelector('.icons.left')?.getBoundingClientRect().bottom || u.top) - u.top + 6);
    const span = b.firstChild, frameH = b.offsetHeight - span.offsetHeight;
    const side = head - safe < frameH + 55;
    b.classList.toggle('side42', side);
    span.style.maxHeight = Math.max(40, (side ? u.height * .38 : head - safe - 10) - frameH) + 'px';
    const x = side ? (cx < u.width / 2 ? r.right - u.left + 5 : r.left - u.left - b.offsetWidth - 5) : cx - b.offsetWidth / 2;
    const panel = box.getBoundingClientRect();
    let left = Math.max(8, Math.min(u.width - b.offsetWidth - 8, x));
    // Если голова низко, сдвинуть текст вдоль окна, оставив кончик у лица.
    if (!side && head > panel.top - u.top && head - 10 - b.offsetHeight < panel.bottom - u.top) {
      if (cx < u.width / 2) left = Math.min(left, panel.left - u.left - b.offsetWidth - 8);
      else left = Math.max(left, panel.right - u.left + 8);
    }
    b.style.left = left + 'px';
    b.style.setProperty('--tip42', Math.max(14, Math.min(b.offsetWidth - 14, cx - left)) + 'px');
    b.style.top = Math.max(safe, (ceremony ? u.height * .49 : head - 10) - b.offsetHeight) + 'px';
  };
  place();
  let frame;
  const follow = () => { place(); b.classList.add('on'); frame = requestAnimationFrame(follow) };
  frame = requestAnimationFrame(follow);
  try { return await wait }
  finally { cancelAnimationFrame(frame); b.remove(); box.classList.remove('words42', 'right42', 'raised42') }
};

P42.own42 = async function (id, who, text, opts = {}) {
  if (!S.actor(id) && document.querySelector(`.world [data-id="${id}"]`)) { W.faceTo(id, 'hero'); W.faceTo('hero', id) }
  const wait = this.line(who, text, opts);
  await this.bubble42(id, text, wait, document.querySelector('#ui > .talk'));
  S.hideTalk();
};

// Несколько шагов в пределах кадра. После остановки остаётся та же фигура.
P42.steps42 = async function (ends) {
  S.hideTalk();
  await pause42(240);
  for (const [id, x] of Object.entries(ends)) {
    const a = S.actor(id);
    a.classList.remove('meet42');
    S.swap(a, { row: 1, play: true });
    S.move(a, x, 720, { row: 0, col: 0 });
  }
  await pause42(760);
};

/* v42-3 (п. 40): гончар и герой сходятся в кадре */
P42.potter42 = async function (bg, hero, extra) {
  S.backdrop(bg, [{ ...hero, cls: 'meet42' }, ...extra,
    { sheet: 'V01_potter_walk_sheet', id: 'potter3', x: 93, b: 2, h: 46, flip: true, col: 0, cls: 'meet42' }
  ], { tint: 'evening' });
  // v42-6: у скамей герой из-под окна → к гончару. На шествии остаются прежние места.
  const benches = bg === 'theatre_odeon_and_audience';
  await this.steps42(benches ? { hero: 53, potter3: 76 } : { hero: 19, potter3: 84 });
};

/* v42-7 (п. 1, 4): меню первым, остальные декорации по одной без задержки старта. */
export const menuReady42 = S.ready42(S.image42('theatre_acropolis_view'));
menuReady42.then(async () => {
  S.image42('V01_herald_walk_sheet', true, true);
  for (const name of [
    'theatre_odeon_and_audience', 'theatre_wooden_skene', 'herald_portrait_1', 'V01_potter_portrait_1',
    'map', 'map_agora', 'map_temple', 'map_yard', 'theatre_olive_hills', 'theatre_rear_view',
    'V10b_lottery_table_empty_v38', 'V10b_lottery_three_tablets', 'V16_skene_background_03',
    'V12a_skene_background_01', 'V12a_skene_background_02', 'V12a_skene_background_03',
    'V13_skene_background_02', 'V13_skene_background_03', 'V14_skene_background_01',
    'V14_skene_background_02', 'V15_skene_background_03', 'V16_skene_background_01'
  ]) await S.ready42(S.image42(name, true));
});

/* v42-5 (п. 12): при ошибке загрузки остаётся имя без пустого кружка. */
document.getElementById('ui').addEventListener('error', e => {
  if (e.target.matches?.('img.pt34[src*="herald_portrait"]')) e.target.remove();
}, true);

/* v42-6 (п. 1): листать ключи по три, не меняя выбранный ключ. */
P42.keyRow42 = function () {
  const box = document.querySelector('#ui > .dragto.npc:not(.v28say)');
  const dock = box.querySelector('.dock');
  box.classList.add('keys42');
  if (dock.childElementCount <= 3) return;
  const arrow = (dir, label) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'turn42 ' + (dir < 0 ? 'prev42' : 'nextKeys42');
    button.textContent = dir < 0 ? '‹' : '›';
    button.setAttribute('aria-label', label);
    button.onclick = () => {
      const step = dock.children[1].offsetLeft - dock.children[0].offsetLeft;
      dock.scrollBy({ left: dir * 3 * step });
    };
    box.appendChild(button);
    return button;
  };
  const prev = arrow(-1, 'Предыдущие ключи'), next = arrow(1, 'Следующие ключи');
  const update = () => {
    prev.disabled = dock.scrollLeft < 1;
    next.disabled = dock.scrollLeft + dock.clientWidth >= dock.scrollWidth - 1;
  };
  dock.addEventListener('scroll', update);
  update();
};

/* v42-8 (п. 1): окно с именем и облачко открываем после последнего ключа или вести. */
const pending42 = new WeakMap();
for (const name of ['give', 'giveNews']) {
  const give = P42[name];
  P42[name] = function (...args) {
    const closed = give.apply(this, args);
    // Очередь v41 закрывается по порядку. Повторный ключ не отменяет ожидание.
    if (closed) {
      pending42.set(this, closed);
      closed.then(() => {
        if (pending42.get(this) === closed) pending42.delete(this);
      });
    }
    return closed;
  };
}

for (const name of ['own42', 'sayTo']) {
  const speak = P42[name];
  P42[name] = async function (...args) {
    // Ждём до создания реплики или задания, чтобы не запустить таймер вопроса.
    if (pending42.has(this)) {
      S.hideTalk();
      while (pending42.has(this)) await pending42.get(this);
    }
    return speak.apply(this, args);
  };
}
