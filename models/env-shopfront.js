/* 12. Mặt tiền cửa hàng: tiện lợi, nhà thuốc, quán trà. Có biển, cửa cuốn, nội thất sáng.
   PM.shopfront(kit, {x, z, yaw, s, kind, closed, text, light}) -> group (mặt trước +z). */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

const SHOP = {
  convenience: { wall: 0x8a8076, c1: 0x2f8a5a, c2: 0xf0dfbd, fg: 0x7fe0a0, text: '便利店', sub: 'TIỆN LỢI', inner: 0xffe6b8 },
  pharmacy: { wall: 0x8a8a80, c1: 0x2f8a6a, c2: 0xe8e1d1, fg: 0x6fe0a0, text: '藥房', sub: 'NHÀ THUỐC', inner: 0xd8f0e2 },
  tea: { wall: 0x7a5a42, c1: 0x8a3a2a, c2: 0xf0dfbd, fg: 0xffc966, text: '茶館', sub: 'QUÁN TRÀ', inner: 0xffd89a }
};

PM.shopfront = function (kit, o) {
  const E = PM.envKit(kit), { T, onFrame } = kit;
  o = o || {};
  const kind = o.kind || 'convenience';
  const S = SHOP[kind] || SHOP.convenience;
  const root = E.place(o);
  root.userData.kind = kind;
  const closed = !!o.closed;
  const hasInterior = o.interior !== false && typeof PM.shopInterior === 'function';
  const open = !closed && hasInterior;
  const W = o.w || 4.4, H = o.h || 3.6, OPEN_W = W - 1.2;
  const DARK = 0x3a2f28;

  // Khối nhà: hai trụ, dầm trên, nền
  E.box(root, W, .16, .85, 0x6f675e, [0, .08, -.15]);
  E.box(root, .6, H, .7, S.wall, [-W / 2 + .3, H / 2, -.15]);
  E.box(root, .6, H, .7, S.wall, [W / 2 - .3, H / 2, -.15]);
  E.box(root, W, .68, .7, S.wall, [0, H - .34, -.15]);
  E.box(root, W + .12, .12, .8, 0x9a948a, [0, H + .02, -.15]);
  for (let i = 0; i < 3; i++) E.box(root, W, .025, .02, 0x6f675e, [0, .4 + i * .9, .21]);

  // Nội thất vẽ canvas: fallback khi camera ở xa (LOD).
  const innerMap = E.mapTexture('shopint|' + kind + '|' + S.inner, 512, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#5a4a3a'); grd.addColorStop(.3, E.hex(S.inner)); grd.addColorStop(1, '#6a4a32');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,246,220,.85)';
    for (let i = 0; i < 3; i++) g.fillRect(40 + i * 150, 16, 100, 14);
    g.fillStyle = 'rgba(60,40,30,.7)';
    for (let i = 0; i < 3; i++) g.fillRect(18, 76 + i * 52, w - 36, 7);
    const cols = ['#e2604a', '#6fb7a8', '#f0c85a', '#8f7ad9', '#e8e1d1', '#7aa88f'];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 11; i++) {
        g.fillStyle = cols[(row * 4 + i) % cols.length];
        g.fillRect(22 + i * 43 + (row % 2) * 7, 92 + row * 52, 30, 24);
      }
    }
    g.fillStyle = 'rgba(35,25,20,.75)'; g.fillRect(0, h - 58, w, 58);
    g.fillStyle = 'rgba(255,210,120,.35)'; g.fillRect(0, 0, w, 10);
  });
  const inner = new T.Mesh(new T.PlaneGeometry(OPEN_W, 2.4), new T.MeshBasicMaterial({ map: innerMap, fog: false }));
  inner.position.set(0, 1.52, -.44); root.add(inner);
  inner.visible = !open;

  // Khung cửa + kính
  E.box(root, .09, 2.55, .12, DARK, [-OPEN_W / 2, 1.48, .21]);
  E.box(root, .09, 2.55, .12, DARK, [OPEN_W / 2, 1.48, .21]);
  E.box(root, OPEN_W, .08, .12, DARK, [0, 2.72, .21]);
  if (!open) {
  const glass = new T.Mesh(new T.PlaneGeometry(OPEN_W - .1, 2.4),
    new T.MeshPhongMaterial({ color: 0xbfe0ff, transparent: true, opacity: .1, depthWrite: false, specular: 0xffffff, shininess: 90 }));
  glass.position.set(0, 1.52, .16); root.add(glass);
  }

  // Cửa ra vào bên phải
  const doorX = W / 2 - 1.28;
  if (!open) {
    E.box(root, 1.0, 2.3, .08, 0x4a3a2e, [doorX, 1.15, .19]);
    const doorGlass = new T.Mesh(new T.PlaneGeometry(.82, 2.05), new T.MeshBasicMaterial({ color: S.inner, transparent: true, opacity: .35, fog: false }));
    doorGlass.position.set(doorX, 1.15, .235); root.add(doorGlass);
    E.box(root, .05, .24, .05, 0xd7a84c, [doorX + .36, 1.12, .255]);
    E.box(root, 1.25, .08, .5, 0x5a544c, [doorX, .04, .28]);
  } else {
    // Cửa sổ kính bên trái + ô cửa mở bên phải.
    const mullionX = .42;
    E.box(root, .09, 2.55, .12, DARK, [mullionX, 1.48, .21]);
    E.box(root, 2.02, .08, .18, 0x5a544c, [-.59, .34, .24]);
    E.box(root, 2.02, .05, .1, DARK, [-.59, 1.12, .215]);
    E.box(root, 2.02, .05, .1, DARK, [-.59, 1.92, .215]);
    const winGlass = new T.Mesh(new T.PlaneGeometry(2.0, 2.3),
      new T.MeshPhongMaterial({ color: 0xbfe0ff, transparent: true, opacity: .12, depthWrite: false, specular: 0xffffff, shininess: 80 }));
    winGlass.position.set(-.59, 1.52, .17); root.add(winGlass);
    E.box(root, 1.25, .08, .5, 0x5a544c, [1.0, .04, .28]);
    // Cánh cửa mở quay ra vỉa hè, khung gỗ + kính hai mặt.
    const hinge = kit.group(root, OPEN_W / 2 - .03, 0, .22);
    hinge.rotation.y = 2.1;
    E.box(hinge, .96, .12, .06, 0x4a3a2e, [-.48, 2.22, 0]);
    E.box(hinge, .96, .12, .06, 0x4a3a2e, [-.48, .12, 0]);
    E.box(hinge, .1, 2.28, .06, 0x4a3a2e, [-.91, 1.15, 0]);
    E.box(hinge, .1, 2.28, .06, 0x4a3a2e, [-.05, 1.15, 0]);
    E.box(hinge, .8, .06, .065, 0x4a3a2e, [-.48, 1.16, 0]);
    const leafGlass = new T.Mesh(new T.BoxGeometry(.76, 1.94, .022),
      new T.MeshPhongMaterial({ color: 0xcfe8ef, transparent: true, opacity: .28, depthWrite: false, specular: 0xffffff, shininess: 70 }));
    leafGlass.position.set(-.48, 1.16, 0); hinge.add(leafGlass);
    E.box(hinge, .04, .18, .04, 0xd7a84c, [-.82, 1.08, .06]);
    // Thảm đón khách phía trong.
    E.box(root, 1.12, .012, .5, 0x6a2f28, [.95, .19, -.55]);
  }

  // Cửa cuốn: mở thì xếp trên, đóng thì che kín
  const slatTop = 2.86;
  if (closed) {
    for (let i = 0; i < 13; i++) {
      E.box(root, OPEN_W - .06, .12, .06, 0x6a6a66, [0, slatTop - .18 - i * .19, .245]);
    }
    E.box(root, OPEN_W - .04, .1, .1, 0x3a3a36, [0, .32, .25]);
  } else {
    for (let i = 0; i < 4; i++) E.box(root, OPEN_W - .08, .1, .08, 0x6a6a66, [0, 2.98 + i * .12, .28]);
    E.box(root, OPEN_W - .08, .12, .12, 0x3a3a36, [0, 2.86, .28]);
  }

  // Biển hiệu lớn + quầng
  const signMap = E.signTexture(o.text || S.text, {
    w: 512, h: 160, fg: S.fg, bg: 0x1a1318, sub: o.sub || S.sub, subColor: 0xf3e0b4
  });
  E.box(root, 3.35, .72, .1, 0x241a18, [0, H - .22, .28]);
  const sign = new T.Mesh(new T.PlaneGeometry(3.15, .56), new T.MeshBasicMaterial({ map: signMap, fog: false }));
  sign.position.set(0, H - .22, .34); root.add(sign);
  const signGlow = E.glowSprite(root, [0, H - .22, .45], S.fg, 3.0, .28);

  // Mái hiên nhỏ
  E.awning(root, { w: W - .1, d: 1.0, y: 2.95, c1: S.c1, c2: S.c2, n: 7, tilt: .22 });

  // Đèn lồng / dấu thập nhà thuốc / menu quán trà
  if (kind === 'tea') {
    E.redLantern(root, [-1.35, 2.55, .55], .55, {});
    E.redLantern(root, [1.35, 2.55, .55], .55, {});
    ['茶', '麵', '飯'].forEach((txt, i) => {
      const map = E.signTexture(txt, { vertical: true, w: 128, h: 512, fg: 0xffd27a, bg: 0x241318 });
      const b = new T.Mesh(new T.PlaneGeometry(.26, 1.0), new T.MeshBasicMaterial({ map: map, fog: false }));
      b.position.set(-1.6 + i * .48, 1.65, .27); root.add(b);
    });
  } else if (kind === 'pharmacy') {
    const crossMat = new T.MeshBasicMaterial({ color: 0x6fe0a0 });
    E.box(root, .16, .62, .12, 0x1a3a2a, [-W / 2 + .3, 2.75, .34]);
    const v = new T.Mesh(new T.BoxGeometry(.14, .56, .06), crossMat);
    v.position.set(-W / 2 + .3, 2.75, .41); root.add(v);
    const hbar = new T.Mesh(new T.BoxGeometry(.5, .14, .06), crossMat);
    hbar.position.set(-W / 2 + .3, 2.75, .41); root.add(hbar);
    E.glowSprite(root, [-W / 2 + .3, 2.75, .45], 0x6fe0a0, .95, .45);
  } else {
    const bulb = kit.group(root, 0, 2.78, .62);
    E.cyl(bulb, .008, .008, .16, 0x241b18, [0, -.06, 0], null, 4);
    const b = new T.Mesh(new T.SphereGeometry(.07, 6, 5), E.bulbMat(0xffd88a));
    b.position.y = -.2; bulb.add(b);
    E.glowSprite(bulb, [0, -.2, 0], 0xffb45a, 1.0, .5);
    onFrame(t => { bulb.rotation.z = Math.sin(t * 1.3) * .05; });
  }

  // Điều hoà + ống xả, chậu cây nhỏ
  E.box(root, .7, .42, .3, 0x9a948a, [W / 2 - .55, 2.35, -.55]);
  for (let i = 0; i < 5; i++) E.box(root, .58, .02, .02, 0x6a655e, [W / 2 - .55, 2.2 + i * .07, -.39]);
  E.cyl(root, .03, .03, 1.5, 0x5a5650, [W / 2 - .2, 1.1, -.52], null, 5);
  E.cyl(root, .16, .12, .24, 0xb45a3a, [W / 2 - .55, .28, .32], null, 8);
  kit.ball(root, 0x5f8f46, [.2, .16, .2], [W / 2 - .55, .52, .32], [0, 1, 0]);

  let interiorRoot = null;
  if (hasInterior) {
    interiorRoot = PM.shopInterior(kit, {
      parent: root, kind: kind, w: W, depth: o.depth || 4.2,
      h: o.interiorHeight || 2.95, sealed: closed,
      exterior: S.wall, outerHeight: H - .2,
      roofColor: kind === 'tea' ? 0x4a2f24 : 0x3a3834
    });
    if (open && interiorRoot) interiorRoot.userData.fallback = inner;
  }

  let lamp = null;
  if (o.light) {
    lamp = new T.PointLight(0xffc070, .55, 6.5, 1.7);
    lamp.position.set(0, 2.2, .8); root.add(lamp);
  }
  onFrame(t => {
    const f = .8 + Math.sin(t * 2.7 + W) * .12 + Math.sin(t * 8.3) * .05;
    signGlow.material.opacity = .24 * f;
    if (lamp) lamp.intensity = .5 * f;
  });
  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
