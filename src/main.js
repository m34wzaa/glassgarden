import * as THREE from 'three';
console.log('[Glassgarden] module loading');
window.addEventListener('error', (e) => console.error('[Glassgarden] global error:', e.message, 'at', e.filename + ':' + e.lineno));
window.addEventListener('unhandledrejection', (e) => console.error('[Glassgarden] unhandled rejection:', e.reason));

// ---------- Scene setup ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b5d6);
scene.fog = new THREE.Fog(0x87b5d6, 40, 120);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Ambient + sun
const ambient = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambient);
const sun = new THREE.DirectionalLight(0xfff4e0, 1.2);
sun.position.set(20, 30, 10);
scene.add(sun);

// ---------- Game state ----------
const state = {
  started: false,
  startTime: 0,
  muted: false,
  invuln: 0,
  shake: 0,
  health: 3, // cracks before shatter
  seeds: 5,
  moments: 0,
  momentGoal: 3,
  respawn: new THREE.Vector3(0, 4, 0),
  velocity: new THREE.Vector3(),
  onGround: false,
  yaw: 0,
  pitch: 0,
  pointerLocked: false,
  camMode: 'first',
  timeFrozen: false,
  inMoment: false,
  momentReturn: null,
  win: false,
  lose: false,
};

// ---------- Player (glass figure) ----------
const player = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.4, 1.0, 4, 8),
  new THREE.MeshPhysicalMaterial({ color: 0xbfeaff, transmission: 0.6, roughness: 0.1, thickness: 0.5, transparent: true, opacity: 0.85 })
);
player.position.copy(state.respawn);
scene.add(player);

// ---------- Platforms (glass panes) ----------
// Each platform: { mesh, lit, basePos }
const platforms = [];
const soils = [];
function addPlatform(x, y, z, w, d, color = 0x9fd6ff) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.2, d),
    new THREE.MeshPhysicalMaterial({ color, transmission: 0.5, roughness: 0.05, transparent: true, opacity: 0.7 })
  );
  mesh.position.set(x, y, z);
  scene.add(mesh);
  const p = { mesh, lit: false, w, d, alwaysLit: false };
  platforms.push(p);
  return p;
}

// Starting area
const startPlat = addPlatform(0, 0, 0, 6, 6); startPlat.alwaysLit = true;
addPlatform(4, 1.5, -3, 3, 3);
addPlatform(-4, 2, -4, 3, 3);
addPlatform(0, 3, -7, 4, 4);
addPlatform(6, 4, 2, 3, 3);
// Moment rooms offsets (clusters)
const momentRooms = [
  { offset: new THREE.Vector3(100, 0, 0), platforms: [] },
  { offset: new THREE.Vector3(0, 0, 100), platforms: [] },
  { offset: new THREE.Vector3(-100, 0, 0), platforms: [] },
];
for (const room of momentRooms) {
  const o = room.offset;
  const p0 = addPlatform(o.x, 0, o.z, 5, 5, 0xffd9a0); p0.alwaysLit = true; room.platforms.push(p0);
  const p1 = addPlatform(o.x + 3, 1.2, o.z - 2, 2, 2, 0xffd9a0); p1.alwaysLit = true; room.platforms.push(p1);
  const p2 = addPlatform(o.x - 2, 2.4, o.z + 1, 2, 2, 0xffd9a0); p2.alwaysLit = true; room.platforms.push(p2);
  const soil = addSoil(o.x, 0, o.z);
  soil.free = true;
}

// Soil patches
function addSoil(x, y, z) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 0.2, 12), new THREE.MeshStandardMaterial({ color: 0x5a3a20 }));
  mesh.position.set(x, y + 0.1, z);
  scene.add(mesh);
  const so = { mesh, planted: false, plant: null, free: false };
  soils.push(so);
  return so;
}
addSoil(2, 0, 2);
addSoil(-2, 0, -2);
addSoil(3, 1.5, -3);
addSoil(-4, 2, -4);
addSoil(0, 3, -7);
// second garden area
addPlatform(12, 0, -5, 5, 5);
addPlatform(16, 1.5, -8, 3, 3);
addPlatform(10, 2, -9, 3, 3);
addSoil(12, 0, -5);
addSoil(16, 1.5, -8);
// third garden area (high)
addPlatform(-8, 4, -8, 4, 4);
addPlatform(-12, 5.5, -6, 3, 3);
addSoil(-8, 4, -8);
addSoil(-12, 5.5, -6);

// ---------- Save / Load ----------
function save() {
  try {
    const data = {
      health: state.health,
      seeds: state.seeds,
      moments: state.moments,
      planted: soils.map((s, i) => s.planted ? { i, type: s.plant.type, portalRoom: s.plant.portalRoom } : null).filter(Boolean)
    };
    localStorage.setItem('glassgarden-save', JSON.stringify(data));
  } catch (e) {}
}
function load() {
  console.log('[Glassgarden] load() called');
  try {
    const raw = localStorage.getItem('glassgarden-save');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (typeof data.health === 'number') state.health = data.health;
    if (typeof data.seeds === 'number') state.seeds = data.seeds;
    if (typeof data.moments === 'number') state.moments = data.moments;
    for (const rec of (data.planted || [])) {
      const s = soils[rec.i];
      if (!s || s.planted) continue;
      s.planted = true;
      const plant = makePlant(s.mesh.position.clone().add(new THREE.Vector3(0, 0.1, 0)), rec.type || 'mirror');
      plant.portalRoom = (typeof rec.portalRoom === 'number') ? rec.portalRoom : null;
      s.plant = plant;
    }
    growTree();
  } catch (e) {}
}

