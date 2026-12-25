/* Nguyên liệu môi trường dùng chung: texture bạt/chữ Hán, đèn lồng đỏ, dây đèn,
   dây điện, mái che, khói. PM.envKit(kit) memoize theo kit. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.envKit = function (kit) {
  if (kit.__env) return kit.__env;
  const { T, group, onFrame } = kit;
  const cache = new Map();

  const hex = c => '#' + ('000000' + (c >>> 0).toString(16)).slice(-6);
  const CJK = '"Noto Sans CJK SC","Noto Sans CJK TC","Noto Sans SC","Microsoft YaHei",sans-serif';

  // Đặt model: o.parent dùng toạ độ cục bộ (lx, ly, lz), ngược lại toạ độ thế giới.
  function place(o) {
    let g;
    if (o.parent) g = group(o.parent, o.lx || 0, o.ly || 0, o.lz || 0);
    else g = group(kit.scene, o.x || 0, o.y != null ? o.y : kit.groundY(o.x || 0, o.z || 0), o.z || 0);
    g.rotation.y = o.yaw || 0; g.scale.setScalar(o.s || 1); return g;
  }

  function box(parent, w, h, d, color, pos, rot) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), kit.fur(color));
    m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  function cyl(parent, rt, rb, h, color, pos, rot, seg = 10) {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), kit.fur(color));
    m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  function sphere(parent, r, color, pos, scale) {
    const m = new T.Mesh(new T.SphereGeometry(r, 8, 6), kit.fur(color));
    m.position.set(pos[0], pos[1], pos[2]);
    if (scale) m.scale.set(scale[0], scale[1], scale[2]);
    m.castShadow = true; parent.add(m); return m;
  }

  // ---------- texture vẽ bằng canvas ----------
  function tex(key, w, h, draw) {
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.anisotropy = 4; t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    cache.set(key, t); return t;
  }

  // Sọc dọc cho bạt; trả về bản clone để mỗi mái có repeat riêng.
  function stripeTexture(c1, c2, n) {
    n = n || 6;
    const key = 'stripe|' + c1 + '|' + c2 + '|' + n;
    const base = tex(key, 128, 128, (g) => {
      g.fillStyle = hex(c1); g.fillRect(0, 0, 128, 128);
      g.fillStyle = hex(c2);
      const step = 128 / n;
      for (let i = 0; i < n; i += 2) g.fillRect(i * step, 0, step, 128);
      g.globalAlpha = .12; g.fillStyle = '#000';
      for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 4, 128, 2);
    });
    const t = base.clone(); t.needsUpdate = true;
    t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }

  // Biển chữ Hán: ngang hoặc dọc, có viền, chữ phát sáng.
  function signTexture(text, o) {
    o = o || {};
    const vertical = !!o.vertical;
    const w = o.w || (vertical ? 256 : 512), h = o.h || (vertical ? 512 : 256);
    const key = ['sign', text, w, h, o.fg, o.bg, o.sub, o.subColor, vertical].join('|');
    return tex(key, w, h, (g) => {
      const bg = hex(o.bg != null ? o.bg : 0x17121a);
      const fg = hex(o.fg != null ? o.fg : 0xff5a3c);
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.strokeStyle = hex(o.accent != null ? o.accent : 0xd7a84c);
      g.lineWidth = Math.max(4, w * .015);
      g.strokeRect(10, 10, w - 20, h - 20);
      g.globalAlpha = .35; g.strokeRect(22, 22, w - 44, h - 44); g.globalAlpha = 1;

      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = fg; g.shadowBlur = 22; g.fillStyle = fg;
      if (vertical) {
        const chars = Array.from(text);
        const size = Math.min(w * .58, (h - 72) / Math.max(chars.length, 1) * .82);
        g.font = '900 ' + Math.round(size) + 'px ' + CJK;
        const step = (h - 56) / chars.length;
        chars.forEach((ch, i) => g.fillText(ch, w / 2, 28 + step * (i + .5)));
      } else {
        let size = Math.min(h * .6, w * .6);
        g.font = '900 ' + Math.round(size) + 'px ' + CJK;
        while (g.measureText(text).width > w - 64 && size > 22) {
          size -= 4; g.font = '900 ' + Math.round(size) + 'px ' + CJK;
        }
        const ty = o.sub ? h * .42 : h * .5;
        g.fillText(text, w / 2, ty);
        if (o.sub) {
          g.shadowBlur = 8; g.fillStyle = hex(o.subColor != null ? o.subColor : 0xffd27a);
          g.font = '700 ' + Math.round(size * .3) + 'px ' + CJK;
          g.fillText(o.sub, w / 2, h * .78);
        }
      }
    });
  }

  function mapTexture(key, w, h, draw) { return tex(key, w, h, draw); }

  // Quầng sáng additive dùng glowTexture của kit.
  function glowSprite(parent, pos, color, size, opacity) {
    const s = new T.Sprite(new T.SpriteMaterial({
      map: kit.glowTexture(), color: color != null ? color : 0xffb45a,
      transparent: true, opacity: opacity != null ? opacity : .5,
      depthWrite: false, blending: T.AdditiveBlending
    }));
    s.position.set(pos[0], pos[1], pos[2]);
    s.scale.setScalar(size || 1); parent.add(s); return s;
  }

  // ---------- đèn lồng đỏ ----------
  const bulbGeo = new T.SphereGeometry(.05, 6, 5);
  const bulbMats = new Map();
  function bulbMat(c) {
    if (!bulbMats.has(c)) bulbMats.set(c, new T.MeshBasicMaterial({ color: c }));
    return bulbMats.get(c);
  }

  function redLantern(parent, pos, s, o) {
    o = o || {}; s = s || 1;
    const color = o.color != null ? o.color : 0xff4a32;
    const pivot = group(parent, pos[0], pos[1], pos[2]);
    const root = group(pivot); root.scale.setScalar(s);
    const phase = (pos[0] * 1.7 + pos[2] * 2.3) % 6.283;

    const body = new T.Mesh(new T.SphereGeometry(.24, 10, 7), new T.MeshBasicMaterial({ color }));
    body.scale.y = 1.25; body.castShadow = true; root.add(body);
    const capMat = kit.fur(0xc9a24a), ribMat = kit.fur(0xd7a84c);
    [-1, 1].forEach(side => {
      const cap = new T.Mesh(new T.CylinderGeometry(.1, .12, .07, 8), capMat);
      cap.position.y = side * .3; cap.castShadow = true; root.add(cap);
    });
    [0, Math.PI / 3, -Math.PI / 3].forEach(a => {
      const rib = new T.Mesh(new T.TorusGeometry(.243, .007, 4, 16), ribMat);
      rib.scale.y = 1.25; rib.rotation.y = a; root.add(rib);
    });
    const rope = new T.Mesh(new T.CylinderGeometry(.008, .008, .22, 4), kit.fur(0x3a2a24));
    rope.position.y = .42; root.add(rope);
    const tassel = new T.Mesh(new T.ConeGeometry(.065, .3, 6), kit.fur(0xc23b2b));
    tassel.position.y = -.48; tassel.rotation.x = Math.PI; root.add(tassel);
    const halo = glowSprite(root, [0, 0, 0], color, 1.15, .42);

    let light = null;
    if (o.light) {
      light = new T.PointLight(color, o.power || .9, o.range || 7, 1.5);
      pivot.add(light);
    }
    onFrame(t => {
      const sway = Math.sin(t * 1.15 + phase);
      pivot.rotation.z = sway * .07;
      pivot.rotation.x = Math.cos(t * .83 + phase) * .045;
      root.rotation.y = sway * .1;
      const f = 1 + Math.sin(t * 6.7 + phase) * .04 + Math.sin(t * 12.1 + phase) * .03;
      if (light) light.intensity = (o.power || .9) * f;
      halo.material.opacity = .42 * f;
    });
    pivot.userData.body = body;
    return pivot;
  }

  // ---------- dây điện ----------
  function wire(parent, a, b, sag, color, radius, wobble) {
    sag = sag == null ? .6 : sag; radius = radius || .012;
    const pts = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      pts.push(new T.Vector3(
        a[0] + (b[0] - a[0]) * u + Math.sin(u * Math.PI) * Math.sin(u * 7.1 + 1.3) * (wobble || 0),
        a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag,
        a[2] + (b[2] - a[2]) * u + Math.cos(u * Math.PI) * Math.sin(u * 5.7) * (wobble || 0)
      ));
    }
    const curve = new T.CatmullRomCurve3(pts);
    const m = new T.Mesh(new T.TubeGeometry(curve, 20, radius, 4, false), kit.fur(color != null ? color : 0x1a1418));
    m.castShadow = false; m.frustumCulled = false; parent.add(m); return m;
  }

  // Dây treo bóng đèn nhỏ; trả về group các bóng để nhấp nháy.
  function bulbString(parent, a, b, count, sag, color) {
    wire(parent, a, b, sag, 0x241b18, .009, 0);
    const g = group(parent); const bulbs = [];
    const mat = bulbMat(color != null ? color : 0xffd48a);
    for (let i = 0; i < count; i++) {
      const u = (i + .5) / count;
      const m = new T.Mesh(bulbGeo, mat);
      m.position.set(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag - .06,
        a[2] + (b[2] - a[2]) * u
      );
      g.add(m); bulbs.push(m);
    }
    onFrame(t => bulbs.forEach((m, i) => {
      m.scale.setScalar(.85 + Math.sin(t * 3.1 + i * .7) * .15);
    }));
    return g;
  }

  // ---------- mái che/bạt ----------
  function awning(parent, o) {
    o = o || {};
    const w = o.w || 2.8, d = o.d || 2.1, y = o.y != null ? o.y : 2.35;
    const tilt = o.tilt != null ? o.tilt : .16;
    const map = stripeTexture(o.c1 != null ? o.c1 : 0xb6362e, o.c2 != null ? o.c2 : 0xf0dfbd, o.n);
    map.repeat.set(Math.max(1, w / 1.05), Math.max(1, d / 1.05));
    const mat = kit.mat(0xffffff, { map: map });
    const g = group(parent, 0, y, 0);
    const top = new T.Mesh(new T.BoxGeometry(w, .045, d), mat);
    top.rotation.x = tilt; top.castShadow = true; top.receiveShadow = true; g.add(top);

    // Diềm trước: dải sọc rủ xuống, thêm tua giấy.
    const frontMap = stripeTexture(o.c1 != null ? o.c1 : 0xb6362e, o.c2 != null ? o.c2 : 0xf0dfbd, Math.max(4, Math.round(w / .35)));
    frontMap.repeat.set(Math.max(1, w / .5), 1);
    const front = new T.Mesh(new T.BoxGeometry(w, .24, .035), kit.mat(0xffffff, { map: frontMap }));
    front.position.set(0, -d / 2 * Math.sin(tilt) - .11, d / 2 * Math.cos(tilt) + .02);
    front.castShadow = true; g.add(front);

    const fringe = new T.Mesh(new T.BoxGeometry(w, .08, .025), kit.fur(o.fringe != null ? o.fringe : 0xd7a84c));
    fringe.position.copy(front.position); fringe.position.y -= .15; g.add(fringe);
    for (let i = 0; i < 6; i++) {
      const notch = new T.Mesh(new T.ConeGeometry(.06, .12, 4), kit.fur(o.fringe != null ? o.fringe : 0xd7a84c));
      notch.position.set(-w / 2 + .12 + i * (w - .24) / 5, front.position.y - .2, front.position.z);
      notch.rotation.x = Math.PI; g.add(notch);
    }
    return g;
  }

  // Khói/khí nóng: các đĩa giấy bốc lên.
  function smoke(parent, pos, color, n, speed) {
    n = n || 5; speed = speed || .18;
    const g = group(parent, pos[0], pos[1], pos[2]);
    const puffs = [];
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(new T.CircleGeometry(.13, 7), new T.MeshBasicMaterial({
        color: color != null ? color : 0xdfe3ea, transparent: true, opacity: .3,
        depthWrite: false, side: T.DoubleSide, fog: false
      }));
      g.add(m); puffs.push(m);
    }
    onFrame(t => puffs.forEach((m, i) => {
      const q = (t * speed + i / n) % 1;
      m.position.set(Math.sin(q * 5.2 + i * 1.7) * .17, q * 1.25, Math.cos(q * 4.7 + i) * .12);
      m.scale.setScalar(.5 + q * 1.6);
      m.material.opacity = .32 * (1 - q) * kit.smooth(0, .16, q);
    }));
    return g;
  }

  return kit.__env = {
    place, box, cyl, sphere, tex, signTexture, stripeTexture, mapTexture,
    glowSprite, redLantern, bulbString, wire, awning, smoke, hex, bulbMat
  };
};
})(typeof window !== 'undefined' ? window : globalThis);
