/* 4. Bé thả diều: chạy tại chỗ, diều và dây căng theo tay. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.kiteBoy = function (kit, o) {
  const { T, V, group, stringLine, smooth, groundY, blink, onFrame } = kit;
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s,
    { top: 0x45b886, bottom: 0xf2e3c2, shoe: 0xe0663c, hair: 0x24191f, style: 'short', skin: 0xe8b48c });
  const { root, body, head, arms, legs, eyes } = p;
  const kite = group(kit.scene); kite.scale.setScalar(1.15);
  const quad = (c, ...pts) => { const sh = new T.Shape(); pts.forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y)); const m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, fog: false })); kite.add(m); return m; };
  quad(0xff6b57, [0, .8], [0, 0], [-.6, .15]); quad(0xffd257, [0, .8], [.6, .15], [0, 0]);
  quad(0xffb23f, [-.6, .15], [0, 0], [0, -.85]); quad(0xf2547d, [0, 0], [.6, .15], [0, -.85]);
  [[[-.022, .8], [.022, .8], [.022, -.85], [-.022, -.85]], [[-.6, .17], [.6, .17], [.6, .13], [-.6, .13]]].forEach(pts => { quad(0xfff4dd, ...pts).position.z = .01; });
  const bows = Array.from({ length: 6 }, (_, i) => { const g = group(kite); const c = i % 2 ? 0xffd257 : 0x7fd0f0; const w = [[-.15, .08], [0, 0], [-.15, -.08]], v = [[.15, .08], [.15, -.08], [0, 0]];
    [w, v].forEach(pts => { const m = quad(c, ...pts); g.add(m); }); return g; });
  const tail = stringLine(0xfff4dd, 7), cord = stringLine(0xdfe6f5, 3);
  const [up, other] = arms;
  const hand = V(0, 0, 0), a = V(0, 0, 0);
  onFrame(t => {
    const w = t * .5, run = Math.cos(w);
    root.position.x = o.x + .05 + Math.sin(w) * .5; root.position.y = groundY(root.position.x, o.z) - .02;
    root.rotation.y = -2.5 + smooth(-.3, .3, run) * 1.9;
    const move = Math.min(1, Math.abs(run) * 2), step = Math.sin(t * 8) * .7 * move;
    legs.forEach((l, i) => { const d = i ? -1 : 1; l.h.rotation.z = step * d; l.k.rotation.z = -Math.max(0, -Math.cos(t * 8) * d) * .9 * move; });
    up.a.rotation.set(-.3, 0, 2.5); up.e.rotation.z = .25; other.a.rotation.set(.5, 0, -step * .8);
    body.position.y = Math.abs(Math.cos(t * 8)) * .1 * move; head.rotation.z = .2;
    kite.position.set(5.2 + Math.sin(t * .43) * 1.1, 10 + Math.sin(t * .71) * .6, -8 + Math.cos(t * .37) * .5);
    kite.rotation.z = -.3 + Math.sin(t * .9) * .18; kite.rotation.y = Math.sin(t * .6) * .25;
    bows.forEach((b, i) => { b.position.set(Math.sin(t * 3 - i * .8) * .09 * (i + 1) * .6, -1.15 - i * .38, 0); b.rotation.z = Math.sin(t * 3 - i * .8) * .5; });
    root.updateMatrixWorld(true); kite.updateMatrixWorld(true); up.hand.getWorldPosition(hand);
    tail([V(0, -.85, 0), ...bows.map(b => b.position.clone())].map(p => kite.localToWorld(p)));
    a.set(0, 0, 0); kite.localToWorld(a);
    cord([hand, hand.clone().lerp(a, .5).add(V(0, -.7, 0)), a]);
    blink(eyes, t, 3.6);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);