// Central tree (goal) - dead glass
const tree = new THREE.Group();
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 4, 8), new THREE.MeshPhysicalMaterial({ color: 0x888899, transmission: 0.4, transparent: true, opacity: 0.6 }));
trunk.position.y = 2;
tree.add(trunk);
for (let i = 0; i < 6; i++) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 2, 6), new THREE.MeshPhysicalMaterial({ color: 0x888899, transparent: true, opacity: 0.6 }));
  b.position.set(Math.cos(i) * 0.8, 3.5, Math.sin(i) * 0.8);
  b.rotation.z = Math.cos(i) * 0.6;
  b.rotation.x = Math.sin(i) * 0.6;
  tree.add(b);
}
tree.position.set(0, 0, -10);
scene.add(tree);

// respawn beacon
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6, 8), new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.4 }));
scene.add(beacon);

function growTree() {
  const s = 1 + state.moments * 0.25;
  tree.scale.set(s, s, s);
  tree.children.forEach(c => {
    if (c.material) {
      const t = state.moments / state.momentGoal;
      c.material.color.setRGB(0.5 + 0.5 * t, 0.5 + 0.3 * t, 0.6 - 0.2 * t);
      c.material.opacity = 0.6 + 0.1 * t;
    }
  });
}

// Simple Web Audio chime
let audioCtx = null;
function footstep() {
  if (state.muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'square';
    o.frequency.value = 180;
    g.gain.value = 0.03;
    o.connect(g); g.connect(audioCtx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
    o.stop(audioCtx.currentTime + 0.08);
  } catch (e) {}
}

function ping() {
  if (state.muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'triangle';
    o.frequency.value = 220;
    g.gain.value = 0.12;
    o.connect(g); g.connect(audioCtx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
    o.stop(audioCtx.currentTime + 0.25);
  } catch (e) {}
}

function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(t._t);
  t._t = setTimeout(() => { t.style.opacity = '0'; }, 2000);
}

function whoosh() {
  if (state.muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(300, audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(900, audioCtx.currentTime + 0.3);
    g.gain.value = 0.08;
    o.connect(g); g.connect(audioCtx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    o.stop(audioCtx.currentTime + 0.4);
  } catch (e) {}
}

function chime() {
  if (state.muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.value = 660 + state.moments * 110;
    g.gain.value = 0.15;
    o.connect(g); g.connect(audioCtx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
    o.stop(audioCtx.currentTime + 0.6);
  } catch (e) {}
}

// ---------- Plants / mirrors ----------
const plants = []; // { mesh, blade, lit, portalRoom, type, growT }
function makePlant(pos, type = 'mirror') {
  const g = new THREE.Group();
  const color = type === 'prism' ? 0xffe0a0 : 0xcfe9ff;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.2, 6), new THREE.MeshPhysicalMaterial({ color, transmission: 0.7, transparent: true, opacity: 0.8 }));
  stem.position.y = 0.6;
  g.add(stem);
  const blade = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.2), new THREE.MeshPhysicalMaterial({ color, transmission: 0.8, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
  blade.position.y = 1.2;
  blade.rotation.y = Math.random() * Math.PI;
  g.add(blade);
  // prism marker
  if (type === 'prism') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.04, 8, 16), new THREE.MeshStandardMaterial({ color: 0xffaa00, emissive: 0x332200 }));
    ring.position.y = 1.2;
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  }
  g.scale.set(0.01, 0.01, 0.01);
  g.position.copy(pos);
  scene.add(g);
  const plant = { mesh: g, blade, lit: false, portalRoom: null, type, growT: 0 };
  plants.push(plant);
  return plant;
}

// ---------- Echoes (enemies) ----------
const echoes = [];
function spawnEcho(pos, type = 'normal') {
  const size = type === 'fast' ? 0.3 : type === 'heavy' ? 0.7 : 0.5;
  const color = type === 'fast' ? 0x553366 : type === 'heavy' ? 0x222233 : 0x333344;
  const m = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 12), new THREE.MeshStandardMaterial({ color, emissive: 0x111122 }));
  m.position.copy(pos);
  scene.add(m);
  echoes.push({ mesh: m, velocity: new THREE.Vector3((Math.random()-0.5)*2, 0, (Math.random()-0.5)*2), alive: true, type });
}
    spawnEcho(new THREE.Vector3(2, 1, -2), 'normal');
    spawnEcho(new THREE.Vector3(-3, 1, 3), 'fast');
    spawnEcho(new THREE.Vector3(5, 2, 1), 'heavy');
    spawnEcho(new THREE.Vector3(14, 1, -6), 'fast');
    spawnEcho(new THREE.Vector3(-10, 4, -7), 'heavy');
