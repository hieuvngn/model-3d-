/* Cô gái bán trà sữa: tạp dề xanh ngọc, mũ lưỡi trai, lắc bình trà và giữ ly.
   PM.vendorMilktea(kit, {x, z, yaw, s}) -> {root, body, head, arms, legs, eyes} */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.vendorMilktea = function (kit, o) {
  const { T, add, ball, tube, blink, onFrame } = kit;
  const C = PM.charKit(kit);
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s, {
    top: 0xf3e6d2, bottom: 0x2f4a4a, shoe: 0xf3eee0,
    hair: 0x2c1c22, skin: 0xf1c49a, style: 'tails'
  });
  const { body, head, arms, legs, eyes } = p;

  C.apron(body, 0x2f6d66, { w: .36, h: .52, y: 1.0, bw: .24 });
  C.hat(head, 'cap', 0x2f6d66);
  add(body, new T.BoxGeometry(.022, .09, .07), 0xfff1c4, [.195, 1.28, .1]);

  // Nơ tạp dề sau lưng.
  ball(body, 0x2f6d66, [.08, .055, .13], [-.24, .9, 0]);
  [-1, 1].forEach(side => {
    tube(body, 0x2f6d66, [-.24, .89, side * .05], [-.34, .72, side * .12], .02, .012);
  });

  const shakeArm = arms[0], holdArm = arms[1];
  shakeArm.a.rotation.set(.1, 0, 1.06); shakeArm.e.rotation.z = .3;
  holdArm.a.rotation.set(-.12, 0, .75); holdArm.e.rotation.z = .45;

  // Bình lắc trên tay phải.
  const shaker = kit.group(shakeArm.e, 0, -.36, 0);
  add(shaker, new T.CylinderGeometry(.062, .055, .17, 10), 0xd9d2c2, [0, 0, 0]);
  add(shaker, new T.CylinderGeometry(.065, .065, .03, 10), 0x8a8a90, [0, .1, 0]);
  add(shaker, new T.CylinderGeometry(.03, .03, .025, 8), 0x5a5a62, [0, .125, 0]);
  tube(shaker, 0x8a8a90, [.02, .02, 0], [.09, .07, 0], .007, .007);

  // Ly trà sữa đặt trước bụng, tay trái đỡ.
  const cup = C.cup(body, { x: .38, y: 1.02, z: .05, r: .067, h: .22, boba: true, straw: 0xe2604a });
  cup.rotation.z = -.08;

  onFrame(t => {
    const sh = Math.sin(t * 13);
    body.position.y = Math.abs(Math.sin(t * 1.7)) * .012;
    head.rotation.z = -.04 + Math.sin(t * .6) * .04;
    head.rotation.y = Math.sin(t * .5) * .28;
    shakeArm.a.rotation.z = 1.06 + sh * .1;
    shakeArm.e.rotation.z = .3 + Math.sin(t * 13 + .9) * .2;
    shaker.rotation.z = sh * .12;
    holdArm.a.rotation.z = .75 + Math.sin(t * 1.1) * .02;
    cup.rotation.z = -.08 + Math.sin(t * 1.1) * .015;
    blink(eyes, t, 2.1);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);
