/* Mèo hoang: ngồi rình bên thùng rác, ve vẩy đuôi, quay đầu.
   PM.strayCat(kit, {x, z, yaw, s, color}) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.strayCat = function (kit, o) {
  const { T, ball, gem, cone, tube, group, eye, animal, blink, onFrame } = kit;
  const cat = animal(o.x, o.z, o.yaw, o.s, o.y);
  const F = o.color || 0x6a5a4a, D = 0x3a302a, W = 0xf3e6d2, P = 0xe8a0a0;

  // Thân ngồi + mông.
  const chest = ball(cat, F, [.27, .3, .23], [0, .32, 0]);
  const chestY = chest.scale.y;
  ball(cat, F, [.3, .24, .24], [-.19, .24, 0]);
  ball(cat, W, [.16, .2, .14], [.12, .35, 0]);
  // Chân trước + bàn chân.
  [1, -1].forEach(side => {
    tube(cat, F, [.15, .29, side * .13], [.19, .06, side * .13], .045, .035);
    ball(cat, W, [.06, .03, .05], [.22, .035, side * .13]);
    ball(cat, F, [.12, .06, .07], [-.3, .05, side * .17]);
  });

  // Đuôi cong.
  const tail = group(cat, -.34, .28, 0);
  tube(tail, F, [.02, 0, 0], [-.14, .1, .02], .045, .04);
  tube(tail, F, [-.14, .1, .02], [-.21, .23, .04], .04, .032);
  tube(tail, F, [-.21, .23, .04], [-.18, .38, .02], .032, .022);
  ball(tail, D, [.028, .028, .028], [-.18, .4, .02]);
  // Vằn lưng.
  [0, .09, .18].forEach((z, i) => ball(cat, D, [.18, .012, .025], [-.03 + i * .02, .55, z - .09]));

  // Đầu.
  const head = group(cat, .2, .62, 0);
  ball(head, F, [.22, .2, .2], [0, 0, 0]);
  ball(head, W, [.11, .08, .1], [.16, -.04, 0]);
  gem(head, P, [.035, .025, .03], [.25, -.015, 0]);
  const eyes = [eye(head, .15, .06, .09, .034), eye(head, .15, .06, -.09, .034)];
  const ears = [1, -1].map(side => {
    const e = group(head, -.02, .16, side * .13); e.rotation.z = side * .12;
    cone(e, F, .09, .18, [0, .08, 0], [0, 0, 0], [.8, 1, .55], 4);
    cone(e, P, .05, .1, [.015, .08, 0], [0, 0, 0], [.55, 1, .5], 4);
    return e;
  });
  // Râu.
  [1, -1].forEach(side => {
    [-.02, .035, .09].forEach((y, i) => tube(head, 0xfff6e0, [.2, -.02, side * .07], [.35, y - .02, side * (.18 + i * .02)], .003, .002));
  });

  onFrame(t => {
    tail.rotation.y = Math.sin(t * 1.25) * .28;
    tail.rotation.z = Math.sin(t * .85) * .1;
    head.rotation.y = Math.sin(t * .42) * .38;
    head.rotation.z = Math.sin(t * .7) * .07;
    ears[0].rotation.z = .12 + Math.max(0, Math.sin(t * 2.1) - .92) * 4;
    ears[1].rotation.z = -.12 - Math.max(0, Math.sin(t * 1.8 + .7) - .93) * 4;
    chest.scale.y = chestY * (1 + Math.sin(t * 1.6) * .012);
    blink(eyes, t, .3);
  });
  return cat;
};
})(typeof window !== 'undefined' ? window : globalThis);
