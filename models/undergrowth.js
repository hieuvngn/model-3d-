/* Cỏ thấp: lau, cỏ nến, dương xỉ, cỏ ba lá, cỏ hồng. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

// 1. Cỏ lau: lá dài và bông kem xốp
PM.lau = function (kit, spots) {
  const F = PM.flora(kit), { V, range } = kit;
  const pos = [], col = [];
  for (let i = 0; i < 34; i++) F.leafStrip(pos, col, { a: i * 2.4, r0: range(0, .22), h: range(.7, 1.35), out: range(.3, .85), w: .035, base: 0x6f8f45, tip: 0xc9c97c });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, h = range(1.45, 2.1), out = range(.08, .45);
    F.leafStrip(pos, col, { a, r0: .05, h, out, w: .018, base: 0x8d9455, tip: 0xd9cfa0 });
    const tipAt = V(Math.cos(a) * (.05 + out), h * (1 - .22 * Math.min(1, out)), Math.sin(a) * (.05 + out));
    for (let j = 0; j < 22; j++) {
      const from = pos.length;
      F.leafStrip(pos, col, { a: a + range(-1, 1), r0: 0, h: range(.22, .5), out: range(.08, .34), w: .05, base: 0xead7ae, tip: 0xfff3d6 });
      const y = range(-.18, .08);
      for (let k = from; k < pos.length; k += 3) { pos[k] += tipAt.x; pos[k + 1] += tipAt.y + y; pos[k + 2] += tipAt.z; }
    }
  }
  return F.plant(F.paint(pos, col), spots, .03, 0x221d14);
};

// 2. Cỏ nến: mọc sát hai bờ suối
PM.nen = function (kit) {
  const F = PM.flora(kit), { V, range, riverX, riverW } = kit;
  const pos = [], col = [];
  for (let i = 0; i < 12; i++) F.leafStrip(pos, col, { a: i * 2.4, r0: range(0, .16), h: range(.65, 1.15), out: range(.08, .35), w: .028, base: 0x4c7a38, tip: 0x9ec158 });
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4 + .6, h = range(1, 1.45);
    F.leafStrip(pos, col, { a, r0: .1, h, out: .04, w: .016, base: 0x5d8040, tip: 0x8ea850 });
    const x = Math.cos(a) * .14, z = Math.sin(a) * .14;
    F.head(pos, col, V(x, h - .02, z), .065, .21, 0x7a4327);
    F.head(pos, col, V(x, h + .24, z), .012, .09, 0xc7b270);
  }
  const spots = [];
  [[6.2, -1], [2.2, -1], [1, -1], [-1.8, 1], [-4, 1], [-6.5, -1], [-9, 1], [-11, -1]].forEach(([z, side]) => {
    for (let k = 0; k < 2; k++) { const zz = z + k * .55; spots.push([riverX(zz) + side * (riverW(zz) + .12 + k * .15), zz, range(.75, 1)]); }
  });
  return F.plant(F.paint(pos, col), spots, .045);
};

// 3. Dương xỉ: tàu lá xẻ tỏa tròn
PM.duongXi = function (kit, spots) {
  const F = PM.flora(kit), { range } = kit;
  const parts = [], pos = [], col = [];
  for (let i = 0; i < 9; i++) {
    const g = F.frond({ len: range(1, 1.45), wid: .31, lift: range(.5, .85), drop: range(.35, .6), seg: 10, cut: .07, left: 0x5fc07a, right: 0x389a68, rib: 0xd4ee8c });
    g.rotateY(i * 2.4); parts.push(g);
  }
  parts.forEach(g => { pos.push(...g.attributes.position.array); col.push(...g.attributes.color.array); });
  return F.plant(F.paint(pos, col), spots, .02);
};

// 4. Cỏ ba lá: mảng lá hình tim, điểm hoa trắng
PM.baLa = function (kit, clovers) {
  const F = PM.flora(kit), { T, scene, dummy, range, pick, rnd, groundY } = kit;
  const sh = new T.Shape();
  for (let k = 0; k < 3; k++) {
    const a = k / 3 * Math.PI * 2, p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r];
    sh.moveTo(0, 0);
    sh.bezierCurveTo(...p(.55, -.85), ...p(1.3, -.5), ...p(.82, 0));
    sh.bezierCurveTo(...p(1.3, .5), ...p(.55, .85), 0, 0);
  }
  const geo = new T.ShapeGeometry(sh, 6); geo.rotateX(-Math.PI / 2);
  const total = clovers.reduce((n, c) => n + Math.round(c[2] * c[2] * 90), 0);
  const leaf = new T.InstancedMesh(geo, new T.MeshPhongMaterial({ specular: 0, side: T.DoubleSide, emissive: 0x0e1a0c }), total);
  const bloom = new T.InstancedMesh(new T.IcosahedronGeometry(.075, 0), kit.mat(0xfff0f4, { emissive: 0x302830 }), Math.ceil(total / 12));
  let n = 0, b = 0; const c = new T.Color();
  clovers.forEach(([cx, cz, cr]) => {
    for (let i = 0; i < Math.round(cr * cr * 90); i++, n++) {
      const a = range(0, 6.28), d = Math.sqrt(rnd()) * cr, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      const y = groundY(x, z) + range(.12, .34) * (1.15 - d / cr * .5);
      dummy.position.set(x, y, z); dummy.rotation.set(range(-.1, .45), range(0, 6.28), range(-.25, .25)); dummy.scale.setScalar(range(.1, .19)); dummy.updateMatrix();
      leaf.setMatrixAt(n, dummy.matrix); leaf.setColorAt(n, c.set(pick([0x3f8a4a, 0x55a455, 0x74bd5e, 0x91cd68])));
      if (n % 12 === 0) { dummy.position.y += .13; dummy.scale.setScalar(range(.7, 1.1)); dummy.updateMatrix(); bloom.setMatrixAt(b++, dummy.matrix); }
    }
  });
  bloom.count = b; leaf.receiveShadow = true; scene.add(leaf, bloom);
  return { leaf, bloom };
};

// 5. Cỏ hồng: bụi sợi mảnh phớt hồng
PM.hong = function (kit, spots) {
  const F = PM.flora(kit), { V, range } = kit;
  const pos = [], col = [];
  for (let i = 0; i < 190; i++) {
    const a = i * 2.39996, r0 = range(0, .3), h = range(.55, 1.25), out = range(.12, .65);
    F.leafStrip(pos, col, { a, r0, h, out, w: .018, base: 0x8a7f66, tip: 0xff8fc4 });
    if (i % 2) F.head(pos, col, V(Math.cos(a) * (r0 + out), h * (1 - .22 * Math.min(1, out)), Math.sin(a) * (r0 + out)), .035, .08, i % 4 === 1 ? 0xffa3d0 : 0xf47ab8);
  }
  return F.plant(F.paint(pos, col), spots, .05, 0x4a1c36);
};
})(typeof window !== 'undefined' ? window : globalThis);