/* Lõi dựng hình giấy: cache vật liệu và các khối cơ bản dùng chung cho mọi model.
   Không chạm DOM — scene, THREE và các hàm địa hình được truyền vào createKit(). */
(function (global) {
'use strict';

function createKit(o) {
  const T = o.T, scene = o.scene;
  const groundY = o.groundY, smooth = o.smooth, glowTexture = o.glowTexture;
  const riverX = o.riverX, riverW = o.riverW;
  const rnd = o.rnd, range = o.range, pick = o.pick;
  const onFrame = o.onFrame || function () {};
  const wind = [];          // các tán cây đung đưa
  const time = { value: 0 }; // uniform uTime dùng chung
  const dummy = new T.Object3D(); // dùng chung khi ghép instance

  const V = (x, y, z) => new T.Vector3(x, y, z);
  const mat = (color, extra = {}) =>
    new T.MeshPhongMaterial(Object.assign({ color, specular: 0x000000, flatShading: true }, extra));

  // Lông thú: dùng chung theo màu, emissive để không đen trong đêm
  const furs = new Map();
  function fur(c) {
    if (!furs.has(c)) furs.set(c, mat(c, { emissive: new T.Color(c).multiplyScalar(.16) }));
    return furs.get(c);
  }
  // Vải/giấy mỏng: thấy được cả hai mặt
  const sheets = new Map();
  function cloth(c) {
    if (!sheets.has(c)) sheets.set(c, mat(c, { side: T.DoubleSide, emissive: new T.Color(c).multiplyScalar(.18) }));
    return sheets.get(c);
  }

  const ico1 = new T.IcosahedronGeometry(1, 1), ico0 = new T.IcosahedronGeometry(1, 0);

  function add(parent, geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
    const m = new T.Mesh(geo, fur(color));
    m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scale); m.castShadow = true; parent.add(m); return m;
  }
  function thin(parent, geo, c, pos, rot, scale) { const m = add(parent, geo, c, pos, rot, scale); m.material = cloth(c); return m; }
  const ball = (p, c, size, pos, rot) => add(p, ico1, c, pos, rot, size);
  const gem = (p, c, size, pos, rot) => add(p, ico0, c, pos, rot, size);
  const cone = (p, c, rad, h, pos, rot, scale, seg = 6) => add(p, new T.ConeGeometry(rad, h, seg), c, pos, rot, scale);
  function tube(p, c, from, to, r0, r1) {
    const a = V(...from), dir = V(...to).sub(a), len = dir.length();
    const m = add(p, new T.CylinderGeometry(r1, r0, len, 6), c);
    m.position.copy(a).addScaledVector(dir, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); return m;
  }
  function group(parent, x = 0, y = 0, z = 0) { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; }

  // Mắt đen có chấm sáng
  function eye(p, x, y, z, r = .045) {
    const g = group(p, x, y, z);
    ball(g, 0x231a22, [r, r * 1.15, r]);
    ball(g, 0xffffff, [r * .34, r * .34, r * .34], [r * .55, r * .5, Math.sign(z || 1) * r * .6]);
    return g;
  }
  // Con vật nhìn về +x; yaw xoay cho quay mặt về phía người xem
  function animal(x, z, yaw, s, y) {
    const g = group(scene, x, y ?? groundY(x, z) - .04, z);
    g.rotation.y = yaw; g.scale.setScalar(s); return g;
  }
  const blink = (eyes, t, off) => { const shut = (t + off) % 4.3 < .13; eyes.forEach(e => { e.scale.y = shut ? .12 : 1; }); };

  let glowMap = null;
  function lantern(parent, pos, color = 0xffa63a, power = 1.1) {
    glowMap = glowMap || glowTexture();
    const g = group(parent, ...pos);
    const paper = new T.Mesh(new T.IcosahedronGeometry(.19, 1), new T.MeshBasicMaterial({ color })); paper.scale.y = 1.12; g.add(paper);
    [.21, -.21].forEach(y => add(g, new T.CylinderGeometry(.09, .09, .05, 8), 0x8a3326, [0, y, 0]));
    [0, Math.PI / 3, -Math.PI / 3].forEach(a => { const rib = new T.Mesh(new T.TorusGeometry(.192, .006, 4, 20), new T.MeshBasicMaterial({ color: 0xd9622b })); rib.scale.y = 1.12; rib.rotation.y = a; g.add(rib); });
    add(g, new T.ConeGeometry(.045, .17, 6), 0xd9442f, [0, -.31, 0]);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowMap, color: 0xffb45a, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending }));
    halo.scale.setScalar(1.5); g.add(halo);
    const light = new T.PointLight(0xff9a3c, power, 6.5, 1.4); g.add(light);
    onFrame(t => { const f = 1 + Math.sin(t * 7.3) * .05 + Math.sin(t * 13.7) * .04; light.intensity = power * f; halo.scale.setScalar(1.5 * f); });
    return g;
  }

  // Đường/dây nhiều điểm, cập nhật mỗi frame
  const stringLine = (color, n = 2) => {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
    const l = new T.Line(g, new T.LineBasicMaterial({ color })); l.frustumCulled = false; scene.add(l);
    return pts => { pts.forEach((p, i) => g.attributes.position.setXYZ(i, p.x, p.y, p.z)); g.attributes.position.needsUpdate = true; };
  };

  return {
    T, scene, V, mat, fur, cloth, add, thin, ball, gem, cone, tube, group, eye, animal, blink,
    lantern, stringLine, groundY, smooth, glowTexture, onFrame, wind, time, rnd, range, pick, dummy,
    riverX, riverW
  };
}

global.PM = global.PM || {};
global.PM.createKit = createKit;
})(typeof window !== 'undefined' ? window : globalThis);