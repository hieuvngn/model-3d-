/* Nguyên liệu nhà dùng chung: hộp tường, mái 2 vạt, mái chóp, cửa sổ sáng, khói.
   PM.houseKit(kit) memoize theo kit -> {box, gable, tiles, pyramid, pane, frame, smoke, halo}. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.houseKit = function (kit) {
  if (kit.__house) return kit.__house;
  const { T, mat, group, smooth, glowTexture, onFrame } = kit;

  // Khối hộp: tường, sàn, cột, bậc
  function box(parent, w, h, d, color, pos, rot) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(color));
    m.position.set(...pos); if (rot) m.rotation.set(...rot);
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  // Mái 2 vạt dốc xuống hai phía z, sống mái chạy theo x
  function gable(parent, w, d, rise, color, y) {
    const g = group(parent, 0, y, 0);
    const half = d / 2, len = Math.hypot(half, rise), ang = Math.atan2(rise, half);
    [1, -1].forEach(side => {
      const m = new T.Mesh(new T.BoxGeometry(w, .09, len), mat(color));
      m.position.set(0, rise / 2, side * half / 2); m.rotation.x = side * ang;
      m.castShadow = true; m.receiveShadow = true; g.add(m);
    });
    return g;
  }
  // Gờ ngói: các thanh mảnh chạy dọc sườn mái
  function tiles(parent, w, d, rise, color, y, n = 6) {
    const half = d / 2, len = Math.hypot(half, rise), ang = Math.atan2(rise, half);
    [1, -1].forEach(side => {
      for (let i = 0; i < n; i++) {
        const t = (i + .5) / n, z = side * half * t, h = rise * (1 - t);
        const m = new T.Mesh(new T.BoxGeometry(w + .12, .05, len / n * .8), mat(color));
        m.position.set(0, y + h + .06, z); m.rotation.x = side * ang;
        m.castShadow = true; parent.add(m);
      }
    });
  }
  // Mái lá 4 mái (hình chóp)
  function pyramid(parent, rad, h, color, y, turn = Math.PI / 4) {
    const m = new T.Mesh(new T.ConeGeometry(rad, h, 4), mat(color));
    m.position.y = y + h / 2; m.rotation.y = turn; m.castShadow = true; parent.add(m); return m;
  }
  // Ô cửa sáng: mặt phẳng phát sáng, không nhận fog
  function pane(parent, w, h, pos, rot, color = 0xffcf7a) {
    const g = group(parent, ...pos); if (rot) g.rotation.set(...rot);
    g.add(new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color, side: T.DoubleSide, fog: false })));
    return g;
  }
  // Khung cửa: viền + nan chữ thập
  function frame(parent, w, h, pos, rot, color = 0x5a3b28) {
    const g = group(parent, ...pos); if (rot) g.rotation.set(...rot);
    box(g, w + .1, .06, .05, color, [0, h / 2, 0]); box(g, w + .1, .06, .05, color, [0, -h / 2, 0]);
    box(g, .06, h, .05, color, [-w / 2, 0, 0]); box(g, .06, h, .05, color, [w / 2, 0, 0]);
    box(g, .04, h, .04, color, [0, 0, .01]); box(g, w, .04, .04, color, [0, 0, .01]);
    return g;
  }
  // Quầng sáng additive
  function halo(parent, pos, color = 0xffb45a, size = 1.4, opacity = .5) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending }));
    s.position.set(...pos); s.scale.setScalar(size); parent.add(s); return s;
  }
  // Khói giấy: 5 đĩa dâng lên, to dần rồi mờ
  function smoke(parent, pos, color = 0xdfe3ea) {
    const g = group(parent, ...pos);
    const puffs = Array.from({ length: 5 }, () => {
      const m = new T.Mesh(new T.CircleGeometry(.16, 8), new T.MeshBasicMaterial({ color, transparent: true, opacity: .4, depthWrite: false, side: T.DoubleSide, fog: false }));
      g.add(m); return m;
    });
    onFrame(t => puffs.forEach((m, i) => {
      const q = (t * .12 + i / puffs.length) % 1;
      m.position.set(Math.sin(q * 6 + i) * .2, q * 1.7, Math.cos(q * 5 + i) * .14);
      m.scale.setScalar(.5 + q * 1.5);
      m.material.opacity = .4 * (1 - q) * smooth(0, .15, q);
    }));
    return g;
  }

  return kit.__house = { box, gable, tiles, pyramid, pane, frame, smoke, halo };
};
})(typeof window !== 'undefined' ? window : globalThis);