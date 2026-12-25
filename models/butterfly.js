/* 7. Bướm bay quanh hoa.
   PM.butterflies(kit, [[x, y, z, color], ...]) -> [group] */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

function wingGeo(kit) {
  if (kit.__wingGeo) return kit.__wingGeo;
  const T = kit.T, sh = new T.Shape();
  sh.moveTo(.03, 0); sh.bezierCurveTo(.4, .08, .42, .5, .17, .45); sh.bezierCurveTo(.04, .42, 0, .24, -.02, .15);
  sh.bezierCurveTo(-.06, .36, -.34, .36, -.28, .16); sh.bezierCurveTo(-.24, .04, -.1, 0, -.04, 0);
  const g = new T.ShapeGeometry(sh, 10); g.rotateX(Math.PI / 2);
  return kit.__wingGeo = g;
}

PM.butterflies = function (kit, list) {
  const { T, V, group, ball, tube, scene, onFrame } = kit;
  const wg = wingGeo(kit);
  return list.map(([x, y, z, color], i) => {
    const g = group(scene, x, y, z); g.rotation.order = 'YZX';
    const paint2 = c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide });
    const wings = [1, -1].map(side => {
      const w = group(g); w.scale.z = side;
      w.add(new T.Mesh(wg, paint2(color)));
      const inner = new T.Mesh(wg, paint2(0xfffbe8)); inner.scale.set(.5, 1, .55); inner.position.y = .006; w.add(inner);
      const dot = new T.Mesh(new T.CircleGeometry(.04, 8), paint2(0x5a3558)); dot.rotation.x = -Math.PI / 2; dot.position.set(.17, .012, .3); w.add(dot);
      return w;
    });
    ball(g, 0x33222e, [.17, .035, .035]);
    [1, -1].forEach(side => tube(g, 0x33222e, [.13, 0, side * .02], [.27, .12, side * .09], .008, .008));
    g.scale.setScalar(.72);
    const home = V(x, y, z), at = q => V(home.x + Math.sin(q * .47 + i) * 1.1 + Math.sin(q * 1.13) * .35, home.y + Math.sin(q * .93 + i * 2) * .4, home.z + Math.cos(q * .39 + i * 3) * .8);
    onFrame(t => {
      const a = at(t), b = at(t + .08);
      g.position.copy(a); g.position.y += Math.sin(t * 13 + i) * .04;
      g.rotation.set(.45, Math.atan2(-(b.z - a.z), b.x - a.x), 0);
      const flap = Math.sin(t * 13 + i) * .85 + .25;
      wings[0].rotation.x = -flap; wings[1].rotation.x = flap;
    });
    return g;
  });
};
})(typeof window !== 'undefined' ? window : globalThis);