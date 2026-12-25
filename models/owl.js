/* 5. Cú đậu trên gốc cây, quay đầu và chớp mắt. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.owl = function (kit, o) {
  const { T, ball, gem, cone, tube, group, add, eye, animal, blink, onFrame } = kit;
  const owl = animal(o.x, o.z, o.yaw, o.s, o.y);
  const C = 0x8a5f46, D = 0x634130, W = 0xf3dfba;
  add(owl, new T.CylinderGeometry(.3, .42, .95, 8), 0x6b4130, [0, .45, 0]);
  add(owl, new T.CylinderGeometry(.27, .27, .05, 8), 0xe0bd87, [0, .94, 0]);
  add(owl, new T.TorusGeometry(.15, .014, 4, 10), 0xb08455, [0, .968, 0], [Math.PI / 2, 0, 0]);
  tube(owl, 0x6b4130, [-.1, .55, -.2], [-.2, .85, -.65], .1, .05);
  ball(owl, C, [.34, .43, .36], [0, 1.38, 0]);
  ball(owl, W, [.2, .34, .27], [.18, 1.32, 0]);
  [[1.45, -.09], [1.45, .09], [1.32, -.16], [1.32, 0], [1.32, .16], [1.19, -.09], [1.19, .09]]
    .forEach(([y, z]) => cone(owl, 0xc99a69, .055, .1, [.375 - Math.abs(z) * .22, y, z], [Math.PI, 0, 0], [.5, 1, 1], 4));
  const wings = [1, -1].map(side => ball(owl, D, [.24, .34, .09], [-.05, 1.36, side * .34], [side * -.12, 0, .22]));
  [1, -1].forEach(side => ball(owl, 0xf0a437, [.13, .05, .07], [.17, .98, side * .13]));
  cone(owl, D, .14, .34, [-.28, 1.07, 0], [0, 0, 2.5], [.5, 1, 1.4], 4);
  const head = group(owl, .02, 1.86, 0);
  ball(head, C, [.33, .3, .39]);
  const eyes = [1, -1].map(side => {
    ball(head, W, [.1, .18, .18], [.25, .01, side * .155]);
    const e = group(head, .345, .03, side * .15);
    ball(e, 0xffc93c, [.045, .11, .11]); ball(e, 0x201720, [.035, .065, .065], [.026, 0, 0]);
    ball(e, 0xffffff, [.012, .022, .022], [.058, .028, .02]);
    const ear = cone(head, D, .09, .27, [-.02, .3, side * .24], [side * .5, 0, 0], [1, 1, 1], 4);
    ear.rotation.z = .12;
    return e;
  });
  cone(head, 0xf0a437, .06, .15, [.37, -.09, 0], [0, 0, -2.5], [1, 1, 1], 4);
  onFrame(t => {
    head.rotation.y = Math.sin(t * .45) * .6 * Math.min(1, Math.abs(Math.sin(t * .23)) * 1.6);
    head.rotation.x = Math.sin(t * .33) * .12;
    const flap = (t % 9) < .8 ? Math.abs(Math.sin(t * 16)) : 0;
    wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * (.12 + flap * .55); });
    blink(eyes, t, 3);
  });
  return owl;
};
})(typeof window !== 'undefined' ? window : globalThis);