try { load(); console.log('[Glassgarden] load() done'); } catch (e) { console.error('[Glassgarden] load() error:', e && e.stack ? e.stack : e); }

// ---------- Light tracing ----------
// sunDir: direction from scene toward sun
let sunAngle = 0;
function updateSun(dt) {
  try {
  if (state.timeFrozen) return;
  sunAngle += dt * 0.3;
  const r = 40;
  sun.position.set(Math.cos(sunAngle) * r, 25, Math.sin(sunAngle) * r);
  // direction from origin to sun
  sun.userData.dir = sun.position.clone().normalize();
  } catch (e) { console.error('[Glassgarden] updateSun error:', e && e.stack ? e.stack : e); }
}

function isLitBySun(point, normal) {
  const dir = sun.userData.dir.clone(); // toward sun
  if (normal && normal.dot(dir) < 0.05) return false;
  const origin = point.clone().add(new THREE.Vector3(0, 0.2, 0)).add(dir.clone().multiplyScalar(0.1));
  const rc = new THREE.Raycaster(origin, dir);
  const hits = rc.intersectObjects(platforms.map(p => p.mesh).concat(plants.map(p => p.mesh)), true);
  for (const h of hits) {
    if (h.distance < 0.5) continue;
    if (h.distance < 70) return false;
  }
  return true;
}

function traceLight() {
  try {
  // reset lit flags
  for (const p of platforms) p.lit = !!p.alwaysLit;
  for (const pl of plants) pl.lit = false;

  // direct sun on platforms
  for (const p of platforms) {
    const pt = p.mesh.position.clone();
    const n = new THREE.Vector3(0, 1, 0);
    if (isLitBySun(pt, n)) p.lit = true;
  }
  // direct sun on plants (blade) -> lit
  for (const pl of plants) {
    const pt = pl.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    if (isLitBySun(pt, null)) pl.lit = true;
  }

  // mirror reflection: each lit plant reflects sun
  for (const pl of plants) {
    if (!pl.lit) continue;
    // reflect sun ray off plant blade plane. Approx: blade normal horizontal random; use world up-ish.
    // We'll treat plant as mirror with normal = blade normal
    const blade = pl.blade;
    blade.updateWorldMatrix(true, false);
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(blade.quaternion).normalize();
    const incident = sun.userData.dir.clone().negate(); // light direction (toward scene) = -sunDir
    // reflected = incident - 2*(incident·n)*n
    const dot = incident.dot(n);
    const reflected = incident.clone().sub(n.clone().multiplyScalar(2 * dot));
    const angles = pl.type === 'prism' ? [-0.26, 0.26] : [0];
    const origin = pl.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    for (const a of angles) {
      const r = reflected.clone().applyAxisAngle(new THREE.Vector3(0,1,0), a);
      const rc = new THREE.Raycaster(origin, r.normalize());
      const targets = platforms.map(p => p.mesh);
      const hits = rc.intersectObjects(targets);
      for (const h of hits) {
        if (h.distance > 60) break;
        const pp = platforms.find(p => p.mesh === h.object);
        if (pp) pp.lit = true;
        break;
      }
      for (const pl2 of plants) {
        if (pl2 === pl) continue;
        const v = pl2.mesh.position.clone().add(new THREE.Vector3(0,1.2,0)).sub(origin);
        const t = v.dot(r);
        if (t > 0 && t < 60) {
          const perp = v.clone().sub(r.clone().multiplyScalar(t / r.lengthSq()));
          if (perp.length() < 1.5) pl2.lit = true;
        }
      }
    }
  }
  } catch (e) { console.error('[Glassgarden] traceLight error:', e && e.stack ? e.stack : e); }
}

// ---------- Collision / movement ----------
const keys = {};
window.addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'KeyR') reset(); if (e.code === 'KeyH') { const h = document.getElementById('help'); if (h) h.style.display = h.style.display === 'flex' ? 'none' : 'flex'; }
 if (e.code === 'KeyM') { const mm = document.getElementById('minimap'); if (mm) mm.style.display = mm.style.display === 'none' ? 'block' : 'none'; }
 if (e.code === 'KeyV') { state.camMode = state.camMode === 'first' ? 'third' : 'first'; }
 if (e.code === 'KeyN') { state.timeFrozen = !state.timeFrozen; toast(state.timeFrozen ? 'Sun frozen' : 'Sun moving'); }
 if (e.code === 'KeyU') { state.muted = !state.muted; toast(state.muted ? 'Muted' : 'Unmuted'); try { if (audioCtx) { if (state.muted) audioCtx.suspend(); else audioCtx.resume(); } } catch (e) {} }
 if (e.code === 'KeyX') {
   let nearest = null, nd = 2.5;
   for (const pl of plants) {
     const d = pl.mesh.position.distanceTo(player.position);
     if (d < nd) { nd = d; nearest = pl; }
   }
   if (nearest) {
     scene.remove(nearest.mesh);
     const idx = plants.indexOf(nearest);
     if (idx >= 0) plants.splice(idx, 1);
     // refund seed and unplant soil if matched
     for (const s of soils) {
       if (s.plant === nearest) { s.planted = false; s.plant = null; }
     }
     state.seeds = Math.min(9, state.seeds + 1);
     toast('Pruned a plant. Seed refunded.');
     save();
   }
 }
 if (e.code === 'KeyP') { const s = document.getElementById('settings'); if (s) s.style.display = s.style.display === 'flex' ? 'none' : 'flex'; }
 if (e.code === 'Equal' || e.code === 'NumpadAdd') {
   const cur = parseFloat(localStorage.getItem('gg-sens') || '0.002');
   const next = Math.min(0.01, cur + 0.0005);
   localStorage.setItem('gg-sens', String(next));
   const v = document.getElementById('sensVal'); if (v) v.textContent = next.toFixed(4);
 }
 if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
   const cur = parseFloat(localStorage.getItem('gg-sens') || '0.002');
   const next = Math.max(0.0005, cur - 0.0005);
   localStorage.setItem('gg-sens', String(next));
   const v = document.getElementById('sensVal'); if (v) v.textContent = next.toFixed(4);
 } });
