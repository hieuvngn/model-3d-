/* 3. Bé gái cầm đèn lồng, vẫy tay chào. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.lanternGirl = function (kit, o) {
  const { T, group, add, tube, thin, lantern, smooth, blink, onFrame } = kit;
  const p = PM.person(kit, o.x, o.z, o.yaw, o.s,
    { top: 0xffcf4d, bottom: 0xf6c9a2, shoe: 0xd9485f, hair: 0x5a3324, style: 'tails' });
  const { body, head, arms, eyes } = p;
  thin(body, new T.ConeGeometry(.44, .62, 10, 1, true), 0xffcf4d, [0, .82, 0]);
  add(body, new T.TorusGeometry(.435, .025, 4, 20), 0xfff1c4, [0, .52, 0], [Math.PI / 2, 0, 0]);
  const [hold, wave] = arms;
  hold.a.rotation.set(-.35, 0, 1.15); hold.e.rotation.z = .4;
  const stick = group(body, .5, 1.17, .38);
  tube(stick, 0x7a4a2c, [-.12, -.05, 0], [.48, .32, 0], .022, .018);
  tube(stick, 0x7a4a2c, [.48, .32, 0], [.48, .08, 0], .007, .007);
  const swing = group(stick, .48, .3, 0);
  lantern(swing, [0, -.46, 0]);
  onFrame(t => {
    const hello = smooth(.55, .65, (t % 8) / 8) * (1 - smooth(.9, .98, (t % 8) / 8));
    wave.a.rotation.set(.2 + hello * 2.2, 0, 0); wave.e.rotation.x = hello * (.45 + Math.sin(t * 9) * .4);
    swing.rotation.z = Math.sin(t * 2) * .17; swing.rotation.x = Math.sin(t * 1.3) * .08;
    body.position.y = Math.abs(Math.sin(t * 2)) * .03;
    head.rotation.x = Math.sin(t * 1.1) * .13; head.rotation.y = Math.sin(t * .6) * .22;
    blink(eyes, t, .2);
  });
  return p;
};
})(typeof window !== 'undefined' ? window : globalThis);