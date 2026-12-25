/* Khách hàng: đi dạo, đứng xem hàng, ăn uống. Tư thế + đạo cụ đổi theo kind.
   PM.shopper(kit, {x, z, yaw, s, kind: 'walk'|'browse'|'eat', amp, speed}) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.shopper = function (kit, o) {
  o = o || {};
  const { T, add, ball, tube, thin, blink, onFrame, smooth, groundY } = kit;
  const C = PM.charKit(kit);
  const kind = o.kind || 'walk';
  const CFG = {
    walk: { top: 0x6f8fb8, bottom: 0x3a3a44, shoe: 0xf3eee0, hair: 0x2a1e1a, style: 'short', skin: 0xf1c49a },
    browse: { top: 0xe0c06a, bottom: 0x4a5a6a, shoe: 0x2f2a28, hair: 0x4a2f24, style: 'tails', skin: 0xf6c9a2 },
    eat: { top: 0xd97a5a, bottom: 0x2f3a4a, shoe: 0x3a342e, hair: 0x241a18, style: 'short', skin: 0xd9a070 }
  };
  const cfg = Object.assign({}, CFG[kind] || CFG.walk);
  ['top', 'bottom', 'shoe', 'hair', 'skin', 'style'].forEach(k => { if (o[k] != null) cfg[k] = o[k]; });
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s, cfg);
  const { root, body, head, arms, legs, eyes } = p;

  if (kind === 'walk') {
    C.bag(body, 0x8a5a3a, 'satchel');
    const amp = o.amp != null ? o.amp : 1.2, speed = o.speed || .32;
    onFrame(t => {
      const w = t * speed;
      root.position.x = o.x + Math.sin(w) * amp;
      root.position.y = groundY(root.position.x, o.z) - .04;
      const pace = Math.cos(w), turn = smooth(-.25, .25, pace);
      root.rotation.y = o.yaw + turn * Math.PI;
      const step = Math.sin(t * 4) * .34 * Math.min(1, Math.abs(pace) * 2.2);
      legs.forEach((l, i) => {
        const d = i ? 1 : -1;
        l.h.rotation.z = step * d;
        l.k.rotation.z = -Math.max(0, -Math.cos(t * 4) * d) * .4;
      });
      arms.forEach((m, i) => { m.a.rotation.z = (i ? -1 : 1) * step * .55; });
      body.position.y = Math.abs(Math.cos(t * 4)) * .028 * Math.min(1, Math.abs(pace) * 2);
      head.rotation.y = Math.sin(t * .5) * .18;
      blink(eyes, t, .5);
    });
  } else if (kind === 'browse') {
    C.bag(body, 0x6f4a34, 'satchel');
    body.rotation.z = -.06;
    arms[1].a.rotation.z = .25;
    arms[0].a.rotation.set(-.1, 0, 1.18); arms[0].e.rotation.z = .35;
    onFrame(t => {
      const look = Math.sin(t * .55);
      head.rotation.y = .18 + look * .4;
      head.rotation.x = Math.sin(t * .8) * .1;
      arms[0].a.rotation.z = 1.18 + Math.sin(t * 1.2) * .05;
      arms[0].e.rotation.z = .35 + Math.sin(t * 1.2 + .8) * .12;
      arms[1].a.rotation.z = .25 + Math.sin(t * .9) * .03;
      body.position.y = Math.abs(Math.sin(t * 1.4)) * .012;
      blink(eyes, t, 1.4);
    });
  } else {
    // Ăn uống: bát trên tay trái, đũa trên tay phải, hơi nóng bốc lên.
    const bowl = C.bowl(body, { x: .39, y: 1.04, z: .05 });
    arms[1].a.rotation.set(-.15, 0, .85); arms[1].e.rotation.z = .42;
    arms[0].a.rotation.set(.05, 0, 1.05); arms[0].e.rotation.z = .55;
    const sticks = kit.group(arms[0].e, 0, -.37, 0);
    [0, .025].forEach(z => tube(sticks, 0x8a5a3a, [-.02, 0, z], [.27, .06, z + .02], .006, .004));

    const steam = [];
    for (let i = 0; i < 3; i++) {
      const m = new T.Mesh(new T.PlaneGeometry(.035, .07), new T.MeshBasicMaterial({
        color: 0xfff6e8, transparent: true, opacity: .0, depthWrite: false, side: T.DoubleSide
      }));
      m.position.set(.31 + (i - 1) * .04, 1.16, .05 + (i % 2 ? .03 : -.03));
      body.add(m); steam.push(m);
    }
    onFrame(t => {
      const q = (t % 3.4) / 3.4;
      const toMouth = smooth(.18, .42, q) * (1 - smooth(.58, .82, q));
      arms[0].a.rotation.z = 1.05 + toMouth * .22;
      arms[0].a.rotation.x = .05 - toMouth * .18;
      arms[0].e.rotation.z = .55 + toMouth * .3;
      head.rotation.x = toMouth * .16 + Math.sin(t * .6) * .02;
      head.rotation.y = Math.sin(t * .4) * .12;
      body.position.y = Math.sin(t * 1.3) * .008;
      for (let i = 0; i < steam.length; i++) {
        const s = steam[i], ph = (t * .7 + i * .33) % 1;
        s.position.y = 1.16 + ph * .34;
        s.position.x = .31 + (i - 1) * .04 + Math.sin((ph + i) * 6) * .015;
        s.material.opacity = .28 * (1 - ph);
        s.scale.setScalar(.7 + ph * .7);
      }
      blink(eyes, t, 2.4);
    });
  }
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);