window.addEventListener('keyup', e => { keys[e.code] = false; });

const overlay = document.getElementById('overlay');
let windNode = null;
function startWind() {
  if (state.muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (windNode) return;
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 400;
    filter.Q.value = 0.5;
    const g = audioCtx.createGain();
    g.gain.value = 0.02;
    src.connect(filter); filter.connect(g); g.connect(audioCtx.destination);
    src.start();
    windNode = src;
  } catch (e) {}
}
function begin() {
  console.log('[Glassgarden] begin() called, started=', state.started);
  if (state.started) return;
  state.started = true; state.startTime = performance.now(); overlay.classList.add('hidden'); renderer.domElement.requestPointerLock();
  startWind();
  const v = document.getElementById('sensVal');
  if (v) v.textContent = parseFloat(localStorage.getItem('gg-sens') || '0.002').toFixed(4);
}
renderer.domElement.addEventListener('click', () => {
  if (!state.started) begin();
  else if (!state.pointerLocked) renderer.domElement.requestPointerLock();
});
overlay.addEventListener('click', () => begin());
document.addEventListener('pointerlockchange', () => {
  state.pointerLocked = document.pointerLockElement === renderer.domElement;
});
renderer.domElement.addEventListener('wheel', (e) => {
  e.preventDefault();
  let nearest = null, nd = 3;
  for (const pl of plants) {
    const d = pl.mesh.position.distanceTo(player.position);
    if (d < nd) { nd = d; nearest = pl; }
  }
  if (nearest) nearest.blade.rotation.y += (e.deltaY > 0 ? 0.2 : -0.2);
}, { passive: false });
window.addEventListener('mousemove', e => {
  if (!state.pointerLocked) return;
  const sens = parseFloat(localStorage.getItem('gg-sens') || '0.002');
  state.yaw -= e.movementX * sens;
  state.pitch -= e.movementY * sens;
  state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch));
});

function reset() {
  console.log('[Glassgarden] reset() called');
  state.health = 3;
  state.seeds = 5;
  state.moments = 0;
  state.win = false;
  state.lose = false;
  state.inMoment = false;
  state.momentReturn = null;
  player.position.copy(state.respawn);
  state.velocity.set(0, 0, 0);
  // remove planted plants? keep simple: reset plants list visuals
  for (const pl of plants) { scene.remove(pl.mesh); }
  plants.length = 0;
  // reset soils
  for (const s of soils) { s.planted = false; s.plant = null; }
  // reset echoes
  for (const e of echoes) { if (e.alive) scene.remove(e.mesh); }
  echoes.length = 0;
  spawnEcho(new THREE.Vector3(2, 1, -2), 'normal');
  spawnEcho(new THREE.Vector3(-3, 1, 3), 'fast');
  spawnEcho(new THREE.Vector3(5, 2, 1), 'heavy');
  spawnEcho(new THREE.Vector3(14, 1, -6), 'fast');
  spawnEcho(new THREE.Vector3(-10, 4, -7), 'heavy');
  // central tree reset color
  tree.children.forEach(c => { if (c.material) { c.material.color.set(0x888899); c.material.opacity = 0.6; } });
  overlay.classList.remove('hidden');
  overlay.querySelector('h1').textContent = 'Glassgarden';
  overlay.querySelector('p').textContent = 'Reset. Click to begin.';
  state.started = false;
  try { localStorage.removeItem('glassgarden-save'); } catch (e) {}
}

function currentPlatforms() {
  // If in a moment room, only that room's platforms are "active" for collision? 
  // We'll keep all platforms but moment rooms far away; player only near one set.
  return platforms;
}

