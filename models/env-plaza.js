/* 13. Khu trung tâm chợ: quảng trường nhỏ, sân khấu đường phố, giàn đèn, loa, ghế.
   PM.plaza(kit, {x, z, yaw, s, text}) -> group (mặt trước +z, sân khấu ở -z). */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.plaza = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const W = o.w || 12, D = o.d || 9;
  const GOLD = 0xd7a84c, DARK = 0x3a2a24, RED = 0x8a2f28;

  // Sàn đá + đường dẫn
  E.box(root, W, .08, D, 0x5f5850, [0, .04, 0]);
  for (let i = 1; i < 10; i++) E.box(root, .035, .012, D - .2, 0x4a443e, [-W / 2 + i * W / 10, .085, 0]);
  for (let i = 1; i < 7; i++) E.box(root, W - .2, .012, .035, 0x4a443e, [0, .085, -D / 2 + i * D / 7]);
  const medal = new T.Mesh(new T.RingGeometry(1.15, 1.4, 8), kit.fur(GOLD));
  medal.rotation.x = -Math.PI / 2; medal.position.set(0, .09, 1.5); root.add(medal);
  const medal2 = new T.Mesh(new T.RingGeometry(.55, .62, 8), kit.fur(0xb6362e));
  medal2.rotation.x = -Math.PI / 2; medal2.position.set(0, .09, 1.5); root.add(medal2);

  // Sân khấu + bậc
  E.box(root, 6.3, .5, 3.1, 0x6a4a38, [0, .25, -2.6]);
  E.box(root, 6.5, .08, 3.25, 0x9a7448, [0, .53, -2.6]);
  for (let i = 0; i < 3; i++) {
    E.box(root, 3.4 - i * .45, .14, .38, 0x8d6744, [0, .07 + i * .13, -1.0 + i * .32]);
  }
  // Vách hậu + biển
  E.box(root, 6.3, 2.9, .18, RED, [0, 1.95, -4.06]);
  E.box(root, 6.5, .12, .3, GOLD, [0, 3.42, -4.06]);
  const signMap = E.signTexture(o.text || '夜市舞台', {
    w: 512, h: 192, fg: 0xffd27a, bg: 0x241318, sub: 'SÂN KHẤU ĐƯỜNG PHỐ', subColor: 0xf3e0b4
  });
  const sign = new T.Mesh(new T.PlaneGeometry(3.9, .82), new T.MeshBasicMaterial({ map: signMap, fog: false }));
  sign.position.set(0, 2.6, -3.95); root.add(sign);
  const signGlow = E.glowSprite(root, [0, 2.6, -3.85], 0xffa63a, 3.5, .38);
  [-1, 1].forEach(sx => E.box(root, .22, 2.9, .22, GOLD, [sx * 3.3, 1.95, -4.06]));

  // Giàn đèn hai bên + xà ngang
  [-3.65, 3.65].forEach(sx => {
    [-.18, .18].forEach(sz => E.box(root, .08, 4.5, .08, 0x5a5650, [sx, 2.25, -3.5 + sz]));
    for (let i = 0; i < 5; i++) E.box(root, .06, .06, .36, 0x5a5650, [sx, .7 + i * .8, -3.5], [0, 0, (i % 2 ? 1 : -1) * .5]);
    E.redLantern(root, [sx, 3.15, -3.5], .55, {});
  });
  E.box(root, 7.4, .1, .1, 0x5a5650, [0, 4.5, -3.5]);
  E.box(root, 7.4, .08, .08, 0x5a5650, [0, 4.3, -3.5]);

  // Đèn sân khấu
  const spot = new T.SpotLight(0xffd8a0, 1.1, 16, Math.PI / 6.5, .55, 1.2);
  spot.position.set(0, 4.35, -3.4);
  spot.target.position.set(0, .6, -2.2);
  root.add(spot); root.add(spot.target);
  for (let i = 0; i < 4; i++) {
    const x = -2.3 + i * 1.55;
    const head = kit.group(root, x, 4.28, -3.45);
    head.rotation.x = .42;
    E.cyl(head, .1, .14, .26, 0x2a2624, [0, 0, 0], null, 8);
    const lens = new T.Mesh(new T.CircleGeometry(.09, 8), new T.MeshBasicMaterial({ color: 0xffd48a }));
    lens.position.y = -.14; lens.rotation.x = Math.PI / 2; head.add(lens);
    E.glowSprite(head, [0, -.2, 0], 0xffd48a, .8, .55);
    const beam = new T.Mesh(new T.ConeGeometry(.42, 2.6, 8, 1, true), new T.MeshBasicMaterial({
      color: 0xffd8a0, transparent: true, opacity: .045, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending
    }));
    beam.position.set(x, 3.0, -3.25); root.add(beam);
  }

  // Dây bóng đèn ngang sân khấu + trước quảng trường
  E.bulbString(root, [-5.4, 4.05, -1.1], [5.4, 4.05, -1.1], 16, .42, 0xffd88a);
  E.bulbString(root, [-5.4, 3.5, 1.6], [5.4, 3.5, 1.6], 14, .5, 0xffb45a);

  // Loa hai bên
  [-3.0, 3.0].forEach(sx => {
    E.box(root, .5, .72, .46, 0x2a2420, [sx, 1.55, -1.55]);
    E.cyl(root, .16, .16, .04, 0x141010, [sx, 1.55, -1.3], [Math.PI / 2, 0, 0], 12);
    E.box(root, .08, .5, .08, 0x3a3430, [sx, .25, -1.55]);
    E.box(root, .6, .08, .55, 0x3a3430, [sx, .04, -1.55]);
  });

  // Ghế gỗ trước sân khấu
  [-1, 1].forEach(sx => {
    const bx = sx * 2.4, bz = 1.2;
    E.box(root, 2.2, .1, .42, 0x8a6a45, [bx, .46, bz]);
    E.box(root, 2.2, .5, .08, 0x8a6a45, [bx, .73, bz + .2]);
    [-.85, .85].forEach(lx => E.box(root, .08, .42, .34, 0x4a3a2a, [bx + lx, .21, bz]));
  });

  // Đèn lồng lớn hai góc + đèn nền
  E.redLantern(root, [-W / 2 + .5, 3.2, 2.8], .95, { light: true, power: .65, range: 9 });
  E.redLantern(root, [W / 2 - .5, 3.2, 2.8], .95, {});
  const lamp = new T.PointLight(0xffb060, .7, 13, 1.6);
  lamp.position.set(0, 3.2, .8); root.add(lamp);

  onFrame(t => {
    signGlow.material.opacity = .3 + Math.sin(t * 2.3) * .06 + Math.sin(t * 7.1) * .03;
    lamp.intensity = .65 + Math.sin(t * 4.3) * .05;
    spot.intensity = 1.0 + Math.sin(t * 6.1) * .08;
  });
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
