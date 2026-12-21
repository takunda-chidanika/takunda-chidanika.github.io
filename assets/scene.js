/* 3D neural network that follows the scroll. Needs three.js (r128) loaded first.
   One fixed canvas (#scene) sits above section backgrounds and below the text. */
(function () {
  'use strict';
  var canvas = document.getElementById('scene');
  var stage = document.querySelector('.hero-3d');
  if (!canvas || !stage || !window.THREE) return;
  var T = window.THREE;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) { canvas.style.display = 'none'; return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  document.documentElement.classList.add('has-3d');

  var CAM_Z = 10, FOV = 40;
  var VIEW_H = 2 * CAM_Z * Math.tan((FOV / 2) * Math.PI / 180); // world units visible at z=0
  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = CAM_Z;
  scene.add(new T.AmbientLight(0xffffff, 0.75));
  var lamp = new T.PointLight(0xed5a1f, 1.6, 30);
  lamp.position.set(3, 2, 6);
  scene.add(lamp);

  var net = new T.Group();
  scene.add(net);

  /* ---- nodes: points spread through a sphere of radius 1 ---- */
  var N = 90, pts = [], i, j;
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  for (i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2, ring = Math.sqrt(1 - y * y), a = i * 2.399963;
    var depth = 0.55 + rnd() * 0.45; // pull some nodes inward so it has volume
    pts.push(new T.Vector3(Math.cos(a) * ring * depth, y * depth, Math.sin(a) * ring * depth));
  }

  var dummy = new T.Object3D();
  var nodeMat = new T.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.45, metalness: 0.1 });
  var hubMat = new T.MeshBasicMaterial({ color: 0xed5a1f });
  var ball = new T.SphereGeometry(1, 14, 14);
  var hubs = [], plain = [];
  for (i = 0; i < N; i++) (i % 11 === 0 ? hubs : plain).push(i);
  function instanced(list, mat, size, vary) {
    var m = new T.InstancedMesh(ball, mat, list.length);
    list.forEach(function (ix, k) {
      dummy.position.copy(pts[ix]);
      dummy.scale.setScalar(size * (1 + rnd() * vary));
      dummy.updateMatrix();
      m.setMatrixAt(k, dummy.matrix);
    });
    net.add(m);
    return m;
  }
  instanced(plain, nodeMat, 0.026, 0.7);
  instanced(hubs, hubMat, 0.046, 0.3);

  /* ---- links: each node to its nearest neighbours ---- */
  var edges = [], seen = {};
  for (i = 0; i < N; i++) {
    var near = [];
    for (j = 0; j < N; j++) if (j !== i) near.push([pts[i].distanceToSquared(pts[j]), j]);
    near.sort(function (p, q) { return p[0] - q[0]; });
    for (var k = 0; k < 3; k++) {
      var b = near[k][1], key = Math.min(i, b) + '-' + Math.max(i, b);
      if (!seen[key]) { seen[key] = 1; edges.push([i, b]); }
    }
  }
  var linePos = new Float32Array(edges.length * 6);
  edges.forEach(function (e, k) {
    pts[e[0]].toArray(linePos, k * 6);
    pts[e[1]].toArray(linePos, k * 6 + 3);
  });
  var lineGeo = new T.BufferGeometry();
  lineGeo.setAttribute('position', new T.BufferAttribute(linePos, 3));
  var lineMat = new T.LineBasicMaterial({ color: 0xb7b1a4, transparent: true, opacity: 0.4 });
  net.add(new T.LineSegments(lineGeo, lineMat));

  /* ---- pulses: signals travelling along links ---- */
  var P = reduce ? 0 : 14, pulses = [];
  var pulseMesh = new T.InstancedMesh(ball, hubMat, Math.max(P, 1));
  pulseMesh.count = P;
  net.add(pulseMesh);
  for (i = 0; i < P; i++) pulses.push({ e: Math.floor(rnd() * edges.length), t: rnd(), v: 0.25 + rnd() * 0.35, dir: rnd() < 0.5 });
  var tmp = new T.Vector3();
  function movePulses(dt, speed) {
    for (var k = 0; k < P; k++) {
      var p = pulses[k];
      p.t += dt * p.v * speed;
      if (p.t >= 1) { p.t = 0; p.e = Math.floor(Math.random() * edges.length); p.dir = Math.random() < 0.5; }
      var e = edges[p.e], from = pts[p.dir ? e[0] : e[1]], to = pts[p.dir ? e[1] : e[0]];
      tmp.lerpVectors(from, to, p.t);
      dummy.position.copy(tmp);
      dummy.scale.setScalar(0.03 * (0.6 + Math.sin(p.t * Math.PI) * 0.7));
      dummy.updateMatrix();
      pulseMesh.setMatrixAt(k, dummy.matrix);
    }
    pulseMesh.instanceMatrix.needsUpdate = true;
  }

  /* ---- layout: where the network sits for each section ---- */
  var W = 1, H = 1, keys = [];
  function docTop(el) { return el.getBoundingClientRect().top + window.scrollY; }
  function measure() {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    var narrow = W < 940;
    var r = stage.getBoundingClientRect(), sy = window.scrollY;
    var hero = {
      at: 0, x: r.left + r.width / 2, y: r.top + sy + r.height / 2,
      r: Math.min(r.width, r.height) * 0.47, o: 1, sy: 1, sp: 1, pulse: 1
    };
    keys = [hero];
    if (reduce) return;
    function key(sel, k) {
      var el = document.querySelector(sel);
      if (!el) return;
      k.at = Math.max(1, docTop(el) + el.offsetHeight / 2 - H / 2);
      if (narrow) { k.x = W / 2; k.y = H / 2; k.r = Math.min(W, H) * 0.42; k.o = Math.min(k.o, 0.14); }
      keys.push(k);
    }
    key('#about',      { x: W * 0.86, y: H * 0.5,  r: H * 0.22, o: 0.75, sy: 1,   sp: 1,   pulse: 1 });
    key('#experience', { x: W * 0.9,  y: H * 0.5,  r: H * 0.2,  o: 0.5,  sy: 1.7, sp: 0.8, pulse: 1 });
    key('#skills',     { x: W * 0.5,  y: H * 0.55, r: H * 0.3,  o: 0.3,  sy: 0.8, sp: 1.7, pulse: 1.8 });
    key('#work',       { x: W * 0.85, y: H * 0.3,  r: H * 0.2,  o: 0.3,  sy: 1,   sp: 1.2, pulse: 1.4 });
    key('#contact',    { x: W * 0.8,  y: H * 0.4,  r: H * 0.27, o: 0.4, sy: 1,   sp: 1,   pulse: 1.3 });
    keys.sort(function (p, q) { return p.at - q.at; });
  }
  function mix(a, b, t) { return a + (b - a) * t; }
  function target(sy) {
    // the intro key is anchored to the page, so it scrolls with the hero
    var h = keys[0], first = { x: h.x, y: h.y - sy, r: h.r, o: h.o, sy: h.sy, sp: h.sp, pulse: h.pulse };
    if (keys.length === 1) return first;
    var k = 1;
    while (k < keys.length - 1 && sy > keys[k].at) k++;
    var a = k === 1 ? first : keys[k - 1], b = keys[k];
    var a0 = k === 1 ? 0 : keys[k - 1].at;
    var t = Math.min(1, Math.max(0, (sy - a0) / Math.max(1, b.at - a0)));
    t = t * t * (3 - 2 * t);
    return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), r: mix(a.r, b.r, t), o: mix(a.o, b.o, t),
             sy: mix(a.sy, b.sy, t), sp: mix(a.sp, b.sp, t), pulse: mix(a.pulse, b.pulse, t) };
  }

  /* ---- drag to spin (intro only) ---- */
  var rotX = 0.25, rotY = 0, velX = 0, velY = 0, dragging = false, lastX = 0, lastY = 0;
  stage.addEventListener('pointerdown', function (e) {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    stage.classList.add('dragging');
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
  });
  stage.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    velY = (e.clientX - lastX) * 0.006; velX = (e.clientY - lastY) * 0.006;
    rotY += velY; rotX += velX;
    lastX = e.clientX; lastY = e.clientY;
    if (reduce) draw(0);
  });
  function drop() { dragging = false; stage.classList.remove('dragging'); }
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);

  /* ---- colours follow the background under the network ---- */
  var onDark = 1, wantDark = 1, tick = 0;
  var cLight = new T.Color(0xf3efe6), cInk = new T.Color(0x1f1b16);
  var lLight = new T.Color(0xb7b1a4), lInk = new T.Color(0x544f47);
  function sampleBackground(x, y) {
    var el = document.elementFromPoint(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, y)));
    wantDark = el && el.closest('.band-dark,.contact-band:not(.contact-light),footer') ? 1 : 0;
  }

  var cur = null, fade = 0, last = performance.now();
  function draw(dt) {
    var want = target(window.scrollY);
    if (!cur || reduce) cur = want;
    else {
      var ease = 1 - Math.pow(0.0015, dt); // smooth follow, frame-rate independent
      for (var p in want) cur[p] = mix(cur[p], want[p], ease);
    }
    if (tick++ % 8 === 0) sampleBackground(cur.x, cur.y);
    onDark = mix(onDark, wantDark, reduce ? 1 : Math.min(1, dt * 5));
    nodeMat.color.copy(cInk).lerp(cLight, onDark);
    lineMat.color.copy(lInk).lerp(lLight, onDark);
    lineMat.opacity = mix(0.6, 0.4, onDark);

    var unit = H / VIEW_H; // pixels per world unit at z=0
    net.position.set((cur.x - W / 2) / unit, -(cur.y - H / 2) / unit, 0);
    var s = cur.r / unit;
    net.scale.set(s * cur.sp, s * cur.sy, s * cur.sp);

    if (!dragging) {
      rotY += velY; rotX += velX;
      velX *= 0.94; velY *= 0.94;
      if (!reduce) rotY += dt * 0.12;
      rotX += (0.25 - rotX) * Math.min(1, dt * 0.6); // settle back to a gentle tilt
    }
    net.rotation.set(rotX, rotY + window.scrollY * 0.0009, 0);

    if (P) movePulses(dt, cur.pulse);
    fade = Math.min(1, fade + (reduce ? 1 : dt * 1.2));
    canvas.style.opacity = (cur.o * fade).toFixed(3);
    renderer.render(scene, camera);
  }

  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(dt);
    requestAnimationFrame(loop);
  }

  function start() {
    measure();
    window.addEventListener('resize', function () { measure(); if (reduce) draw(0); });
    // fonts and late layout shifts move the sections, so re-measure once settled
    setTimeout(measure, 1200);
    if (reduce) {
      draw(0);
      window.addEventListener('scroll', function () { draw(0); }, { passive: true });
    } else {
      requestAnimationFrame(loop);
    }
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
