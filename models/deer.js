/* 1. Hươu: cúi gặm cỏ rồi ngẩng lên. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.deer = function (kit, o) {
  const { ball, gem, cone, tube, group, eye, animal, blink, smooth, onFrame } = kit;
  const deer = animal(o.x, o.z, o.yaw, o.s, o.y);
  const C = 0xc98a50, D = 0x9d6538, W = 0xf7e6c8;
  ball(deer, C, [.8, .48, .4], [0, 1.15, 0]);
  ball(deer, C, [.42, .45, .36], [.42, 1.2, 0]);
  ball(deer, W, [.62, .3, .33], [.04, .95, 0]);
  [[.52, .24], [.52, -.24], [-.52, .24], [-.52, -.24]].forEach(([x, z]) => {
    tube(deer, C, [x * .95, 1.05, z * .8], [x, .55, z], .12, .075);
    tube(deer, D, [x, .56, z], [x + .04, .07, z], .065, .045);
    cone(deer, 0x3d2a22, .08, .14, [x + .05, .07, z]);
  });
  [[-.3, 1.55, .2], [-.05, 1.6, .12], [-.5, 1.44, .22], [-.2, 1.42, .35], [.15, 1.48, .27], [-.3, 1.55, -.2]]
    .forEach(pos => gem(deer, W, [.065, .035, .065], pos));
  cone(deer, W, .13, .34, [-.82, 1.32, 0], [0, 0, 1.1]);
  const neck = group(deer, .58, 1.3, 0);
  tube(neck, C, [0, 0, 0], [.34, .66, 0], .24, .13);
  tube(neck, W, [.09, -.02, 0], [.41, .6, 0], .15, .09);
  const head = group(neck, .42, .78, 0);
  ball(head, C, [.27, .23, .22]);
  cone(head, W, .16, .36, [.3, -.06, 0], [0, 0, -1.75]);
  gem(head, 0x33222a, [.065, .055, .07], [.48, -.085, 0]);
  const eyes = [eye(head, .13, .05, .2), eye(head, .13, .05, -.2)];
  const ears = [1, -1].map(side => {
    const e = group(head, -.1, .12, side * .15); e.rotation.x = side * .9;
    cone(e, C, .11, .38, [0, .17, 0], [0, 0, 0], [1, 1, .45]); cone(e, 0xeeb0a0, .06, .26, [.035, .15, 0], [0, 0, 0], [1, 1, .4]);
    return e;
  });
  [1, -1].forEach(side => {
    const A = 0xe8d3a6, base = [-.03, .17, side * .09], mid = [-.14, .52, side * .24];
    tube(head, A, base, mid, .042, .03); tube(head, A, mid, [-.02, .82, side * .33], .03, .01);
    tube(head, A, mid, [-.34, .7, side * .34], .026, .008); tube(head, A, [-.08, .34, side * .16], [.14, .52, side * .24], .024, .008);
  });
  onFrame(t => {
    const q = (t % 13) / 13, down = smooth(.45, .55, q) * (1 - smooth(.82, .92, q));
    neck.rotation.z = -1.75 * down + Math.sin(t * 1.3) * .03;
    head.rotation.z = .55 * down + (down > .9 ? Math.sin(t * 9) * .05 : 0);
    head.rotation.y = (1 - down) * Math.sin(t * .6) * .22;
    ears[0].rotation.z = Math.max(0, Math.sin(t * 2.3) - .93) * 5;
    blink(eyes, t, .4);
  });
  return deer;
};
})(typeof window !== 'undefined' ? window : globalThis);