function updatePlayer(dt) {
  try {
  if (state.win || state.lose) return;
  // movement input
  const forward = new THREE.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
  const right = new THREE.Vector3(Math.cos(state.yaw), 0, Math.sin(state.yaw));
  let move = new THREE.Vector3();
  if (keys['KeyW']) move.add(forward);
  if (keys['KeyS']) move.sub(forward);
  if (keys['KeyA']) move.sub(right);
  if (keys['KeyD']) move.add(right);
  if (move.length() > 0) move.normalize();
  const speed = keys['ShiftLeft'] ? 7 : 4;
  state.velocity.x = move.x * speed;
  state.velocity.z = move.z * speed;

  // gravity
  state.velocity.y -= 18 * dt;
  if (keys['Space'] && state.onGround) { state.velocity.y = 7; state.onGround = false; }

  // integrate
  player.position.addScaledVector(state.velocity, dt);

  // collision with platforms: stand on top if within bounds and lit
  state.onGround = false;
  for (const p of currentPlatforms()) {
    if (!p.lit) continue; // glass holds weight only while lit
    const m = p.mesh;
    const halfW = p.w / 2, halfD = p.d / 2;
    const px = player.position.x - m.position.x;
    const pz = player.position.z - m.position.z;
    if (Math.abs(px) < halfW + 0.35 && Math.abs(pz) < halfD + 0.35) {
      const top = m.position.y + 0.1;
      if (player.position.y - 0.8 <= top && player.position.y - 0.8 + state.velocity.y * dt >= top - 0.5 && state.velocity.y <= 0) {
        player.position.y = top + 0.8;
        state.velocity.y = 0;
        state.onGround = true;
        // update respawn if on solid ground
        state.respawn.copy(player.position);
      }
    }
  }

  // fall death
  if (player.position.y < -20) {
    spawnShatter(player.position.clone());
    state.health--;
    if (state.health <= 0) { state.lose = true; showOverlay('Shattered', 'No seeds left. The garden resets.'); }
    else {
      player.position.copy(state.respawn);
      state.velocity.set(0, 0, 0);
      state.invuln = 2;
    }
  }

  // footsteps
  if (state.onGround && (keys['KeyW'] || keys['KeyA'] || keys['KeyS'] || keys['KeyD'])) {
    if (!state._lastStep || (performance.now() - state._lastStep) > 350) {
      state._lastStep = performance.now();
      footstep();
    }
  }

  // camera bob
  let bob = 0;
  if (state.onGround && (keys['KeyW'] || keys['KeyA'] || keys['KeyS'] || keys['KeyD'])) {
    bob = Math.sin(performance.now() * 0.012) * 0.06;
  }
  // sprint FOV
  const targetFov = keys['ShiftLeft'] ? 85 : 75;
  camera.fov += (targetFov - camera.fov) * 0.1;
  camera.updateProjectionMatrix();

  // camera follow
  if (state.camMode === 'third') {
    const back = new THREE.Vector3(Math.sin(state.yaw), 0, Math.cos(state.yaw)).multiplyScalar(6);
    camera.position.copy(player.position).add(back).add(new THREE.Vector3(0, 3 + bob, 0));
    camera.lookAt(player.position.x, player.position.y + 1, player.position.z);
  } else {
    camera.position.copy(player.position).add(new THREE.Vector3(0, 0.6 + bob, 0));
    camera.rotation.order = 'YXZ';
    camera.rotation.y = state.yaw;
    camera.rotation.x = state.pitch;
  }
  if (state.shake > 0) {
    camera.position.x += (Math.random() - 0.5) * state.shake * 0.5;
    camera.position.y += (Math.random() - 0.5) * state.shake * 0.5;
  }
  camera.rotation.order = 'YXZ';
  camera.rotation.y = state.yaw;
  camera.rotation.x = state.pitch;

  // interact planting
  if (keys['KeyE']) {
    keys['KeyE'] = false; // consume
    tryPlant();
    tryPortal();
  }
  // rotate nearest plant
  if (keys['KeyQ'] || keys['KeyF']) {
    const rot = keys['KeyQ'] ? -0.15 : 0.15;
    keys['KeyQ'] = false; keys['KeyF'] = false;
    let nearest = null, nd = 3;
    for (const pl of plants) {
      const d = pl.mesh.position.distanceTo(player.position);
      if (d < nd) { nd = d; nearest = pl; }
    }
    if (nearest) nearest.blade.rotation.y += rot;
  }
  } catch (e) { console.error('[Glassgarden] updatePlayer error:', e && e.stack ? e.stack : e); }
}

function tryPlant() {
  if (state.seeds <= 0) return;
  const type = keys['ShiftLeft'] ? 'prism' : 'mirror';
  for (const s of soils) {
    if (s.planted) continue;
    const d = s.mesh.position.distanceTo(player.position);
    if (d < 2.2) {
      s.planted = true;
      if (s.free) { state.seeds++; } else { state.seeds--; }
      if (state.seeds < 0) state.seeds = 0;
      const plant = makePlant(s.mesh.position.clone().add(new THREE.Vector3(0, 0.1, 0)), type);
      s.plant = plant;
      chime();
      if (!state._firstPlant) { state._firstPlant = true; toast('You planted your first glass plant.'); }
      save();
      // assign portal room if this soil is in moment? We'll assign first 3 planted as portals to rooms
      if (state.moments < 3 && plants.filter(p => p.portalRoom !== null).length < 3) {
        // assign next unassigned room
        const used = plants.map(p => p.portalRoom).filter(v => v !== null);
        for (let i = 0; i < 3; i++) {
          if (!used.includes(i)) { plant.portalRoom = i; break; }
        }
        if (plant.portalRoom !== null) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 24), new THREE.MeshStandardMaterial({ color: 0xff66aa, emissive: 0x331122 }));
          ring.position.y = 0.1;
          ring.rotation.x = Math.PI / 2;
          plant.mesh.add(ring);
        }
      }
      break;
    }
  }
}

