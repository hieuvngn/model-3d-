/* Không gian bên trong quán: phòng 3D thật sau mặt tiền env-shopfront.
   PM.shopInterior(kit, {parent, kind, w, depth, h, sealed}) -> group
   kind: convenience / pharmacy / tea. sealed = phòng tối đóng kín (cửa cuốn). */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

const THEMES = {
  convenience: {
    wall: 0xd6cbb8, low: 0x8a7a62, ceil: 0xcac0ad, beam: 0x6a5a48,
    shelf: 0xb0a088, shelfDark: 0x6a5a48, counter: 0x2f6d5a, top: 0xe8dcc4,
    goods: [0xe2604a, 0x6fb7a8, 0xf0c85a, 0x8f7ad9, 0x7aa88f, 0xe8e1d1, 0xd98fb0, 0x9ab8d9],
    floorA: '#d8d0c1', floorB: '#c8bead', grout: 'rgba(85,75,62,.3)', light: 0xfff0c8
  },
  pharmacy: {
    wall: 0xd4e2d8, low: 0x8aa89a, ceil: 0xd8e4dc, beam: 0x6a8a7a,
    shelf: 0xd8d8ce, shelfDark: 0x7a8a7a, counter: 0x2f8a6a, top: 0xf0f0e8,
    goods: [0xe8f0e8, 0x9ad9b0, 0x6fc890, 0xe8c27a, 0xd9e8e0, 0x8fbf9f, 0xf3f0e4],
    floorA: '#d8e8df', floorB: '#c8dcd2', grout: 'rgba(60,90,78,.3)', light: 0xf0fff2
  },
  tea: {
    wall: 0x8a6248, low: 0x5a3a2a, ceil: 0x6a4a36, beam: 0x3e2a20,
    shelf: 0x7a5238, shelfDark: 0x3e2a20, counter: 0x6a3a2a, top: 0xb08a5a,
    goods: [0xc9a06a, 0xa8322a, 0x6f8a7a, 0xd7a84c, 0x8a5a3a, 0xe8c27a],
    floorA: '#8a5a3a', floorB: '#7a4d32', grout: 'rgba(35,22,16,.45)', light: 0xffd8a0
  }
};

