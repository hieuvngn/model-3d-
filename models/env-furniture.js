/* 4. Bàn ghế nhựa / ghế đẩu khu ăn uống.
   PM.envTableSet(kit, {x, z, yaw, s, color, color2, food}) -> group.
   PM.envStoolStack(kit, {x, z, yaw, s, count}) -> group. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.envTableSet = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const c1 = o.color != null ? o.color : 0xb6362e;
  const c2 = o.color2 != null ? o.color2 : 0x2f6d66;

  // Bàn nhựa tròn
  E.cyl(root, .54, .54, .07, c1, [0, .69, 0], null, 16);
  E.cyl(root, .5, .5, .025, 0xe8ded0, [0, .735, 0], null, 16);
  E.cyl(root, .07, .09, .64, c1, [0, .34, 0], null, 8);
  E.cyl(root, .28, .3, .06, c1, [0, .03, 0], null, 10);

  // Bốn ghế đẩu quanh bàn
  const seat = o.seats != null ? o.seats : 4;
  for (let i = 0; i < seat; i++) {
    const a = i / seat * Math.PI * 2 + Math.PI / seat;
    const x = Math.cos(a) * .92, z = Math.sin(a) * .92;
    const cc = i % 2 ? c2 : c1;
    const g = kit.group(root, x, 0, z);
    g.rotation.y = -a;
    E.cyl(g, .21, .23, .05, cc, [0, .43, 0], null, 12);
    for (let j = 0; j < 4; j++) {
      const aa = j / 4 * Math.PI * 2 + Math.PI / 4;
      E.cyl(g, .018, .023, .42, cc, [Math.cos(aa) * .15, .21, Math.sin(aa) * .15], [Math.cos(aa) * .12, 0, -Math.sin(aa) * .12], 5);
    }
    E.cyl(g, .025, .025, .3, cc, [0, .2, .15], [0, 0, 0], 5);
    E.cyl(g, .025, .025, .3, cc, [0, .2, -.15], [0, 0, 0], 5);
    E.box(g, .3, .025, .025, cc, [0, .14, .15]);
    E.box(g, .3, .025, .025, cc, [0, .14, -.15]);
    if (o.food !== false && i === 0) {
      E.cyl(g, .09, .07, .055, 0xece2cf, [0, .48, 0], null, 10);
      E.cyl(g, .06, .06, .02, 0xd9a05a, [0, .505, 0], null, 10);
    }
  }

  // Chai nước + bát trên bàn
  if (o.food !== false) {
    E.cyl(root, .1, .08, .06, 0xece2cf, [.2, .78, .12], null, 10);
    E.cyl(root, .07, .07, .015, 0xb6362e, [.2, .81, .12], null, 10);
    E.cyl(root, .035, .045, .22, 0x3a6a4a, [-.2, .865, -.14], null, 8);
    E.cyl(root, .02, .02, .05, 0x2a4a36, [-.2, .99, -.14], null, 6);
  }
  return root;
};

PM.envStoolStack = function (kit, o) {
  const E = PM.envKit(kit), { T } = kit;
  o = o || {};
  const root = E.place(o);
  const n = o.count || 6;
  const cols = [0xb6362e, 0x2f6d66, 0xd9a02c, 0x3a5f8a];
  for (let i = 0; i < n; i++) {
    const g = kit.group(root, Math.sin(i * 1.7) * .03, i * .085, Math.cos(i * 2.3) * .03);
    g.rotation.y = i * .37;
    E.cyl(g, .21, .23, .05, cols[i % cols.length], [0, .04, 0], null, 12);
    for (let j = 0; j < 4; j++) {
      const aa = j / 4 * Math.PI * 2 + Math.PI / 4;
      E.cyl(g, .017, .021, .3, cols[i % cols.length], [Math.cos(aa) * .15, -.11, Math.sin(aa) * .15], null, 5);
    }
  }
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
