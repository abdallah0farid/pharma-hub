/* PHARMA HUB — 3D hero
   A two-tone capsule turning in a molecular ring, with a soft halo and a
   particle field, built with three.js.

   The motion is deliberately calm: the capsule turns on its own axis, the ring
   breathes, one spark travels the ring, and the lights drift so the glass keeps
   catching new highlights. Nothing flashes or races.

   It costs a phone almost nothing: the loop stops completely when the picture
   scrolls out of view or the tab is hidden, small screens cap the pixel ratio
   and the frame rate, and a device that asks for reduced motion gets a single
   still frame. Falls back to an SVG illustration when WebGL is unavailable. */

import * as THREE from '../vendor/three.module.min.js';

const host = document.querySelector('[data-hero3d]');
const fallback = document.querySelector('[data-canvas-fallback]');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmall = window.matchMedia('(max-width: 720px)').matches;

function bail() {
  if (fallback) fallback.style.display = 'grid';
}

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

if (!host || !supportsWebGL()) {
  bail();
} else {
  try {
    init();
  } catch (err) {
    console.error('hero3d', err);
    bail();
  }
}

/* A vertical two-tone texture: cyan half over a pale half, like a real capsule. */
function capsuleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const cyan = ctx.createLinearGradient(0, 0, 0, 128);
  cyan.addColorStop(0, '#8FF7FF');
  cyan.addColorStop(0.55, '#00D8F5');
  cyan.addColorStop(1, '#0090C8');
  ctx.fillStyle = cyan;
  ctx.fillRect(0, 0, 64, 128);

  const pale = ctx.createLinearGradient(0, 128, 0, 256);
  pale.addColorStop(0, '#FFFFFF');
  pale.addColorStop(1, '#C3D3EA');
  ctx.fillStyle = pale;
  ctx.fillRect(0, 128, 64, 128);

  /* a soft lengthwise sheen so the body reads as glass, not paint */
  const sheen = ctx.createLinearGradient(0, 0, 64, 0);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0.16)');
  sheen.addColorStop(0.52, 'rgba(255, 255, 255, 0.34)');
  sheen.addColorStop(0.62, 'rgba(255, 255, 255, 0.12)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 64, 256);

  ctx.fillStyle = 'rgba(6, 12, 28, 0.55)';
  ctx.fillRect(0, 126, 64, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/* Soft round sprite used for the glow around nodes, the halo and the spark. */
function glowSprite(color, size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, color);
  g.addColorStop(0.35, color.replace('1)', '0.35)'));
  g.addColorStop(1, color.replace('1)', '0)'));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
}

/* Round soft dot for the particle field, so points are not square. */
function dotTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(200, 246, 255, 1)');
  g.addColorStop(0.4, 'rgba(140, 226, 255, 0.75)');
  g.addColorStop(1, 'rgba(120, 200, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function init() {
  if (fallback) fallback.style.display = 'none';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.15, 8.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  host.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0x9fc4ff, 1.3));

  /* The key and rim lights travel slowly around the capsule, so the clearcoat
     keeps finding new highlights instead of sitting on one fixed reflection. */
  const key = new THREE.PointLight(0x00e5ff, 46, 30, 2);
  key.position.set(3.6, 3.2, 4.6);
  scene.add(key);

  const rim = new THREE.PointLight(0xa855f7, 36, 30, 2);
  rim.position.set(-4.2, -2.4, 2.8);
  scene.add(rim);

  const fill = new THREE.PointLight(0x387bff, 18, 26, 2);
  fill.position.set(0, -4.4, 3.4);
  scene.add(fill);

  const group = new THREE.Group();
  scene.add(group);

  /* --- the halo behind the capsule: a slow, wide breath of light --- */
  const halo = glowSprite('rgba(0, 200, 255, 1)', 256);
  halo.scale.set(7.4, 7.4, 1);
  halo.position.set(0, 0, -2.6);
  halo.material.opacity = 0.34;
  group.add(halo);

  /* --- capsule --- */
  const capsuleGroup = new THREE.Group();
  capsuleGroup.rotation.z = -0.5;
  capsuleGroup.rotation.x = 0.14;
  group.add(capsuleGroup);

  const tex = capsuleTexture();
  const capsuleMat = new THREE.MeshPhysicalMaterial({
    map: tex,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.22,
    roughness: 0.18,
    metalness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.05
  });
  const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.78, 1.9, 24, 56), capsuleMat);
  capsuleGroup.add(capsule);

  const seam = new THREE.Mesh(
    new THREE.TorusGeometry(0.785, 0.012, 10, 72),
    new THREE.MeshBasicMaterial({ color: 0x9FF8FF })
  );
  seam.rotation.x = Math.PI / 2;
  capsuleGroup.add(seam);

  const seamGlow = glowSprite('rgba(120, 240, 255, 1)');
  seamGlow.scale.set(1.05, 1.05, 1);
  capsuleGroup.add(seamGlow);

  /* --- molecular ring around the capsule --- */
  const ringGroup = new THREE.Group();
  ringGroup.rotation.x = 1.32;
  ringGroup.rotation.z = 0.18;
  group.add(ringGroup);

  const nodes = 10;
  const radius = 2.6;
  const nodeGeo = new THREE.SphereGeometry(0.115, 20, 20);
  const nodeMatPurple = new THREE.MeshStandardMaterial({
    color: 0xb06bff, emissive: 0x8b3ff5, emissiveIntensity: 1.6, roughness: 0.28, metalness: 0.3
  });
  const nodeMatGreen = new THREE.MeshStandardMaterial({
    color: 0x5bffc2, emissive: 0x00e08f, emissiveIntensity: 1.4, roughness: 0.3, metalness: 0.3
  });
  const bondMat = new THREE.MeshBasicMaterial({ color: 0x4d8dff, transparent: true, opacity: 0.5 });
  const bondGeo = new THREE.CylinderGeometry(0.014, 0.014, 1, 6);

  const ringPositions = [];
  const nodeItems = [];
  for (let i = 0; i < nodes; i += 1) {
    const a = (i / nodes) * Math.PI * 2;
    const p = new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, Math.sin(a * 2) * 0.42);
    ringPositions.push(p);

    const isGreen = i % 3 === 0;
    const node = new THREE.Mesh(nodeGeo, isGreen ? nodeMatGreen : nodeMatPurple);
    node.position.copy(p);
    ringGroup.add(node);

    const glow = glowSprite(isGreen ? 'rgba(90, 255, 195, 1)' : 'rgba(190, 120, 255, 1)');
    glow.position.copy(p);
    glow.scale.set(0.95, 0.95, 1);
    ringGroup.add(glow);

    /* Each node breathes on its own phase, so the ring looks alive without
       ever pulsing all at once. */
    nodeItems.push({ node, glow, phase: (i / nodes) * Math.PI * 2, base: 0.95 });
  }
  for (let i = 0; i < nodes; i += 1) {
    const a = ringPositions[i];
    const b = ringPositions[(i + 1) % nodes];
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const bond = new THREE.Mesh(bondGeo, bondMat);
    bond.position.copy(mid);
    bond.scale.set(1, len, 1);
    bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    ringGroup.add(bond);
  }

  /* One bright spark running the ring: the eye follows it around, which is
     what makes the still picture feel like a live molecule. */
  const spark = glowSprite('rgba(180, 255, 235, 1)', 96);
  spark.scale.set(0.9, 0.9, 1);
  ringGroup.add(spark);

  /* --- particle field --- */
  const count = isSmall ? 300 : 620;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const r = 3.4 + Math.random() * 4.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.7;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xbfefff, map: dotTexture(), size: 0.13, transparent: true, opacity: 0.75,
    depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;

  host.addEventListener('pointermove', (e) => {
    const rect = host.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  host.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; });

  function resize() {
    const rect = host.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  /* --- the loop: draws only while the picture is on screen and the tab is
         open, and on a phone it does not try to beat 45 frames a second --- */
  let visible = true;

  const minFrameMs = isSmall ? 1000 / 45 : 0;
  let rafId = 0;
  let last = 0;
  let t = 0;

  function draw(dt) {
    pointerX += (targetX - pointerX) * 0.06;
    pointerY += (targetY - pointerY) * 0.06;

    /* the whole scene turns, and leans towards the pointer */
    group.rotation.y += dt * 0.16;
    group.rotation.x = pointerY * 0.16;
    group.position.x = pointerX * 0.25;

    /* the capsule turns on its own axis, so the two halves and the seam sweep
       around instead of the whole model just orbiting */
    capsule.rotation.y += dt * 0.34;
    capsuleGroup.rotation.z = -0.5 + Math.sin(t * 0.5) * 0.06;
    capsuleGroup.rotation.x = 0.14 + Math.sin(t * 0.37) * 0.05;
    capsuleGroup.position.y = Math.sin(t * 0.85) * 0.11;

    /* seam and its glow breathe together */
    const seamPulse = 1 + Math.sin(t * 1.5) * 0.035;
    seam.scale.set(seamPulse, seamPulse, 1);
    seamGlow.scale.set(1.05 + Math.sin(t * 1.5) * 0.07, 1.05 + Math.sin(t * 1.5) * 0.07, 1);
    seamGlow.material.opacity = 0.5 + Math.sin(t * 1.5) * 0.16;
    capsuleMat.emissiveIntensity = 0.22 + Math.sin(t * 1.5) * 0.03;

    /* the halo breathes slowly, out of step with everything else */
    const haloPulse = 1 + Math.sin(t * 0.55) * 0.06;
    halo.scale.set(7.4 * haloPulse, 7.4 * haloPulse, 1);
    halo.material.opacity = 0.3 + Math.sin(t * 0.55) * 0.07;

    /* the ring turns, its nodes breathe one by one */
    ringGroup.rotation.z += dt * 0.1;
    for (let i = 0; i < nodeItems.length; i += 1) {
      const it = nodeItems[i];
      const s = 1 + Math.sin(t * 1.15 + it.phase) * 0.13;
      it.node.scale.setScalar(s);
      const g = it.base * (1 + Math.sin(t * 1.15 + it.phase) * 0.16);
      it.glow.scale.set(g, g, 1);
      it.glow.material.opacity = 0.62 + Math.sin(t * 1.15 + it.phase) * 0.18;
    }

    /* the spark runs the ring once every seven seconds */
    const lap = ((t / 7) % 1) * nodes;
    const i0 = Math.floor(lap);
    const i1 = (i0 + 1) % nodes;
    const f = lap - i0;
    spark.position.copy(ringPositions[i0]).lerp(ringPositions[i1], f);
    spark.position.z += 0.02;
    const sparkS = 0.75 + Math.sin(t * 3.1) * 0.12;
    spark.scale.set(sparkS, sparkS, 1);
    spark.material.opacity = 0.75 + Math.sin(t * 3.1) * 0.15;

    /* the lights drift, so the glass keeps finding new reflections */
    key.position.x = Math.cos(t * 0.42) * 4.1;
    key.position.z = Math.sin(t * 0.42) * 4.1 + 1.2;
    key.position.y = 3 + Math.sin(t * 0.3) * 0.9;
    key.intensity = 44 + Math.sin(t * 1.3) * 6;
    rim.position.x = Math.cos(t * 0.31 + 2.4) * 4.4;
    rim.position.z = Math.sin(t * 0.31 + 2.4) * 3.4 + 1;
    rim.position.y = -2.2 + Math.sin(t * 0.24 + 1) * 1.1;
    rim.intensity = 34 + Math.sin(t * 0.9 + 1) * 5;

    /* the dust turns slowly behind everything */
    points.rotation.y += dt * 0.045;
    points.rotation.x = Math.sin(t * 0.14) * 0.05;
    pMat.opacity = 0.7 + Math.sin(t * 0.5) * 0.08;

    /* a breath of camera drift gives the flat picture depth */
    camera.position.x = Math.sin(t * 0.12) * 0.34;
    camera.position.y = 0.15 + Math.sin(t * 0.09) * 0.18;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    if (document.hidden || !visible) return;
    if (minFrameMs && now - last < minFrameMs - 1) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    t += dt;
    draw(dt);
  }

  function start() {
    if (rafId) return;
    last = 0;
    rafId = requestAnimationFrame(frame);
  }
  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* The loop runs only while the picture is on screen and the tab is open:
     scrolled away or backgrounded, it is switched off, not just skipped. */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: 0.05 }).observe(host);
  }

  if (reduceMotion) {
    /* a still frame, lit and composed, and no loop at all */
    draw(0);
  } else {
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    start();
  }

  window.__heroLoaded = true;
}
