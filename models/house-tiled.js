/* 2. Nhà mái ngói: tường gạch, mái 2 vạt có gờ ngói, 2 cửa sổ sáng, ống khói.
   PM.houseTiled(kit, {x, z, s, yaw}) -> group */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.houseTiled = function (kit, o) {
  const H = PM.houseKit(kit), { group, onFrame } = kit;
  const t = group(kit.scene, o.x, kit.groundY(o.x, o.z) - .1, o.z);
  t.rotation.y = o.yaw || 0; t.scale.setScalar(o.s || 1);
  const BRICK = 0x9c5f4a, TILE = 0x7a4a3a, DARK = 0x5a3b28;

  H.box(t, 3.8, .16, 3, 0x8d8578, [0, .08, 0]);        // nền
  H.box(t, 3.6, 1.8, 2.8, BRICK, [0, 1.06, 0]);        // tường
  H.gable(t, 4.3, 3.5, 1.05, TILE, 1.96);              // mái
  H.tiles(t, 4.3, 3.5, 1.05, 0x93594a, 1.96, 7);      // gờ ngói
  H.box(t, .34, .9, .34, 0x6b4a3a, [1.1, 2.9, -.6]);   // ống khói
  H.smoke(t, [1.1, 3.35, -.6], 0xd8d2c8);

  // Cửa + bậc
  H.box(t, .8, 1.25, .08, DARK, [0, .78, 1.42]);
  H.box(t, 1.1, .12, .4, 0x8d8578, [0, .06, 1.6]);

  // Hai cửa sổ có khung, phát sáng
  H.pane(t, .8, .7, [-1.1, 1.25, 1.42]);
  H.frame(t, .8, .7, [-1.1, 1.25, 1.44]);
  H.pane(t, .8, .7, [1.1, 1.25, 1.42]);
  H.frame(t, .8, .7, [1.1, 1.25, 1.44]);
  const glow = H.halo(t, [1.1, 1.25, 1.5], 0xffb45a, 1.7, .4);

  onFrame(tt => { glow.material.opacity = .38 + Math.sin(tt * 2.6) * .05; });
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);