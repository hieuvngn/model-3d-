/* 5. Đèn lồng đỏ: đơn lẻ và dây đèn nhiều kích cỡ.
   PM.redLantern(kit, {x, y, z, s, color, light}) -> group.
   PM.lanternString(kit, {a, b, count, sag, size, light}) -> group. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.redLantern = function (kit, o) {
  const E = PM.envKit(kit), { T } = kit;
  o = o || {};
  const g = kit.group(kit.scene, o.x || 0, o.y != null ? o.y : kit.groundY(o.x || 0, o.z || 0) + 2.4, o.z || 0);
  const pivot = E.redLantern(g, [0, 0, 0], o.s || 1, o);
  g.userData.lantern = pivot;
  return g;
};

PM.lanternString = function (kit, o) {
  const E = PM.envKit(kit), { T } = kit;
  o = o || {};
  const a = o.a || [0, 4.2, -5], b = o.b || [0, 4.2, 5];
  const n = o.count || 8, sag = o.sag != null ? o.sag : .7;
  const root = kit.group(kit.scene, 0, 0, 0);
  E.wire(root, a, b, sag, 0x241b18, .012, .03);
  const sizes = o.sizes || null;
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n;
    const x = a[0] + (b[0] - a[0]) * u;
    const z = a[2] + (b[2] - a[2]) * u;
    const y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag - .34;
    const s = (o.s || 1) * (sizes && sizes[i % sizes.length] != null ? sizes[i % sizes.length] : (.72 + .32 * Math.sin(i * 1.9 + .4)));
    const lit = !!o.light && i === Math.floor(n / 2);
    E.redLantern(root, [x, y, z], s, { light: lit, power: .8, range: 7 });
  }
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
