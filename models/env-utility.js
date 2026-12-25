/* 7. Cột điện bê tông, biến áp, dây điện võng chằng chịt.
   PM.utilityPole(kit, {x, z, yaw, s, h, transformer, light}) -> group.
   PM.wireRun(kit, {a, b, count, sag, color, drop}) -> group (toạ độ thế giới). */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.utilityPole = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const h = o.h || 6.6;
  const POLE = 0x8a857c, DARK = 0x5a564e, METAL = 0x6f6a62;

  E.cyl(root, .11, .17, h, POLE, [0, h / 2, 0], null, 8);
  E.cyl(root, .23, .27, .24, DARK, [0, .12, 0], null, 8);

  // Hai xà ngang + chuỗi cách điện
  [[h - .75, 1.7], [h - .38, 1.25]].forEach(([y, len]) => {
    E.box(root, .1, .1, len, DARK, [0, y, 0]);
    [-1, 1].forEach(s => {
      E.cyl(root, .055, .07, .15, 0xd9d2c2, [0, y + .12, s * len / 2 * .78], null, 6);
      E.cyl(root, .07, .07, .03, METAL, [0, y + .04, s * len / 2 * .78], null, 6);
    });
  });

  // Biến áp treo
  if (o.transformer !== false) {
    E.cyl(root, .26, .26, .62, METAL, [0, h - 1.65, .3], null, 10);
    E.cyl(root, .28, .28, .05, DARK, [0, h - 1.32, .3], null, 10);
    E.cyl(root, .28, .28, .05, DARK, [0, h - 1.98, .3], null, 10);
    for (let i = 0; i < 4; i++) E.box(root, .09, .5, .03, DARK, [0, h - 1.65, .56 + i * .025]);
    E.box(root, .18, .08, .2, DARK, [0, h - 1.25, .2]);
  }

  // Đèn đường vươn ra phía trước (+z), cùng bên với đường
  const armY = h - 2.1;
  E.box(root, .07, .07, .95, DARK, [0, armY, .46]);
  E.box(root, .3, .12, .22, 0x2a2624, [0, armY - .03, .94]);
  const bulb = new T.Mesh(new T.SphereGeometry(.09, 6, 5), E.bulbMat(0xffd48a));
  bulb.position.set(0, armY - .1, .94); root.add(bulb);
  const halo = E.glowSprite(root, [0, armY - .1, .94], 0xffb45a, 1.7, .45);
  let lamp = null;
  if (o.light) {
    lamp = new T.PointLight(0xffb060, .8, 11, 1.6);
    lamp.position.set(0, armY - .2, .94); root.add(lamp);
  }
  onFrame(t => {
    const f = .9 + Math.sin(t * 5.3) * .06 + Math.sin(t * 13.1) * .03;
    halo.material.opacity = .42 * f;
    if (lamp) lamp.intensity = .75 * f;
  });

  // Bảng số cột
  E.box(root, .22, .16, .02, 0xf3e0b4, [0, 1.9, .185]);
  root.userData.tops = [[0, h - .63, .66], [0, h - .63, -.66], [0, h - .26, .49], [0, h - .26, -.49]];
  return root;
};

PM.wireRun = function (kit, o) {
  const E = PM.envKit(kit);
  o = o || {};
  const a = o.a || [0, 6, 0], b = o.b || [10, 6, 0];
  const n = o.count || 3, sag = o.sag != null ? o.sag : .9;
  const root = kit.group(kit.scene, 0, 0, 0);
  const spread = o.spread != null ? o.spread : .22;
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * spread;
    const aa = [a[0], a[1] + (i % 2) * .12, a[2] + off];
    const bb = [b[0], b[1] + (i % 2) * .12, b[2] + off];
    E.wire(root, aa, bb, sag + i * .07, o.color != null ? o.color : 0x1a1418, .012, o.wobble != null ? o.wobble : .07);
  }
  if (o.drop) {
    E.wire(root, [a[0] + (b[0] - a[0]) * .45, a[1] - sag * .6, a[2]],
      [a[0] + (b[0] - a[0]) * .45 + .1, a[1] - sag - (o.drop || 1), a[2] + .1], .2, 0x1a1418, .01, 0);
  }
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