function tryPortal() {
  for (const pl of plants) {
    if (!pl.lit) continue;
    const d = pl.mesh.position.distanceTo(player.position);
    if (d < 1.8 && pl.portalRoom !== null) {
      // teleport to moment room
      const room = momentRooms[pl.portalRoom];
      state.momentReturn = { plant: pl, pos: player.position.clone() };
      player.position.copy(room.platforms[0].mesh.position.clone().add(new THREE.Vector3(0, 2, 0)));
      state.velocity.set(0, 0, 0);
      state.inMoment = true;
      whoosh();
      return;
    }
  }
  // if in moment, E returns and collects the moment
  if (state.inMoment) {
    if (state.momentReturn) {
      state.moments = Math.min(state.momentGoal, state.moments + 1);
      growTree();
      chime();
      toast('Moment collected!');
      save();
      state.inMoment = false;
      player.position.copy(state.momentReturn.pos);
      state.velocity.set(0, 0, 0);
      state.momentReturn = null;
      checkWin();
    }
    return;
  }
}

function checkWin() {
  if (state.moments >= state.momentGoal) {
    // bloom tree
    tree.children.forEach(c => { if (c.material) { c.material.color.set(0xffd700); c.material.opacity = 0.9; c.material.emissive = new THREE.Color(0xffaa00); } });
    state.win = true;
    const elapsed = ((performance.now() - state.startTime) / 1000).toFixed(1);
    let best = localStorage.getItem('gg-best');
    if (!best || parseFloat(elapsed) < parseFloat(best)) { best = elapsed; localStorage.setItem('gg-best', best); toast('New best time: ' + best + 's!'); }
    else { toast('The tree blooms! Time: ' + elapsed + 's (best ' + best + 's)'); }
    showOverlay('The tree blooms', 'Time: ' + elapsed + 's. Best: ' + best + 's. The sky fills with light. Thanks for playing Glassgarden.');
  }
}

function showOverlay(title, text) {
  overlay.classList.remove('hidden');
  overlay.querySelector('h1').textContent = title;
  overlay.querySelector('p').textContent = text;
  state.started = false;
  if (document.pointerLockElement) document.exitPointerLock();
}

// ---------- Echoes update ----------
function updateEchoes(dt) {
  try {
  for (const e of echoes) {
    if (!e.alive) continue;
    // flee from light
    for (const p of platforms) {
      if (!p.lit) continue;
      const d = p.mesh.position.distanceTo(e.mesh.position);
      if (d < 4) {
        const away = e.mesh.position.clone().sub(p.mesh.position).normalize();
        e.velocity.x += away.x * 2 * dt * 10;
        e.velocity.z += away.z * 2 * dt * 10;
      }
    }
    // chase player if close, else wander
    const toP = player.position.clone().sub(e.mesh.position);
    const dist = toP.length();
    if (dist < 18 && dist > 0.1) {
      const dir = toP.normalize();
      e.velocity.x += dir.x * 1.2 * dt * 10;
      e.velocity.z += dir.z * 1.2 * dt * 10;
    } else {
      e.velocity.x += (Math.random() - 0.5) * 0.5 * dt * 10;
      e.velocity.z += (Math.random() - 0.5) * 0.5 * dt * 10;
    }
    const cap = e.type === 'fast' ? 5 : e.type === 'heavy' ? 1.5 : 3;
    e.velocity.x = Math.max(-cap, Math.min(cap, e.velocity.x));
    e.velocity.z = Math.max(-cap, Math.min(cap, e.velocity.z));
    e.mesh.position.addScaledVector(e.velocity, dt);
    // keep on ground-ish
    if (e.mesh.position.y < 0.5) e.mesh.position.y = 0.5;
    // dissolve in light
    let inLight = false;
    for (const p of platforms) {
      if (p.lit && p.mesh.position.distanceTo(e.mesh.position) < 3) { inLight = true; }
    }
    // also if sun directly hits echo
    if (isLitBySun(e.mesh.position, null)) inLight = true;
    if (inLight) {
      scene.remove(e.mesh);
      e.alive = false;
      continue;
    }
    // hit player
    if (state.invuln > 0) continue;
    if (e.mesh.position.distanceTo(player.position) < 1.0) {
      state.health -= (e.type === 'heavy' ? 2 : 1);
      state.invuln = 1.5;
      state.shake = 0.4;
      // knockback
      const dir = player.position.clone().sub(e.mesh.position).normalize();
      state.velocity.add(dir.multiplyScalar(5));
      // remove echo temporarily? dissolve by moving away
      e.mesh.position.add(new THREE.Vector3((Math.random()-0.5)*4, 0, (Math.random()-0.5)*4));
      if (state.health <= 0) { spawnShatter(player.position.clone()); state.lose = true; showOverlay('Shattered', 'An echo caught you.'); }
      else { ping(); }
    }
  }
  // respawn echoes if all dead
  if (echoes.every(e => !e.alive)) {
    echoes.length = 0;
    spawnEcho(new THREE.Vector3(2, 1, -2), 'normal');
    spawnEcho(new THREE.Vector3(-3, 1, 3), 'fast');
    spawnEcho(new THREE.Vector3(5, 2, 1), 'heavy');
    spawnEcho(new THREE.Vector3(14, 1, -6), 'fast');
        spawnEcho(new THREE.Vector3(-10, 4, -7), 'heavy');
  }
  } catch (e) { console.error('[Glassgarden] updateEchoes error:', e && e.stack ? e.stack : e); }
}


