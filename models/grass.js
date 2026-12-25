/* Cỏ: 17k cọng giấy mỏng, uốn theo gió, thưa ở các khoảng trống. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.grass = function (kit, o) {
  const F = PM.flora(kit), { T, scene, dummy, range, pick } = kit;
  const bg = new T.BufferGeometry();
  bg.setAttribute('position', new T.Float32BufferAttribute([-.055, 0, 0, .055, 0, 0, -.035, .6, 0, .035, .6, 0, .02, 1, 0], 3));
  bg.setAttribute('normal', new T.Float32BufferAttribute(Array(5).fill([0, 1, 0]).flat(), 3));
  bg.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 0, 2, 1, 1, 2, 3, 2, 4, 3]);
  const grass = new T.InstancedMesh(bg, F.windy(new T.MeshPhongMaterial({ specular: 0 }), .16), o.count);
  const col = new T.Color();
  F.scatter(o.count, (i, x, y, z) => {
    dummy.position.set(x, y - .03, z);
    dummy.rotation.set(range(-.15, .15), range(-.9, .9), range(-.3, .3));
    const low = o.bare.some(([a, b, c]) => Math.hypot(x - a, z - b) < c) ? .35 : 1;
    dummy.scale.set(range(.8, 1.2), range(.25, .62) * low, 1); dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix); grass.setColorAt(i, col.set(pick([0x6b9c46, 0x82b04f, 0x97bf58, 0xabc862, 0x5a8b42])));
  });
  grass.receiveShadow = true; scene.add(grass);
  return grass;
};
})(typeof window !== 'undefined' ? window : globalThis);