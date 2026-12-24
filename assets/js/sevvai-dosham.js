/*!
 * Sevvai (Mars) dosham counting rules – shared by tools/katturai.js (build) and the calculator on
 * /katturai/sevvai-dosham/. Pure counting, no astronomy. Rasi ids 1..12 as in porutham.js (1 = Mesham).
 * Rules checked 2026-12-25:
 *  - dosham houses 2, 4, 7, 8, 12 counted from lagna, Moon rasi and Venus (astroved.com Tamil, newkerala.com);
 *    north-Indian practice uses house 1 as well (astrosage.com, onlinejyotish.com).
 *  - no dosham when Mars is in Mesham, Viruchigam (own), Makaram (exalted), Simmam or Kumbam – listed by both
 *    astroved and newkerala.
 *  - house-wise exceptions listed by both: 2nd in Mithunam, 4th in Mesham/Viruchigam, 7th in Kadagam/Makaram,
 *    8th in Dhanusu/Meenam, 12th in Rishabam/Thulam. 2nd house second sign differs: Kanni (newkerala) vs
 *    Kadagam (astroved) – returned as 'varies'.
 */
(function (root) {
  'use strict';
  var HOUSES = [2, 4, 7, 8, 12];
  var SIGN_OK = { 1: 'சொந்த வீடு (மேஷம்)', 8: 'சொந்த வீடு (விருச்சிகம்)', 10: 'உச்ச வீடு (மகரம்)', 5: 'சிம்மம்', 11: 'கும்பம்' };
  var HOUSE_OK = { 2: [3], 4: [1, 8], 7: [4, 10], 8: [9, 12], 12: [2, 7] };
  var HOUSE_VARIES = { 2: [4, 6] };

  function house(from, mars) { return ((mars - from + 12) % 12) + 1; }

  // -> { house, inHouse, status: 'none' | 'dosham' | 'cancelled' | 'varies', why }
  function check(from, mars) {
    var h = house(from, mars), r = { house: h, inHouse: HOUSES.indexOf(h) > -1, status: 'none', why: '' };
    if (!r.inHouse) return r;
    if (SIGN_OK[mars]) { r.status = 'cancelled'; r.why = 'செவ்வாய் ' + SIGN_OK[mars] + ' ராசியில்'; return r; }
    if ((HOUSE_OK[h] || []).indexOf(mars) > -1) { r.status = 'cancelled'; r.why = h + 'ஆம் இடம் இந்த ராசியாக இருந்தால் விதிவிலக்கு'; return r; }
    if ((HOUSE_VARIES[h] || []).indexOf(mars) > -1) { r.status = 'varies'; r.why = 'இந்த விதிவிலக்கை ஒரு பகுதி ஜோதிடர்கள் மட்டுமே சொல்கிறார்கள்'; return r; }
    r.status = 'dosham';
    return r;
  }

  root.SevvaiDosham = { HOUSES: HOUSES, SIGN_OK: SIGN_OK, HOUSE_OK: HOUSE_OK, HOUSE_VARIES: HOUSE_VARIES, house: house, check: check };
})(typeof window !== 'undefined' ? window : globalThis);
