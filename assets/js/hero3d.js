/* PHARMA HUB — 3D hero
   A two-tone capsule, a molecular ring and a particle field, built with three.js.
   Falls back to an SVG illustration when WebGL is unavailable or the device asks
   for reduced motion. */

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
  canvas.width = 32;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const cyan = ctx.createLinearGradient(0, 0, 0, 128);
  cyan.addColorStop(0, '#8FF7FF');
  cyan.addColorStop(0.55, '#00D8F5');
  cyan.addColorStop(1, '#0090C8');
  ctx.fillStyle = cyan;
  ctx.fillRect(0, 0, 32, 128);

  const pale = ctx.createLinearGradient(0, 128, 0, 256);
  pale.addColorStop(0, '#FFFFFF');
  pale.addColorStop(1, '#C3D3EA');
  ctx.fillStyle = pale;
  ctx.fillRect(0, 128, 32, 128);

  ctx.fillStyle = 'rgba(6, 12, 28, 0.55)';
  ctx.fillRect(0, 126, 32, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/* Soft round sprite used to fake the glow around the molecule nodes. */
function glowSprite(color) {
  const size = 128;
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

  scene.add(new THREE.AmbientLight(0x9fc4ff, 1.35));

  const key = new THREE.PointLight(0x00e5ff, 46, 30, 2);
  key.position.set(3.6, 3.2, 4.6);
  scene.add(key);

  const rim = new THREE.PointLight(0xa855f7, 38, 30, 2);
  rim.position.set(-4.2, -2.4, 2.8);
  scene.add(rim);

  const fill = new THREE.PointLight(0x387bff, 20, 26, 2);
  fill.position.set(0, -4.4, 3.4);
  scene.add(fill);

  const group = new THREE.Group();
  scene.add(group);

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
    roughness: 0.2,
    metalness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.06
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
  for (let i = 0; i < nodes; i += 1) {
    const a = (i / nodes) * Math.PI * 2;
    const p = new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, Math.sin(a * 2) * 0.42);
    ringPositions.push(p);

    const node = new THREE.Mesh(nodeGeo, i % 3 === 0 ? nodeMatGreen : nodeMatPurple);
    node.position.copy(p);
    ringGroup.add(node);

    const glow = glowSprite(i % 3 === 0 ? 'rgba(90, 255, 195, 1)' : 'rgba(190, 120, 255, 1)');
    glow.position.copy(p);
    glow.scale.set(0.95, 0.95, 1);
    ringGroup.add(glow);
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

  /* --- particle field --- */
  const count = isSmall ? 320 : 620;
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
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0xbfefff, map: dotTexture(), size: 0.13, transparent: true, opacity: 0.75,
    depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending
  }));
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

  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { threshold: 0.05 })
      .observe(host);
  }

  const clock = new THREE.Clock();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (!reduceMotion && visible) {
      pointerX += (targetX - pointerX) * 0.06;
      pointerY += (targetY - pointerY) * 0.06;

      group.rotation.y += dt * 0.2;
      group.rotation.x = pointerY * 0.18;
      group.position.x = pointerX * 0.25;

      capsuleGroup.position.y = Math.sin(elapsed * 0.85) * 0.1;
      ringGroup.rotation.z += dt * 0.12;
      points.rotation.y += dt * 0.03;
      points.rotation.x = Math.sin(elapsed * 0.14) * 0.05;
      key.intensity = 44 + Math.sin(elapsed * 1.3) * 6;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();

  window.__heroLoaded = true;
}
