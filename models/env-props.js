/* 8. Thùng rác, bồn cây, chậu hoa cho vỉa hè chợ.
   PM.trashBin(kit, {x, z, yaw, s, color}) -> group.
   PM.planter(kit, {x, z, yaw, s, flowers}) -> group.
   PM.flowerPot(kit, {x, z, yaw, s, color}) -> group. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.trashBin = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const c = o.color != null ? o.color : 0x2f5a44;
  E.cyl(root, .3, .27, .72, c, [0, .38, 0], null, 12);
  E.cyl(root, .32, .32, .06, 0x223a2e, [0, .77, 0], null, 12);
  E.cyl(root, .26, .26, .03, 0x1a2a22, [0, .81, 0], null, 12);
  E.box(root, .16, .05, .05, 0x8d8578, [0, .81, .27]);
  // Bánh xe nhỏ + túi rác lòi ra
  [-1, 1].forEach(s => E.cyl(root, .07, .07, .05, 0x2a2220, [s * .22, .07, -.12], [Math.PI / 2, 0, 0], 8));
  kit.ball(root, 0xd9d2c2, [.1, .1, .1], [.1, .95, .02], [0, 1, 0]);
  E.box(root, .12, .08, .1, 0xd9d2c2, [-.08, .92, -.02], [0, .4, .15]);
  E.cyl(root, .29, .29, .03, 0x223a2e, [0, .06, 0], null, 12);
  // Nhãn nhỏ trên thùng
  E.box(root, .2, .16, .02, 0xf3e0b4, [0, .5, .27]);
  E.box(root, .12, .03, .025, c, [0, .53, .285]);
  E.box(root, .12, .03, .025, c, [0, .48, .285]);
  return root;
};

PM.planter = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const W = o.w || 1.25, D = o.d || .55, H = o.h || .5;
  E.box(root, W, H, D, 0x8d8578, [0, H / 2, 0]);
  E.box(root, W + .08, .07, D + .08, 0xa9a6a0, [0, H + .02, 0]);
  E.box(root, W - .12, .04, D - .12, 0x3a2a20, [0, H + .045, 0]);
  const greens = [0x4e7a3e, 0x5f8f46, 0x7aa84e];
  const bush = kit.group(root, 0, H + .05, 0);
  for (let i = 0; i < 7; i++) {
    const x = (i / 6 - .5) * (W - .25);
    const s = .16 + (i % 3) * .035;
    kit.ball(bush, greens[i % 3], [s, s * .8, s], [x, .12 + (i % 2) * .04, (i % 3 - 1) * .1], [0, 1, 0]);
  }
  if (o.flowers !== false) {
    const cols = [0xe2604a, 0xffd45a, 0xf0f0e0];
    for (let i = 0; i < 6; i++) {
      E.sphere(root, .035, cols[i % 3], [(i / 5 - .5) * (W - .35), H + .24 + (i % 2) * .05, (i % 3 - 1) * .1], [1, 1, 1]);
    }
  }
  onFrame(t => { bush.rotation.z = Math.sin(t * .8) * .012; });
  return root;
};

PM.flowerPot = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const c = o.color != null ? o.color : 0xb45a3a;
  E.cyl(root, .2, .14, .3, c, [0, .15, 0], null, 10);
  E.cyl(root, .21, .21, .04, 0xd9b48a, [0, .31, 0], null, 10);
  E.cyl(root, .17, .17, .02, 0x3a2a20, [0, .32, 0], null, 10);
  const cols = [o.flower != null ? o.flower : 0xe2604a, 0xffd45a, 0xf0f0e0];
  const stems = [];
  for (let i = 0; i < 7; i++) {
    const x = (i / 6 - .5) * .26, z = Math.sin(i * 2.1) * .1;
    const h = .28 + (i % 3) * .06;
    E.cyl(root, .008, .008, h, 0x4e7a3e, [x, .32 + h / 2, z], [0, 0, (i % 2 ? 1 : -1) * .06], 4);
    const bloom = kit.group(root, x, .35 + h, z);
    for (let j = 0; j < 4; j++) {
      const a = j / 4 * Math.PI * 2;
      E.sphere(bloom, .04, cols[i % 3], [Math.cos(a) * .04, 0, Math.sin(a) * .04], [1, .5, 1]);
    }
    E.sphere(bloom, .025, 0xffe08a, [0, .01, 0]);
    stems.push(bloom);
  }
  onFrame(t => stems.forEach((b, i) => { b.rotation.z = Math.sin(t * 1.1 + i) * .05; }));
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
