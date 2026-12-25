/* 4. Bạch dương: thân trắng vằn, lá vàng. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.birch = function (kit, x, z, s) {
  const F = PM.flora(kit), { T, V, mat, range } = kit;
  const t = new T.Group();
  [[0, 0, 5, .06], [-1.15, .5, 3.9, -.09], [1.1, -.3, 4.3, .1]].forEach(([bx, bz, h, lean]) => {
    const one = new T.Group();
    const top = V(lean * h, h, 0);
    F.limb(one, V(0, 0, 0), top, .21, .08);
    one.children[0].material = mat(0xeee9dc, { emissive: 0x1d1c22 });
    for (let i = 0; i < 11; i++) {
      const f = range(.06, .74), rr = .21 - .13 * f + .008;
      const mark = new T.Mesh(new T.CylinderGeometry(rr, rr, range(.035, .09), 6, 1, true, range(0, 6.28), range(1.6, 3.6)), mat(0x463b3c, { side: T.DoubleSide }));
      mark.position.copy(top).multiplyScalar(f); mark.rotation.z = -lean; one.add(mark);
    }
    const crown = F.canopy([[top.x, h + .15, 0, .82], [top.x - .35, h - .75, .15, .6], [top.x + .42, h - .55, -.1, .55]],
      [0xb57a1f, 0xd49a25, 0xeab62f, 0xf7ce47, 0xffe373], .19, 1.3);
    one.add(crown); F.sway(crown, .014); one.position.set(bx, 0, bz); t.add(one);
  });
  F.place(t, x, z, s);
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);