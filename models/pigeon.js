/* Bồ câu: mổ hạt, gật đầu, thỉnh thoảng vỗ cánh.
   PM.pigeon(kit, {x, z, yaw, s, color, phase}) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.pigeon = function (kit, o) {
  const { T, ball, gem, cone, tube, thin, group, eye, animal, blink, smooth, onFrame } = kit;
  const g = animal(o.x, o.z, o.yaw, o.s, o.y);
  const F = o.color || 0x7f8494, W = 0xe8e6f0, D = 0x4a4a5a, N = 0x6a8a7a;

  const chest = ball(g, F, [.2, .17, .15], [0, .18, 0]);
  const chestY = chest.scale.y;
  ball(g, W, [.15, .13, .12], [.08, .19, 0]);
  // Chân.
  [1, -1].forEach(side => {
    tube(g, 0xd97a6a, [.02, .1, side * .06], [.02, .02, side * .07], .008, .006);
    thin(g, new T.PlaneGeometry(.07, .02), 0xd97a6a, [.03, .012, side * .07], [-Math.PI / 2, 0, 0]);
  });
  // Đuôi xoè.
  [[-.03, -.12], [0, 0], [.03, .12]].forEach(([y, a]) => {
    const f = new T.Mesh(new T.BoxGeometry(.24, .012, .09), kit.cloth(F));
    f.position.set(-.24, .17 + y, 0); f.rotation.y = a; f.rotation.z = .12; f.castShadow = true; g.add(f);
  });

  // Cánh hai bên, vỗ quanh trục thân.
  const wings = [1, -1].map(side => {
    const w = group(g, -.03, .2, side * .12);
    ball(w, F, [.15, .11, .028], [0, 0, 0]);
    ball(w, D, [.11, .065, .015], [-.02, -.015, side * .022]);
    return w;
  });

  // Cổ + đầu.
  const head = group(g, .18, .32, 0);
  tube(head, N, [-.05, -.08, 0], [.03, .05, 0], .06, .045);
  ball(head, F, [.12, .11, .11], [.04, .09, 0]);
  ball(head, N, [.055, .07, .075], [.02, .06, 0]);
  const eyes = [eye(head, .11, .1, .065, .022), eye(head, .11, .1, -.065, .022)];
  cone(head, 0xe8a86a, .03, .08, [.17, .08, 0], [0, 0, -1.6], [.7, 1, .9], 4);
  // Vệt cườm cổ.
  ball(head, 0x8a6a9a, [.035, .045, .05], [.0, .11, .055]);
  ball(head, 0x8a6a9a, [.035, .045, .05], [.0, .11, -.055]);

  const phase = o.phase || 0;
  onFrame(t => {
    const q = (t + phase) % 5.4;
    const peck = smooth(.1, .2, q) * (1 - smooth(.55, .68, q));
    head.position.y = .32 - peck * .13;
    head.rotation.z = -peck * .8;
    head.rotation.y = Math.sin(t * .75 + phase) * .35;
    const flap = smooth(4.4, 4.55, q) * (1 - smooth(4.85, 5.05, q));
    wings[0].rotation.x = -flap * 1.1;
    wings[1].rotation.x = flap * 1.1;
    g.position.y = (o.y != null ? o.y : kit.groundY(o.x, o.z) - .04) + Math.abs(Math.sin(t * 2.2 + phase)) * .006;
    chest.scale.y = chestY * (1 + Math.sin(t * 2.2 + phase) * .015);
    blink(eyes, t, phase + .6);
  });
  return g;
};
})(typeof window !== 'undefined' ? window : globalThis);
