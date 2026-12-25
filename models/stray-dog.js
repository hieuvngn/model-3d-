/* Chó hoang: nằm chờ bên vỉa hè, tai cụp, đuôi ve vẩy, thỉnh thoảng thè lưỡi.
   PM.strayDog(kit, {x, z, yaw, s, color}) */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};

PM.strayDog = function (kit, o) {
  const { T, ball, gem, cone, tube, thin, group, eye, animal, blink, onFrame } = kit;
  const dog = animal(o.x, o.z, o.yaw, o.s, o.y);
  const F = o.color || 0x8a6a4a, D = 0x5a4030, W = 0xe8dcc4, P = 0xd97a7a;

  // Thân nằm/sitting, ngực trước.
  const chest = ball(dog, F, [.38, .32, .28], [-.22, .36, 0]);
  const chestY = chest.scale.y;
  ball(dog, F, [.34, .34, .27], [.05, .42, 0]);
  ball(dog, W, [.2, .24, .17], [.22, .4, 0]);
  // Đùi sau + bàn chân.
  [1, -1].forEach(side => {
    ball(dog, F, [.25, .24, .16], [-.3, .28, side * .2]);
    ball(dog, D, [.12, .06, .08], [-.38, .1, side * .22]);
    tube(dog, F, [.28, .26, side * .17], [.33, .05, side * .17], .05, .04);
    ball(dog, W, [.07, .035, .06], [.36, .035, side * .17]);
  });

  // Đuôi ve vẩy.
  const tail = group(dog, -.56, .42, 0);
  tube(tail, F, [0, 0, 0], [-.18, .14, .02], .06, .045);
  tube(tail, F, [-.18, .14, .02], [-.27, .3, .04], .045, .03);
  ball(tail, D, [.032, .032, .032], [-.27, .32, .04]);

  // Đầu chó.
  const head = group(dog, .4, .7, 0);
  ball(head, F, [.24, .23, .23]);
  ball(head, W, [.15, .11, .11], [.17, -.04, 0]);
  gem(head, D, [.045, .035, .04], [.3, -.03, 0]);
  const eyes = [eye(head, .16, .08, .1, .036), eye(head, .16, .08, -.1, .036)];
  // Tai cụp.
  const ears = [1, -1].map(side => {
    const e = group(head, -.08, .1, side * .19); e.rotation.x = side * .3; e.rotation.z = -.2;
    ball(e, D, [.07, .2, .12], [0, -.1, side * .02], [side * .1, 0, 0]);
    ball(e, P, [.03, .12, .06], [.04, -.1, side * .02]);
    return e;
  });
  // Lưỡi + vòng cổ.
  const tongue = thin(head, new T.PlaneGeometry(.06, .1), P, [.27, -.13, 0], [0, Math.PI / 2, .2]);
  addCollar();

  function addCollar() {
    const ring = new T.Mesh(new T.TorusGeometry(.15, .02, 4, 14), kit.fur(0x8a2f28));
    ring.position.set(.28, .55, 0); ring.rotation.x = Math.PI / 2; dog.add(ring);
    addTag();
  }
  function addTag() {
    const tag = new T.Mesh(new T.CylinderGeometry(.035, .035, .012, 8), kit.fur(0xd7a84c));
    tag.position.set(.4, .47, .02); tag.rotation.z = Math.PI / 2; dog.add(tag);
  }

  onFrame(t => {
    tail.rotation.y = Math.sin(t * 5.2) * .45;
    tail.rotation.z = Math.sin(t * 2.6) * .08;
    head.rotation.y = Math.sin(t * .5) * .42;
    head.rotation.z = Math.sin(t * .8) * .08;
    head.rotation.x = Math.sin(t * .62 + .4) * .06;
    ears[0].rotation.x = .3 + Math.sin(t * 1.4) * .07;
    ears[1].rotation.x = -.3 - Math.sin(t * 1.4 + .5) * .07;
    tongue.rotation.z = .2 + Math.sin(t * 2.2) * .18;
    tongue.scale.y = .7 + Math.sin(t * 2.2) * .2;
    chest.scale.y = chestY * (1 + Math.sin(t * 1.5) * .01);
    blink(eyes, t, 1.2);
  });
  return dog;
};
})(typeof window !== 'undefined' ? window : globalThis);
