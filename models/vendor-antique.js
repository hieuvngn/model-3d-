/* Ông chú bán đồ cổ: áo gile, kính tròn, bàn gấp bày cổ vật, soi đồ bằng kính lúp.
   PM.vendorAntique(kit, {x, z, yaw, s}) -> {root, body, head, arms, legs, eyes} */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.vendorAntique = function (kit, o) {
  const { T, add, ball, gem, tube, thin, blink, onFrame, smooth } = kit;
  const C = PM.charKit(kit);
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s, {
    top: 0x8a7a64, bottom: 0x3a3530, shoe: 0x2f2622,
    hair: 0xc9c2b8, skin: 0xd9ab84, style: 'old'
  });
  const { root, body, head, arms, legs, eyes } = p;

  // Gile hai vạt trước + cúc đồng.
  [-1, 1].forEach(side => {
    const panel = new T.Mesh(new T.BoxGeometry(.045, .5, .15), kit.cloth(0x3a2a24));
    panel.position.set(.175, 1.03, side * .115); panel.rotation.z = -.02; panel.castShadow = true; body.add(panel);
  });
  [1.18, 1.04, .9].forEach(y => gem(body, 0xd7a84c, [.016, .016, .016], [.208, y, 0]));
  C.glasses(head, 0xd7a84c);
  C.hat(head, 'cap', 0x4a3a32);
  // Râu mép bạc.
  [-1, 1].forEach(side => {
    const m = new T.Mesh(new T.BoxGeometry(.025, .022, .075), kit.fur(0xd9d2c8));
    m.position.set(.305, .245, side * .045); m.rotation.z = .25; m.rotation.y = side * .2; head.add(m);
  });

  // Bàn gấp bày cổ vật (vật thể đi kèm, không phụ thuộc sạp).
  const table = kit.group(root, .72, 0, 0);
  add(table, new T.BoxGeometry(.62, .06, .95), 0x8a6a45, [0, .72, 0]);
  [[-.24, -.38], [-.24, .38], [.24, -.38], [.24, .38]].forEach(([x, z]) =>
    tube(table, 0x5a4030, [x, .02, z], [x * .8, .69, z], .022, .018));
  // Khăn bàn đỏ phủ mặt trước.
  const cloth = new T.Mesh(new T.PlaneGeometry(.95, .36), kit.cloth(0x6a2f28));
  cloth.position.set(.33, .54, 0); cloth.rotation.y = Math.PI / 2; cloth.castShadow = true; table.add(cloth);
  add(table, new T.BoxGeometry(.02, .05, .99), 0xd7a84c, [.34, .36, 0]);

  // Bình gốm.
  const vase = kit.group(table, .06, .75, .18);
  add(vase, new T.CylinderGeometry(.07, .1, .23, 10), 0x6f8a7a, [0, .12, 0]);
  add(vase, new T.CylinderGeometry(.035, .05, .09, 8), 0x6f8a7a, [0, .27, 0]);
  add(vase, new T.TorusGeometry(.07, .012, 4, 12), 0xd7a84c, [0, .21, 0], [Math.PI / 2, 0, 0]);
  // Gương đồng.
  add(table, new T.CylinderGeometry(.12, .12, .02, 16), 0x8a7a4a, [.02, .88, -.24], [0, 0, Math.PI / 2]);
  add(table, new T.TorusGeometry(.12, .014, 4, 16), 0xd7a84c, [.03, .88, -.24], [0, Math.PI / 2, 0]);
  tube(table, 0x5a4030, [.02, .88, -.33], [.02, .88, -.44], .012, .01);
  // Hộp gỗ + ngọc bội.
  add(table, new T.BoxGeometry(.22, .1, .16), 0x5a4030, [.05, .79, .32]);
  gem(table, 0x7fae8a, [.035, .06, .02], [.05, .86, .32]);

  // Kính lúp trên tay phải, tay trái nâng bình.
  const inspectArm = arms[0], vaseArm = arms[1];
  inspectArm.a.rotation.set(.15, 0, 1.3); inspectArm.e.rotation.z = .65;
  vaseArm.a.rotation.set(-.1, 0, 1.1); vaseArm.e.rotation.z = .5;
  const lens = kit.group(inspectArm.e, 0, -.36, 0);
  add(lens, new T.TorusGeometry(.065, .012, 4, 16), 0xd7a84c, [0, 0, 0], [0, Math.PI / 2, 0]);
  const glass = new T.Mesh(new T.CircleGeometry(.06, 12), kit.mat(0xcfe8ef, { transparent: true, opacity: .35, depthWrite: false }));
  glass.rotation.y = Math.PI / 2; lens.add(glass);
  tube(lens, 0x5a4030, [0, -.03, 0], [0, -.19, 0], .011, .008);

  onFrame(t => {
    const q = (t % 9) / 9;
    const up = smooth(.18, .3, q) * (1 - smooth(.6, .72, q));
    inspectArm.a.rotation.z = 1.3 + up * .28;
    inspectArm.a.rotation.x = .15 - up * .35;
    inspectArm.e.rotation.z = .65 + up * .25;
    lens.rotation.x = up * .5;
    vaseArm.a.rotation.z = 1.1 + Math.sin(t * .7) * .04;
    head.rotation.z = -.08 + up * .12 + Math.sin(t * .45) * .03;
    head.rotation.y = Math.sin(t * .35) * .18;
    body.position.y = Math.sin(t * 1.2) * .008;
    blink(eyes, t, 1.2);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);
