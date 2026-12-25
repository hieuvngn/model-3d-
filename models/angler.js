/* 2. Cậu bé câu cá bên bờ suối. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.angler = function (kit, o) {
  const { T, V, group, add, ball, tube, stringLine, blink, onFrame } = kit;
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s,
    { top: 0x4f8fe0, bottom: 0x3d4d73, shoe: 0xd9894a, hair: 0x4a2c20, style: 'short' });
  const { root, body, head, arms, legs, eyes } = p;
  root.position.y = .0; body.position.y = -.36;
  add(root, new T.CylinderGeometry(.3, .34, .46, 8), 0x7a4a32, [-.1, .12, 0]);
  add(root, new T.CylinderGeometry(.27, .27, .04, 8), 0xd9b27c, [-.1, .36, 0]);
  legs.forEach((l, i) => { l.h.rotation.z = 1.52; l.k.rotation.z = -1.35; });
  arms.forEach(m => { m.a.rotation.set(-m.side * .08, 0, .7); m.e.rotation.z = .75; m.a.rotation.x = m.side * .2; });
  const hat = group(head, -.02, .56, 0); hat.rotation.z = .2;
  add(hat, new T.CylinderGeometry(.5, .52, .035, 14), 0xe8bd62);
  add(hat, new T.CylinderGeometry(.24, .3, .22, 10), 0xe8bd62, [0, .12, 0]);
  add(hat, new T.CylinderGeometry(.292, .308, .07, 10), 0xd9553f, [0, .06, 0]);
  const rod = group(body, .46, .98, 0);
  tube(rod, 0x9a6a3a, [-.2, -.12, 0], [1.75, 1, 0], .035, .012);
  const tip = group(rod, 1.75, 1, 0);
  const bobber = group(kit.scene);
  ball(bobber, 0xff4d3d, [.09, .075, .09], [0, .04, 0]); ball(bobber, 0xfff6e6, [.088, .055, .088], [0, -.005, 0]); tube(bobber, 0xfff6e6, [0, .09, 0], [0, .2, 0], .012, .008);
  const ring = new T.Mesh(new T.RingGeometry(.17, .2, 24), new T.MeshBasicMaterial({ color: 0xdbe7fb, transparent: true }));
  ring.rotation.x = -Math.PI / 2; kit.scene.add(ring);
  add(root, new T.CylinderGeometry(.19, .15, .3, 9), 0x9fb7c9, [-.35, .2, -.62]);
  add(root, new T.TorusGeometry(.19, .018, 4, 14), 0xd7e4ee, [-.35, .35, -.62], [Math.PI / 2, 0, 0]);
  const line = stringLine(0xe8eef8, 3), a = V(0, 0, 0), spot = V(4.1, -.18, 2.75);
  onFrame(t => {
    const q = t % 11, bite = q > 9 ? Math.sin((q - 9) / 2 * Math.PI) : 0;
    rod.rotation.z = Math.sin(t * .9) * .025 + bite * .22;
    head.rotation.z = -.12 + bite * .16; head.rotation.y = Math.sin(t * .4) * .3 * (1 - bite);
    legs.forEach((l, i) => { l.k.rotation.z = -1.35 + Math.sin(t * 1.8 + i * 2.4) * .22; });
    bobber.position.set(spot.x + Math.sin(t * .7) * .08, spot.y + Math.sin(t * 2) * .02 - bite * Math.abs(Math.sin(t * 14)) * .09, spot.z);
    const k = (t * .55) % 1; ring.position.set(bobber.position.x, -.205, bobber.position.z); ring.scale.setScalar(.6 + k * 1.8); ring.material.opacity = (1 - k) * .75;
    root.updateMatrixWorld(true); tip.getWorldPosition(a);
    const end = bobber.position.clone().add(V(0, .18, 0));
    line([a, a.clone().lerp(end, .55).add(V(0, -.28 + bite * .26, 0)), end]);
    blink(eyes, t, 2.9);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);