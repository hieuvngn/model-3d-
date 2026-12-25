/* Nguyên liệu nhân vật dùng chung: tạp dề, quạt giấy, ly trà sữa, bát, túi, mũ,
   kính, ghế đẩu, khay, quầng sáng. Memoize theo kit như flora/envKit. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.charKit = function (kit) {
  if (kit.__char) return kit.__char;
  const { T, group, add, ball, tube } = kit;
  let glowMap = null;

  // Tạp dề trước bụng; nhân vật hướng +x.
  function apron(body, color, o) {
    o = o || {};
    const g = group(body, .205, o.y != null ? o.y : .99, 0);
    const front = new T.Mesh(new T.PlaneGeometry(o.w || .36, o.h || .52), kit.cloth(color));
    front.rotation.y = Math.PI / 2; front.castShadow = true; g.add(front);
    if (o.bib !== false) {
      const bh = o.bh || .2;
      const bib = new T.Mesh(new T.PlaneGeometry(o.bw || .24, bh), kit.cloth(color));
      bib.position.y = (o.h || .52) / 2 + bh / 2 - .02;
      bib.rotation.y = Math.PI / 2; bib.castShadow = true; g.add(bib);
    }
    if (o.ties !== false) {
      [-.1, .1].forEach(z => tube(body, color, [.17, 1.34, z], [.17, 1.22, z], .012, .012));
      tube(body, color, [.17, .86, .18], [-.18, .88, .18], .014, .014);
      tube(body, color, [.17, .86, -.18], [-.18, .88, -.18], .014, .014);
    }
    return g;
  }

  // Quạt giấy nửa vòng, tay cầm ở dưới; mặt phẳng quay về +x.
  function fan(parent, color, o) {
    o = o || {};
    const g = group(parent, o.x || 0, o.y || 0, o.z || 0);
    const r = o.r || .17;
    const paper = new T.Mesh(new T.CircleGeometry(r, 10, 0, Math.PI), kit.cloth(color));
    paper.castShadow = true; g.add(paper);
    [0, Math.PI / 3, Math.PI * 2 / 3, Math.PI].forEach(a => {
      const rib = new T.Mesh(new T.CylinderGeometry(.004, .006, r, 4), kit.fur(o.rib || 0x5a4030));
      rib.position.set(Math.cos(a) * r / 2, Math.sin(a) * r / 2, .006);
      rib.rotation.z = a - Math.PI / 2; g.add(rib);
    });
    tube(g, o.rib || 0x5a4030, [0, -.02, 0], [0, -.18, 0], .008, .006);
    g.rotation.y = o.yaw != null ? o.yaw : Math.PI / 2;
    return g;
  }

  // Ly trà sữa có trân châu + ống hút.
  function cup(parent, o) {
    o = o || {};
    const g = group(parent, o.x || 0, o.y || 0, o.z || 0);
    const r = o.r || .07, h = o.h || .22;
    const glass = new T.Mesh(new T.CylinderGeometry(r, r * .86, h, 10),
      kit.mat(0xf5eee0, { transparent: true, opacity: .38, depthWrite: false }));
    glass.castShadow = true; g.add(glass);
    const tea = new T.Mesh(new T.CylinderGeometry(r * .84, r * .75, h * .62, 10), kit.fur(o.tea || 0xc9a06a));
    tea.position.y = -h * .14; g.add(tea);
    if (o.boba !== false) {
      for (let i = 0; i < 6; i++) {
        ball(g, 0x3a2420, [.013, .013, .013],
          [(i % 3 - 1) * .03, -h * .4 + Math.floor(i / 3) * .022, (i % 2 ? .022 : -.022)]);
      }
    }
    tube(g, o.straw || 0xe2604a, [0, h * .36, 0], [.02, h * .72, .01], .008, .008);
    if (o.tilt) g.rotation.z = o.tilt;
    return g;
  }

  // Bát giấy + mì/đồ ăn, đũa đặt ngang.
  function bowl(parent, o) {
    o = o || {};
    const g = group(parent, o.x || 0, o.y || 0, o.z || 0);
    const body = new T.Mesh(new T.CylinderGeometry(.12, .085, .11, 10, 1, true), kit.cloth(o.color || 0xf3e6d2));
    body.castShadow = true; g.add(body);
    add(g, new T.CylinderGeometry(.122, .122, .014, 10), o.trim || 0xd7a84c, [0, .055, 0]);
    add(g, new T.CylinderGeometry(.106, .106, .025, 10), o.food || 0xd9b06a, [0, .062, 0]);
    [0, 1, 2].forEach(i => {
      const h = add(g, new T.TorusGeometry(.045 + i * .008, .009, 4, 8), 0xf0d08a,
        [.01 * i, .08 + i * .008, .02 * i], [Math.PI / 2, 0, 0]);
      h.scale.z = .7;
    });
    [0, .025].forEach(z => tube(g, 0x8a5a3a, [-.04, .14, z - .03], [.2, .15, z + .04], .006, .004));
    return g;
  }

  // Túi đeo: backpack sau lưng hoặc satchel bên hông.
  function bag(body, color, kind) {
    const g = group(body);
    if (kind === 'backpack') {
      add(g, new T.BoxGeometry(.16, .32, .3), color, [-.27, 1.04, 0], [0, 0, .05]);
      add(g, new T.BoxGeometry(.13, .1, .22), 0x3a2a24, [-.28, .86, 0]);
      [-.13, .13].forEach(z => {
        tube(g, color, [-.14, 1.3, z], [.15, 1.18, z], .016, .016);
        tube(g, color, [.15, 1.18, z], [.2, .98, z], .014, .014);
      });
    } else {
      add(g, new T.BoxGeometry(.16, .26, .3), color, [.03, .84, .3], [0, 0, -.12]);
      add(g, new T.BoxGeometry(.15, .06, .28), 0x3a2a24, [.04, .98, .3], [0, 0, -.12]);
      tube(g, color, [-.04, 1.31, .2], [.03, 1.0, .3], .013, .013);
      tube(g, color, [-.04, 1.31, -.2], [-.18, .92, -.16], .011, .011);
    }
    return g;
  }

  // Mũ lưỡi trai hoặc mũ len; gắn vào head.
  function hat(head, kind, color) {
    const g = group(head);
    if (kind === 'cap') {
      const crown = new T.Mesh(new T.SphereGeometry(.33, 12, 6, 0, Math.PI * 2, 0, Math.PI * .5), kit.cloth(color));
      crown.position.set(-.01, .42, 0); crown.scale.y = .72; crown.castShadow = true; g.add(crown);
      const brim = new T.Mesh(new T.CircleGeometry(.34, 12, -Math.PI / 2, Math.PI), kit.cloth(color));
      brim.rotation.x = -Math.PI / 2; brim.position.set(.05, .43, 0); brim.castShadow = true; g.add(brim);
      add(g, new T.CylinderGeometry(.022, .022, .035, 6), 0x2a2220, [0, .66, 0]);
    } else if (kind === 'beanie') {
      const crown = new T.Mesh(new T.SphereGeometry(.34, 12, 6, 0, Math.PI * 2, 0, Math.PI * .58), kit.cloth(color));
      crown.position.y = .38; crown.scale.y = .85; crown.castShadow = true; g.add(crown);
      add(g, new T.TorusGeometry(.33, .035, 4, 16), 0xe8dcc4, [0, .37, 0], [Math.PI / 2, 0, 0]);
      ball(g, 0xf3e8d2, [.06, .06, .06], [0, .68, 0]);
    }
    return g;
  }

  // Kính tròn gọng vàng.
  function glasses(head, color) {
    const g = group(head);
    const c = color || 0xd7a84c;
    [-.11, .11].forEach(z => {
      const ring = new T.Mesh(new T.TorusGeometry(.065, .007, 4, 14), kit.fur(c));
      ring.position.set(.3, .31, z); ring.rotation.y = Math.PI / 2; g.add(ring);
    });
    tube(g, c, [.31, .31, -.045], [.31, .31, .045], .006, .006);
    [-.11, .11].forEach(z => tube(g, c, [.28, .31, z], [.14, .29, z * .95], .005, .005));
    return g;
  }

  // Ghế đẩu gỗ.
  function stool(parent, o) {
    o = o || {};
    const g = group(parent, o.x || 0, o.y || 0, o.z || 0);
    const h = o.h != null ? o.h : .44;
    add(g, new T.CylinderGeometry(o.r || .2, o.r || .2, .05, 12), o.color || 0x8a6a45, [0, h, 0]);
    add(g, new T.TorusGeometry((o.r || .2) - .01, .015, 4, 14), 0x5a4030, [0, h - .03, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      tube(g, 0x5a4030, [Math.cos(a) * .13, .02, Math.sin(a) * .13], [Math.cos(a) * .17, h - .03, Math.sin(a) * .17], .018, .022);
    }
    return g;
  }

  // Khay tre tròn (nằm ngang).
  function tray(parent, o) {
    o = o || {};
    const g = group(parent, o.x || 0, o.y || 0, o.z || 0);
    const r = o.r || .24;
    add(g, new T.CylinderGeometry(r, r, .03, 14), o.color || 0xa9834e, [0, 0, 0]);
    add(g, new T.TorusGeometry(r, .014, 4, 18), 0x7a5a34, [0, .018, 0], [Math.PI / 2, 0, 0]);
    return g;
  }

  function glow(parent, pos, color, size, opacity) {
    glowMap = glowMap || kit.glowTexture();
    const s = new T.Sprite(new T.SpriteMaterial({
      map: glowMap, color: color, transparent: true, opacity: opacity != null ? opacity : .5,
      depthWrite: false, blending: T.AdditiveBlending
    }));
    s.position.set(pos[0], pos[1], pos[2]); s.scale.setScalar(size || 1); parent.add(s);
    return s;
  }

  return kit.__char = { apron, fan, cup, bowl, bag, hat, glasses, stool, tray, glow };
};
})(typeof window !== 'undefined' ? window : globalThis);
