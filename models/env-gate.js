/* 1. Cổng chợ đêm kiểu paifang: 4 cột, 3 tầng mái, biển chữ Hán, đèn lồng đỏ.
   PM.envGate(kit, {x, z, yaw, s, text}) -> group (mặt trước +z, rộng theo x). */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.envGate = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const RED = 0xa8322a, DARK = 0x74231f, TILE = 0x2f5a52, GOLD = 0xd7a84c, STONE = 0x8d8578;

  // Bậc thềm
  E.box(root, 2.5, .12, 1.5, STONE, [0, .06, .85]);
  E.box(root, 2.2, .12, 1.2, STONE, [0, .18, .8]);
  E.box(root, 1.9, .12, .9, STONE, [0, .3, .75]);

  // Bốn cột + chân đá
  [-3.05, -1.15, 1.15, 3.05].forEach(x => {
    E.box(root, .52, .38, .64, STONE, [x, .19, 0]);
    E.box(root, .34, 2.7, .34, RED, [x, 1.73, 0]);
    E.box(root, .42, .12, .42, GOLD, [x, 2.98, 0]);
  });

  // Xà ngang + biển trung tâm
  E.box(root, 7.1, .3, .52, RED, [0, 3.1, 0]);
  E.box(root, 5.9, .24, .44, DARK, [0, 3.5, 0]);
  E.box(root, 2.15, .74, .14, 0x24161a, [0, 3.28, .28]);
  E.box(root, 2.3, .06, .18, GOLD, [0, 3.68, .29]);
  E.box(root, 2.3, .06, .18, GOLD, [0, 2.88, .29]);

  const plaqueMap = E.signTexture(o.text || '夜市', { w: 512, h: 192, fg: 0xffd27a, bg: 0x241318, accent: 0xb13a2c });
  const plaque = new T.Mesh(new T.PlaneGeometry(1.95, .58), new T.MeshBasicMaterial({ map: plaqueMap, fog: false }));
  plaque.position.set(0, 3.28, .36); root.add(plaque);
  const plaqueGlow = E.glowSprite(root, [0, 3.28, .45], 0xff9a3c, 2.4, .35);

  // Biển dọc hai cột ngoài
  [['食', -3.05], ['玩', 3.05]].forEach(([txt, x]) => {
    const b = E.box(root, .44, 1.35, .12, 0x241318, [x, 2.15, .25]);
    const map = E.signTexture(txt, { vertical: true, w: 192, h: 512, fg: 0xffc966, bg: 0x241318 });
    const p = new T.Mesh(new T.PlaneGeometry(.36, 1.14), new T.MeshBasicMaterial({ map: map, fog: false }));
    p.position.set(x, 2.15, .32); root.add(p);
    b.castShadow = false;
  });

  // Mái 2 vạt, sống mái theo x, thêm đầu đao vàng.
  function roof(x, y, w, d, rise) {
    const g = kit.group(root, x, y, 0);
    const len = Math.hypot(d / 2, rise), ang = Math.atan2(rise, d / 2);
    [1, -1].forEach(side => {
      const m = new T.Mesh(new T.BoxGeometry(w, .09, len), kit.fur(TILE));
      m.position.set(0, rise / 2, side * d / 4);
      m.rotation.x = side * ang; m.castShadow = true; m.receiveShadow = true; g.add(m);
      // Gờ mái giấy
      for (let i = 0; i < 4; i++) {
        const t = (i + .5) / 4;
        const r = new T.Mesh(new T.BoxGeometry(w + .08, .035, .07), kit.fur(0x4a7a6f));
        r.position.set(0, rise * (1 - t) + .04, side * d / 2 * t);
        r.rotation.x = side * ang; g.add(r);
      }
    });
    E.box(g, w + .34, .1, .2, GOLD, [0, rise, 0]);
    [-1, 1].forEach(side => {
      E.box(g, .12, .28, .12, GOLD, [side * (w / 2 + .1), rise + .06, 0]);
      const tip = new T.Mesh(new T.ConeGeometry(.07, .25, 4), kit.fur(GOLD));
      tip.position.set(side * (w / 2 + .1), rise + .27, 0); g.add(tip);
    });
    // Đầu đao vểnh ở 4 góc
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const e = new T.Mesh(new T.BoxGeometry(.42, .07, .07), kit.fur(GOLD));
      e.position.set(sx * (w / 2 - .08), .04, sz * (d / 2 - .05));
      e.rotation.z = -sx * .42; e.rotation.x = -sz * .25; g.add(e);
    });
    return g;
  }
  roof(0, 3.5, 3.2, 2.0, .58);
  roof(-2.35, 3.12, 1.75, 1.65, .42);
  roof(2.35, 3.12, 1.75, 1.65, .42);
  roof(0, 4.06, 1.75, 1.25, .36);

  // Đèn lồng dưới hiên + đèn trung tâm
  E.redLantern(root, [-2.35, 2.72, .72], .9, { light: true, power: .85, range: 8 });
  E.redLantern(root, [2.35, 2.72, .72], .8, {});
  E.redLantern(root, [-2.35, 2.72, -.72], .65, {});
  E.redLantern(root, [2.35, 2.72, -.72], .65, {});
  E.redLantern(root, [0, 2.55, .5], .55, {});

  const lamp = new T.PointLight(0xffb060, .55, 10, 1.7);
  lamp.position.set(0, 3, .6); root.add(lamp);

  onFrame(t => {
    plaqueGlow.material.opacity = .3 + Math.sin(t * 2.2) * .05 + Math.sin(t * 5.1) * .03;
    lamp.intensity = .55 + Math.sin(t * 3.3) * .04;
  });
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
