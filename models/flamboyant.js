/* 1. Phượng vĩ: tán rộng, dẹt, đỏ cam. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.flamboyant = function (kit, x, z, s) {
  const F = PM.flora(kit), { T, V } = kit;
  const t = new T.Group();
  F.limb(t, V(0, 0, 0), V(0, 1.5, 0), .42, .3);
  [[-2.1, 3.5, .2], [2.2, 3.6, -.1], [-.5, 4.2, -.4], [.8, 3.3, .9]].forEach(([a, b, c]) => F.limb(t, V(0, 1.4, 0), V(a, b, c), .22, .07));
  const crown = F.canopy([[0, 4.5, 0, 1.7], [-2.3, 3.8, .2, 1.35], [2.35, 3.9, -.1, 1.4], [.9, 3.75, 1.1, 1], [-.9, 4.7, -.5, 1.1]],
    [0x4f7d34, 0xa92a2c, 0xcf3a2c, 0xea5a2b, 0xff8438], .25, .62);
  t.add(crown); F.sway(crown, .01); F.place(t, x, z, s);
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);