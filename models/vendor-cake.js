/* Bà cụ bán bánh: lưng hơi còng, bưng khay bánh, tay kia phe phẩy quạt giấy.
   PM.vendorCake(kit, {x, z, yaw, s}) -> {root, body, head, arms, legs, eyes} */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.vendorCake = function (kit, o) {
  const { T, add, ball, tube, blink, onFrame } = kit;
  const C = PM.charKit(kit);
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s, {
    top: 0x5b6a8a, bottom: 0x4a3a32, shoe: 0x2f2622,
    hair: 0xd9d4cc, skin: 0xe8b98e, style: 'old'
  });
  const { body, head, arms, legs, eyes } = p;

  // Lưng còng, đầu chúi về phía khách.
  body.rotation.z = -.045;
  head.position.x += .07; head.position.y -= .02; head.rotation.z = -.13;
  ball(head, 0xd9d4cc, [.11, .1, .1], [-.31, .31, 0]);
  add(head, new T.TorusGeometry(.045, .012, 4, 10), 0x8a3b46, [-.14, .47, 0], [0, 0, Math.PI / 2]);
  // Khăn choàng mỏng hai vai.
  [-1, 1].forEach(side => {
    const sh = new T.Mesh(new T.PlaneGeometry(.34, .16), kit.cloth(0x8a6f8f));
    sh.position.set(.02, 1.3, side * .18); sh.rotation.y = Math.PI / 2;
    sh.rotation.x = side * .4; sh.castShadow = true; body.add(sh);
  });

  C.apron(body, 0xf0e4cc, { w: .34, h: .5, y: 1.0, bw: .22 });

  // Khay bánh đặt ngang ngực, tay trái đỡ dưới.
  const tray = C.tray(body, { x: .5, y: 1.16, z: 0, r: .24 });
  [[-.12, .05], [.06, .05], [-.03, -.08], [.1, -.09], [-.13, -.11]].forEach(([x, z], i) => {
    add(tray, new T.CylinderGeometry(.06, .07, .035, 10), i % 2 ? 0xd9a04a : 0xc98a3a, [x, .032, z]);
    add(tray, new T.CylinderGeometry(.052, .052, .01, 10), 0xe8c27a, [x, .054, z]);
    for (let k = 0; k < 3; k++) {
      ball(tray, 0xfff6df, [.008, .008, .008], [x + (k - 1) * .018, .061, z + (k % 2 ? .012 : -.012)]);
    }
  });

  const fanArm = arms[0], trayArm = arms[1];
  fanArm.a.rotation.set(.08, 0, .85); fanArm.e.rotation.z = .3;
  trayArm.a.rotation.set(-.1, 0, 1.3); trayArm.e.rotation.z = .35;
  const fan = C.fan(fanArm.e, 0xf3e6d2, { x: 0, y: -.36, z: 0, r: .19, yaw: Math.PI / 2 });
  fan.rotation.z = .15;

  onFrame(t => {
    body.position.y = Math.abs(Math.sin(t * 1.4)) * .012;
    head.rotation.z = -.13 + Math.sin(t * .7) * .04;
    head.rotation.y = Math.sin(t * .42) * .24;
    fanArm.a.rotation.z = .85 + Math.sin(t * 4.6) * .22;
    fanArm.e.rotation.z = .3 + Math.sin(t * 4.6 + .8) * .16;
    fan.rotation.z = .15 + Math.sin(t * 4.6) * .08;
    trayArm.a.rotation.z = 1.3 + Math.sin(t * 1.2) * .018;
    blink(eyes, t, .8);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);
