/* 6. Ếch trên lá súng: phồng cổ họng, nhảy.
   PM.lilyPad(kit, x, z, r, turn) -> group · PM.lotus(kit, pad) · PM.frog(kit, {x, z, yaw, s, y}) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.lilyPad = function (kit, x, z, r, turn) {
  const { T, group, add, tube, scene } = kit;
  const g = group(scene, x, -.2, z); g.rotation.y = turn;
  [[r, 0xa5d66a, 0], [r * .88, 0x4f9a4a, .008]].forEach(([k, c, y]) => {
    const pad = add(g, new T.CircleGeometry(k, 18, .3, 5.75), c, [0, y, 0], [-Math.PI / 2, 0, 0]); pad.castShadow = false; pad.receiveShadow = true;
  });
  for (let i = 0; i < 5; i++) tube(g, 0x74b858, [0, .018, 0], [Math.cos(.9 + i * 1.15) * r * .75, .018, Math.sin(.9 + i * 1.15) * r * .75], .014, .004);
  return g;
};

// Hoa sen: 2 vòng cánh + nhị
PM.lotus = function (kit, pad) {
  const { cone, gem } = kit;
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 7; i++) {
    const a = i / 7 * 6.283 + ring * .45, k = ring ? .09 : .16;
    const petal = cone(pad, ring ? 0xffd3e4 : 0xf596bd, .08, .26, [Math.cos(a) * k, .08 + ring * .05, Math.sin(a) * k], [0, 0, 0], [1, 1, .45], 4);
    petal.rotation.order = 'YXZ'; petal.rotation.set(ring ? .4 : .85, Math.PI / 2 - a, 0);
  }
  gem(pad, 0xffd24a, [.07, .06, .07], [0, .15, 0]);
  return pad;
};

PM.frog = function (kit, o) {
  const { ball, gem, tube, group, eye, animal, blink, onFrame } = kit;
  const frog = animal(o.x, o.z, o.yaw, o.s, o.y);
  const G = 0x78c443, D = 0x55a035, W = 0xe9f2a8;
  ball(frog, G, [.3, .21, .27], [0, .22, 0], [0, 0, .25]);
  ball(frog, G, [.22, .15, .25], [.18, .33, 0]);
  const throat = ball(frog, W, [.15, .12, .18], [.24, .22, 0]);
  const eyes = [1, -1].map(side => {
    ball(frog, G, [.1, .1, .1], [.22, .47, side * .15]);
    const e = group(frog, .29, .49, side * .16);
    ball(e, 0xfff7d6, [.055, .068, .068]); ball(e, 0x201720, [.03, .04, .04], [.044, 0, 0]);
    ball(frog, D, [.24, .13, .11], [-.1, .14, side * .27], [0, side * .35, .3]);
    ball(frog, D, [.17, .035, .075], [.08, .045, side * .36]);
    tube(frog, D, [.2, .24, side * .2], [.31, .05, side * .23], .055, .035);
    ball(frog, D, [.09, .03, .07], [.35, .035, side * .24]);
    gem(frog, D, [.055, .03, .055], [-.08, .425, side * .1]);
    return e;
  });
  onFrame(t => {
    const puff = Math.max(0, Math.sin(t * 1.1)) * Math.abs(Math.sin(t * 7));
    throat.scale.set(.15 + puff * .06, .12 + puff * .07, .18 + puff * .05);
    const q = (t + 2) % 7.5;
    frog.position.y = o.y + (q < .6 ? Math.sin(q / .6 * Math.PI) * .45 : 0);
    blink(eyes, t, 2.4);
  });
  return frog;
};
})(typeof window !== 'undefined' ? window : globalThis);