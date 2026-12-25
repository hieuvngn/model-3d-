/* Cây bàng: 3 tầng cành ngang xếp lớp, tán dẹt như mâm.
   PM.bang(kit, x, z, s) -> group */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

// Lá bàng: xanh lạnh, viền sáng — khác tán tròn (GREEN) và phượng vĩ (đỏ cam)
const BANG = [0x2b6b52, 0x38855f, 0x4c9f6d, 0x66b87e, 0x86cf92];

PM.bang = function (kit, x, z, s) {
  const F = PM.flora(kit), { T, V } = kit;
  const t = new T.Group();
  F.limb(t, V(0, 0, 0), V(.05, 2.4, 0), .42, .28);
  // [cao độ, bán kính tầng, số cành]
  [[2.4, 1.5, 5], [3.2, 1.25, 5], [3.95, .95, 4]].forEach(([y, rad, n], ti) => {
    const crown = new T.Group();
    const blobs = [[0, y, 0, rad * .6]];
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + ti * .55, bx = Math.cos(a) * rad, bz = Math.sin(a) * rad;
      F.limb(t, V(.05, y - .6, 0), V(bx, y - .05, bz), .12, .05);
      blobs.push([bx, y - .05, bz, rad * .7]);
    }
    crown.add(F.canopy(blobs, BANG, .27, .34)); // sq .34 -> tán dẹt
    t.add(crown);
    F.sway(crown, .007 + ti * .0025); // tầng trên đung đưa mạnh hơn
  });
  F.place(t, x, z, s);
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);