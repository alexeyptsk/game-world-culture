// «Жребий», версия 3. Точка входа: данные из data/b.json и data/keys.json, интерфейс — DOM поверх картинок команды.
// Версия 2 (карта Phaser, world.js) сохранена в ~/_АРХИВ/2026/2026-12-13_игра-жребий_v2/.
import { Game } from './game.js?v=42'; /* v42: кэш 41 → 42 */
import './wave4.js?v=42'; // v31 (волна 4): ритм и финал — методы Game в отдельном файле
import './vid2.js?v=42'; // v33-2 (вид: время суток): смены времени суток — обёртки методов Game
import './vid5.js?v=42'; // v33-5 (вид: предметы, сумка, ячмень, жребий) — методы Game в отдельном файле
import './v34.js?v=42'; // v34 (люди и портреты): группы у мест, портреты команды у реплик и лица у сумки
import './v35.js?v=42';
import './v36.js?v=42'; // v36 (движение и сцены): выходы шагом, носильщики, ячмень, ступка, дощечки жребия, свои, глашатай // v35 (финал вида): огорчённые лица, герои разговора не сливаются с фоном (FIG35), накладки
import './v37.js?v=42'; // v37 (ответы Златы 16.12 ~20:48): «Спор своих» ниже, шествие проходит мимо по дороге, сын вдовы выходит последним
import './v38.js?v=42'; // v38 (руки и таблички): одна рука на жребии, подписи дощечек под рукой
import './v39.js?v=42'; // v39 (шепчут вслед в театре на карте, ходьба стрелками)
import './v40.js?v=42'; // v40 (вид): зрители на скамьях, полоса «Путь по игре» сверху
import './v41.js?v=42'; // v41 (время): общий помощник — таймер-полоса, замеры, очередь окон, таблица
import { menuReady42 } from './v42.js?v=42'; // v42: от святилища → к театру
import * as ui from './ui.js?v=42';
import * as audio from './audio.js?v=42';

const files = ['b', 'keys'];
function fit() {
  const st = document.getElementById('stage');
  const h = st.getBoundingClientRect().height || window.innerHeight;
  st.style.setProperty('--base', Math.max(14, Math.min(21, h * 0.034)) + 'px'); // v33-4 (вид: шрифт): нижняя граница 12 → 14 px
  const portrait = window.innerHeight > window.innerWidth && matchMedia('(pointer:coarse)').matches;
  document.getElementById('rotate').hidden = !portrait;
}
window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit);

async function boot() {
  fit();
  let D;
  try {
    const arr = await Promise.all(files.map(f => fetch(`data/${f}.json`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f); return r.json() })));
    D = Object.fromEntries(files.map((f, i) => [f, arr[i]]));
  } catch (e) { document.getElementById('loadingText').textContent = 'Не удалось загрузить игру. Обновите страницу.'; return }
  // v42-7: снятие заставки до первого фона → только после загрузки картинки меню.
  if (!await menuReady42) {
    document.getElementById('loadingText').textContent = 'Не удалось загрузить фон. Обновите страницу.';
    return;
  }
  document.getElementById('loading').hidden = true;
  const g = new Game(D); window.__game = g;
  ui.icons({
    onMenu: () => pause(),
    onHints: () => g.showTablet(),
    onBag: () => g.showBag(), // v26: сумка (T33)
    onSound: on => { audio.start(); audio.setEnabled(on) },
    onFull: () => { const s = document.getElementById('stage'); if (document.fullscreenElement) document.exitFullscreen?.(); else s.requestFullscreen?.().catch(() => ui.notice('Полный экран здесь недоступен.', 2200, { wait: false })) }
  });
  const hb = document.querySelector('.icons.left .icon:nth-child(2)'); if (hb) hb.setAttribute('aria-label', 'Восковая табличка: ключи');
  function pause() {
    g.paused = true;
    const box = document.createElement('div'); box.className = 'plaque center'; box.style.zIndex = 7;
    box.innerHTML = `<div class="body"><div class="over">Пауза</div><h2>Жребий</h2><p class="soft">Прогресс сохраняется в этом браузере после каждого этапа.</p></div><div class="acts"><button class="btn primary">Продолжить</button><button class="btn">Начать заново</button></div>`;
    const [b1, b2] = box.querySelectorAll('button');
    b1.onclick = () => { box.remove(); g.paused = false };
    b2.onclick = () => { g.clearSave(); location.reload() };
    document.getElementById('ui').appendChild(box);
  }
  g.menu();
}
boot();
