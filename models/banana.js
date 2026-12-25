/* 5. Chuối: tàu lá bản rộng, buồng quả và hoa. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.banana = function (kit, x, z, s) {
  const F = PM.flora(kit), { T, V, mat, range } = kit;
  const t = new T.Group();
  const big = F.frond({ len: 2.1, wid: .55, lift: .75, drop: 1, seg: 14, cut: 0, left: 0x69aa42, right: 0x4b8a38, rib: 0xd5e48a });
  const young = F.frond({ len: 1.7, wid: .42, lift: .35, drop: .25, seg: 12, cut: 0, left: 0x93c852, right: 0x6faa42, rib: 0xe4ee9c });
  [[0, 0, 2.1, 1], [-.85, .35, 1.35, .72], [.7, -.45, 1.65, .82]].forEach(([bx, bz, h, k]) => {
    const one = new T.Group();
    F.limb(one, V(0, 0, 0), V(0, h, 0), .24 * k, .13 * k);
    one.children[0].material = mat(0x7d8f45);
    const head = new T.Group(); head.position.y = h; head.scale.setScalar(k);
    F.fan(head, big, 5, 0, { tilt: .28, jitter: .2, turn: bx });
    F.fan(head, young, 3, .1, { tilt: .95, jitter: .15, turn: bx + .7 });
    one.add(head); F.sway(head, .03); one.position.set(bx, 0, bz); t.add(one);
  });
  F.limb(t, V(0, 2, .05), V(.55, 1.55, .55), .05, .04);
  for (let i = 0; i < 16; i++) {
    const a = i * 1.35, y = 1.55 - Math.floor(i / 6) * .16;
    const fruit = new T.Mesh(new T.CylinderGeometry(.035, .06, .3, 5), mat(0xf2cf45, { emissive: 0x1c1604 }));
    fruit.position.set(.55 + Math.cos(a) * .15, y, .55 + Math.sin(a) * .15); fruit.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); t.add(fruit);
  }
  const bud = new T.Mesh(new T.ConeGeometry(.15, .42, 7), mat(0x8e3358, { emissive: 0x1d0710 }));
  bud.position.set(.55, .98, .55); bud.rotation.x = Math.PI; t.add(bud);
  F.place(t, x, z, s);
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);