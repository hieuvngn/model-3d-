/* 3. Tre: khóm thân đốt, lá nhọn rủ. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.bamboo = function (kit, x, z, s) {
  const F = PM.flora(kit), { T, V, mat, dummy, range, pick } = kit;
  const t = new T.Group();
  const leafShape = new T.Shape();
  leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(.22, .13, .75, 0); leafShape.quadraticCurveTo(.22, -.11, 0, 0);
  const leafGeo = new T.ShapeGeometry(leafShape, 6);
  const stemCols = [0x9bb348, 0x7f9f3e, 0xb5bd55];
  for (let k = 0; k < 11; k++) {
    const culm = new T.Group(), h = range(3.4, 5.6), a = k * 2.39996, rad = .18 + Math.sqrt(k) * .22;
    const lx = Math.cos(a) * range(.05, .16), lz = Math.sin(a) * range(.04, .12);
    const color = pick(stemCols), n = Math.round(h / .62);
    const at = f => V(lx * h * f * f, h * f, lz * h * f * f);
    for (let i = 0; i < n; i++) {
      const p = at(i / n), q = at((i + 1) / n), dir = q.clone().sub(p), L = dir.length();
      const seg = new T.Mesh(new T.CylinderGeometry(.062, .072, L - .035, 6), mat(color));
      seg.position.copy(p).addScaledVector(dir, .5); seg.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); seg.castShadow = true; culm.add(seg);
      const node = new T.Mesh(new T.CylinderGeometry(.088, .088, .045, 6), mat(0xe2dc8c));
      node.position.copy(q); node.quaternion.copy(seg.quaternion); culm.add(node);
    }
    const leaves = new T.InstancedMesh(leafGeo, new T.MeshPhongMaterial({ specular: 0, side: T.DoubleSide, emissive: 0x16210a }), 80);
    const c = new T.Color();
    for (let i = 0; i < 80; i++) {
      const f = range(.52, 1.04), b = range(0, 6.28), out = range(.05, .6) * (1.15 - f * .6);
      dummy.position.copy(at(f)).add(V(Math.cos(b) * out, range(-.15, .15), Math.sin(b) * out));
      dummy.rotation.set(range(-.5, .5), -b, range(-1, -.15), 'YZX'); dummy.scale.setScalar(range(.55, .95)); dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix); leaves.setColorAt(i, c.set(pick([0x5f9a3c, 0x7bb446, 0x96c653, 0x4c8638])));
    }
    dummy.rotation.order = 'XYZ';
    leaves.castShadow = true; culm.add(leaves);
    culm.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad * .7); t.add(culm); F.sway(culm, .022);
  }
  F.place(t, x, z, s);
  return t;
};
})(typeof window !== 'undefined' ? window : globalThis);