// ---------- HUD ----------
const hud = document.getElementById('hud');
function updateHUD() {
  const portalCount = plants.filter(p => p.portalRoom !== null).length;
  const tod = sun.position.y > 10 ? 'Day' : sun.position.y > -5 ? 'Dusk' : 'Night';
  const weather = rainMat.opacity > 0 ? 'Rain' : 'Clear';
  hud.textContent = `Health (cracks): ${state.health}\nSeeds: ${state.seeds}\nMoments: ${state.moments}/${state.momentGoal}\nPortals: ${portalCount}/3\nTime: ${tod} (${weather})\n${state.inMoment ? 'In a moment. Press E to return.' : ''}`;
}

// ---------- Dust motes ----------
const dustCount = 400;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPos[i*3] = (Math.random()-0.5)*60;
  dustPos[i*3+1] = Math.random()*20;
  dustPos[i*3+2] = (Math.random()-0.5)*60;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.35, depthWrite: false });
const dust = new THREE.Points(dustGeo, dustMat);
scene.add(dust);

// ---------- Stars ----------
const starCount = 300;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 90;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i*3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i*3+1] = r * Math.cos(phi);
  starPos[i*3+2] = r * Math.sin(phi) * Math.sin(theta);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, transparent: true, opacity: 0, depthWrite: false });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// ---------- Rain ----------
const rainCount = 600;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount; i++) {
  rainPos[i*3] = (Math.random()-0.5)*80;
  rainPos[i*3+1] = Math.random()*40;
  rainPos[i*3+2] = (Math.random()-0.5)*80;
}
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.PointsMaterial({ color: 0xaaddff, size: 0.1, transparent: true, opacity: 0, depthWrite: false });
const rain = new THREE.Points(rainGeo, rainMat);
scene.add(rain);

// ---------- Shatter particles ----------
const shatters = [];
function noiseBurst() {
  if (state.muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const bufferSize = audioCtx.sampleRate * 0.3;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    const g = audioCtx.createGain();
    g.gain.value = 0.2;
    src.connect(g); g.connect(audioCtx.destination);
    src.start();
  } catch (e) {}
}

