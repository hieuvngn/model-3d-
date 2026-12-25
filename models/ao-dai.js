/* 1. Cô gái áo dài đội nón lá, đi dạo. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.aoDai = function (kit, o) {
  const { T, group, add, gem, thin, blink, groundY, smooth, onFrame } = kit;
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s,
    { top: 0xe23f5c, bottom: 0xfff2dc, shoe: 0x9c2f45, hair: 0x2c1c22, style: 'long' });
  const { root, body, head, arms, legs, eyes } = p;
  const flaps = [1, -1].map(front => {
    const hinge = group(body, front * .13, .94, 0);
    const sh = new T.Shape(); sh.moveTo(-.18, 0); sh.lineTo(.18, 0); sh.quadraticCurveTo(.24, -.34, .27, -.68); sh.quadraticCurveTo(0, -.76, -.27, -.68); sh.quadraticCurveTo(-.24, -.34, -.18, 0);
    thin(hinge, new T.ShapeGeometry(sh, 8), 0xe23f5c, [front * .015, 0, 0], [0, Math.PI / 2, 0]);
    if (front > 0) [[-.2, .05], [-.34, -.07], [-.48, .08]].forEach(([y, z]) => gem(hinge, 0xffd36b, [.014, .045, .045], [.035, y, z]));
    return hinge;
  });
  add(body, new T.TorusGeometry(.095, .025, 5, 12), 0xffd36b, [0, 1.42, 0], [Math.PI / 2, 0, 0]);
  PM.nonLa(kit, head, .64, .22);
  onFrame(t => {
    const w = t * .32, pace = Math.cos(w), move = Math.min(1, Math.abs(pace) * 2.4);
    root.position.x = o.x + Math.sin(w) * .85; root.position.y = groundY(root.position.x, o.z) - .02;
    const face = smooth(-.3, .3, pace);
    root.rotation.y = -2.55 + face * 2.05; // quay người ở hai đầu đường đi
    const step = Math.sin(t * 4.2) * .38 * move;
    legs.forEach((l, i) => { const d = i ? -1 : 1; l.h.rotation.z = step * d; l.k.rotation.z = -Math.max(0, -Math.cos(t * 4.2) * d) * .4 * move; });
    arms.forEach((m, i) => { m.a.rotation.z = (i ? 1 : -1) * step * .7; m.e.rotation.z = .2; });
    flaps.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (.1 + Math.abs(step) * .75); });
    body.position.y = Math.abs(Math.cos(t * 4.2)) * .035 * move;
    blink(eyes, t, 1.1);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);