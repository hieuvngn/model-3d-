/* Anh chàng nướng xiên: tạp dề đỏ, khăn quàng cổ, tay kẹp xiên, tay quạt lửa.
   PM.vendorSkewer(kit, {x, z, yaw, s}) -> {root, body, head, arms, legs, eyes} */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.vendorSkewer = function (kit, o) {
  const { T, add, ball, tube, blink, onFrame } = kit;
  const C = PM.charKit(kit);
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s, {
    top: 0xf2e6d0, bottom: 0x3a4a5a, shoe: 0x3a342e,
    hair: 0x241a18, skin: 0xd9a070, style: 'short'
  });
  const { body, head, arms, legs, eyes } = p;

  C.apron(body, 0x8a2f28, { w: .34, h: .52, y: 1.0, bw: .22 });

  // Băng đô đỏ + đuôi buộc sau đầu.
  add(head, new T.TorusGeometry(.3, .022, 4, 18), 0xd9442f, [0, .35, 0], [Math.PI / 2, 0, 0]);
  [-.08, .08].forEach(z => tube(head, 0xd9442f, [-.25, .33, z], [-.43, .24, z], .014, .01));

  // Khăn lau vai.
  const towel = new T.Mesh(new T.BoxGeometry(.018, .3, .16), kit.cloth(0xf3eee0));
  towel.position.set(.08, 1.36, .27); towel.rotation.z = -.28; towel.castShadow = true; body.add(towel);

  // Bắp tay xắn, cổ tay.
  const tongArm = arms[0], fanArm = arms[1];
  tongArm.a.rotation.set(.12, 0, 1.18); tongArm.e.rotation.z = .22;
  fanArm.a.rotation.set(-.08, 0, .92); fanArm.e.rotation.z = .4;

  // Kẹp + xiên thịt trên tay phải.
  const tool = kit.group(tongArm.e, 0, -.36, 0);
  tool.rotation.z = .2;
  tube(tool, 0x2a2420, [0, 0, 0], [.29, .02, .02], .008, .006);
  tube(tool, 0x2a2420, [0, 0, 0], [.28, .03, -.03], .008, .006);
  tube(tool, 0xc9a06a, [-.02, .02, 0], [.35, .02, 0], .006, .006);
  for (let i = 0; i < 3; i++) {
    add(tool, new T.BoxGeometry(.055, .05, .055), 0x9a4a28, [.14 + i * .07, .02, 0], [0, i * .3, 0]);
  }

  // Quạt giấy phe phẩy than.
  const fan = C.fan(fanArm.e, 0xf3e6d2, { x: 0, y: -.35, z: 0, r: .2, yaw: Math.PI / 2 });
  fan.rotation.z = 1.05;

  onFrame(t => {
    const fanWave = Math.sin(t * 5.4);
    body.position.y = Math.abs(Math.sin(t * 2.6)) * .014;
    body.rotation.z = -.03 + Math.sin(t * 2.6) * .01;
    head.rotation.z = -.11 + Math.sin(t * .8) * .03;
    head.rotation.y = Math.sin(t * .55) * .18;
    tongArm.a.rotation.z = 1.18 + Math.sin(t * 1.6) * .05;
    tongArm.e.rotation.z = .22 + Math.sin(t * 2.8) * .3;
    tool.rotation.x = Math.sin(t * 2.8) * .18;
    fanArm.a.rotation.z = .92 + fanWave * .24;
    fanArm.e.rotation.z = .4 + fanWave * .14;
    blink(eyes, t, 1.6);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);
