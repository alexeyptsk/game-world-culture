// v38 (замечание Златы 16.12 ~22:27: «две руки… должна быть одна, только вытаскивающая… через руку не должен просвечивать текст»), 16.12.2026
// — пп. 17–19 разбора v38 (работа/Злата/2026-12-16_жребий_v38_разбор_v1.md).
// 17) Стол без нарисованной руки и рукава: assets/b/V10b_lottery_table_empty_v38.webp (tools/clean_bg_v38.py; исходник V10b_lottery_table_empty не тронут).
// 18) На фонах V10a_lottery_hand_in_urn и V10b_lottery_three_tablets рука была нарисована — теперь везде чистый стол, рука одна (V10_hand_02, вынимает дощечку):
//     жребий судей (game.js, v36.js lotDraw36), порядок комедий (vid5.js, v36.js order36 — три положенные дощечки остаются спрайтами), урна голосования (game.js).
// 19) Подпись положенной дощечки — в слое самой дощечки (.lot36 > .lab38), а не в #ui поверх всего: рука, несущая следующую дощечку, рисуется над ней.
// Отдельный файл, как v34–v37: в остальных — короткие правки с меткой «// v38».
import { Game } from './game.js?v=42'; /* v42: кэш 41 → 42 */
const P = Game.prototype;

/** Подпись положенной дощечки внутри слоя L (.lot36): размер и шрифт — как у .lab5 (берём у пробной подписи в box), положение — lab = [x %, y %]. */
P.lab38 = function (box, L, lab, html) {
  const pr = document.createElement('div'); pr.className = 'lab5 l36'; pr.style.visibility = 'hidden'; pr.textContent = 'М'; box.appendChild(pr);
  const cs = getComputedStyle(pr), st = `font-size:${cs.fontSize};font-family:${cs.fontFamily};font-weight:${cs.fontWeight};letter-spacing:${cs.letterSpacing}`; pr.remove();
  L.insertAdjacentHTML('beforeend', `<div class="lab38" style="left:${lab[0]}%;top:${lab[1]}%;${st}">${html}</div>`);
};
