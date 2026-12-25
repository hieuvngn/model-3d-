/* Nguyên liệu thực vật dùng chung: giấy cắt, tàu lá, tán lá, cỏ, chậu.
   PM.flora(kit) memoize theo kit -> {paint, sheet, frond, fan, discGeo, leafMat,
   canopy, limb, trunkMat, place, sway, windy, scatter, leafStrip, plant, head}. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.flora = function (kit) {
  if (kit.__flora) return kit.__flora;
  const { T, scene, dummy, range, groundY, riverX, riverW } = kit;
  const V = kit.V;

  function paint(pos, col) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals(); return g;
  }
  const sheet = kit.mat(0xffffff, { vertexColors: true, side: T.DoubleSide, emissive: 0x0d120c });

  // Một tàu lá cắt giấy: sống lá cong, hai nửa hai sắc độ, mép răng cưa
  function frond({ len, wid, lift, drop, seg, cut, left, right, rib }) {
    const pos = [], col = [];
    const tri = (c, ...v) => { const k = new T.Color(c); v.forEach(p => { pos.push(p.x, p.y, p.z); col.push(k.r, k.g, k.b); }); };
    const spine = t => V(t * len, Math.sin(t * Math.PI * .75) * lift - t * t * drop, 0);
    const half = t => wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, t * .88 + .1))), .7);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg, t1 = (i + 1) / seg, a = spine(t0), b = spine(t1);
      [[1, left], [-1, right]].forEach(([side, c]) => {
        const edge = (t, shift) => { const p = spine(Math.min(1, t + shift)); const w = half(t); p.z += side * w; p.y -= w * .35; return p; };
        if (cut) tri(c, a, edge(t0, cut), b);
        else {
          const notch = (i + (side > 0 ? 0 : 2)) % 5 === 4 ? .04 : 0;
          const e0 = edge(t0, notch), e1 = edge(t1, -notch);
          tri(c, a, e0, e1); tri(c, a, e1, b);
        }
      });
      const up = V(0, .015, 0), w = V(0, .015, .045 * (1 - t0) + .01);
      tri(rib, a.clone().add(w), b.clone().add(up), a.clone().sub(V(0, -.015, w.z)));
    }
    return paint(pos, col);
  }
  function fan(group, geo, n, y, { tilt = 0, jitter = .25, turn = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(geo, sheet);
      m.rotation.order = 'YZX';
      m.rotation.set(range(-.25, .25), turn + i / n * 6.283 + range(-.2, .2), tilt + range(-jitter, jitter));
      m.position.y = y + range(-.08, .08); m.scale.setScalar(range(.85, 1.1)); m.castShadow = true; group.add(m);
    }
  }

  // Mảnh giấy hình hoa tròn, có viền sáng như mép cắt
  function paperDisc() {
    const N = 30, pos = [], col = [], idx = [];
    const ring = (k, c, z) => {
      for (let i = 0; i < N; i++) {
        const a = i / N * Math.PI * 2, r = (.82 + .2 * Math.abs(Math.sin(a * 3))) * k;
        pos.push(Math.cos(a) * r, Math.sin(a) * r, z); col.push(c, c, c);
      }
    };
    pos.push(0, 0, .06); col.push(.97, .97, .97);
    ring(.84, .97, .02); ring(.84, 1.2, .02); ring(1, 1.2, -.04);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      idx.push(0, 1 + i, 1 + j);
      const a = 1 + N + i, b = 1 + N + j, c = 1 + N * 2 + i, d = 1 + N * 2 + j;
      idx.push(a, c, b, b, c, d);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 2 ? 1 : 0), 3));
    g.setIndex(idx); return g;
  }
  const discGeo = paperDisc();
  const leafMat = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x000000, side: T.DoubleSide, emissive: 0x1c1a20 });

  function canopy(blobs, palette, size, sq = 1) {
    const items = [];
    const Z = V(0, 0, 1);
    blobs.forEach(([bx, by, bz, r]) => {
      const n = Math.round(r * r * 46);
      for (let i = 0; i < n; i++) {
        const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y);
        const d = V(Math.cos(a) * q, y, Math.sin(a) * q);
        const k = r * range(.94, 1.1), p = V(bx + d.x * k, by + d.y * k * sq, bz + d.z * k);
        if (blobs.some(([ox, oy, oz, or]) => (ox !== bx || oy !== by) && Math.hypot(p.x - ox, (p.y - oy) / sq, p.z - oz) < or * .82)) continue;
        const level = Math.max(0, Math.min(palette.length - 1, Math.floor(((y + 1) / 2 + range(-.28, .28)) * palette.length)));
        items.push({ p, d, c: palette[level], s: size * range(.75, 1.25) });
      }
    });
    const group = new T.Group();
    const mesh = new T.InstancedMesh(discGeo, leafMat, items.length);
    const color = new T.Color();
    items.forEach((it, i) => {
      dummy.position.copy(it.p);
      dummy.quaternion.setFromUnitVectors(Z, it.d.clone().add(V(range(-.25, .25), range(-.1, .35), range(.05, .45))).normalize());
      dummy.rotateZ(range(0, 6.28));
      dummy.scale.setScalar(it.s); dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix); mesh.setColorAt(i, color.set(it.c));
    });
    mesh.castShadow = true;
    group.add(mesh);
    blobs.forEach(([x, y, z, r]) => {
      const core = new T.Mesh(new T.IcosahedronGeometry(r * .86, 1), kit.mat(palette[1] || palette[0], { emissive: 0x111014 }));
      core.position.set(x, y, z); core.scale.y = sq; group.add(core);
    });
    return group;
  }

  const trunkMat = kit.mat(0x5a3426);
  function limb(group, from, to, r0, r1) {
    const dir = new T.Vector3().subVectors(to, from);
    const m = new T.Mesh(new T.CylinderGeometry(r1, r0, dir.length(), 6), trunkMat);
    m.position.copy(from).addScaledVector(dir, .5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    m.castShadow = true; group.add(m);
  }
  function place(tree, x, z, s) {
    tree.position.set(x, groundY(x, z) - .1, z); tree.scale.setScalar(s); scene.add(tree);
  }
  function sway(obj, amp) { kit.wind.push({ obj, amp, p: range(0, 6) }); }

  // Gió: uốn theo instanceMatrix + độ cao, dùng chung uniform uTime
  function windy(material, strength) {
    material.onBeforeCompile = sh => {
      sh.uniforms.uTime = kit.time;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         float ph = instanceMatrix[3].x * .6 + instanceMatrix[3].z * .8;
         transformed.x += sin(uTime * 1.6 + ph) * ${strength.toFixed(3)} * position.y * position.y;`);
    };
    return material;
  }
  function scatter(count, fn) {
    let n = 0;
    while (n < count) {
      const x = range(-24, 24), z = range(-19, 13);
      if (Math.abs(x - riverX(z)) < riverW(z) + .35) continue;
      fn(n++, x, groundY(x, z), z);
    }
  }

  // Một lá cỏ dài, cong dần ra ngoài; ghi vào mảng pos/col
  function leafStrip(pos, col, { a, r0, h, out, w, base, tip }) {
    const c0 = new T.Color(base), c1 = new T.Color(tip), n = 5, dx = Math.cos(a), dz = Math.sin(a);
    const pt = (i, side) => {
      const t = i / n, d = r0 + out * t * t, half = w * (1 - t * .92) * side;
      return V(dx * d - dz * half, h * (t - .22 * t * t * t * Math.min(1, out)), dz * d + dx * half);
    };
    for (let i = 0; i < n; i++) {
      const q = [[i, -1], [i, 1], [i + 1, -1], [i + 1, -1], [i, 1], [i + 1, 1]];
      q.forEach(([j, side]) => { const p = pt(j, side), c = c0.clone().lerp(c1, j / n); pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); });
    }
  }
  // Đặt nhiều bản sao của một hình, cùng đung đưa theo gió
  function plant(geo, spots, strength = .035, glow = 0x10140a) {
    const m = new T.InstancedMesh(geo, windy(new T.MeshPhongMaterial({ vertexColors: true, specular: 0, side: T.DoubleSide, emissive: glow }), strength), spots.length);
    spots.forEach(([x, z, s = 1], i) => {
      dummy.position.set(x, groundY(x, z) - .08, z); dummy.rotation.set(0, range(0, 6.28), 0); dummy.scale.setScalar(s * range(.88, 1.12)); dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.castShadow = true; m.frustumCulled = false; scene.add(m); return m;
  }
  // Bông (lau, cỏ nến) gắn trên đầu cọng
  function head(pos, col, at, rx, ry, color, sides = 6) {
    const g = new T.OctahedronGeometry(1, 0), p = g.attributes.position, c = new T.Color(color);
    for (let i = 0; i < p.count; i++) {
      pos.push(at.x + p.getX(i) * rx, at.y + p.getY(i) * ry, at.z + p.getZ(i) * rx);
      const k = i % sides < 3 ? 1 : .88; col.push(c.r * k, c.g * k, c.b * k);
    }
  }

  return kit.__flora = {
    V, paint, sheet, frond, fan, paperDisc, discGeo, leafMat, canopy,
    limb, trunkMat, place, sway, windy, scatter, leafStrip, plant, head
  };
};
})(typeof window !== 'undefined' ? window : globalThis);