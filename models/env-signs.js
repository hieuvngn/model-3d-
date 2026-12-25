/* 6. Biển hiệu neon chữ Hán + dải đèn LED.
   PM.neonSign(kit, {x, y, z, yaw, s, text, w, h, color, vertical, pole}) -> group.
   PM.ledStrip(kit, {x, y, z, yaw, s, w, count, color, color2, pole}) -> group. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.neonSign = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const vertical = !!o.vertical;
  const w = o.w || (vertical ? .72 : 2.1);
  const h = o.h || (vertical ? 2.0 : .68);
  const color = o.color != null ? o.color : 0xff5538;
  const y = o.y != null ? o.y : kit.groundY(o.x || 0, o.z || 0) + 2.7;
  const root = kit.group(kit.scene, o.x || 0, y, o.z || 0);
  root.rotation.y = o.yaw || 0; root.scale.setScalar(o.s || 1);

  // Khung + mặt biển
  E.box(root, w + .14, h + .14, .13, 0x17121a, [0, 0, 0]);
  E.box(root, w + .2, .05, .18, 0xd7a84c, [0, h / 2 + .1, 0]);
  E.box(root, w + .2, .05, .18, 0xd7a84c, [0, -h / 2 - .1, 0]);
  const boardW = vertical ? 256 : 512, boardH = vertical ? 512 : 192;
  const map = E.signTexture(o.text || '夜市', {
    vertical: vertical, w: boardW, h: boardH,
    fg: color, bg: o.bg != null ? o.bg : 0x17121a, accent: o.accent != null ? o.accent : 0xd7a84c
  });
  const face = new T.Mesh(new T.PlaneGeometry(w - .06, h - .06), new T.MeshBasicMaterial({ map: map, fog: false }));
  face.position.z = .075; root.add(face);

  // Ống neon viền + quầng
  const tubeMat = new T.MeshBasicMaterial({ color: color });
  const tubes = [];
  if (vertical) {
    [-1, 1].forEach(sx => {
      const t = new T.Mesh(new T.BoxGeometry(.035, h - .12, .035), tubeMat);
      t.position.set(sx * (w / 2 - .02), 0, .11); root.add(t); tubes.push(t);
    });
  } else {
    [-1, 1].forEach(sy => {
      const t = new T.Mesh(new T.BoxGeometry(w - .1, .035, .035), tubeMat);
      t.position.set(0, sy * (h / 2 - .02), .11); root.add(t); tubes.push(t);
    });
  }
  const glow = E.glowSprite(root, [0, 0, .2], color, Math.max(w, h) * 1.5, .4);
  const baseCol = new T.Color(color);

  // Trụ đỡ nếu là biển đứng
  let localGround = null;
  if (o.pole) {
    localGround = kit.groundY(o.x || 0, o.z || 0) - y;
    [-1, 1].forEach(sx => {
      E.box(root, .08, Math.max(.4, -localGround - h / 2), .08, 0x3a3430,
        [sx * (w / 2 - .16), (localGround - h / 2) / 2, -.04]);
    });
    E.box(root, w - .24, .06, .06, 0x3a3430, [0, localGround + .12, -.04]);
  }

  const phase = (o.x || 0) * .7 + (o.z || 0) * .3;
  onFrame(t => {
    const f = .82 + Math.sin(t * 11.3 + phase) * .1 + Math.sin(t * 3.1 + phase) * .08;
    tubeMat.color.copy(baseCol).multiplyScalar(f);
    glow.material.opacity = .32 * f;
    face.material.opacity = 1;
  });
  return root;
};

PM.ledStrip = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const w = o.w || 3.2;
  const y = o.y != null ? o.y : kit.groundY(o.x || 0, o.z || 0) + 2.4;
  const root = kit.group(kit.scene, o.x || 0, y, o.z || 0);
  root.rotation.y = o.yaw || 0; root.scale.setScalar(o.s || 1);
  const c1 = o.color != null ? o.color : 0xff5538;
  const c2 = o.color2 != null ? o.color2 : 0xffd45a;
  E.box(root, w, .1, .1, 0x1a1418, [0, 0, 0]);
  const n = o.count || Math.max(8, Math.round(w / .18));
  const bulbs = [];
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(new T.SphereGeometry(.045, 6, 5), new T.MeshBasicMaterial({ color: i % 2 ? c2 : c1 }));
    m.position.set(-w / 2 + (i + .5) * w / n, 0, .075);
    root.add(m); bulbs.push(m);
  }
  E.glowSprite(root, [0, 0, .12], c1, w * .5, .22);
  if (o.pole) {
    const gy = kit.groundY(o.x || 0, o.z || 0) - y;
    [-1, 1].forEach(sx => E.box(root, .06, Math.max(.3, -gy), .06, 0x3a3430, [sx * (w / 2 - .2), gy / 2, -.05]));
  }
  onFrame(t => bulbs.forEach((m, i) => {
    const f = .55 + .45 * Math.max(0, Math.sin(t * 5.2 - i * .55));
    m.scale.setScalar(.65 + f * .6);
  }));
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