function spawnShatter(pos) {
  const count = 80;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = [];
  for (let i = 0; i < count; i++) {
    positions[i*3] = pos.x;
    positions[i*3+1] = pos.y;
    positions[i*3+2] = pos.z;
    velocities.push(new THREE.Vector3((Math.random()-0.5)*6, Math.random()*6, (Math.random()-0.5)*6));
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0xbfeaff, size: 0.15, transparent: true, opacity: 1, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  shatters.push({ pts, velocities, life: 1.0 });
  noiseBurst();
}

// ---------- Main loop ----------
let last = performance.now();
function loop() {
  try {
  requestAnimationFrame(loop);
  const now = performance.now();
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (state.started && !state.win && !state.lose) {
    updateSun(dt);
    traceLight();
    updatePlayer(dt);
    updateEchoes(dt);
  } else {
    updateSun(dt * 0.5);
    traceLight();
  }

  // player crack visual
  const pm = player.material;
  pm.opacity = (state.invuln > 0 && Math.floor(state.invuln * 10) % 2 === 0) ? 0.2 : (0.5 + state.health * 0.12);
  if (state.health <= 1) pm.color.set(0xff8888); else pm.color.set(0xbfeaff);

  // visual: lit platforms glow
  for (const p of platforms) {
    const m = p.mesh;
    if (p.lit) {
      m.material.emissive = new THREE.Color(0x66aaff);
      m.material.emissiveIntensity = 0.4;
      m.material.opacity = 0.85;
    } else {
      m.material.emissive = new THREE.Color(0x000000);
      m.material.emissiveIntensity = 0;
      m.material.opacity = 0.5;
    }
  }
  for (const pl of plants) {
    pl.blade.rotation.z = Math.sin(performance.now() * 0.001 + pl.mesh.position.x) * 0.1;
    if (pl.portalRoom !== null) {
      // pulse the portal ring
      for (const c of pl.mesh.children) {
        if (c.geometry && c.geometry.type === 'TorusGeometry') {
          c.material.emissiveIntensity = 0.3 + Math.sin(performance.now() * 0.005) * 0.3;
        }
      }
    }
    if (pl.growT < 1) {
      pl.growT = Math.min(1, pl.growT + dt * 2);
      const s = pl.growT;
      pl.mesh.scale.set(s, s, s);
    }
    if (pl.lit) {
      pl.blade.material.emissive = new THREE.Color(0xffdd88);
      pl.blade.material.emissiveIntensity = 0.6;
    } else {
      pl.blade.material.emissive = new THREE.Color(0x000000);
      pl.blade.material.emissiveIntensity = 0;
    }
  }

  // day/night sky
  const sunY = sun.position.y;
  const t = Math.max(0, Math.min(1, (sunY + 10) / 40));
  const day = new THREE.Color(0x87b5d6);
  const night = new THREE.Color(0x0a1a3a);
  const sky = night.clone().lerp(day, t);
  scene.background.copy(sky);
  scene.fog.color.copy(sky);
  ambient.intensity = 0.15 + 0.3 * t;
  starMat.opacity = Math.max(0, 0.9 - t);
  rainMat.opacity = (t < 0.4) ? 0.4 : 0;
  // animate rain
  if (rainMat.opacity > 0) {
    const arr = rain.geometry.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      arr[i*3+1] -= 25 * dt;
      if (arr[i*3+1] < -5) arr[i*3+1] = 35;
    }
    rain.geometry.attributes.position.needsUpdate = true;
  }

  // update shatters
  for (let i = shatters.length - 1; i >= 0; i--) {
    const sh = shatters[i];
    sh.life -= dt;
    const arr = sh.pts.geometry.attributes.position.array;
    for (let j = 0; j < sh.velocities.length; j++) {
      sh.velocities[j].y -= 9.8 * dt;
      arr[j*3] += sh.velocities[j].x * dt;
      arr[j*3+1] += sh.velocities[j].y * dt;
      arr[j*3+2] += sh.velocities[j].z * dt;
    }
    sh.pts.geometry.attributes.position.needsUpdate = true;
    sh.pts.material.opacity = Math.max(0, sh.life);
    if (sh.life <= 0) {
      scene.remove(sh.pts);
      shatters.splice(i, 1);
    }
  }

  // minimap
  const mm = document.getElementById('minimap');
  if (mm) {
    const ctx = mm.getContext('2d');
    ctx.clearRect(0, 0, 120, 120);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0,0,120,120);
    const scale = 2.5;
    const cx = 60, cy = 60;
    // platforms
    ctx.fillStyle = 'rgba(100,180,255,0.5)';
    for (const p of platforms) {
      const x = cx + p.mesh.position.x * scale;
      const y = cy + p.mesh.position.z * scale;
      ctx.fillRect(x - p.w*scale/2, y - p.d*scale/2, p.w*scale, p.d*scale);
    }
    // sun direction indicator
    const sd = sun.userData.dir;
    ctx.strokeStyle = '#ffdd66';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + sd.x * 30, cy + sd.z * 30);
    ctx.stroke();
    // player
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + player.position.x * scale, cy + player.position.z * scale, 3, 0, Math.PI*2);
    ctx.fill();
    // echoes
    ctx.fillStyle = '#ff4444';
    for (const e of echoes) {
      if (!e.alive) continue;
      ctx.beginPath();
      ctx.arc(cx + e.mesh.position.x * scale, cy + e.mesh.position.z * scale, 2, 0, Math.PI*2);
      ctx.fill();
    }
  }

  // tree glow at night
  const nightAmt = Math.max(0, 0.6 - t);
  tree.children.forEach(c => { if (c.material) { c.material.emissive = new THREE.Color(0x334466); c.material.emissiveIntensity = nightAmt * 0.4; } });
  // win tree pulse
  if (state.win) {
    const pulse = 1 + Math.sin(performance.now() * 0.003) * 0.05;
    tree.scale.setScalar((1 + state.momentGoal * 0.25) * pulse);
  }
  // win camera orbit
  if (state.win) {
    const t = (performance.now() / 1000) * 0.8;
    const center = tree.position.clone();
    camera.position.set(center.x + Math.cos(t) * 12, center.y + 6, center.z + Math.sin(t) * 12);
    camera.lookAt(center.x, center.y + 2, center.z);
  }

  state.invuln = Math.max(0, state.invuln - dt);
  state.shake = Math.max(0, state.shake - dt);
  dust.rotation.y += dt * 0.05;
  // respawn beacon
  beacon.position.copy(state.respawn);
  beacon.position.y += 3;
  beacon.material.opacity = 0.3 + Math.sin(performance.now() * 0.004) * 0.15;

  // soil highlight
  for (const s of soils) {
    if (s.planted) continue;
    const near = s.mesh.position.distanceTo(player.position) < 2.2 && state.seeds > 0;
    const target = near ? 1.3 : 1.0;
    s.mesh.scale.lerp(new THREE.Vector3(target, target, target), 0.2);
  }

  updateHUD();
  renderer.render(scene, camera);
  } catch (e) { console.error('[Glassgarden] loop error:', e && e.stack ? e.stack : e); }
}
try { console.log('[Glassgarden] starting loop'); loop(); } catch (e) { console.error('[Glassgarden] loop start error:', e && e.stack ? e.stack : e); }

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
