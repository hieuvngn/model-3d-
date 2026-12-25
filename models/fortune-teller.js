/* Thầy bói: ngồi sau bàn, gieo quẻ tre, cầu quả cầu pha lê phát sáng.
   PM.fortuneTeller(kit, {x, z, yaw, s}) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.fortuneTeller = function (kit, o) {
  const { T, add, ball, gem, tube, thin, blink, onFrame } = kit;
  const C = PM.charKit(kit);
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s, {
    top: 0x5b4a7a, bottom: 0x3a3238, shoe: 0x2f2622,
    hair: 0xe9e6ee, skin: 0xe8b98e, style: 'old'
  });
  const { root, body, head, arms, legs, eyes } = p;

  C.stool(root, { x: 0, y: 0, z: 0, h: .44, color: 0x5a4030 });
  body.position.y = -.2;
  body.rotation.z = -.05;
  legs.forEach(l => { l.h.rotation.z = 1.52; l.k.rotation.z = -1.3; });
  C.glasses(head, 0xd7a84c);
  ball(head, 0xe9e6ee, [.12, .1, .1], [-.31, .3, 0]);

  // Bàn gấp + khăn đỏ.
  const table = kit.group(root, .68, 0, 0);
  add(table, new T.BoxGeometry(.6, .06, .92), 0x6f4a34, [0, .74, 0]);
  [[-.22, -.36], [-.22, .36], [.22, -.36], [.22, .36]].forEach(([x, z]) =>
    tube(table, 0x4a2f24, [x, .02, z], [x * .8, .71, z], .022, .018));
  thin(table, new T.PlaneGeometry(.92, .42), 0x6a2f28, [.32, .52, 0], [0, Math.PI / 2, 0]);
  add(table, new T.BoxGeometry(.02, .05, .96), 0xd7a84c, [.33, .32, 0]);
  add(table, new T.BoxGeometry(.56, .02, .86), 0x8a2f28, [0, .775, 0]);

  // Ống quẻ tre + 12 quẻ.
  const cup = kit.group(table, .02, .78, -.24);
  add(cup, new T.CylinderGeometry(.075, .065, .18, 10), 0x8a6a45, [0, .09, 0]);
  add(cup, new T.TorusGeometry(.075, .012, 4, 12), 0xd7a84c, [0, .18, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) {
    const a = i * .52;
    const stick = new T.Mesh(new T.BoxGeometry(.012, .3 + (i % 3) * .04, .018), kit.fur(i % 4 ? 0xc7a86a : 0xd9b07a));
    stick.position.set(Math.cos(a) * .035, .22 + (i % 3) * .02, Math.sin(a) * .035);
    stick.rotation.z = Math.cos(a) * .16; stick.rotation.x = Math.sin(a) * .16; stick.castShadow = true;
    cup.add(stick);
  }

  // Quả cầu pha lê + quầng.
  add(table, new T.CylinderGeometry(.09, .11, .05, 10), 0x4a3a32, [.02, .8, .18]);
  const crystal = new T.Mesh(new T.SphereGeometry(.12, 14, 10), kit.mat(0xa8e0ff, {
    transparent: true, opacity: .72, specular: 0xffffff, shininess: 100
  }));
  crystal.position.set(.02, .93, .18); crystal.castShadow = true; table.add(crystal);
  gem(table, 0xd8f4ff, [.075, .075, .075], [.02, .93, .18]);
  const glow = C.glow(table, [.02, .93, .18], 0x9fd8ff, .8, .32);

  // Thẻ quẻ dựng trên bàn, chữ là các vạch âm dương.
  const sign = kit.group(table, .18, .79, -.34);
  sign.rotation.y = -.12;
  add(sign, new T.BoxGeometry(.035, .5, .38), 0x241a18, [0, .25, 0]);
  add(sign, new T.BoxGeometry(.02, .54, .42), 0xd7a84c, [-.005, .25, 0]);
  [[.08, false], [.15, true], [.22, false], [.3, true], [.37, false]].forEach(([y, broken]) => {
    if (!broken) add(sign, new T.BoxGeometry(.05, .025, .28), 0xf0c85a, [.03, y, 0]);
    else {
      add(sign, new T.BoxGeometry(.05, .025, .11), 0xf0c85a, [.03, y, .085]);
      add(sign, new T.BoxGeometry(.05, .025, .11), 0xf0c85a, [.03, y, -.085]);
    }
  });
  add(table, new T.CylinderGeometry(.006, .008, .28, 5), 0x7a5a3a, [.16, .91, .36]);
  const ember = C.glow(table, [.16, 1.05, .36], 0xff9a3c, .22, .5);

  arms[0].a.rotation.set(-.3, 0, 1.25); arms[0].e.rotation.z = .65;
  arms[1].a.rotation.set(.25, 0, 1.15); arms[1].e.rotation.z = .55;

  onFrame(t => {
    body.position.y = -.2 + Math.sin(t * 1.1) * .008;
    head.rotation.z = -.07 + Math.sin(t * .38) * .05;
    head.rotation.y = Math.sin(t * .3) * .22;
    arms[0].a.rotation.x = -.3 + Math.sin(t * .8) * .16;
    arms[1].a.rotation.x = .25 - Math.sin(t * .8) * .16;
    arms[0].e.rotation.z = .65 + Math.sin(t * .8 + .9) * .09;
    arms[1].e.rotation.z = .55 + Math.sin(t * .8) * .09;
    const pulse = 1 + Math.sin(t * 2.3) * .035;
    crystal.scale.setScalar(pulse);
    glow.material.opacity = .28 + Math.sin(t * 2.3) * .1;
    ember.material.opacity = .38 + Math.sin(t * 7.1) * .14;
    blink(eyes, t, 1.7);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);
