/* 3. Xe đẩy thức ăn đường phố, 4 biến thể: xiên nướng, bánh bao, trà sữa, mì kéo.
   PM.foodCart(kit, {x, z, yaw, s, kind}) -> group (mặt phục vụ +z). */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

const CART = {
  skewer: { body: 0x6d2a24, trim: 0xd7a84c, c1: 0xa8322a, c2: 0xf0dfbd, text: '燒烤', sub: 'XIÊN NƯỚNG' },
  bao: { body: 0x8a6a42, trim: 0xd7a84c, c1: 0xc7a86a, c2: 0xf3e6c8, text: '包子', sub: 'BÁNH BAO' },
  milktea: { body: 0x2f6d66, trim: 0xe8dcc4, c1: 0x4a8a80, c2: 0xf3e6d2, text: '奶茶', sub: 'TRÀ SỮA' },
  noodle: { body: 0x3a4f78, trim: 0xd7a84c, c1: 0x3a5f8a, c2: 0xe8e1d1, text: '麵館', sub: 'MÌ KÉO' }
};

PM.foodCart = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const kind = o.kind || 'skewer';
  const C = CART[kind] || CART.skewer;
  const root = E.place(o);
  root.userData.kind = kind;
  const DARK = 0x2a2220;

  // Thùng xe + bánh xe + tay đẩy
  E.box(root, 2.0, .62, .95, C.body, [0, .78, 0]);
  E.box(root, 2.1, .09, 1.06, 0x9a7448, [0, 1.14, 0]);
  E.box(root, 1.92, .06, .9, C.trim, [0, 1.09, 0]);
  [[-.72, -.44], [.72, -.44], [-.72, .44], [.72, .44]].forEach(([x, z]) => {
    E.cyl(root, .18, .18, .075, DARK, [x, .2, z], [Math.PI / 2, 0, 0]);
    E.cyl(root, .055, .055, .085, 0xc9a24a, [x, .2, z], [Math.PI / 2, 0, 0]);
  });
  [1.36].forEach(x => {
    E.box(root, 1.1, .06, .06, 0x7a5636, [x, .92, .36], [0, 0, -.22]);
    E.box(root, 1.1, .06, .06, 0x7a5636, [x, .92, -.36], [0, 0, -.22]);
    E.box(root, .18, .08, .08, 0x2a2220, [x * 1.72, .79, .36]);
    E.box(root, .18, .08, .08, 0x2a2220, [x * 1.72, .79, -.36]);
  });

  // Cột + mái che + biển
  [[-1.0, -.5], [1.0, -.5], [-1.0, .5], [1.0, .5]].forEach(([x, z]) =>
    E.box(root, .06, 1.3, .06, 0x8a6a45, [x, 1.85, z]));
  E.awning(root, { w: 2.25, d: 1.3, y: 2.48, c1: C.c1, c2: C.c2, n: 6, tilt: .12 });
  const signMap = E.signTexture(C.text, { w: 512, h: 160, fg: 0xffd27a, bg: 0x1a1318, sub: C.sub, subColor: 0xf3e0b4 });
  E.box(root, 1.4, .4, .06, 0x1a1318, [0, 2.72, .52]);
  E.box(root, 1.46, .035, .08, 0xd7a84c, [0, 2.93, .52]);
  const sign = new T.Mesh(new T.PlaneGeometry(1.29, .32), new T.MeshBasicMaterial({ map: signMap, fog: false }));
  sign.position.set(0, 2.71, .555); root.add(sign);
  const signGlow = E.glowSprite(root, [0, 2.71, .58], 0xffa63a, .9, .3);
  [-.5, .5].forEach(x => {
    E.box(root, .035, .22, .035, 0x8a6a45, [x, 2.5, .52]);
    E.box(root, .06, .04, .06, 0xd7a84c, [x, 2.61, .52]);
  });
  // Bóng đèn nhỏ dưới hiên
  [[-.85, .5], [.85, .5]].forEach(([x, z]) => {
    const b = new T.Mesh(new T.SphereGeometry(.05, 6, 5), E.bulbMat(0xffd88a));
    b.position.set(x, 2.32, z); root.add(b);
    E.glowSprite(root, [x, 2.32, z], 0xffb45a, .55, .5);
  });

  function skewer() {
    E.box(root, 1.0, .09, .55, 0x33241e, [.15, 1.23, -.02]);
    for (let i = 0; i < 5; i++) {
      const x = -.3 + i * .16;
      E.cyl(root, .009, .009, .6, 0xc9a06a, [x, 1.28, -.02], [Math.PI / 2, 0, 0]);
      for (let j = 0; j < 3; j++) E.box(root, .075, .06, .075, 0x9a4a28, [x, 1.28, -.16 + j * .12]);
    }
    // Than hồng dưới vỉ
    for (let i = 0; i < 8; i++) {
      const c = new T.Mesh(new T.BoxGeometry(.08, .03, .08), new T.MeshBasicMaterial({ color: i % 2 ? 0xff5a24 : 0xffa03a }));
      c.position.set(-.26 + i * .11, 1.18, -.02 + (i % 3 - 1) * .09); root.add(c);
    }
    E.glowSprite(root, [.15, 1.3, -.02], 0xff5a24, 1.5, .5);
    E.smoke(root, [.15, 1.45, -.02], 0xd8d2c8, 4, .55);
    const grillLight = new T.PointLight(0xff6a2a, .65, 4.5, 1.8);
    grillLight.position.set(.15, 1.35, .05); root.add(grillLight);
    onFrame(t => { grillLight.intensity = .58 + Math.sin(t * 8.1) * .1 + Math.sin(t * 3.3) * .04; });
    E.cyl(root, .08, .09, .16, 0x7a3a2a, [-.82, 1.26, -.05]);
    E.cyl(root, .05, .05, .02, 0x4a221c, [-.82, 1.35, -.05]);
    for (let i = 0; i < 3; i++) E.cyl(root, .1, .075, .06, 0xece2cf, [.72, 1.2 + i * .06, -.18]);
  }
  function bao() {
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < 3; i++) {
        E.cyl(root, .25, .25, .13, 0xc7a86a, [-.45 + s * .62, 1.22 + i * .13, -.04]);
        E.cyl(root, .255, .255, .02, 0xe1c88f, [-.45 + s * .62, 1.28 + i * .13, -.04]);
      }
      for (let i = 0; i < 3; i++) E.sphere(root, .075, 0xf4ecdc, [-.55 + s * .62 + i * .08, 1.68, .02], [1, .8, 1]);
    }
    E.smoke(root, [-.14, 1.72, 0], 0xf2eee4, 6, .35);
    E.box(root, .46, .06, .3, 0x7a5636, [.72, 1.2, -.08]);
    for (let i = 0; i < 3; i++) E.sphere(root, .07, 0xf4ecdc, [.62 + i * .1, 1.27, -.08], [1, .75, 1]);
    E.cyl(root, .07, .08, .15, 0x9a3a2a, [.04, 1.2, .34]);
  }
  function milktea() {
    // Bình trà + vòi
    E.box(root, .42, .58, .34, 0xd9c8a8, [-.72, 1.42, -.04]);
    E.box(root, .46, .08, .38, 0xe8dcc4, [-.72, 1.74, -.04]);
    E.cyl(root, .03, .03, .18, 0x8a6a45, [-.72, 1.28, .18], [Math.PI / 2, 0, 0]);
    E.glowSprite(root, [-.72, 1.5, .12], 0xffd27a, .6, .25);
    // Cốc trà sữa
    const cols = [0xd9b98a, 0xc8a878, 0xe8cf9a, 0xd9b98a, 0xc8a878];
    for (let i = 0; i < 5; i++) {
      const cup = new T.Mesh(new T.CylinderGeometry(.075, .06, .26, 8),
        kit.mat(0xf3e6d2, { transparent: true, opacity: .72 }));
      cup.position.set(-.3 + i * .17, 1.29, .28); cup.castShadow = true; root.add(cup);
      const tea = new T.Mesh(new T.CylinderGeometry(.062, .05, .17, 8), kit.fur(cols[i]));
      tea.position.set(-.3 + i * .17, 1.24, .28); root.add(tea);
      E.cyl(root, .012, .012, .25, 0xe2604a, [-.3 + i * .17, 1.42, .28], [0, 0, .18]);
      E.sphere(root, .05, 0x3a2a20, [-.3 + i * .17, 1.14, .28], [1.1, .45, 1.1]);
    }
    E.box(root, .4, .5, .06, 0x241a18, [.78, 1.44, -.2]);
    E.box(root, .32, .42, .02, 0xf3e0b4, [.78, 1.44, -.16]);
    E.box(root, .5, .06, .34, 0x8a6a45, [.62, 1.2, .22]);
    E.box(root, .36, .04, .26, 0xd7a84c, [.62, 1.24, .22]);
  }
  function noodle() {
    E.cyl(root, .3, .32, .34, 0x6f6a62, [-.45, 1.34, -.02]);
    E.cyl(root, .32, .32, .03, 0x8d8578, [-.45, 1.52, -.02]);
    E.cyl(root, .05, .05, .06, 0x3a3430, [-.45, 1.57, -.02]);
    E.smoke(root, [-.45, 1.6, -.02], 0xf2eee4, 4, .45);
    // Vắt mì
    for (let i = 0; i < 5; i++) {
      const m = new T.Mesh(new T.TorusGeometry(.1, .018, 4, 10), kit.fur(0xe8cf9a));
      m.position.set([.35, .55, .7][i % 3], 1.2 + i * .015, .1); m.rotation.x = Math.PI / 2;
      root.add(m);
    }
    for (let i = 0; i < 3; i++) E.cyl(root, .11, .08, .07, 0xece2cf, [.5 + i * .18, 1.2, .38]);
    E.cyl(root, .018, .018, .34, 0xc9a06a, [-.1, 1.4, .4], [0, 0, -.6]);
    E.cyl(root, .06, .04, .05, 0x8d8578, [-.22, 1.43, .46]);
    E.box(root, .42, .38, .32, 0x5a4a3a, [.86, 1.25, -.08]);
    E.box(root, .44, .05, .34, 0x7a5636, [.86, 1.46, -.08]);
  }

  if (kind === 'bao') bao();
  else if (kind === 'milktea') milktea();
  else if (kind === 'noodle') noodle();
  else skewer();

  onFrame(t => {
    signGlow.material.opacity = .26 + Math.sin(t * 2.6) * .06;
  });
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);