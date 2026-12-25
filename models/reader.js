/* 5. Ông cụ ngồi đọc sách cạnh đèn, lật trang. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.reader = function (kit, o) {
  const { T, group, add, ball, tube, lantern, smooth, blink, onFrame } = kit;
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s,
    { top: 0x8a6fb8, bottom: 0x5b5166, shoe: 0x3b2c28, hair: 0xe9e6ee, style: 'old', skin: 0xeab992 });
  const { root, body, head, arms, legs, eyes } = p;
  body.position.y = -.06;
  const W = 0x8f5c38, L = 0xb07c4c;
  [-.2, .02, .24].forEach((x, i) => add(root, new T.BoxGeometry(.2, .08, 1.5), i % 2 ? L : W, [x - .08, .58, -.15]));
  [[-.26, .5], [.16, .5], [-.26, -.82], [.16, -.82]].forEach(([x, z]) => add(root, new T.BoxGeometry(.09, .58, .09), W, [x, .27, z]));
  [.94, 1.2].forEach(y => add(root, new T.BoxGeometry(.07, .17, 1.5), L, [-.38, y, -.15], [0, 0, .1]));
  [.5, -.82].forEach(z => add(root, new T.BoxGeometry(.07, .75, .08), W, [-.35, .95, z], [0, 0, .1]));
  legs.forEach(l => { l.h.rotation.z = 1.55; l.k.rotation.z = -1.5; });
  arms.forEach(m => { m.a.rotation.set(m.side * .1, 0, .5); m.e.rotation.z = 1.15; });
  const book = group(body, .55, 1.05, 0); book.rotation.z = .55;
  const pages = [1, -1].map(side => {
    const half = group(book); half.rotation.x = -side * .35;
    add(half, new T.BoxGeometry(.32, .035, .27), 0x2f7d6d, [0, 0, side * .135]);
    add(half, new T.BoxGeometry(.28, .03, .24), 0xfff6e2, [0, .028, side * .13]);
    return half;
  });
  const flip = add(book, new T.BoxGeometry(.27, .008, .23), 0xfffaf0);
  [1, -1].forEach(side => {
    add(head, new T.TorusGeometry(.085, .011, 4, 14), 0x4a3a3a, [.305, .3, side * .11], [0, Math.PI / 2, 0]);
    ball(head, 0xf4f2f8, [.03, .025, .07], [.278, .43, side * .11], [side * .2, 0, 0]);
    ball(head, 0xf4f2f8, [.05, .045, .11], [.285, .17, side * .07], [-side * .35, 0, 0]);
  });
  tube(head, 0x4a3a3a, [.315, .31, -.03], [.315, .31, .03], .009, .009);
  ball(head, 0xf4f2f8, [.13, .16, .19], [.18, .06, 0]);
  lantern(root, [-.05, .87, -.68], 0xffb84a, .85);
  onFrame(t => {
    head.rotation.z = -.2 + Math.sin(t * .5) * .06; head.rotation.y = Math.sin(t * .27) * .12;
    const q = smooth(0, 1, (t % 7) / .9);
    flip.visible = q > 0 && q < 1;
    const a = .35 + q * (Math.PI - .7);
    flip.position.set(0, Math.sin(a) * .13 + .03, Math.cos(a) * .13); flip.rotation.x = -a;
    blink(eyes, t, 1.9);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);