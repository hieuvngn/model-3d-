/* 4. Vịt: bơi vòng trên suối, có vệt nước.
   PM.ducks(kit, [[scale, bodyColor, wingColor], ...]) -> [{g, head, wake}] */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.duck = function (kit, o) {
  const { T, ball, cone, tube, group, eye, animal } = kit;
  const g = animal(0, 0, 0, o.scale, -.2), B = 0xff9b2f;
  ball(g, o.body, [.44, .24, .29], [0, .14, 0]);
  ball(g, o.body, [.26, .2, .22], [.2, .18, 0]);
  cone(g, o.body, .17, .34, [-.46, .27, 0], [0, 0, 1.05], [1, 1, 1.1], 5);
  [1, -1].forEach(side => ball(g, o.wing, [.28, .13, .06], [-.08, .21, side * .27], [0, 0, .18]));
  const head = group(g, .3, .3, 0);
  tube(head, o.body, [-.03, -.04, 0], [.05, .2, 0], .13, .1);
  ball(head, o.body, [.19, .17, .17], [.08, .26, 0]);
  cone(head, B, .085, .22, [.31, .22, 0], [0, 0, -1.62], [.55, 1, 1.15]);
  eye(head, .18, .31, .13, .035); eye(head, .18, .31, -.13, .035);
  const wake = new T.Mesh(new T.RingGeometry(.52, .58, 24), new T.MeshBasicMaterial({ color: 0xdbe7fb, transparent: true, opacity: .6 }));
  wake.rotation.x = -Math.PI / 2; wake.position.y = .03; wake.scale.y = .72; g.add(wake);
  return { g, head, wake };
};

PM.ducks = function (kit, list) {
  const { riverX, riverW, onFrame } = kit;
  const ducks = list.map(([scale, body, wing]) => PM.duck(kit, { scale, body, wing }));
  onFrame(t => ducks.forEach((d, i) => {
    const a = t * .22 - (i ? .34 + i * .28 : 0);
    const at = q => { const z = -2 + Math.sin(q) * 3.5; return [riverX(z) + Math.cos(q) * riverW(z) * .56, z]; };
    const [x, z] = at(a), [nx, nz] = at(a + .03);
    d.g.position.set(x, -.21 + Math.sin(t * 2.4 + i) * .025, z);
    d.g.rotation.y = Math.atan2(-(nz - z), nx - x);
    d.head.rotation.z = Math.sin(t * 2.4 + i + 1) * .07;
    d.wake.scale.setScalar(1 + Math.sin(t * 3 + i) * .08); d.wake.scale.y *= .72;
  }));
  return ducks;
};
})(typeof window !== 'undefined' ? window : globalThis);