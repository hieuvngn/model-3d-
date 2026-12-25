/* 2. Cáo: ngồi, vẫy đuôi. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.fox = function (kit, o) {
  const { ball, gem, cone, tube, group, eye, animal, blink, onFrame } = kit;
  const fox = animal(o.x, o.z, o.yaw, o.s, o.y);
  const C = 0xe8732c, W = 0xfdf0dc, D = 0x4a2b24;
  ball(fox, C, [.44, .42, .38], [-.2, .42, 0]);
  ball(fox, C, [.34, .52, .3], [.12, .66, 0], [0, 0, -.5]);
  ball(fox, W, [.22, .4, .23], [.32, .62, 0], [0, 0, -.35]);
  [1, -1].forEach(side => {
    tube(fox, C, [.3, .66, side * .17], [.43, .25, side * .17], .1, .065);
    tube(fox, D, [.43, .27, side * .17], [.47, .05, side * .17], .062, .055);
    ball(fox, D, [.12, .07, .09], [.52, .06, side * .17]);
    ball(fox, C, [.28, .2, .14], [-.08, .2, side * .33]);
    ball(fox, D, [.12, .065, .09], [.18, .07, side * .38]);
  });
  const head = group(fox, .36, 1.14, 0);
  ball(head, C, [.3, .28, .33]);
  [1, -1].forEach(side => {
    cone(head, W, .17, .3, [.09, -.09, side * .22], [side * 1.9, 0, -.35], [1, 1, .6], 4);
    const ear = group(head, -.06, .2, side * .19); ear.rotation.x = side * .32;
    cone(ear, C, .14, .38, [0, .17, 0], [0, 0, 0], [.65, 1, 1], 4);
    cone(ear, D, .068, .16, [0, .3, 0], [0, 0, 0], [.72, 1.02, 1.06], 4);
    cone(ear, W, .07, .22, [.055, .12, 0], [0, 0, 0], [.4, 1, 1], 4);
  });
  cone(head, C, .17, .38, [.34, -.04, 0], [0, 0, -1.65]);
  cone(head, W, .14, .34, [.32, -.11, 0], [0, 0, -1.6]);
  gem(head, D, [.06, .055, .07], [.53, -.055, 0]);
  const eyes = [eye(head, .22, .07, .18), eye(head, .22, .07, -.18)];
  const tail = group(fox, -.5, .22, 0);
  [[0, 0, 0, .17], [-.2, 0, .14, .22], [-.27, .03, .38, .26], [-.17, .08, .62, .24], [.05, .13, .76, .19]]
    .forEach(([x, y, z, k]) => ball(tail, C, [k, k * .85, k], [x, y, z]));
  ball(tail, W, [.15, .13, .15], [.23, .17, .8]); cone(tail, W, .11, .25, [.39, .2, .81], [0, 0, -1.4]);
  onFrame(t => {
    tail.rotation.y = Math.sin(t * 2.1) * .2; tail.rotation.x = Math.sin(t * 1.4) * .06;
    head.rotation.y = Math.sin(t * .5) * .45; head.rotation.x = Math.sin(t * .8) * .14;
    blink(eyes, t, 1.7);
  });
  return fox;
};
})(typeof window !== 'undefined' ? window : globalThis);