PM.shopInterior = function (kit, o) {
  o = o || {};
  const E = PM.envKit(kit), { T, group, onFrame } = kit;
  const kind = o.kind || 'convenience';
  const TH = THEMES[kind] || THEMES.convenience;
  const w = o.w || 4.4, depth = o.depth || 4.2, h = o.h || 2.95;
  const sealed = !!o.sealed;
  const root = o.parent ? group(o.parent, o.lx || 0, o.ly || 0, o.lz || 0) : E.place(o);
  root.userData.kind = kind; root.userData.interior = true;
  (kit.__interiors || (kit.__interiors = [])).push(root);

  const z0 = -.22, z1 = z0 - depth, zc = (z0 + z1) / 2, fy = .17;
  const wallMat = kit.mat(TH.wall, { emissive: new T.Color(TH.wall).multiplyScalar(.24) });
  const ceilMat = kit.mat(TH.ceil, { emissive: new T.Color(TH.ceil).multiplyScalar(.12) });
  const lowMat = kit.mat(TH.low, { emissive: new T.Color(TH.low).multiplyScalar(.2) });
  const darkMat = kit.mat(0x3a2f28, { emissive: 0x16110e });

  function block(bw, bh, bd, mat, x, y, z) {
    const m = new T.Mesh(new T.BoxGeometry(bw, bh, bd), mat);
    m.position.set(x, y, z); m.receiveShadow = true; root.add(m); return m;
  }
  function fbox(bw, bh, bd, color, x, y, z, rot) {
    const m = E.box(root, bw, bh, bd, color, [x, y, z], rot);
    m.castShadow = false; return m;
  }
  function fcyl(rt, rb, bh, color, x, y, z, rot) {
    const m = E.cyl(root, rt, rb, bh, color, [x, y, z], rot, 10);
    m.castShadow = false; return m;
  }

  // ---------- Vỏ phòng ----------
  const floorTex = E.mapTexture('shopfloor|' + kind, 512, 512, (g, W, H) => {
    g.fillStyle = TH.floorA; g.fillRect(0, 0, W, H);
    if (kind === 'tea') {
      for (let i = 0; i < 10; i++) {
        g.fillStyle = i % 2 ? TH.floorA : TH.floorB; g.fillRect(0, i * H / 10, W, H / 10);
        g.fillStyle = TH.grout; g.fillRect(0, i * H / 10, W, 3);
        const seam = (i * 137) % W; g.fillRect(seam, i * H / 10, 2, H / 10);
      }
      g.globalAlpha = .12; g.fillStyle = '#2a1a12';
      for (let i = 0; i < 22; i++) g.fillRect((i * 89) % W, (i * 151) % H, 90, 2);
    } else {
      const n = 8, step = W / n;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          g.fillStyle = (x + y) % 2 ? TH.floorA : TH.floorB;
          g.fillRect(x * step, y * step, step, step);
        }
      }
      g.strokeStyle = TH.grout; g.lineWidth = 3;
      for (let i = 0; i <= n; i++) {
        g.beginPath(); g.moveTo(i * step, 0); g.lineTo(i * step, H); g.stroke();
        g.beginPath(); g.moveTo(0, i * step); g.lineTo(W, i * step); g.stroke();
      }
    }
  });
  const floor = new T.Mesh(new T.PlaneGeometry(w - .12, depth),
    new T.MeshPhongMaterial({ map: floorTex, emissive: 0x171512, specular: 0x0, shininess: 8 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, fy, zc); floor.receiveShadow = true; root.add(floor);

  block(w, h, .1, wallMat, 0, fy + h / 2, z1);
  block(.1, h, depth, wallMat, -(w / 2 - .05), fy + h / 2, zc);
  block(.1, h, depth, wallMat, w / 2 - .05, fy + h / 2, zc);
  block(w - .1, .08, depth, ceilMat, 0, fy + h - .04, zc);
  // Chân tường + xà trần.
  block(w - .18, .5, .03, lowMat, 0, fy + .25, z1 + .07);
  block(.03, .5, depth - .1, lowMat, -(w / 2 - .12), fy + .25, zc);
  block(.03, .5, depth - .1, lowMat, w / 2 - .12, fy + .25, zc);
  [-1, 0, 1].forEach((v, i) => block(w - .2, .09, .08, lowMat, 0, fy + h - .14, -.75 - i * 1.15));
  block(w - .3, .035, .16, darkMat, 0, fy + .017, z0 + .05);

  // Vỏ ngoài: để khối nhà không lộ ruột khi nhìn từ hai đầu phố.
  const extColor = o.exterior != null ? o.exterior : TH.wall;
  const outerH = o.outerHeight || h + .35;
  const extMat = kit.mat(extColor, { emissive: new T.Color(extColor).multiplyScalar(.12) });
  const roofMat = kit.mat(o.roofColor != null ? o.roofColor : 0x3a3834, { emissive: 0x141210 });
  block(.08, outerH, depth + .14, extMat, -(w / 2 + .02), fy + outerH / 2, zc - .04);
  block(.08, outerH, depth + .14, extMat, w / 2 + .02, fy + outerH / 2, zc - .04);
  block(w + .2, outerH, .08, extMat, 0, fy + outerH / 2, z1 - .03);
  block(w + .42, .1, depth + .32, roofMat, 0, fy + outerH + .05, zc - .02);
  block(w + .5, .07, .14, roofMat, 0, fy + outerH + .12, z0 + .03);
  [-1, 1].forEach(side => {
    const wx = side * (w / 2 + .065), wz = zc + .25;
    const win = new T.Mesh(new T.BoxGeometry(.03, .95, 1.15),
      new T.MeshPhongMaterial({ color: 0x9fb4c0, emissive: 0x1a2228, specular: 0xffffff, shininess: 80 }));
    win.position.set(wx, fy + 1.78, wz); root.add(win);
    [-.6, .6].forEach(dz => block(.05, 1.05, .05, roofMat, side * (w / 2 + .07), fy + 1.78, wz + dz));
    [-.48, .48].forEach(dy => block(.05, .05, 1.25, roofMat, side * (w / 2 + .07), fy + 1.78 + dy, wz));
  });
  // Cửa sổ mặt sau để dãy nhà không thành hộp trống khi nhìn từ ngoài.
  const rearMat = new T.MeshPhongMaterial({ color: 0x9fb4c0, emissive: 0x1a2228, specular: 0xffffff, shininess: 70 });
  const rearWin = new T.Mesh(new T.BoxGeometry(1.45, .82, .04), rearMat);
  rearWin.position.set(0, fy + 1.78, z1 - .08); root.add(rearWin);
  block(1.55, .05, .06, roofMat, 0, fy + 2.22, z1 - .09);
  block(1.55, .05, .06, roofMat, 0, fy + 1.34, z1 - .09);
  block(.05, .92, .06, roofMat, -.75, fy + 1.78, z1 - .09);
  block(.05, .92, .06, roofMat, .75, fy + 1.78, z1 - .09);

  if (sealed) return root;

  // ---------- Đèn trần, quầng sáng (không thêm PointLight) ----------
  function lightPanel(x, z, pw, pd, color) {
    const m = new T.Mesh(new T.BoxGeometry(pw, .035, pd), new T.MeshBasicMaterial({ color, fog: false }));
    m.position.set(x, fy + h - .15, z); root.add(m);
    E.glowSprite(root, [x, fy + h - .22, z], color, 1.7, .3);
  }
  if (kind === 'tea') {
    [-1.25, 1.25].forEach((x, i) => lightPanel(x, -1.15 - i * 1.35, .24, .14, 0xffd8a0));
  } else {
    lightPanel(-.85, -1.55, 1.35, .16, TH.light);
    lightPanel(.85, -2.55, 1.35, .16, TH.light);
  }

  // ---------- Kệ hàng phía sau + hàng hoá instanced ----------
  function stockShelf(sw, sh, levels, colors, geo, scale, count, baseH) {
    const sz = z1 + .28;
    fbox(.08, sh, .44, TH.shelfDark, -sw / 2, fy + sh / 2, sz);
    fbox(.08, sh, .44, TH.shelfDark, sw / 2, fy + sh / 2, sz);
    fbox(sw, sh, .04, TH.shelfDark, 0, fy + sh / 2, z1 + .045);
    const items = [];
    const c = new T.Color();
    for (let li = 0; li < levels.length; li++) {
      const y = levels[li];
      fbox(sw, .045, .44, TH.shelf, 0, fy + y, sz);
      const top = fy + y + .025;
      for (let i = 0; i < count; i++) {
        const x = -sw / 2 + .22 + i * ((sw - .44) / (count - 1));
        const sy = scale[1] * (.86 + ((i + li) % 3) * .14);
        const hh = (baseH || 1) * sy;
        items.push([x, top + hh / 2, sz, ((i * 7 + li) % 5) * .06, [scale[0], sy, scale[2]]]);
      }
    }
    fbox(sw, .05, .44, TH.shelf, 0, fy + sh - .03, sz);
    const mat = new T.MeshPhongMaterial({ color: 0xffffff, specular: 0x0, emissive: 0x1e1a16 });
    const im = new T.InstancedMesh(geo, mat, items.length);
    im.receiveShadow = true; im.castShadow = false;
    items.forEach((it, i) => {
      const d = kit.dummy;
      d.position.set(it[0], it[1], it[2]); d.rotation.set(0, it[3], 0);
      d.scale.set(it[4][0], it[4][1], it[4][2]); d.updateMatrix();
      im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set(colors[i % colors.length]));
    });
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    root.add(im);
    return im;
  }

  const boxGeo = new T.BoxGeometry(1, 1, 1);
  if (kind === 'convenience') {
    stockShelf(3.55, 2.15, [.46, .92, 1.38, 1.84], TH.goods, boxGeo, [.17, .19, .1], 9);
  } else if (kind === 'pharmacy') {
    stockShelf(3.55, 2.15, [.46, .92, 1.38, 1.84], TH.goods, boxGeo, [.13, .16, .09], 12);
  } else {
    const jarGeo = new T.CylinderGeometry(.055, .062, .18, 8);
    stockShelf(2.8, 2.0, [.66, 1.18, 1.7], TH.goods, jarGeo, [1, 1, 1], 7, .18);
  }

  // ---------- Quầy thu ngân ----------
  function counter(cx, cz, cw, cd, urns) {
    fbox(cw, .86, cd, TH.counter, cx, fy + .43, cz);
    fbox(cw + .08, .07, cd + .08, TH.top, cx, fy + .9, cz);
    fbox(cw - .1, .08, cd - .1, 0x3a2f28, cx, fy + .07, cz);
    // Máy tính tiền + đầu đọc thẻ.
    fbox(.24, .15, .2, 0x2a2626, cx - cw * .22, fy + 1.0, cz);
    const screen = new T.Mesh(new T.PlaneGeometry(.18, .1), new T.MeshBasicMaterial({ color: 0x8fe0c0, fog: false }));
    screen.position.set(cx - cw * .22, fy + 1.09, cz + .11); screen.rotation.x = -.25; root.add(screen);
    fbox(.07, .1, .12, 0x1a1a1c, cx + cw * .22, fy + .98, cz + .18);
    // Ly/tách trên quầy.
    if (urns) {
      [-1.0, -.25, .55].forEach((x, i) => {
        fcyl(.15, .17, .36, i % 2 ? 0x8a5a3a : 0x9a7448, cx + x, fy + 1.11, cz - .04);
        fcyl(.16, .16, .035, 0xd7a84c, cx + x, fy + 1.3, cz - .04);
        fcyl(.04, .04, .06, 0x3a2a20, cx + x, fy + 1.35, cz - .04);
      });
      for (let i = 0; i < 6; i++) {
        fcyl(.032, .032, .05, 0xf3eee0, cx - 1.1 + i * .44, fy + .96, cz + .24);
      }
    }
  }

  if (kind === 'convenience' || kind === 'pharmacy') {
    counter(-.95, -.95, 1.5, .55, false);
  } else {
    counter(0, -3.35, 3.0, .55, true);
  }

  // ---------- Chi tiết theo loại quán ----------
  if (kind === 'convenience') {
    // Tủ mát sát tường trái, nhìn vào phòng.
    const fx = -1.72, fz = -2.65, fw = .5, fh = 2.0, fd = 1.4;
    fbox(.05, fh, fd, 0x2a3438, fx - fw / 2, fy + fh / 2, fz);
    fbox(fw, .05, fd, 0x2a3438, fx, fy + fh, fz);
    fbox(fw, .05, fd, 0x2a3438, fx, fy + .02, fz);
    [-fd / 2, fd / 2].forEach(dz => fbox(fw, fh, .05, 0x2a3438, fx, fy + fh / 2, fz + dz));
    [.4, .9, 1.4].forEach(y => fbox(fw - .06, .025, fd - .1, 0x4a5458, fx, fy + y, fz));
    const bottleGeo = new T.CylinderGeometry(.032, .032, .15, 6);
    const bmat = new T.MeshPhongMaterial({ color: 0xffffff, specular: 0x0, emissive: 0x222222 });
    const bcol = [0x7fd9ff, 0xff8fb8, 0x9cff7a, 0xffd45a, 0xe2604a, 0x6fb7a8];
    const bottles = [];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 8; i++) bottles.push([fx + .1, fy + .43 + row * .5 + .08, fz - .55 + i * .155, row, i]);
    }
    const im = new T.InstancedMesh(bottleGeo, bmat, bottles.length);
    const c = new T.Color();
    bottles.forEach((b, i) => {
      const d = kit.dummy; d.position.set(b[0], b[1], b[2]); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1);
      d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set(bcol[(b[3] * 8 + b[4]) % bcol.length]));
    });
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    root.add(im);
    const glass = new T.Mesh(new T.PlaneGeometry(fd - .08, fh - .12),
      new T.MeshPhongMaterial({ color: 0xbfe0ff, transparent: true, opacity: .12, depthWrite: false, specular: 0xffffff, shininess: 80 }));
    glass.position.set(fx + fw / 2 + .01, fy + fh / 2, fz); glass.rotation.y = Math.PI / 2; root.add(glass);
    E.glowSprite(root, [fx + fw / 2 + .05, fy + 1.4, fz], 0x9fd8ff, 1.4, .28);
    // Giỏ đồ ăn vặt thấp giữa lối đi.
    [-.25, .55].forEach((x, i) => {
      fbox(.45, .28, .45, i ? 0x8a5a3a : 0x9a7448, x, fy + .14, -2.0 - i * .55);
      for (let k = 0; k < 5; k++) fbox(.12, .1, .12, TH.goods[k], x - .12 + (k % 3) * .12, fy + .33, -2.0 - i * .55 + (k % 2 ? .09 : -.09));
    });
    // Biển"零食" trong quán.
    const map = E.signTexture('零食', { w: 512, h: 160, fg: 0x7fe0a0, bg: 0x1a2420, sub: 'ĐỒ ĂN VẶT', subColor: 0xf3e0b4 });
    const sign = new T.Mesh(new T.PlaneGeometry(1.5, .44), new T.MeshBasicMaterial({ map, fog: false }));
    sign.position.set(0, fy + 2.5, z1 + .12); root.add(sign);
    E.glowSprite(root, [0, fy + 2.5, z1 + .18], 0x7fe0a0, 1.7, .22);
  } else if (kind === 'pharmacy') {
    // Kệ thuốc + poster treo tường trái, hướng vào phòng.
    const wx = -(w / 2 - .12), wz = -2.7;
    fbox(.035, 1.65, 2.0, 0x4a5a50, wx + .02, fy + 1.48, wz);
    [1.05, 1.55].forEach(y => fbox(.05, .055, 1.2, TH.shelf, wx + .06, fy + y, wz));
    const jarGeo = new T.CylinderGeometry(.045, .05, .16, 7);
    const jmat = new T.MeshPhongMaterial({ color: 0xffffff, specular: 0x0, emissive: 0x222222 });
    const jars = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) jars.push([wx + .13, fy + (r ? 1.64 : 1.14), wz - .42 + i * .21]);
    const im = new T.InstancedMesh(jarGeo, jmat, jars.length);
    const c = new T.Color();
    jars.forEach((p, i) => {
      const d = kit.dummy; d.position.set(p[0], p[1], p[2]); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); d.updateMatrix();
      im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set([0xe8f0e8, 0x9ad9b0, 0xe8c27a][i % 3]));
    });
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    root.add(im);
    const pmap = E.signTexture('藥', { w: 256, h: 512, vertical: true, fg: 0x2f5a42, bg: 0xe8f0e8 });
    const poster = new T.Mesh(new T.PlaneGeometry(.42, .86), new T.MeshBasicMaterial({ map: pmap, fog: false }));
    poster.position.set(wx + .07, fy + 2.26, wz); poster.rotation.y = Math.PI / 2; root.add(poster);
    // Dấu thập xanh phát sáng trên tường sau.
    const gm = new T.MeshBasicMaterial({ color: 0x6fe0a0, fog: false });
    const v = new T.Mesh(new T.BoxGeometry(.14, .6, .03), gm); v.position.set(0, fy + 2.38, z1 + .11); root.add(v);
    const hbar = new T.Mesh(new T.BoxGeometry(.52, .14, .03), gm); hbar.position.set(0, fy + 2.38, z1 + .11); root.add(hbar);
    E.glowSprite(root, [0, fy + 2.38, z1 + .18], 0x6fe0a0, 1.4, .32);
  } else {
    // Quán trà: bàn ghế thấp, ấm trà, đèn lồng, bảng menu.
    function teaTable(x, z) {
      const g = group(root, x, 0, z);
      fbox(.72, .06, .6, TH.top, 0, fy + .55, 0);
      [[-.27, -.22], [.27, -.22], [-.27, .22], [.27, .22]].forEach(([lx, lz]) =>
        fbox(.05, .54, .05, TH.shelfDark, lx, fy + .27, lz));
      fcyl(.09, .11, .13, 0x4a6a5a, 0, fy + .65, 0);
      fcyl(.05, .05, .035, 0xd7a84c, 0, fy + .73, 0);
      fcyl(.035, .035, .045, 0xf3eee0, -.16, fy + .6, .12);
      fcyl(.035, .035, .045, 0xf3eee0, .16, fy + .6, -.12);
      [-.58, .58].forEach(dz => {
        fcyl(.14, .14, .04, 0x6a4a34, 0, fy + .31, dz);
        [[-.08, -.08], [.08, -.08], [-.08, .08], [.08, .08]].forEach(([lx, lz]) =>
          fbox(.03, .28, .03, 0x3e2a20, lx, fy + .14, dz + lz));
      });
      return g;
    }
    teaTable(-.8, -1.45);
    teaTable(.85, -2.45);
    // Vách gỗ chạm lưới + cuộn thư pháp tường trái.
    const wx = -(w / 2 - .12), wz = -2.7;
    fbox(.03, 1.72, 2.2, 0x3e2a20, wx + .02, fy + 1.47, wz);
    for (let i = -2; i <= 2; i++) fbox(.035, 1.72, .035, TH.shelf, wx + .055, fy + 1.47, wz + i * .48);
    for (let j = 0; j < 4; j++) fbox(.035, .035, 2.04, TH.shelf, wx + .06, fy + .64 + j * .52, wz);
    const scrollMap = E.signTexture('茶', { vertical: true, w: 256, h: 512, fg: 0x3a2a1e, bg: 0xf0e4cc });
    const scroll = new T.Mesh(new T.PlaneGeometry(.46, .96), new T.MeshBasicMaterial({ map: scrollMap, fog: false }));
    scroll.position.set(wx + .075, fy + 1.48, wz); scroll.rotation.y = Math.PI / 2; root.add(scroll);
    // Bảng menu 3 cột sau quầy.
    ['茶', '麵', '飯'].forEach((txt, i) => {
      const map = E.signTexture(txt, { vertical: true, w: 192, h: 512, fg: 0xffd27a, bg: 0x241318 });
      const b = new T.Mesh(new T.PlaneGeometry(.4, 1.0), new T.MeshBasicMaterial({ map, fog: false }));
      b.position.set(-1.0 + i * 1.0, fy + 2.3, z1 + .12); root.add(b);
    });
    E.glowSprite(root, [0, fy + 2.3, z1 + .18], 0xffb45a, 1.8, .22);
    // Đèn lồng giấy trong quán + dây treo.
    const lanterns = [];
    [-1.2, 1.2].forEach((x, i) => {
      const z = -1.2 - i * 1.5;
      fbox(.015, .45, .015, 0x3a2a20, x, fy + h - .3, z);
      const halo = new T.Mesh(new T.SphereGeometry(.18, 10, 7), new T.MeshBasicMaterial({ color: 0xd9442f, fog: false }));
      halo.scale.y = 1.18; halo.position.set(x, fy + 2.3, z); root.add(halo);
      fcyl(.1, .1, .04, 0xd7a84c, x, fy + 2.51, z);
      fcyl(.1, .1, .04, 0xd7a84c, x, fy + 2.09, z);
      E.glowSprite(root, [x, fy + 2.3, z], 0xff8a4a, 1.1, .32);
      lanterns.push(halo);
    });
    // Chậu cây gần cửa.
    fcyl(.16, .12, .24, 0xb45a3a, 1.35, fy + .12, -.6);
    kit.ball(root, 0x5f8f46, [.2, .18, .2], [1.35, fy + .34, -.6], [0, 1, 0]);
    onFrame(t => {
      lanterns[0].rotation.z = Math.sin(t * 1.1) * .04;
      lanterns[1].rotation.z = Math.sin(t * 1.1 + .9) * .04;
      lanterns[0].position.x = -1.2 + Math.sin(t * .8) * .02;
      lanterns[1].position.x = 1.2 + Math.sin(t * .8 + .7) * .02;
    });
  }

  return root;
};
})(typeof window !== 'undefined' ? window : globalThis);
