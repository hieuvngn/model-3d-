/* Nhạc công đường phố: ngồi ghế đẩu kéo nhị (erhu), hộp đàn mở đón tiền xu.
   PM.streetMusician(kit, {x, z, yaw, s}) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.streetMusician = function (kit, o) {
  const { T, add, ball, gem, tube, thin, blink, onFrame, smooth } = kit;
  const C = PM.charKit(kit);
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s, {
    top: 0x6a5a8a, bottom: 0x3a3238, shoe: 0x2f2622,
    hair: 0x241a18, skin: 0xd9a070, style: 'short'
  });
  const { root, body, head, arms, legs, eyes } = p;

  C.stool(root, { x: .02, y: 0, z: 0, h: .46, color: 0x7a5636 });
  body.position.y = -.24;
  body.rotation.z = -.04;
  legs.forEach(l => { l.h.rotation.z = 1.5; l.k.rotation.z = -1.25; });
  arms[1].a.rotation.set(.1, 0, 1.45); arms[1].e.rotation.z = .85;
  arms[0].a.rotation.set(.05, 0, 1.1); arms[0].e.rotation.z = .6;

  // Hộp đàn mở + tiền lẻ phía trước.
  const caseG = kit.group(root, .62, .02, -.32);
  caseG.rotation.y = -.18;
  add(caseG, new T.BoxGeometry(.52, .1, .34), 0x4a2f24, [0, .05, 0]);
  thin(caseG, new T.PlaneGeometry(.48, .3), 0x6a2f28, [0, .06, 0], [-Math.PI / 2, 0, 0]);
  const lid = kit.group(caseG, -.26, .1, 0);
  lid.rotation.z = -.9;
  add(lid, new T.BoxGeometry(.1, .34, .34), 0x4a2f24, [0, .17, 0]);
  thin(lid, new T.PlaneGeometry(.3, .3), 0x6a2f28, [.04, .17, 0], [0, Math.PI / 2, 0]);
  [[-.1, .03], [.02, -.04], [.14, .05], [.07, .09]].forEach(([x, z]) =>
    add(caseG, new T.CylinderGeometry(.035, .035, .008, 10), 0xd7a84c, [x, .13, z]));
  add(caseG, new T.BoxGeometry(.1, .008, .05), 0x8fae7a, [.16, .12, -.08]);

  // Đàn nhị: bầu cộng hưởng, cần, hai dây, cung.
  const erhu = kit.group(body, .43, .9, .18);
  add(erhu, new T.CylinderGeometry(.145, .145, .15, 12), 0x8a4a32, [0, 0, 0], [Math.PI / 2, 0, 0]);
  add(erhu, new T.CylinderGeometry(.118, .118, .01, 12), 0xe8d3a6, [0, 0, .078], [Math.PI / 2, 0, 0]);
  gem(erhu, 0x3a2420, [.022, .022, .012], [0, 0, .082]);
  tube(erhu, 0x4a2f22, [0, .08, 0], [0, .8, -.02], .026, .017);
  add(erhu, new T.BoxGeometry(.02, .02, .08), 0x2a1e1a, [.015, .63, 0]);
  add(erhu, new T.BoxGeometry(.02, .02, .08), 0x2a1e1a, [-.015, .55, 0]);
  [-.022, .022].forEach(z => tube(erhu, 0xd9d2c2, [0, .76, .078 + z], [0, .06, .078 + z], .003, .003));
  add(erhu, new T.BoxGeometry(.05, .015, .012), 0x2a1e1a, [0, .38, .09]);
  const bow = kit.group(erhu, 0, .53, .1);
  tube(bow, 0x6a4a2a, [0, 0, -.4], [0, 0, .4], .011, .011);
  tube(bow, 0xf3e6d2, [0, .012, -.36], [0, .012, .36], .003, .003);

  onFrame(t => {
    const phrase = Math.sin(t * 2.15);
    body.position.y = -.24 + Math.abs(Math.sin(t * 1.1)) * .012;
    body.rotation.z = -.04 + Math.sin(t * 1.1) * .02;
    head.rotation.z = -.05 + Math.sin(t * 1.1) * .05;
    head.rotation.y = Math.sin(t * .45) * .18;
    bow.rotation.y = Math.sin(t * 2.15) * .28;
    bow.position.y = .53 + Math.sin(t * 2.15) * .012;
    arms[0].a.rotation.z = 1.1 + Math.sin(t * 2.15) * .06;
    arms[1].e.rotation.z = .85 + Math.sin(t * 4.3) * .04;
    legs[1].k.rotation.z = -1.25 + Math.max(0, Math.sin(t * 2.15)) * .18;
    blink(eyes, t, 1.1);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);
