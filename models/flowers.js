/* Hoa: 520 bông giấy 3 lớp (cánh, nhị, cọng), mọc thành khóm. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.flowers = function (kit, o) {
  const F = PM.flora(kit), { T, scene, dummy, range, pick } = kit;
  const flowerShape = new T.Shape();
  for (let i = 0; i <= 50; i++) {
    const a = i / 50 * Math.PI * 2, r = .55 + .45 * Math.abs(Math.sin(a * 2.5));
    flowerShape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const part = (geo, color) => { const m = new T.InstancedMesh(geo, new T.MeshPhongMaterial({ color, specular: 0, side: T.DoubleSide }), o.count); scene.add(m); return m; };
  const petals = part(new T.ShapeGeometry(flowerShape), 0xffffff);
  const hearts = part(new T.CircleGeometry(.3, 10), 0xffcf4a);
  const stems = part(new T.CylinderGeometry(.018, .018, 1, 4), 0x4f7d36);
  let fc, cx, cz;
  const col = new T.Color();
  F.scatter(o.count, (i, x, y, z) => {
    if (i % 13 === 0) { fc = pick([0xf29ac0, 0xb9a2f5, 0xffd75e, 0xfff5e8, 0xff9a6b]); cx = x; cz = z; }
    let fx = cx + range(-1.2, 1.2), fz = cz + range(-.9, .9);
    if (Math.abs(fx - kit.riverX(fz)) < kit.riverW(fz) + .35) { fx = x; fz = z; }
    if (o.bare.some(([a, b, c]) => Math.hypot(fx - a, fz - b) < c)) fz -= 3;
    const h = range(.35, .62), gy = kit.groundY(fx, fz);
    dummy.rotation.set(0, 0, 0); dummy.scale.set(1, h, 1); dummy.position.set(fx, gy + h / 2, fz); dummy.updateMatrix(); stems.setMatrixAt(i, dummy.matrix);
    const s = range(.11, .17);
    dummy.rotation.set(-.75, range(-.4, .4), range(0, 6)); dummy.scale.setScalar(s); dummy.position.set(fx, gy + h, fz); dummy.updateMatrix();
    petals.setMatrixAt(i, dummy.matrix); petals.setColorAt(i, col.set(fc));
    dummy.translateZ(.012); dummy.updateMatrix(); hearts.setMatrixAt(i, dummy.matrix);
  });
  return { petals, hearts, stems };
};
})(typeof window !== 'undefined' ? window : globalThis);