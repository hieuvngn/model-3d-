/* 11. Ngõ hẻm nhỏ: tường hẹp, cửa tối, ống nước, điều hoà, đồ phơi, đèn cuối ngõ.
   PM.alley(kit, {x, z, yaw, s, w, d, h}) -> group (miệng ngõ +z, cuối ngõ -z). */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.alley = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const w = o.w || 2.8, d = o.d || 6.4, h = o.h || 4.4;
  const half = w / 2, wallT = .32;
  const WALL = 0x6a5a4e, STAIN = 0x55483f, DARK = 0x2a2420;

  // Sàn bê tông, rãnh giữa, vũng nước
  E.box(root, w + .7, .1, d, 0x5a544c, [0, -.02, 0]);
  E.box(root, .24, .035, d - .2, 0x2f2a26, [0, .045, 0]);
  for (let i = 0; i < 4; i++) {
    E.box(root, .28, .012, .06, 0x4a443e, [0, .065, -d / 2 + 1 + i * (d - 2) / 3]);
  }
  const puddle = new T.Mesh(new T.CircleGeometry(.55, 10), new T.MeshPhongMaterial({
    color: 0x1e2a32, specular: 0x8fa2c0, shininess: 90, transparent: true, opacity: .72
  }));
  puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.7, .8, 1);
  puddle.position.set(.2, .07, -d * .18); root.add(puddle);

  // Hai bức tường
  [-1, 1].forEach(s => {
    const x = s * (half + wallT / 2);
    E.box(root, wallT, h, d, WALL, [x, h / 2, 0]);
    E.box(root, wallT + .06, .18, d, 0x8a8076, [x, h + .09, 0]);
    for (let i = 0; i < 4; i++) {
      E.box(root, .02, .08 + (i % 2) * .15, d * .8, STAIN, [x - s * (wallT / 2 + .01), .5 + i * .75, 0]);
    }
    // Cửa sắt + bậc
    for (let i = 0; i < 2; i++) {
      const z = (i ? 1 : -1) * d * .2 + i * .4;
      E.box(root, .05, 1.75, .9, DARK, [s * (half - .015), .9, z]);
      E.box(root, .06, .08, 1.0, 0x8d8578, [s * (half - .02), .04, z]);
      E.box(root, .04, .06, .04, 0xd7a84c, [s * (half - .07), 1.05, z - .3]);
      for (let j = 0; j < 3; j++) E.box(root, .03, 1.5, .04, 0x3a2f28, [s * (half - .045), .9, z - .28 + j * .28]);
    }
    // Cửa sổ sáng
    const win = new T.Mesh(new T.PlaneGeometry(.55, .45), new T.MeshBasicMaterial({ color: 0xffc36a, fog: false }));
    win.position.set(s * (half - .015), 2.5, -d * .08);
    win.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; root.add(win);
    E.box(root, .05, .05, .62, 0x3a2a22, [s * (half - .055), 2.76, -d * .08]);
    E.box(root, .05, .05, .62, 0x3a2a22, [s * (half - .055), 2.24, -d * .08]);
    E.box(root, .05, .55, .05, 0x3a2a22, [s * (half - .055), 2.5, -d * .08 - .3]);
    E.box(root, .05, .55, .05, 0x3a2a22, [s * (half - .055), 2.5, -d * .08 + .3]);
    E.glowSprite(root, [s * (half - .06), 2.5, -d * .08], 0xffb45a, .9, .35);

    // Ống nước + giá đỡ
    [d * .28, -d * .34].forEach((z, i) => {
      E.cyl(root, .045, .045, h - .3, 0x5a5650, [s * (half - .11), (h - .3) / 2, z], null, 6);
      E.box(root, .16, .05, .05, 0x3a3430, [s * (half - .17), 1.2 + i * 1.4, z]);
    });
    // Điều hoà + dàn nóng
    const ac = E.box(root, .62, .4, .3, 0x9a948a, [s * (half - .2), 3.1, d * .3]);
    for (let i = 0; i < 5; i++) E.box(root, .5, .02, .02, 0x6a655e, [s * (half - .2), 2.98 + i * .055, d * .3 - s * .14]);
    E.cyl(root, .015, .015, 1.1, 0x3a3430, [s * (half - .18), 2.4, d * .3 + .12], null, 4);
    ac.castShadow = true;
  });

  // Dây điện ngang + đồ phơi
  for (let i = 0; i < 3; i++) {
    E.wire(root, [-half, 3.7 + i * .18, -d * .4 + i * .9], [half, 3.65 + i * .18, -d * .4 + i * .9 + .25], .24, 0x1a1418, .01, .02);
  }
  const laundry = kit.group(root, 0, 3.2, d * .06);
  E.wire(laundry, [-half, .12, 0], [half, .08, .2], .1, 0x8a7a5a, .008, 0);
  const clothes = [0xc46a6a, 0x6f8fb8, 0xe0c06a, 0xe8e1d1];
  for (let i = 0; i < 4; i++) {
    const c = new T.Mesh(new T.BoxGeometry(.34, .48, .035), kit.cloth(clothes[i]));
    c.position.set(-half + .45 + i * .55, .12, .1 + (i % 2) * .05);
    c.rotation.z = (i % 2 ? 1 : -1) * .04; c.castShadow = true; laundry.add(c);
  }
  onFrame(t => { laundry.rotation.z = Math.sin(t * .9) * .02; });

  // Cửa cuối ngõ + đèn lồng
  E.box(root, w + wallT * 2, h, .3, 0x4a3a32, [0, h / 2, -d / 2 + .1]);
  E.box(root, 1.1, 2.0, .08, 0x1a1414, [0, 1.0, -d / 2 + .28]);
  E.box(root, 1.3, .1, .1, 0x8a6a45, [0, 2.1, -d / 2 + .3]);
  E.redLantern(root, [0, 2.65, -d / 2 + .5], .72, { light: true, power: .7, range: 6 });
  E.redLantern(root, [-half + .35, 3.0, d * .18], .48, {});

  // Biển ngõ + đèn tường
  const signMap = E.signTexture('小巷', { vertical: true, w: 192, h: 512, fg: 0xffc966, bg: 0x241318 });
  const sign = new T.Mesh(new T.PlaneGeometry(.34, .95), new T.MeshBasicMaterial({ map: signMap, fog: false }));
  sign.position.set(half + .18, 2.55, d / 2 + .03); root.add(sign);
  E.box(root, .42, 1.08, .1, 0x241318, [half + .18, 2.55, d / 2 - .03]);
  E.box(root, .06, .06, .3, 0x3a2f28, [half + .05, 2.55, d / 2 - .14]);
  const lampPivot = kit.group(root, -half + .2, 2.35, d * .32);
  E.cyl(lampPivot, .06, .09, .18, 0x3a3430, [0, -.08, 0], null, 6);
  const lamp = new T.Mesh(new T.SphereGeometry(.07, 6, 5), E.bulbMat(0xffd48a));
  lamp.position.y = -.2; lampPivot.add(lamp);
  E.glowSprite(lampPivot, [0, -.2, 0], 0xffb45a, 1.0, .5);
  onFrame(t => { lampPivot.rotation.z = Math.sin(t * 1.1) * .05; });

  // Thùng rác/túi giấy ở góc
  E.cyl(root, .22, .2, .5, 0x3a4a3a, [half - .3, .3, -d * .38], null, 10);
  kit.ball(root, 0xd9d2c2, [.09, .09, .09], [half - .18, .56, -d * .36], [0, 1, 0]);
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
