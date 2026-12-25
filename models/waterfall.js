/* Thác nước: 3 vạt giấy nước rơi, sợi nước trôi, bọt chân + bụi nước.
   PM.waterfall(kit, {x, y, z, w, h}) -> group (y = mép trên của thác) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.waterfall = function (kit, o) {
  const { T, group, mat, onFrame, glowTexture } = kit;
  const w = o.w || 2, h = o.h || 4.5;
  const g = group(kit.scene, o.x, o.y, o.z);

  // Thân thác: 3 vạt giấy so le, xanh nhạt dần về sau
  [[1, 0x8fb6d8, .9, 0], [.86, 0xb9d6ee, .8, .07], [.7, 0xe6f2ff, .7, .14]].forEach(([k, c, op, dz]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w * k, h), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, side: T.DoubleSide, fog: false }));
    m.position.set(0, -h / 2, dz); g.add(m);
  });

  // Mép đá trên: 3 khối giấy xám
  [[-w * .55, .1, .2, .35], [w * .55, -.05, .1, .3], [0, .15, -.3, .4]].forEach(([x, y, z, r]) => {
    const m = new T.Mesh(new T.IcosahedronGeometry(r, 0), mat(0x8f8a80));
    m.position.set(x, y, z); m.scale.y = .7; m.castShadow = true; g.add(m);
  });

  // Sợi nước: 14 dải mảnh trôi xuống, cuốn lại thành vòng
  const streaks = Array.from({ length: 14 }, (_, i) => {
    const m = new T.Mesh(new T.PlaneGeometry(.05 + (i % 3) * .025, .55), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, depthWrite: false, fog: false }));
    m.position.set(-w / 2 + (i + .5) / 14 * w, 0, .16); g.add(m); return m;
  });

  // Bọt chân thác: 3 vòng loang
  const rings = Array.from({ length: 3 }, () => {
    const m = new T.Mesh(new T.RingGeometry(.3, .38, 20), new T.MeshBasicMaterial({ color: 0xe8f3ff, transparent: true, opacity: .6, side: T.DoubleSide, fog: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = -h + .02; g.add(m); return m;
  });

  // Bụi nước
  const mist = Array.from({ length: 3 }, (_, i) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: 0xdfeaf7, transparent: true, opacity: .2, depthWrite: false, blending: T.AdditiveBlending }));
    s.position.set((i - 1) * w * .3, -h + .5, .2); s.scale.setScalar(1.6); g.add(s); return s;
  });

  onFrame(t => {
    streaks.forEach((m, i) => { m.position.y = -((t * 1.1 + i * .37) % 1) * h; });
    rings.forEach((m, i) => {
      const q = (t * .5 + i / 3) % 1;
      m.scale.setScalar(.6 + q * 2.4);
      m.material.opacity = .55 * (1 - q);
    });
    mist.forEach((s, i) => { s.material.opacity = .18 + Math.sin(t * 1.3 + i * 2) * .05; });
  });
  return g;
};
})(typeof window !== 'undefined' ? window : globalThis);