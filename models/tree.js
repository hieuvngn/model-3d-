/* Cây tán tròn, liễu rủ, thông xếp tầng. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.GREEN = [0x3f7a35, 0x4f8c39, 0x63a042, 0x7ab44b, 0x93c456];
PM.PINK = [0xb9668f, 0xd180a6, 0xe596ba, 0xf0b0cc, 0xfacbdd];

// Tán tròn nhiều khối, thân 4 nhánh
PM.leafyTree = function (kit, x, z, s, palette) {
  const F = PM.flora(kit), { T, V } = kit;
  const t = new T.Group();
  F.limb(t, V(0, 0, 0), V(.1, 1.7, 0), .34, .24);
  F.limb(t, V(.1, 1.7, 0), V(-.9, 3.1, .1), .2, .09);
  F.limb(t, V(.1, 1.7, 0), V(.9, 3.3, -.1), .18, .08);
  F.limb(t, V(.1, 1.7, 0), V(0, 3.7, 0), .22, .1);
  const crown = F.canopy([[0, 4.1, 0, 1.45], [-1.45, 3.35, .2, 1.05], [1.45, 3.5, -.1, 1.1], [.5, 3.15, .8, .85], [-.5, 4.75, -.2, .85]], palette, .3);
  t.add(crown); F.sway(crown, .012); F.place(t, x, z, s);
  return t;
};

// Liễu rủ: tán nhỏ + 1300 lá dài thả xuống
PM.willow = function (kit, x, z, s) {
  const F = PM.flora(kit), { T, V, dummy, range, pick } = kit;
  const t = new T.Group();
  F.limb(t, V(0, 0, 0), V(.15, 2.4, 0), .38, .24);
  F.limb(t, V(.15, 2.4, 0), V(.9, 4, 0), .2, .08);
  F.limb(t, V(.15, 2.4, 0), V(-.6, 4.1, .2), .2, .08);
  const crown = new T.Group();
  crown.add(F.canopy([[0, 4.3, 0, 1.25]], [0x6e9a3c, 0x83ad45, 0x9bc04f, 0xb2d05c], .27));
  const shape = new T.Shape();
  shape.moveTo(0, .26); shape.quadraticCurveTo(.13, 0, 0, -.26); shape.quadraticCurveTo(-.13, 0, 0, .26);
  const leaves = new T.InstancedMesh(new T.ShapeGeometry(shape, 5), new T.MeshPhongMaterial({ specular: 0, side: T.DoubleSide, emissive: 0x1a2a08 }), 1300);
  let n = 0; const c = new T.Color();
  for (let k = 0; k < 100; k++) {
    const a = k * 2.39996, rad = range(.9, 2.25), top = 5.1 - rad * .45, len = range(1.8, 3.7);
    const col = pick([0x8db548, 0xa4c654, 0x7aa53f, 0xbbd463]);
    for (let d = 0; d < len && n < 1300; d += .3) {
      const r = rad + Math.sin(d / len * 1.6) * .35;
      dummy.position.set(Math.cos(a) * r, top - d, Math.sin(a) * r);
      dummy.rotation.set(0, -a + Math.PI / 2, range(-.35, .35));
      dummy.scale.setScalar(range(.8, 1.15)); dummy.updateMatrix();
      leaves.setMatrixAt(n, dummy.matrix); leaves.setColorAt(n++, c.set(col));
    }
  }
  leaves.count = n; leaves.castShadow = true; crown.add(leaves);
  t.add(crown); F.sway(crown, .018); F.place(t, x, z, s);
  return t;
};

// Thông: 5 tầng lá cắt giấy, 3 bảng màu dùng chung
function pineTier(kit, r, h, base, rim) {
  const T = kit.T;
  const N = 16, pos = [], col = [], c1 = new T.Color(base), c2 = new T.Color(rim);
  const pt = i => { const a = i / N * Math.PI * 2, k = i % 2 ? .78 : 1; return new T.Vector3(Math.cos(a) * r * k, i % 2 ? h * .13 : 0, Math.sin(a) * r * k); };
  const apex = new T.Vector3(0, h, 0);
  const tri = (c, ...v) => v.forEach(p => { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); });
  for (let i = 0; i < N; i++) {
    const a = pt(i), b = pt((i + 1) % N);
    const ai = a.clone().lerp(apex, .1), bi = b.clone().lerp(apex, .1);
    tri(c1, ai, apex, bi);
    tri(c2, a, ai, b); tri(c2, b, ai, bi);
    tri(c1.clone().multiplyScalar(.6), a, b, new T.Vector3(0, h * .2, 0));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); return g;
}
function pineSets(kit) {
  if (kit.__pineSets) return kit.__pineSets;
  const sets = [[0x2c6b55, 0x4b8e70], [0x347760, 0x579c7c], [0x255a4c, 0x3f7c66]]
    .map(([a, b]) => Array.from({ length: 5 }, (_, i) => pineTier(kit, 1.35 - i * .21, 1.35 - i * .07, a, b)));
  const mat = kit.mat(0xffffff, { vertexColors: true, side: kit.T.DoubleSide });
  return kit.__pineSets = { sets, mat };
}
PM.pine = function (kit, x, y, z, s) {
  const F = PM.flora(kit), { T, V, range, pick } = kit, P = pineSets(kit);
  const t = new T.Group(), set = pick(P.sets);
  F.limb(t, V(0, 0, 0), V(0, 1, 0), .22, .16);
  const top = new T.Group();
  set.forEach((g, i) => {
    const m = new T.Mesh(g, P.mat); m.position.y = .7 + i * .65; m.rotation.y = range(0, 6); m.castShadow = true; top.add(m);
  });
  t.add(top); F.sway(top, .008); t.position.set(x, y, z); t.scale.setScalar(s); kit.scene.add(t);
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);