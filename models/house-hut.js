/* 3. Lán lá: 4 cột thấp, sàn tre, mái chóp 4 mái, một ô sáng, đèn treo.
   PM.houseHut(kit, {x, z, s, yaw}) -> group */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.houseHut = function (kit, o) {
  const H = PM.houseKit(kit), { T, group, onFrame } = kit;
  const t = group(kit.scene, o.x, kit.groundY(o.x, o.z) - .1, o.z);
  t.rotation.y = o.yaw || 0; t.scale.setScalar(o.s || 1);
  const BAMBOO = 0x9a8a5a, DARK = 0x6b5a3a, LEAF = 0xc2a05e;

  [[-1, -.9], [1, -.9], [-1, .9], [1, .9]].forEach(([x, z]) => H.box(t, .12, .55, .12, DARK, [x, .27, z]));
  H.box(t, 2.3, .1, 2.1, BAMBOO, [0, .57, 0]);         // sàn tre
  H.box(t, 2, 1.1, 1.8, BAMBOO, [0, 1.15, 0]);         // vách
  H.pyramid(t, 1.95, 1.15, LEAF, 1.7);                 // mái lá 4 mái
  H.box(t, 2.3, .08, .08, DARK, [0, 1.72, .92]);       // diềm mái trước

  // Ô cửa sáng + đèn treo
  H.pane(t, .6, .55, [0, 1.2, .92]);
  H.frame(t, .6, .55, [0, 1.2, .94]);
  const glow = H.halo(t, [0, 1.2, 1], 0xffb45a, 1.3, .4);
  const lamp = group(t, .75, 1.62, 1.0);
  H.box(lamp, .16, .2, .16, 0xffcf7a, [0, -.1, 0]);
  H.halo(lamp, [0, -.1, 0], 0xffb45a, .9, .5);

  onFrame(tt => {
    glow.material.opacity = .36 + Math.sin(tt * 3.4) * .05;
    lamp.rotation.z = Math.sin(tt * 1.7) * .12;
  });
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);