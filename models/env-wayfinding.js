/* 14. Biển chỉ dẫn nhiều mũi tên + bản đồ chợ.
   PM.wayfinding(kit, {x, z, yaw, s}) -> group.
   PM.marketMap(kit, {x, z, yaw, s, light}) -> group. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.wayfinding = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  E.cyl(root, .08, .13, 3.2, 0x5a5650, [0, 1.6, 0], null, 8);
  E.cyl(root, .24, .28, .18, 0x8d8578, [0, .09, 0], null, 8);
  E.sphere(root, .1, 0xd7a84c, [0, 3.26, 0]);

  const boards = [
    { text: '美食街', sub: 'PHỐ ẨM THỰC', col: 0x8a3a2a, y: 2.75, len: 1.45, dir: 1, turn: .08 },
    { text: '手工藝', sub: 'LƯU NIỆM', col: 0x2f6d66, y: 2.3, len: 1.3, dir: -1, turn: -.06 },
    { text: '出口', sub: 'LỐI RA', col: 0x3a4f78, y: 1.85, len: 1.15, dir: 1, turn: .05 }
  ];
  boards.forEach((b, i) => {
    const g = kit.group(root, .24, b.y, 0);
    g.rotation.y = b.turn;
    E.box(g, b.len, .34, .07, 0x17121a, [b.dir * b.len / 2, 0, 0]);
    const tri = new T.Shape();
    const ax = b.dir * b.len;
    tri.moveTo(ax, -.17); tri.lineTo(ax + b.dir * .3, 0); tri.lineTo(ax, .17);
    const tip = new T.Mesh(new T.ExtrudeGeometry(tri, { depth: .07, bevelEnabled: false }), kit.fur(0x17121a));
    tip.position.z = -.035; g.add(tip);
    const map = E.signTexture(b.text, {
      w: 512, h: 128, fg: 0xffd27a, bg: 0x17121a, accent: b.col, sub: b.sub, subColor: 0xf3e0b4
    });
    const face = new T.Mesh(new T.PlaneGeometry(b.len - .06, .28), new T.MeshBasicMaterial({ map: map, fog: false }));
    face.position.set(b.dir * b.len / 2, 0, .045); g.add(face);
    E.box(g, b.len + .04, .025, .1, b.col, [b.dir * b.len / 2, .18, 0]);
    E.box(g, .05, .34, .1, 0x3a3430, [0, 0, 0]);
  });
  onFrame(t => { root.rotation.z = Math.sin(t * .7) * .006; });
  return root;
};

PM.marketMap = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const root = E.place(o);
  const W = o.w || 2.4, H = o.h || 1.5;
  E.box(root, W, H, .1, 0x5a3a2a, [0, 1.42, 0]);
  E.box(root, W + .12, .08, .16, 0xd7a84c, [0, 1.42 + H / 2, 0]);
  E.box(root, W + .12, .08, .16, 0xd7a84c, [0, 1.42 - H / 2, 0]);
  E.box(root, .1, 2.1, .1, 0x4a3a2a, [0, 1.05, 0]);

  const map = E.mapTexture('market-map', 512, 320, (g, w, h) => {
    g.fillStyle = '#efe2c2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#a8322a'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    // Đường chính + ngõ + quảng trường
    g.fillStyle = '#d8c9a4'; g.fillRect(24, 148, w - 48, 42);
    g.fillStyle = '#c9b98f'; g.fillRect(330, 24, 34, 124);
    g.beginPath(); g.arc(410, 172, 58, 0, Math.PI * 2); g.fillStyle = '#d8c9a4'; g.fill();
    // Khối sạp hai bên
    const cols = ['#8a3a2a', '#2f6d66', '#d9a02c', '#3a4f78'];
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 9; i++) {
        g.fillStyle = cols[(row * 3 + i) % 4];
        g.fillRect(30 + i * 48, row ? 104 : 202, 30, 18);
      }
    }
    // Sân khấu + cổng
    g.fillStyle = '#a8322a'; g.fillRect(360, 40, 60, 26);
    g.fillStyle = '#2f5a52'; g.fillRect(30, 128, 36, 12);
    // Chấm "bạn ở đây"
    g.fillStyle = '#c02a20'; g.beginPath(); g.arc(270, 170, 9, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#c02a20'; g.lineWidth = 3; g.beginPath(); g.arc(270, 170, 15, 0, Math.PI * 2); g.stroke();
    // Chữ tiêu đề
    g.fillStyle = '#3a2a20'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 30px "Noto Sans CJK SC","Noto Sans CJK TC",sans-serif';
    g.fillText('市场地图', w / 2, 34);
    g.font = '700 15px sans-serif'; g.fillStyle = '#8a3a2a';
    g.fillText('BẢN ĐỒ CHỢ ĐÊM', w / 2, 60);
    g.font = '600 13px sans-serif'; g.fillStyle = '#5a4a3a';
    g.fillText('● BẠN Ở ĐÂY', 270, 196);
  });
  const board = new T.Mesh(new T.PlaneGeometry(W - .16, H - .16), new T.MeshBasicMaterial({ map: map, fog: false }));
  board.position.set(0, 1.42, .06); root.add(board);
  const glass = new T.Mesh(new T.PlaneGeometry(W - .1, H - .1),
    new T.MeshPhongMaterial({ color: 0xbfe0ff, transparent: true, opacity: .08, depthWrite: false, shininess: 80 }));
  glass.position.set(0, 1.42, .09); root.add(glass);

  // Chân + mái nhỏ + đèn
  [-1, 1].forEach(sx => E.box(root, .1, .7, .1, 0x4a3a2a, [sx * (W / 2 - .2), .35, 0]));
  E.box(root, .1, .12, .1, 0x4a3a2a, [0, 2.3, 0]);
  E.box(root, W + .3, .1, .55, 0x8a3a2a, [0, 2.42, 0], [.14, 0, 0]);
  E.box(root, W + .4, .05, .7, 0x2f5a52, [0, 2.5, 0], [.14, 0, 0]);
  const lampArm = kit.group(root, 0, 2.28, .25);
  E.cyl(lampArm, .006, .006, .18, 0x241b18, [0, -.09, 0], null, 4);
  const bulb = new T.Mesh(new T.SphereGeometry(.06, 6, 5), E.bulbMat(0xffd88a));
  bulb.position.y = -.2; lampArm.add(bulb);
  E.glowSprite(lampArm, [0, -.2, 0], 0xffb45a, 1.3, .55);
  let light = null;
  if (o.light) {
    light = new T.PointLight(0xffc070, .6, 7, 1.7);
    light.position.set(0, 2.0, .5); root.add(light);
  }
  onFrame(t => {
    lampArm.rotation.z = Math.sin(t * 1.2) * .04;
    if (light) light.intensity = .55 + Math.sin(t * 4.7) * .05;
  });
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
