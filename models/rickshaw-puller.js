/* Người kéo xe: nón lá, áo xắn tay, giữ hai càng xe kéo phía sau.
   PM.rickshawPuller(kit, {x, z, yaw, s}) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.rickshawPuller = function (kit, o) {
  const { T, add, ball, gem, tube, thin, blink, onFrame } = kit;
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s, {
    top: 0x4a6a8a, bottom: 0x3a4030, shoe: 0x3a342e,
    hair: 0x241a18, skin: 0xd9a070, style: 'short'
  });
  const { root, body, head, arms, legs, eyes } = p;

  PM.nonLa(kit, head, .61, .14);
  const towel = new T.Mesh(new T.BoxGeometry(.018, .28, .14), kit.cloth(0xf3eee0));
  towel.position.set(.06, 1.36, -.27); towel.rotation.z = .25; towel.castShadow = true; body.add(towel);

  // Hai tay nắm càng xe phía sau.
  arms.forEach(m => {
    m.a.rotation.set(-m.side * .12, 0, -.96);
    m.e.rotation.z = -.15;
  });
  body.rotation.z = -.09;

  // Xe kéo: bánh, thùng ngồi, càng, mui vòm.
  const P = 0x8a2f28, G = 0xd7a84c, W = 0x6f4a34, TIRE = 0x2a2420;
  [-.66, .66].forEach(z => {
    const wheel = kit.group(root, -1.06, .4, z);
    add(wheel, new T.TorusGeometry(.37, .045, 6, 18), TIRE, [0, 0, 0]);
    for (let i = 0; i < 8; i++) {
      const sp = new T.Mesh(new T.BoxGeometry(.66, .022, .02), kit.fur(0xc9a24a));
      sp.rotation.z = i * Math.PI / 8; wheel.add(sp);
    }
    add(wheel, new T.CylinderGeometry(.07, .07, .1, 10), 0x8a6a45, [0, 0, 0], [Math.PI / 2, 0, 0]);
  });

  add(root, new T.BoxGeometry(.78, .12, .86), W, [-1.06, .74, 0]);
  add(root, new T.BoxGeometry(.12, .5, .86), W, [-1.4, .98, 0]);
  thin(root, new T.PlaneGeometry(.7, .62), P, [-1.46, .99, 0], [0, Math.PI / 2, 0]);
  add(root, new T.BoxGeometry(.4, .08, .7), 0x5a4030, [-.74, .36, 0]);
  [-1.38, -1.06, -.72].forEach(x => {
    [-.45, .45].forEach(z => tube(root, 0x6a4a32, [x, .78, z], [x, 1.36, z], .018, .016));
  });

  // Mui vòm nửa trụ dọc theo thân xe.
  const roof = new T.Mesh(new T.CylinderGeometry(.6, .6, 1.42, 12, 1, true, 0, Math.PI), kit.cloth(P));
  roof.rotation.z = Math.PI / 2; roof.position.set(-1.05, 1.37, 0); roof.castShadow = true; root.add(roof);
  [-.6, .6].forEach(z => add(root, new T.BoxGeometry(1.44, .035, .035), G, [-1.05, 1.37, z]));
  for (let i = 0; i < 7; i++) {
    const z = -.6 + i * .2;
    const fringe = new T.Mesh(new T.PlaneGeometry(.06, .16), kit.cloth(0xe8c27a));
    fringe.position.set(-.34, 1.36, z); fringe.rotation.y = Math.PI / 2; root.add(fringe);
  }
  [-.52, .52].forEach(z => {
    ball(root, 0xa8322a, [.09, .1, .09], [-.38, 1.47, z]);
    add(root, new T.CylinderGeometry(.05, .05, .025, 8), G, [-.38, 1.57, z]);
  });

  // Càng xe nối từ thùng tới hai tay.
  [-1, 1].forEach(side => {
    tube(root, 0x6a4a32, [-.72, .7, side * .52], [-.32, .97, side * .3], .03, .026);
    add(root, new T.CylinderGeometry(.04, .04, .12, 8), 0x3a2a24, [-.34, .96, side * .3], [0, 0, Math.PI / 2]);
  });

  // Bánh xe nhích nhẹ như chờ khách.
  onFrame(t => {
    body.position.y = Math.sin(t * 1.2) * .008;
    body.rotation.z = -.09 + Math.sin(t * .9) * .012;
    head.rotation.z = .04 + Math.sin(t * .6) * .04;
    head.rotation.y = Math.sin(t * .35) * .2;
    roof.rotation.x = Math.sin(t * .8) * .008;
    blink(eyes, t, .6);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);
