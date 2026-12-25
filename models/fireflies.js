/* Đom đóm: 90 điểm sáng additive, bay lơ lửng. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.fireflies = function (kit, o) {
  const { T, scene, range, glowTexture, onFrame } = kit;
  const ffBase = [], ffGeo = new T.BufferGeometry();
  for (let i = 0; i < o.count; i++) ffBase.push([range(-14, 14), range(.4, 3), range(-15, 8), range(0, 6.28)]);
  ffGeo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(o.count * 3), 3));
  const flies = new T.Points(ffGeo, new T.PointsMaterial({ map: glowTexture(), size: .32, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  flies.frustumCulled = false; scene.add(flies);
  onFrame(t => {
    const p = ffGeo.attributes.position;
    ffBase.forEach(([x, y, z, ph], i) => p.setXYZ(i, x + Math.sin(t * .35 + ph) * .8, y + Math.sin(t * .7 + ph * 3) * .35, z + Math.cos(t * .28 + ph) * .8));
    p.needsUpdate = true;
  });
  return flies;
};
})(typeof window !== 'undefined' ? window : globalThis);