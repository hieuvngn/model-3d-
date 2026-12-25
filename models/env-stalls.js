/* 2. Quầy hàng/sạp chợ, 4 biến thể: ăn uống, lưu niệm, đồ chơi, quần áo.
   PM.envStall(kit, {x, z, yaw, s, kind}) -> group (mặt trước +z).
   PM.envStallRow(kit, {x, z, yaw, s, count, gap, kinds}) -> group. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

const KINDS = {
  food: { c1: 0xa8322a, c2: 0xf0dfbd, fg: 0xffb45a, text: '美食', sub: 'MÓN ĂN', wood: 0x8a5a3a },
  souvenir: { c1: 0x2f6d66, c2: 0xe6dcc4, fg: 0x7fe0c0, text: '手工藝', sub: 'LƯU NIỆM', wood: 0x6f4a34 },
  toy: { c1: 0xd9a02c, c2: 0xf2e4c2, fg: 0xffd45a, text: '玩具', sub: 'ĐỒ CHƠI', wood: 0x7d5a34 },
  clothes: { c1: 0x3a5f8a, c2: 0xe8e1d1, fg: 0x8fc0ff, text: '服裝', sub: 'ÁO QUẦN', wood: 0x6b4a3a }
};

PM.envStall = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const kind = o.kind || 'food';
  const K = KINDS[kind] || KINDS.food;
  const root = E.place(o);
  root.userData.kind = kind;
  const W = 2.9, D = 1.9;
  const WOOD = K.wood, DARK = 0x442d25;

  // Nền gỗ + 4 cột + xà sau
  E.box(root, 2.75, .08, 1.8, 0x6d5644, [0, .04, 0]);
  [[-1.3, -.82], [1.3, -.82], [-1.3, .82], [1.3, .82]].forEach(([x, z]) =>
    E.box(root, .09, 2.42, .09, WOOD, [x, 1.25, z]));
  E.box(root, 2.7, .09, .09, WOOD, [0, 2.42, -.82]);

  // Vách sau + biển treo trước mái
  E.box(root, 2.62, 1.62, .07, 0x3a2622, [0, 1.53, -.86]);

  // Biển treo trước mái để khách thấy từ phố
  const frontMap = E.signTexture(K.text, { w: 512, h: 128, fg: K.fg, bg: 0x1a1318, sub: K.sub, subColor: 0xf3e0b4 });
  E.box(root, 1.5, .38, .06, 0x1a1318, [0, 2.16, 1.1]);
  E.box(root, 1.56, .035, .08, 0xd7a84c, [0, 2.36, 1.1]);
  const frontSign = new T.Mesh(new T.PlaneGeometry(1.4, .3), new T.MeshBasicMaterial({ map: frontMap, fog: false }));
  frontSign.position.set(0, 2.15, 1.135); root.add(frontSign);
  const frontGlow = E.glowSprite(root, [0, 2.15, 1.16], K.fg, 1.35, .22);

  // Quầy + tấm vải trước
  E.box(root, 2.55, .12, .95, 0x9a7448, [0, 1.03, .42]);
  E.box(root, 2.5, .82, .05, K.c1, [0, .58, .88]);
  E.box(root, 2.56, .05, .07, 0xd7a84c, [0, .98, .9]);
  E.box(root, 2.5, .05, .07, DARK, [0, .18, .9]);

  // Mái che sọc + bóng đèn treo
  E.awning(root, { w: 3.02, d: 2.15, y: 2.5, c1: K.c1, c2: K.c2, n: kind === 'food' ? 6 : 7, fringe: 0xd7a84c });
  const bulbPivot = kit.group(root, 0, 2.4, .78);
  const bulb = new T.Mesh(new T.SphereGeometry(.065, 6, 5), E.bulbMat(0xffd88a));
  bulb.position.y = -.2; bulbPivot.add(bulb);
  E.glowSprite(bulbPivot, [0, -.2, 0], 0xffb45a, .75, .55);
  const cord = new T.Mesh(new T.CylinderGeometry(.008, .008, .2, 4), kit.fur(0x241b18));
  cord.position.y = -.1; bulbPivot.add(cord);

  // Thùng gỗ dưới quầy
  E.box(root, .58, .42, .46, 0x7a5636, [-.85, .24, .35]);
  E.box(root, .62, .05, .5, 0x8d6740, [-.85, .46, .35]);
  E.box(root, .4, .3, .34, 0x8a5a3a, [.9, .18, .3], [0, .25, 0]);

  const sprays = [];
  function goodsFood() {
    // Nồi nước dùng
    E.cyl(root, .21, .23, .27, 0x8d8578, [-.72, 1.23, .42]);
    E.cyl(root, .24, .24, .04, 0x6f6a62, [-.72, 1.39, .42]);
    E.cyl(root, .045, .045, .07, 0x3a3430, [-.72, 1.45, .42]);
    E.sphere(root, .1, 0xe8dcc4, [.78, 1.12, .5], [1.3, .45, 1.3]);
    // Xửng bánh bao
    for (let i = 0; i < 3; i++) {
      E.cyl(root, .23, .23, .11, 0xc7a86a, [-.05, 1.16 + i * .12, .4]);
      E.cyl(root, .235, .235, .02, 0xe1c88f, [-.05, 1.22 + i * .12, .4]);
    }
    for (let i = 0; i < 3; i++) E.sphere(root, .075, 0xf4ecdc, [-.16 + i * .11, 1.54, .4], [1, .8, 1]);
    E.smoke(root, [-.05, 1.55, .4], 0xf2eee4, 5, .4);
    // Vỉ xiên nướng
    E.box(root, .56, .06, .34, 0x33241e, [.72, 1.1, .42]);
    for (let i = 0; i < 4; i++) {
      const x = .52 + i * .13;
      E.cyl(root, .008, .008, .38, 0xc9a06a, [x, 1.14, .42], [Math.PI / 2, 0, 0]);
      for (let j = 0; j < 3; j++) E.box(root, .085, .07, .085, 0xa04a28, [x, 1.14, .3 + j * .09]);
    }
    E.glowSprite(root, [.72, 1.14, .42], 0xff6a2a, .9, .4);
    E.cyl(root, .07, .08, .17, 0x9a3a2a, [.2, 1.16, .78]);
    E.cyl(root, .04, .04, .02, 0x6d2a20, [.2, 1.25, .78]);
    // Bát xếp
    for (let i = 0; i < 3; i++) E.cyl(root, .1, .075, .07, 0xece2cf, [-.12, 1.1 + i * .07, .78]);
  }
  function goodsSouvenir() {
    E.box(root, 2.0, .06, .5, WOOD, [0, 1.42, -.44]);
    E.box(root, 2.0, .06, .5, WOOD, [0, 1.78, -.44]);
    const fanColors = [0xe2604a, 0xf0c85a, 0x6fb7a8, 0xd98fb0];
    for (let i = 0; i < 5; i++) {
      const fan = new T.Mesh(new T.CircleGeometry(.15, 10, 0, Math.PI), kit.cloth(fanColors[i % 4]));
      fan.position.set(-.8 + i * .4, 1.57, -.32); fan.rotation.z = Math.PI;
      fan.castShadow = true; root.add(fan);
      E.cyl(root, .008, .008, .2, 0x3a2a20, [-.8 + i * .4, 1.47, -.32]);
    }
    // Mặt nạ treo
    for (let i = 0; i < 3; i++) {
      const mask = E.sphere(root, .13, i === 1 ? 0xd9b07a : 0xe8dcc4, [-.55 + i * .55, 1.9, -.42], [1, 1.15, .28]);
      E.sphere(root, .018, 0x241a18, [-.55 + i * .55 - .04, 1.93, -.31]);
      E.sphere(root, .018, 0x241a18, [-.55 + i * .55 + .04, 1.93, -.31]);
      mask.rotation.y = (i - 1) * .2;
    }
    // Đèn lồng mini + tượng nhỏ trên quầy
    E.redLantern(root, [-.95, 1.62, .42], .32, {});
    E.redLantern(root, [.95, 1.62, .42], .28, {});
    E.cyl(root, .07, .09, .16, 0x8a6a4a, [-.35, 1.18, .55]);
    E.sphere(root, .09, 0xd7a84c, [-.35, 1.3, .55]);
    E.box(root, .18, .16, .12, 0x9a5a3a, [.28, 1.19, .62]);
    E.box(root, .16, .05, .1, 0xd7a84c, [.28, 1.28, .62]);
  }
  function goodsToy() {
    const cols = [0xe2604a, 0x6fb7a8, 0xf0c85a, 0x8f7ad9];
    [[-.85, .42, 0xe2604a], [-.55, .55, 0x6fb7a8], [.4, .38, 0xf0c85a], [.85, .45, 0x8f7ad9]].forEach(([x, y, c], i) => {
      E.box(root, .34, .3 + i * .04, .3, c, [x, 1.18 + (y - .4), .4], [0, i * .2, 0]);
      E.box(root, .3, .04, .26, 0xf3e0b4, [x, 1.33 + (y - .4), .4], [0, i * .2, 0]);
    });
    // Chong chóng
    for (let i = 0; i < 2; i++) {
      const px = -.55 + i * 1.05, spin = kit.group(root, px, 1.95, .55);
      E.cyl(root, .008, .008, 1.1, 0xc9a06a, [px, 1.5, .55]);
      [0, Math.PI / 2].forEach(a => {
        const blade = new T.Mesh(new T.BoxGeometry(.34, .1, .01), kit.cloth(cols[(i + 1) % 4]));
        blade.rotation.z = a; blade.castShadow = true; spin.add(blade);
      });
      E.sphere(root, .04, 0xd7a84c, [px, 1.95, .57]);
      onFrame(t => { spin.rotation.z = t * (1.2 + i * .4); });
    }
    // Chùm bóng bay
    const balloon = kit.group(root, .15, 2.0, .45);
    [[-.16, .1, 0xe2604a, .16], [.14, .18, 0x6fb7a8, .14], [.02, .32, 0xf0c85a, .15], [.28, .02, 0xd98fb0, .12]].forEach(([x, y, c, r]) => {
      const b = E.sphere(balloon, r, c, [x, y, 0], [1, 1.2, 1]);
      E.cyl(balloon, .004, .004, 1.15, 0x6b5a4a, [x * .8, y - .6, 0]);
      b.castShadow = true;
    });
    onFrame(t => { balloon.position.y = 2.0 + Math.sin(t * .9) * .06; });
    // Gậy phát sáng
    for (let i = 0; i < 3; i++) {
      E.cyl(root, .012, .012, .5, 0x8a8a8a, [.55 + i * .14, 1.36, .78]);
      E.sphere(root, .045, [0x7fd9ff, 0xff8fb8, 0x9cff7a][i], [.55 + i * .14, 1.63, .78]);
    }
  }
  function goodsClothes() {
    // Giá treo
    E.box(root, 2.1, .05, .05, WOOD, [0, 2.1, .05]);
    [-1.0, 1.0].forEach(x => E.box(root, .06, 1.1, .06, DARK, [x, 1.57, .05]));
    const hang = kit.group(root, 0, 0, 0);
    const cols = [0xe8e1d1, 0x6f8fb8, 0xc46a6a, 0xe0c06a, 0x7aa88f, 0x8f7ab0];
    for (let i = 0; i < 6; i++) {
      const g = kit.group(hang, -1.0 + i * .4, 2.08, .05);
      g.rotation.z = (i % 2 ? 1 : -1) * .03;
      const shirt = new T.Mesh(new T.BoxGeometry(.32, .46, .045), kit.cloth(cols[i]));
      shirt.position.y = -.27; shirt.castShadow = true; g.add(shirt);
      [-1, 1].forEach(sx => {
        const sleeve = new T.Mesh(new T.BoxGeometry(.1, .22, .04), kit.cloth(cols[i]));
        sleeve.position.set(sx * .2, -.17, 0); sleeve.rotation.z = sx * .35; g.add(sleeve);
      });
      E.cyl(g, .006, .006, .08, 0x3a2f28, [0, -.02, 0], [0, 0, Math.PI / 2]);
    }
    // Áo gấp
    for (let i = 0; i < 3; i++) {
      E.box(root, .38, .09, .32, cols[(i * 2) % 6], [-.75 + i * .45, 1.12 + i * .02, .55], [0, i * .15, 0]);
    }
    E.cyl(root, .045, .045, .18, 0x5a6a8a, [.85, 1.18, .6]);
    onFrame(t => { hang.rotation.z = Math.sin(t * .9) * .015; });
    sprays.push(hang);
  }

  if (kind === 'souvenir') goodsSouvenir();
  else if (kind === 'toy') goodsToy();
  else if (kind === 'clothes') goodsClothes();
  else goodsFood();

  onFrame(t => {
    bulbPivot.rotation.z = Math.sin(t * 1.3 + W) * .06;
    bulb.scale.setScalar(.9 + Math.sin(t * 4.2) * .1);
    frontGlow.material.opacity = .18 + Math.sin(t * 2.9 + W) * .04;
  });
  return root;
};

PM.envStallRow = function (kit, o) {
  const E = PM.envKit(kit);
  o = o || {};
  const n = o.count != null ? o.count : 4, gap = o.gap || 3.4;
  const root = E.place(o);
  const kinds = o.kinds || ['food', 'souvenir', 'toy', 'clothes'];
  for (let i = 0; i < n; i++) {
    PM.envStall(kit, {
      parent: root, lx: (i - (n - 1) / 2) * gap, ly: 0, lz: 0, yaw: 0,
      kind: kinds[i % kinds.length]
    });
  }
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
