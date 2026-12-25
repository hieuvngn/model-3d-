/* 9. Mái che/bạt che nắng mưa đứng độc lập.
   PM.awning(kit, {x, z, yaw, s, w, d, h, kind, c1, c2}) -> group. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.awning = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const w = o.w || 3.6, d = o.d || 2.8, h = o.h || 2.7;
  const kind = o.kind || 'stripe';
  const sets = {
    stripe: { c1: 0xb6362e, c2: 0xf0dfbd, sheet: 0xd9cfb8 },
    tarp: { c1: 0x3a6d5a, c2: 0x4a8a72, sheet: 0x3a6d5a },
    plain: { c1: 0x8a6a45, c2: 0xd9c8a8, sheet: 0xb09a78 }
  };
  const S = sets[kind] || sets.stripe;
  const c1 = o.c1 != null ? o.c1 : S.c1, c2 = o.c2 != null ? o.c2 : S.c2;

  // Bốn cột + chân đế
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const x = sx * (w / 2 - .12), z = sz * (d / 2 - .12);
    E.box(root, .09, h, .09, 0x7a5636, [x, h / 2, z]);
    E.box(root, .24, .08, .24, 0x4a3a2a, [x, .04, z]);
    // Dây néo
    E.wire(root, [x, h - .15, z], [x + sx * .65, .02, z + sz * .65], .04, 0x8a7a5a, .008, 0);
    E.box(root, .12, .06, .12, 0x3a2f24, [x + sx * .65, .03, z + sz * .65]);
  });
  E.awning(root, { w: w, d: d, y: h, c1: c1, c2: c2, n: kind === 'plain' ? 1 : 6, tilt: .2, fringe: kind === 'tarp' ? 0x2f5a4a : 0xd7a84c });

  // Bạt quây phía sau / hông chỉ khi bật o.walls
  if (o.walls) {
    const back = new T.Mesh(new T.BoxGeometry(w - .1, h * .62, .035), kit.cloth(S.sheet));
    back.position.set(0, h * .45, -d / 2 + .08); back.castShadow = true; root.add(back);
    for (let i = 0; i < 4; i++) {
      E.box(root, w - .1, .025, .04, 0x3a2f28, [0, .45 + i * h * .14, -d / 2 + .06]);
    }
    const cloth = new T.Mesh(new T.BoxGeometry(.035, h * .58, d - .2), kit.cloth(S.sheet));
    cloth.position.set(w / 2 - .22, h * .44, 0); cloth.castShadow = true; root.add(cloth);
  }

  // Bóng đèn giấy treo giữa
  const pivot = kit.group(root, 0, h - .18, 0);
  E.cyl(pivot, .008, .008, .3, 0x241b18, [0, -.15, 0], null, 4);
  const bulb = new T.Mesh(new T.SphereGeometry(.07, 6, 5), E.bulbMat(0xffd88a));
  bulb.position.y = -.34; pivot.add(bulb);
  E.glowSprite(pivot, [0, -.34, 0], 0xffb45a, 1.1, .5);
  onFrame(t => { pivot.rotation.z = Math.sin(t * 1.25) * .05; });
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
