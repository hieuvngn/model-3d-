/* Cánh hoa anh đào rơi: 70 mảnh giấy xoay, mờ dần ở hai đầu. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.petals = function (kit, o) {
  const { T, scene, dummy, range, onFrame } = kit;
  const petalGeo = new T.CircleGeometry(.09, 6); petalGeo.scale(1, .65, 1);
  const falling = new T.InstancedMesh(petalGeo, new T.MeshBasicMaterial({ color: 0xf6bdd4, side: T.DoubleSide }), o.count);
  const fallData = Array.from({ length: o.count }, (_, i) => {
    const [x, z] = o.spots[i % 2];
    return { x: x + range(-2, 2), z: z + range(-1.5, 1.5), o: range(0, 1), p: range(0, 6) };
  });
  falling.frustumCulled = false; scene.add(falling);
  onFrame(t => {
    fallData.forEach((f, i) => {
      const q = (t * .09 + f.o) % 1;
      dummy.position.set(f.x + q * 1.8 + Math.sin(t * 1.4 + f.p) * .35, 3.2 * (1 - q), f.z);
      dummy.rotation.set(t * 1.3 + f.p, t * .9, f.p); dummy.scale.setScalar(Math.min(1, q * 8, (1 - q) * 8)); dummy.updateMatrix();
      falling.setMatrixAt(i, dummy.matrix);
    });
    falling.instanceMatrix.needsUpdate = true;
  });
  return falling;
};
})(typeof window !== 'undefined' ? window : globalThis);