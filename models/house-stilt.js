/* 1. Nhà sàn: 6 cột gỗ, sàn + vách, mái lá 2 vạt, cầu thang, cửa sổ sáng.
   PM.houseStilt(kit, {x, z, s, yaw}) -> group */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.houseStilt = function (kit, o) {
  const H = PM.houseKit(kit), { T, group, onFrame } = kit;
  const t = group(kit.scene, o.x, kit.groundY(o.x, o.z) - .1, o.z);
  t.rotation.y = o.yaw || 0; t.scale.setScalar(o.s || 1);
  const WOOD = 0x8a6a45, DARK = 0x6b4f33, THATCH = 0xb08a4f;

  // Cột sàn
  [[-1.5, -1.1], [0, -1.1], [1.5, -1.1], [-1.5, 1.1], [0, 1.1], [1.5, 1.1]].forEach(([x, z]) =>
    H.box(t, .14, 1, .14, DARK, [x, .5, z]));
  H.box(t, 3.4, .12, 2.6, WOOD, [0, 1.02, 0]);          // sàn
  H.box(t, 3, 1.5, 2.2, WOOD, [0, 1.83, 0]);            // vách
  H.gable(t, 3.9, 3.1, .95, THATCH, 2.58);              // mái lá
  H.tiles(t, 3.9, 3.1, .95, 0xc9a463, 2.58, 5);        // gờ lá

  // Hành lang + tay vịn trước nhà
  H.box(t, 3.4, .1, .7, WOOD, [0, 1.02, 1.55]);
  [0, 1.7].forEach(x => H.box(t, .1, .8, .1, DARK, [x, 1.45, 1.85]));
  H.box(t, 3.4, .08, .08, DARK, [0, 1.8, 1.85]);
  for (let x = -1.2; x <= 1.2; x += .6) H.box(t, .06, .7, .06, DARK, [x, 1.42, 1.85]);

  // Cầu thang
  const ladder = group(t, 0, 0, 2.3); ladder.rotation.x = -.28;
  [-.28, .28].forEach(x => H.box(ladder, .08, 1.5, .08, DARK, [x, .55, 0]));
  for (let y = .2; y < 1.2; y += .25) H.box(ladder, .62, .05, .05, DARK, [0, y, 0]);

  // Cửa sổ + quầng
  H.pane(t, .7, .6, [.75, 1.95, 1.12]);
  H.frame(t, .7, .6, [.75, 1.95, 1.14]);
  const glow = H.halo(t, [.75, 1.95, 1.2], 0xffb45a, 1.5, .45);
  H.pane(t, .6, .55, [-.75, 1.95, 1.12], undefined, 0xffb45a);
  H.frame(t, .6, .55, [-.75, 1.95, 1.14]);

  onFrame(tt => { glow.material.opacity = .4 + Math.sin(tt * 3.1) * .06 + Math.sin(tt * 7.7) * .03; });
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);