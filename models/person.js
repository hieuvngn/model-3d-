/* Nền nhân vật: thân, đầu, tay chân, kiểu tóc. Dùng cho mọi người trong cảnh.
   person(kit, x, z, yaw, s, {top, bottom, shoe, hair, skin, style}) -> {root, body, head, arms, legs, eyes} */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.person = function (kit, x, z, yaw, s, o) {
  const { T, group, add, ball, gem, tube, eye, thin, animal } = kit;
  const root = animal(x, z, yaw, s), body = group(root);
  const skin = o.skin || 0xf6c9a2;
  const legs = [1, -1].map(side => {
    const h = group(body, 0, .8, side * .12); tube(h, o.bottom, [0, .02, 0], [0, -.39, 0], .11, .09);
    const k = group(h, 0, -.38, 0); tube(k, o.bottom, [0, .02, 0], [0, -.37, 0], .092, .072);
    ball(k, o.shoe, [.15, .08, .095], [.05, -.39, 0]);
    return { h, k };
  });
  ball(body, o.bottom, [.2, .14, .23], [0, .82, 0]);
  add(body, new T.CylinderGeometry(.16, .23, .56, 8), o.top, [0, 1.08, 0]);
  ball(body, o.top, [.18, .13, .25], [0, 1.31, 0]);
  const arms = [1, -1].map(side => {
    const a = group(body, 0, 1.31, side * .26); a.rotation.x = -side * .2;
    tube(a, o.top, [0, 0, 0], [0, -.29, 0], .085, .068);
    const e = group(a, 0, -.28, 0); tube(e, o.top, [0, .02, 0], [0, -.24, 0], .07, .055);
    const hand = ball(e, skin, [.065, .075, .06], [0, -.29, 0]);
    return { a, e, hand, side };
  });
  const head = group(body, 0, 1.4, 0);
  tube(head, skin, [0, -.06, 0], [0, .08, 0], .08, .075);
  ball(head, skin, [.3, .3, .31], [0, .31, 0]);
  const eyes = [eye(head, .272, .31, .11, .04), eye(head, .272, .31, -.11, .04)];
  [1, -1].forEach(side => {
    ball(head, 0xf29a8e, [.02, .035, .055], [.262, .22, side * .19]);
    ball(head, skin, [.06, .075, .045], [-.01, .29, side * .31]);
  });
  add(head, new T.TorusGeometry(.045, .011, 4, 8, Math.PI), 0x8a3b34, [.292, .21, 0], [0, Math.PI / 2, Math.PI]);
  thin(head, new T.SphereGeometry(.34, 10, 6, 0, Math.PI * 2, 0, Math.PI * .5), o.hair, [-.012, .33, 0], [0, 0, .46]);
  const H = o.hair;
  if (o.style === 'long') { ball(head, H, [.19, .46, .31], [-.18, .12, 0]); [1, -1].forEach(d => ball(head, H, [.09, .3, .08], [-.03, .2, d * .28])); }
  if (o.style === 'short') ball(head, H, [.22, .23, .32], [-.13, .32, 0]);
  if (o.style === 'tails') {
    ball(head, H, [.2, .22, .31], [-.14, .32, 0]);
    [1, -1].forEach(d => { ball(head, H, [.11, .22, .12], [-.07, .17, d * .39], [-d * .4, 0, 0]); gem(head, 0xff6f91, [.08, .07, .07], [-.06, .37, d * .34]); });
  }
  if (o.style === 'old') [1, -1].forEach(d => ball(head, H, [.17, .16, .09], [-.1, .3, d * .27]));
  return { root, body, head, arms, legs, eyes };
};

// Nón lá: vành giấy mỏng + 3 vòng nan
PM.nonLa = function (kit, head, y, tilt) {
  const { T, group, add, thin } = kit;
  const hat = group(head, -.03, y, 0); hat.rotation.z = tilt;
  thin(hat, new T.ConeGeometry(.62, .34, 16, 1, true), 0xf1dca2, [0, .08, 0]);
  [[.43, -.005], [.25, .085]].forEach(([k, h]) => add(hat, new T.TorusGeometry(k, .009, 4, 20), 0xbd9c5e, [0, h, 0], [Math.PI / 2, 0, 0]));
  add(hat, new T.TorusGeometry(.62, .016, 4, 24), 0xcfae6c, [0, -.09, 0], [Math.PI / 2, 0, 0]);
  return hat;
};
})(typeof window !== 'undefined' ? window : globalThis);