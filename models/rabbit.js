/* 3. Thỏ: nhảy tại chỗ, tai ngọ nguậy.
   PM.rabbit(kit, {x, z, yaw, s, color, off}) -> root */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.rabbit = function (kit, o) {
  const { ball, gem, tube, group, eye, animal, blink, onFrame } = kit;
  const root = animal(o.x, o.z, o.yaw, o.s, o.y), body = group(root), W = 0xfffaf2, P = 0xf29bab;
  const C = o.color, off = o.off || 0;
  ball(body, C, [.4, .34, .31], [-.05, .4, 0]);
  ball(body, W, [.24, .26, .24], [.2, .38, 0]);
  [1, -1].forEach(side => {
    ball(body, C, [.27, .24, .13], [-.18, .28, side * .25]);
    ball(body, C, [.24, .07, .1], [-.04, .07, side * .25]);
    tube(body, C, [.24, .4, side * .15], [.34, .08, side * .15], .085, .055);
    ball(body, W, [.09, .06, .08], [.37, .07, side * .15]);
  });
  gem(body, W, [.15, .15, .15], [-.46, .46, 0]);
  const head = group(body, .3, .76, 0);
  ball(head, C, [.27, .26, .26]);
  [1, -1].forEach(side => ball(head, W, [.12, .095, .11], [.2, -.09, side * .075]));
  gem(head, P, [.045, .035, .055], [.305, -.03, 0]);
  const eyes = [eye(head, .17, .06, .19), eye(head, .17, .06, -.19)];
  const ears = [1, -1].map(side => {
    const e = group(head, -.07, .18, side * .11); e.rotation.x = side * .2;
    ball(e, C, [.065, .34, .12], [0, .3, 0]); ball(e, P, [.028, .26, .07], [.052, .3, 0]);
    return e;
  });
  onFrame(t => {
    const q = (t + off) % 4.6, hop = q < .9 ? Math.abs(Math.sin(q / .45 * Math.PI)) : 0;
    body.position.y = hop * .38; body.rotation.z = hop * .14;
    ears.forEach((e, i) => { e.rotation.z = .18 - hop * .5 + Math.max(0, Math.sin(t * 3.1 + off + i * 2) - .85) * 2.5; });
    head.rotation.y = Math.sin(t * .7 + off) * .25;
    blink(eyes, t, off);
  });
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);