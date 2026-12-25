/* 10. Nền đường chợ: gạch lát, vỉa hè, lề đường, ổ gà, nắp cống.
   PM.street(kit, {x, z, yaw, s, w, d, sidewalk, potholes}) -> group. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.street = function (kit, o) {
  const E = PM.envKit(kit), { T } = kit;
  o = o || {};
  const root = E.place(o);
  const w = o.w || 40, d = o.d || 14;
  const side = o.sidewalk != null ? o.sidewalk : 1.7;
  const inner = Math.max(3, d - side * 2);

  // Nền bê tông + lòng đường gạch
  E.box(root, w, .12, d, 0x302c2a, [0, -.06, 0]);

  const tw = .82, td = .52;
  const cols = Math.max(1, Math.ceil(w / tw));
  const rows = Math.max(1, Math.ceil(inner / td));
  const groups = [[], [], []];
  for (let r = 0; r < rows; r++) {
    const z = -inner / 2 + (r + .5) * inner / rows;
    for (let c = 0; c < cols; c++) {
      const x = -w / 2 + (c + .5) * w / cols + (r % 2 ? .1 : -.1);
      const v = ((r * 7 + c * 3) % 9) / 9;
      groups[v < .34 ? 0 : v < .7 ? 1 : 2].push([x, z, (r % 2 ? 1 : -1) * .012]);
    }
  }
  const tileGeo = new T.BoxGeometry(tw * .9, .055, td * .84);
  [0x5a5048, 0x665b51, 0x4a433d].forEach((col, gi) => {
    const list = groups[gi];
    if (!list.length) return;
    const im = new T.InstancedMesh(tileGeo, kit.fur(col), list.length);
    list.forEach(([x, z, rot], i) => {
      kit.dummy.position.set(x, .025, z);
      kit.dummy.rotation.set(0, rot, 0);
      kit.dummy.scale.set(1, 1, 1);
      kit.dummy.updateMatrix(); im.setMatrixAt(i, kit.dummy.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    im.receiveShadow = true; im.castShadow = false; root.add(im);
  });

  // Vỉa hè hai bên + rãnh thoát nước + lề đá
  [-1, 1].forEach(s => {
    const zc = s * (d / 2 - side / 2);
    E.box(root, w, .14, side, 0x777069, [0, .07, zc]);
    E.box(root, w, .16, .16, 0x918a80, [0, .08, s * (d / 2 - side + .02)]);
    E.box(root, w, .12, .12, 0x66605a, [0, .06, s * (d / 2 - .03)]);
    // Đường nối các phiến vỉa hè
    for (let x = -w / 2 + 1.1; x < w / 2; x += 1.35) {
      E.box(root, .025, .012, side - .12, 0x5f5952, [x, .145, zc]);
    }
    // Miệng hố ga
    for (let i = 0; i < 4; i++) {
      const gx = -w / 2 + 6 + i * (w / 5);
      E.box(root, .55, .02, .34, 0x2a2724, [gx, .155, s * (d / 2 - side + .02)]);
      for (let j = 0; j < 5; j++) E.box(root, .5, .012, .025, 0x4a443e, [gx, .168, s * (d / 2 - side + .02) - .12 + j * .06]);
    }
  });

  // Ổ gà + nắp cống
  const holes = o.potholes != null ? o.potholes : [[w * .17, inner * .2], [-w * .29, -inner * .24]];
  holes.forEach(([x, z], i) => {
    const rr = .3 + (i % 2) * .13;
    const hole = new T.Mesh(new T.CircleGeometry(rr, 9), kit.fur(0x2a2725));
    hole.rotation.x = -Math.PI / 2; hole.scale.x = 1.5;
    hole.position.set(x, .062, z); root.add(hole);
    const rim = new T.Mesh(new T.RingGeometry(rr * .9, rr * 1.35, 9), kit.fur(0x4a443e));
    rim.rotation.x = -Math.PI / 2; rim.scale.x = 1.5;
    rim.position.set(x, .058, z); root.add(rim);
  });
  const mx = w * .34, mz = -inner * .05;
  E.cyl(root, .32, .32, .035, 0x2a2724, [mx, .06, mz], null, 16);
  const ring = new T.Mesh(new T.TorusGeometry(.28, .025, 4, 16), kit.fur(0x5a544c));
  ring.rotation.x = Math.PI / 2; ring.position.set(mx, .08, mz); root.add(ring);
  for (let i = 0; i < 6; i++) E.box(root, .05, .012, .2, 0x4a443e, [mx, .082, mz], [0, i * Math.PI / 6, 0]);

  // Vệt nứt giấy
  for (let i = 0; i < 7; i++) {
    const x = -w / 2 + 4 + i * (w - 8) / 6, z = Math.sin(i * 2.3) * inner * .36;
    E.box(root, .5 + (i % 3) * .2, .008, .022, 0x292624, [x, .062, z], [0, (i % 2 ? 1 : -1) * .3, 0]);
  }
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
