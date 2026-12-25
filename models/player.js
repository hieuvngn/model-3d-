/* Nhân vật người chơi: 3 base (hoodie / áo khoác váy / du khách) + phụ kiện
   mũ, túi, khăn. PM.player(kit, {x, z, yaw, s, base: 0|1|2, hat, bag, scarf, wave}) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.player = function (kit, o) {
  o = o || {};
  const { T, add, ball, gem, tube, thin, blink, onFrame, smooth } = kit;
  const C = PM.charKit(kit);
  const base = Math.max(0, Math.min(2, o.base != null ? o.base | 0 : 0));
  const CFG = [
    { top: 0x2f8a8a, bottom: 0x2f3540, shoe: 0xf0e6d2, hair: 0x2a1e1a, style: 'short', skin: 0xf1c49a },
    { top: 0xe2604a, bottom: 0x2f3a5a, shoe: 0x2a2420, hair: 0x3a2420, style: 'long', skin: 0xf6c9a2 },
    { top: 0x6a5a4a, bottom: 0x3a3a44, shoe: 0x2f2622, hair: 0x241a18, style: 'short', skin: 0xd9a070 }
  ];
  const cfg = Object.assign({}, CFG[base]);
  ['top', 'bottom', 'shoe', 'hair', 'skin', 'style'].forEach(k => { if (o[k] != null) cfg[k] = o[k]; });
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s, cfg);
  const { root, body, head, arms, legs, eyes } = p;

  if (base === 0) {
    const hood = new T.Mesh(new T.SphereGeometry(.21, 10, 6, 0, Math.PI * 2, 0, Math.PI * .55), kit.cloth(0x247070));
    hood.position.set(-.15, 1.42, 0); hood.rotation.z = .4; hood.castShadow = true; body.add(hood);
    [-.1, .1].forEach(z => tube(body, 0xf3eee0, [.17, 1.33, z], [.19, 1.12, z], .008, .008));
    thin(body, new T.PlaneGeometry(.2, .12), 0x247070, [.2, .99, 0], [0, Math.PI / 2, 0]);
  } else if (base === 1) {
    const skirt = new T.Mesh(new T.ConeGeometry(.31, .48, 10, 1, true), kit.cloth(0x2f3a5a));
    skirt.position.y = .68; skirt.castShadow = true; body.add(skirt);
    add(body, new T.TorusGeometry(.3, .016, 4, 16), 0xd7a84c, [0, .45, 0], [Math.PI / 2, 0, 0]);
    [-1, 1].forEach(side => {
      const lapel = new T.Mesh(new T.PlaneGeometry(.1, .32), kit.cloth(0xf3e6d2));
      lapel.position.set(.18, 1.2, side * .1); lapel.rotation.y = Math.PI / 2; lapel.rotation.z = side * .3;
      lapel.castShadow = true; body.add(lapel);
    });
    gem(head, 0xffd45a, [.025, .045, .045], [-.16, .38, .23]);
  } else {
    // Du khách: áo khoác nhiều túi + máy ảnh trước ngực.
    [-1, 1].forEach(side => {
      const pocket = new T.Mesh(new T.BoxGeometry(.035, .12, .11), kit.cloth(0x4f4438));
      pocket.position.set(.19, 1.02, side * .14); body.add(pocket);
    });
    const cam = kit.group(body, .22, 1.14, 0);
    add(cam, new T.BoxGeometry(.07, .1, .13), 0x2a2626, [0, 0, 0]);
    add(cam, new T.CylinderGeometry(.045, .045, .035, 10), 0x141212, [.045, 0, 0], [0, 0, Math.PI / 2]);
    add(cam, new T.CylinderGeometry(.024, .024, .04, 8), 0x8a8a90, [.06, 0, 0], [0, 0, Math.PI / 2]);
    [-.13, .13].forEach(z => tube(body, 0x3a2a24, [-.02, 1.33, z], [.17, 1.19, 0], .009, .009));
  }

  // Phụ kiện.
  const hat = o.hat || 'none';
  if (hat === 'cap') C.hat(head, 'cap', o.hatColor || 0x2f3540);
  else if (hat === 'beanie') C.hat(head, 'beanie', o.hatColor || 0x8a2f28);
  else if (hat === 'nonLa') PM.nonLa(kit, head, .62, .16);
  const bag = o.bag || 'none';
  if (bag !== 'none') C.bag(body, o.bagColor || 0x8a5a3a, bag);

  let scarfTail = null;
  if (o.scarf) {
    add(body, new T.TorusGeometry(.17, .038, 4, 16), o.scarfColor || 0xc46a4a, [0, 1.35, 0], [Math.PI / 2, 0, 0]);
    scarfTail = new T.Mesh(new T.PlaneGeometry(.1, .4), kit.cloth(o.scarfColor || 0xc46a4a));
    scarfTail.position.set(.17, 1.15, .1); scarfTail.rotation.y = Math.PI / 2; scarfTail.rotation.z = .16;
    scarfTail.castShadow = true; body.add(scarfTail);
  }

  const phase = base * 1.4 + (o.phase || 0);
  const waveArm = arms[1];
  const walk = o.walkState || null;
  let walkBlend = 0;
  onFrame(t => {
    if (walk) {
      walkBlend += ((walk.move > .05 ? 1 : 0) - walkBlend) * .2;
      const wp = walk.phase || 0;
      const step = Math.sin(wp) * .46 * walkBlend;
      body.position.y = Math.abs(Math.sin(wp)) * .03 * walkBlend + Math.sin(t * 1.5 + phase) * .008 * (1 - walkBlend);
      head.rotation.y = Math.sin(t * .55 + phase) * .16 * (1 - walkBlend);
      head.rotation.x = Math.sin(t * .8 + phase) * .03 * (1 - walkBlend);
      legs.forEach((l, i) => {
        const d = i ? -1 : 1;
        l.h.rotation.z = step * d;
        l.k.rotation.z = -Math.max(0, -Math.cos(wp) * d) * .52 * walkBlend;
      });
      arms.forEach((m, i) => {
        const d = i ? 1 : -1;
        m.a.rotation.z = step * d * .75;
        m.a.rotation.x = -m.side * .2;
        m.e.rotation.z = .08 * walkBlend;
        m.e.rotation.x = 0;
      });
      if (scarfTail) scarfTail.rotation.z = .16 + Math.sin(t * 2.2 + phase) * (.1 + walkBlend * .2);
      blink(eyes, t, base * 1.2 + .4);
      return;
    }
    body.position.y = Math.sin(t * 1.5 + phase) * .012;
    head.rotation.y = Math.sin(t * .55 + phase) * .24;
    head.rotation.x = Math.sin(t * .8 + phase) * .05;
    if (scarfTail) scarfTail.rotation.z = .16 + Math.sin(t * 1.7 + phase) * .1;
    if (o.wave) {
      const q = (t % 7.5) / 7.5;
      const hello = smooth(.12, .22, q) * (1 - smooth(.6, .7, q));
      waveArm.a.rotation.x = .2 + hello * 1.9;
      waveArm.a.rotation.z = .05 + hello * .15;
      waveArm.e.rotation.x = hello * (.5 + Math.sin(t * 9) * .35);
    }
    blink(eyes, t, base * 1.2 + .4);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);
