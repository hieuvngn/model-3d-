/* 2. Dừa: thân cong ghép khoanh giấy, tàu lá xẻ. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.palm = function (kit, x, z, s) {
  const F = PM.flora(kit), { T, V, mat, range } = kit;
  const t = new T.Group();
  const path = new T.QuadraticBezierCurve3(V(0, 0, 0), V(.25, 2.8, 0), V(-1.15, 4.7, .1));
  for (let i = 0; i < 17; i++) {
    const a = path.getPoint(i / 17), b = path.getPoint((i + 1.18) / 17), r = .25 - i * .007;
    const dir = b.clone().sub(a);
    const ring = new T.Mesh(new T.CylinderGeometry(r * 1.12, r * .84, dir.length(), 7), mat(i % 2 ? 0x8a6342 : 0xa57d52));
    ring.position.copy(a).addScaledVector(dir, .5);
    ring.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); ring.castShadow = true; t.add(ring);
  }
  const head = new T.Group(); head.position.copy(path.getPoint(1));
  F.fan(head, F.frond({ len: 2.5, wid: .62, lift: .85, drop: 1.35, seg: 15, cut: .09, left: 0x4e9a45, right: 0x38793c, rib: 0xc3d46a }), 8, .05, { tilt: .05 });
  F.fan(head, F.frond({ len: 1.8, wid: .45, lift: .6, drop: .5, seg: 12, cut: .09, left: 0x73b550, right: 0x549a44, rib: 0xd8e27a }), 5, .15, { tilt: .55, turn: .5 });
  [[.2, -.2, .22], [-.22, -.25, .12], [.02, -.32, -.2]].forEach(([a, b, c]) => {
    const nut = new T.Mesh(new T.IcosahedronGeometry(.22, 1), mat(0xa8862f)); nut.position.set(a, b, c); head.add(nut);
  });
  t.add(head); F.sway(head, .035); F.place(t, x, z, s);
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);